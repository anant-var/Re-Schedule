import assert from 'node:assert/strict';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, isAbsolute, relative, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const chrome = [
  process.env.BROWSER_EXECUTABLE,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(path => path && existsSync(path));

const types = { '.svg':'image/svg+xml','.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
await mkdir('outputs/screenshots/wix', { recursive: true });
let server;
let browser;
try {
  let baseUrl = process.env.APP_URL;
  if (!baseUrl) {
    const root = resolve('design/wix-preview');
    assert.ok(existsSync(resolve(root, 'index.html')), 'Run npm run build:web first.');
    server = createServer(async (request, response) => {
      const pathname = new URL(request.url, 'http://localhost').pathname;
      const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
      if (relative(root, file).startsWith('..') || isAbsolute(relative(root, file))) {
        response.writeHead(404).end();
        return;
      }
      try {
        const body = await readFile(file);
        response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
      } catch {
        response.writeHead(404).end();
      }
    }).listen(0, '127.0.0.1');
    await once(server, 'listening');
    baseUrl = 'http://127.0.0.1:' + server.address().port;
  }
  browser=await chromium.launch({executablePath:chrome})
  const ctx=await browser.newContext({timezoneId:'Asia/Kolkata',reducedMotion:'reduce'})
  const p=await ctx.newPage(),errors=[],tiles=[]
  p.setDefaultTimeout(6000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const pages='today week progress more habits history points garden sharing settings review reminders health screens'.split(' ')
  async function snap(name,width){
    const issue=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('main,dialog[open]')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.tagName,e.clientWidth,e.scrollWidth]))
    if(issue.length)errors.push([name,width,issue])
    if(width===390||name==='today'){
      const buf=await p.screenshot({path:'outputs/screenshots/wix/'+name+'-'+width+'.png',animations:'disabled'})
      if(width===390)tiles.push('<div>'+name+'<img width="220" src="data:image/png;base64,'+buf.toString('base64')+'"></div>')
    }
  }
  await p.goto(baseUrl,{waitUntil:'load'})
  await p.locator('main h1').first().waitFor()
  for(const [width,height] of [[390,844],[768,1024],[1440,950],[1920,1080]]){
    await p.setViewportSize({width,height})
    for(const name of pages){
      await p.evaluate(n=>location.hash=n,name)
      await p.waitForFunction(n=>document.title.toLowerCase().includes(n==='screens'?'screen':n==='points'?'point':n==='sharing'?'sharing':n),name)
      await snap(name,width)
      if(name==='today'&&width===390){
        for(const [label,selector] of [['detail','[data-do^="detail:0:"]'],['create','[data-do="new:Habit"]']]){
          await p.locator(selector).first().click()
          await p.locator('dialog[open]').waitFor()
          await snap(label,width)
          await p.keyboard.press('Escape')
          await p.locator('dialog[open]').waitFor({state:'hidden'})
        }
      }
    }
    console.log(width,'complete')
  }
  const sheet=await ctx.newPage()
  await sheet.setViewportSize({width:940,height:700})
  await sheet.setContent('<style>body{background:#ddd;font:16px system-ui;display:grid;grid-template-columns:repeat(4,220px);gap:12px}img{display:block}</style>'+tiles.join(''))
  await sheet.screenshot({path:'outputs/screenshots/wix/sheet.png',fullPage:true})
  assert.deepEqual(errors,[])
}finally{
  await browser?.close()
  server?.close()
}
