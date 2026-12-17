import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, isAbsolute, relative, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { isSnapshot } from './validation.mjs';
import { indiaHolidays } from './holidays.mjs';

const maxBody = 4 * 1024 * 1024;
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(response, status, data, headers = {}) {
  response.writeHead(status, {
    ...headers,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(data));
}

async function readSnapshot(request) {
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw new RequestError(400, 'Send an application/json snapshot.');
  }
  if (Number(request.headers['content-length']) > maxBody) {
    throw new RequestError(413, 'The journal exceeds the local size limit.');
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxBody) throw new RequestError(413, 'The journal exceeds the local size limit.');
    chunks.push(chunk);
  }
  let snapshot;
  try {
    snapshot = JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    throw new RequestError(400, 'The request body must be valid JSON.');
  }
  if (!isSnapshot(snapshot)) throw new RequestError(400, 'The journal or revision is invalid.');
  return snapshot;
}

export function createAppServer({ store, root, onDatabaseError }) {
  const directory = resolve(root);
  return createServer(async (request, response) => {
    const host = request.headers.host;
    if (!host || !/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)) {
      return json(response, 403, { error: 'Use the local Re-Schedule address.' });
    }
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://' + host).pathname);
    } catch {
      return json(response, 400, { error: 'Invalid request path.' });
    }

    if (pathname === '/api/journal') {
      if (request.method !== 'GET' && request.method !== 'PUT') {
        return json(response, 405, { error: 'Method not allowed.' }, { Allow: 'GET, PUT' });
      }
      if (request.headers.origin && request.headers.origin !== 'http://' + host) {
        return json(response, 403, { error: 'Use the Re-Schedule browser app to access this API.' });
      }
      let snapshot;
      try {
        if (request.method === 'PUT') snapshot = await readSnapshot(request);
      } catch (error) {
        request.resume();
        return json(response, error.status ?? 400, { error: error.message });
      }
      try {
        if (request.method === 'GET') return json(response, 200, await store.get());
        const outcome = await store.put(snapshot);
        return json(response, outcome.saved ? 200 : 409, outcome.snapshot);
      } catch (error) {
        onDatabaseError?.(error);
        return json(response, 503, { error: 'Local PostgreSQL is unavailable. Start it and try again.' });
      }
    }
    if (pathname === '/api/holidays') {
      if (request.method !== 'GET') return json(response, 405, { error: 'Method not allowed.' }, { Allow: 'GET' });
      try {
        return json(response, 200, await indiaHolidays());
      } catch {
        return json(response, 503, { error: 'India holiday calendar is temporarily unavailable.' });
      }
    }
    if (pathname.startsWith('/api/')) return json(response, 404, { error: 'API route not found.' });
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return json(response, 405, { error: 'Method not allowed.' }, { Allow: 'GET, HEAD' });
    }
    const route = pathname === '/' ? '/index.html' : pathname === '/today' ? '/today.html' : pathname;
    const file = resolve(directory, '.' + route);
    const pathFromRoot = relative(directory, file);
    if (pathFromRoot.startsWith('..') || isAbsolute(pathFromRoot) || /[:\\\0]/.test(pathname)) {
      return json(response, 404, { error: 'Page not found.' });
    }
    try {
      const info = await stat(file);
      if (!info.isFile()) return json(response, 404, { error: 'Page not found.' });
      response.writeHead(200, {
        'Content-Type': mimeTypes[extname(file)] ?? 'application/octet-stream',
        'Content-Length': info.size,
        'Cache-Control': pathname.startsWith('/_expo/static/') ? 'public, max-age=31536000, immutable' : 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      });
      if (request.method === 'HEAD') return response.end();
      await pipeline(createReadStream(file), response);
    } catch {
      if (response.headersSent) response.destroy();
      else json(response, 404, { error: 'Page not found.' });
    }
  });
}
