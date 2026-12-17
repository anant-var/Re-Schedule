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
  browser=await chromium.launch({executablePath:chrome}); const b=browser,url=baseUrl; const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 p.setDefaultTimeout(4500)

 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto(url)
 await p.screenshot({path:'outputs/screenshots/wix/home.png'})
 const click=a=>p.locator('[data-do="'+a+'"]:visible').last().click()
 const pts=async()=>parseInt(await p.locator('.score').textContent())
 const balance=await pts()
 await p.locator('[data-do^="detail:0:"]').first().click()
 await click('size:0:1')
 await click('close')
 assert.match(await p.locator('.group h3').first().innerText(),/20 min/)
 await click('done:0')
 assert.equal(await pts(),balance+2)
 await click('later:1')
 await p.reload()
 assert.equal(await pts(),balance+2)
 await click('done:3')
 assert.equal(await pts(),balance+2)
 await click('undo:0')
 assert.equal(await pts(),balance)
 await click('options');await click('rest');await click('rested')
 await p.getByText('Taking a rest').waitFor()
 await click('rest');await click('rested')
 await click('add');await click('new:Habit')
 await p.fill('[name="name"]','Test habit')
 await p.fill('[name="v0"]','Read ten pages')
 await p.selectOption('[name=mode]','days')
 await p.locator('[name=days]').nth(1).check()
 await p.locator('[name=days]').nth(3).check()
 await p.click('button[type=submit]')
 await p.getByText('Test habit',{exact:false}).first().waitFor()
 await p.goto(url+'#history')
 const download=p.waitForEvent('download')
 await click('export')
 console.log((await download).suggestedFilename())
 await p.goto(url+'#sharing')
 await click('invite'); await click('share:0');await click('revoke:0')
 await p.getByText('Sharing is off.').waitFor()
 assert.deepEqual(errors,[])
 console.log('Interactions passed')
}finally{await browser?.close();server?.close()}

