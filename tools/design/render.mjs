import fs from 'node:fs'
import {chromium} from 'playwright-core'
const dest='design'
for(const folder of ['screens','boards','exports'])fs.mkdirSync(dest+'/'+folder,{recursive:true})
const all=JSON.parse(fs.readFileSync('tools/design/boards.json','utf8'))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let cid=0;function elem(n){
 const {name,x,y,width:w,height:h,fill,stroke,radius:r}=n
 let body=''
 if(n.type==='TEXT'){
 const a={CENTER:'middle',LEFT:'start',RIGHT:'end'}[n.align]
 body=n.text.split('\n').map((s,i)=>'<text font-family="'+(n.font==='DM Serif Display'?'DM Serif Display, Georgia, serif':'DM Sans, Segoe UI, Arial, sans-serif')+'" font-weight="'+n.weight+'" font-size="'+n.size+'" x="'+(a==='middle'?w/2:a==='end'?w:0)+'" y="'+(n.size*.80+(n.lineHeight-n.size)/2+i*n.lineHeight)+'" text-anchor="'+a+'" fill="'+fill+'" data-width="'+w+'">'+esc(s)+'</text>').join('')
 }else if(n.type==='IMAGE'){
 body='<image width="'+w+'" height="'+h+'" style="image-rendering:pixelated" xlink:href="data:image/png;base64,'+fs.readFileSync('assets/garden/'+n.image+'.png').toString('base64')+'"/>'
 }else if(n.type==='SVG'){
 const v=n.svg.match(/viewBox="([^"]+)"/)?.[1]||'0 0 '+n.svg.match(/width="(\d+)"/)[1]+' '+n.svg.match(/height="(\d+)"/)[1]
 body='<svg width="'+w+'" height="'+h+'" viewBox="'+v+'" '+n.svg.slice(4).replace(/ (?<!-)(viewBox|width|height)="[^"]*"/g,(m,k,idx,str)=>idx<str.indexOf('>')?'':m)
 }else{
 if(fill||stroke)body='<rect width="'+w+'" height="'+h+'" rx="'+r+'" stroke="'+(stroke||'none')+'" fill="'+(fill||'none')+'"/>'
 if(n.children.length){let id='cut'+cid++;body+='<clipPath id="'+id+'"><rect width="'+w+'" height="'+h+'" rx="'+r+'"/></clipPath><g clip-path="url(#'+id+')">'+n.children.map(elem).join('')+'</g>'}
 }
 return '<g transform="translate('+x+' '+y+')" data-name="'+esc(name)+'">'+body+'</g>'
}
function doc(n){return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+n.width+'" height="'+n.height+'" viewBox="0 0 '+n.width+' '+n.height+'">'+elem({...n,x:0,y:0})+'</svg>'}
const frames=all.filter(n=>n.type==='FRAME')
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
const p=await browser.newPage({viewport:{width:1840,height:1040}})
let html='<style>@page{size:1840px 1040px;margin:0}*{box-sizing:border-box}body{margin:0;background:#e2e9e2;font-family:Segoe UI,sans-serif;color:#193b32}main{height:1040px;padding:36px 66px;break-after:page}main:last-of-type{break-after:auto}header,section{display:flex;align-items:center;justify-content:space-between}header{font-size:26px;margin-bottom:32px}b{font-size:34px;letter-spacing:-1px;font-weight:600}section:has(>svg:only-child){justify-content:center}svg{display:block}</style>'
for(const f of frames)fs.writeFileSync(dest+'/screens/'+f.name.replaceAll('  /  ','-').replaceAll(' ','-').replaceAll('/','-')+'.svg',doc(f))
for(const label of all.filter(n=>n.type==='TEXT')){
 const group=frames.filter(f=>f.y===label.y+68)
 html+='<main><header><b>'+esc(label.text)+'</b>Re-Schedule</header><section>'+group.map(doc).join('')+'</section></main>'
}
await p.setContent(html)
const issues=await p.evaluate(()=>[...document.querySelectorAll('text')].filter(t=>t.getComputedTextLength()>Number(t.dataset.width)+2).map(t=>[t.textContent,t.dataset.width,Math.round(t.getComputedTextLength())]))
console.log('Check',issues.slice(0,24))
const boards=p.locator('main')
for(let i=0;i<await boards.count();i++)await boards.nth(i).screenshot({path:dest+'/boards/Board-'+(i+1)+'.png'})
await p.pdf({path:dest+'/exports/Re-Schedule.pdf',printBackground:true,preferCSSPageSize:true})
}finally{await browser.close()}
