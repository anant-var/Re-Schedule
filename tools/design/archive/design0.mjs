const paths={"today":"M3 11 12 3l9 8v8q0 2-2 2H5q-2 0-2-2z M9 16h6","week":"M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3M7 3v4m10-4v4M3 10h18M8 14h1m5 0h1m-7 3h1","progress":"M4 20v-6m7 6V9m7 11V4","more":"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z","dots":"M4 12h.6m7 0h.6m7 0h.6","plus":"M12 4v16M4 12h16","close":"M5 5l14 14M5 19 19 5","right":"m9 5 7 7-7 7","left":"m15 5-7 7 7 7","down":"m6 9 6 6 6-6","check":"m4 12 5 5L20 6","undo":"M5 9h10a6 6 0 0 1 0 12h-4M9 4 4 9l5 5","bell":"M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 2 4 0M12 3v-1","filter":"M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0","sun":"M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2","morning":"M2 17h20M6 21h12M6 14a6 6 0 0 1 12 0M12 2v3M3 6l2 2m14 0 2-2M1 13h2m18 0h2","moon":"M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12ZM17 3v6m-3-3h6","anytime":"M12 12C0-5-3 29 12 12S24 29 12 12Z","leaf":"M4 18Q1 5 21 3Q22 21 7 19M3 22l12-12","clock":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 6v6l4 2","bolt":"M14 2 4 14h7l-1 8 10-12h-7z","list":"M9 6h12M9 12h12M9 18h12M3 6l1 1 2-3M3 12l1 1 2-3M3 18l1 1 2-3","points":"M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z","heart":"M12 21C-8 8 7-1 12 7 17-1 32 8 12 21Z","share":"M3 21q1-7 8-7t8 7M7 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M20 7v6m-3-3h6","edit":"M3 21l2-6L17 3l4 4L9 19zM14 6l4 4","export":"M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5","settings":"M12 3a9 9 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2","timer":"M4 14a8 8 0 1 0 16 0 8 8 0 1 0-16 0M9 2h6m-3 0v4m0 8 3-3m3-4 2-2","archive":"M4 8v12h16V8M3 4h18v4H3zM10 12h4","focus":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0"},pics={"walk":["#fae8ca","#8a421e","<path fill=\"#e8904a\" d=\"M4 21l4-12 5 4 6-1q4 6 11 8t4 8H6z\"/><path fill=\"#fffaf0\" d=\"M5 22q6-1 11 1h18v5H5z\"/><path d=\"m17 15 3-3m1 5 2-2m1 4 2-2M6 17q3 0 6 5\"/>"],"plant":["#dceedd","#265940","<path fill=\"#72ad70\" d=\"M17 17Q3 18 4 7q12 0 13 10ZM18 15Q17 3 30 3q1 12-12 12\"/><path d=\"M17 22q0-11 7-13m-7 9-7-6\"/><path fill=\"#e39862\" d=\"M9 20h17l-2 11H11z\"/><path d=\"M9 23h17\"/>"],"read":["#e5e4f8","#514683","<path fill=\"#a39dd6\" d=\"M3 9q9-2 15 3 7-5 15-3v19q-10-2-15 2-7-4-15-2z\"/><path fill=\"#fffdf6\" d=\"M6 5q8 0 12 4 5-4 12-4v18q-8 0-12 4-5-4-12-4z\"/><path d=\"M18 9v17M10 11l4 1m-4 4 4 1m8-5 4-1m-4 6 4-1\"/>"],"box":["#f6e6d6","#7b4a2c","<path fill=\"#efb675\" d=\"M4 11 18 4l14 7v15l-14 6-14-6z\"/><path d=\"m4 11 14 6 14-6M18 17v15M11 8l14 6v6\"/>"],"cup":["#f9e3d9","#84462f","<path fill=\"#fff9f1\" d=\"M6 12h20q0 17-10 17T6 12Z\"/><path d=\"M26 14q12-1 0 9M4 30h25M12 8q-3-3 0-5m6 5q-3-3 0-5\"/>"],"write":["#ddecf8","#315c7b","<rect x=\"6\" y=\"5\" width=\"21\" height=\"26\" rx=\"3\" fill=\"#9ec8e3\"/><path d=\"M11 6v24M4 12h4m-4 6h4m-4 6h4\"/><path fill=\"#ffda85\" d=\"m17 26 1-6L30 8l3 3-12 13z\"/>"]},mark="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 40 40\">\n<rect width=\"40\" height=\"40\" rx=\"13\" fill=\"#175542\"/>\n<path d=\"M8 21Q12 20 15 24L18 27Q24 13 32 12\" fill=\"none\" stroke=\"#fffef1\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n<path d=\"M18 18Q9 18 10 9Q19 9 18 18\" fill=\"#c5e595\"/>\n</svg>\n"
const page={children:[]},boards=[],ids=[]
const ink='193B32',pine='185A45',gray='586D63',line='DFE7E0',paper='FAFBF7',white='FFFFFF',mist='EBF2E9',shade='F0F3ED',sand='FCF0D5'
const sources=['Re-Schedule','Google Calendar','Notion'],dark=[pine,'2D528F','913F22'],light=['DDF1DF','E2EDFF','FFE8D9'],tone=['338464','497FD5','CE653C']
function add(p,type,name,x,y,width,height,c,r=0,b=''){
 let n={type,name,x,y,width,height,fill:c?'#'+c:'',radius:r,stroke:b?'#'+b:'',children:[]}
 p.children.push(n);return n
}
function box(p,name,x,y,w,h,c='',r=0,b=''){return add(p,'FRAME',name,x,y,w,h,c,r,b)}
function rect(p,x,y,w,h,c=line,r=0,name='Divider'){return add(p,'RECTANGLE',name,x,y,w,h,c,r)}
function dot(p,x,y,d,c){return rect(p,x,y,d,d,c,d/2,'Marker')}
function txt(p,s,x,y,size=14,col=ink,weight=1,width=0,align='LEFT',lh=0){
 s=String(s);lh=lh||Math.ceil(size*1.28)
 let n=add(p,'TEXT',s.slice(0,42),x,y,width||Math.min(p.width-x||1000,Math.ceil(s.length*size*.72+16)),s.split('\n').length*lh,col)
 return Object.assign(n,{text:s,size,font:weight===4?'DM Serif Display':'DM Sans',weight:[400,500,600,700,400][weight],align,lineHeight:lh})
}
function svg(p,source,x,y,w,h,name){
 return Object.assign(add(p,'SVG',name,x,y,w,h,''),{svg:source})
}
function pill(p,s,x,y,w,h,bg=mist,fg=pine,sym='',sz=13,r=11,border=''){
 let a=box(p,s,x,y,w,h,bg,r,border)
 const dx=sym?sz+10:0
 if(sym)ic(a,sym,Math.max(6,(w-s.length*sz*.51-dx)/2),(h-sz-3)/2,sz+3,fg)
 txt(a,s,dx,(h-Math.ceil(sz*1.28))/2,sz,fg,2,w-dx,'CENTER')
 return a
}
function ic(p,key,x,y,s=20,c=ink){
 return svg(p,'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="#'+c+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(key==='progress'||key==='dots'?2.8:1.8)+'"><path d="'+(paths[key]||paths.check)+'"/></svg>',x,y,s,s,key)
}
function art(p,key,x,y,d=44){
 let a=pics[key],b=box(p,key,x,y,d,d,a[0].slice(1),d*.32)
 svg(b,'<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" fill="none" stroke="'+a[1]+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">'+a[2]+'</svg>',d*.15,d*.15,d*.7,d*.7,key+' illustration')
}
function screen(name,col,row,w=390,h=844,fill=paper){
 const f=box(page,name,120+col*446,160+row*969,w,h,fill,w===390?28:18)
 boards.push(f);return f
}
function sectionLabel(s,row){
 const t=txt(page,s,120,160+row*969-68,32,ink,3);ids.push(t.id)
}
function brand(p,x,y){
 svg(p,mark,x,y,32,32,'Re-Schedule mark');txt(p,'Re-Schedule',x+41,y+3,19,ink,3)
}
function nav(p,active=1){
 const b=box(p,'Main navigation',0,758,390,86,white)
 rect(b,0,0,390,1)
 ;['Today','Calendar','','Progress','More'].forEach((s,i)=>{
 let x=43+i*76,c=i===active?pine:gray
 if(i===2){const a=box(b,'Add',x-25,9,50,50,pine,17);ic(a,'plus',12,12,26,white);return}
 if(active===i)rect(b,x-22,8,44,29,'E3F0DF',14,'Current tab')
 ic(b,['today','week','','progress','more'][i],x-10,12,21,c);txt(b,s,x-38,40,11,c,i===active?3:1,76,'CENTER')
 })
 rect(b,131,74,128,4,ink,2,'Home indicator')
}
function head(p,name,icon='filter'){
 txt(p,name,20,20,33,ink,4)
 const b=box(p,'Actions',330,21,40,40,white,14,line);ic(b,icon,10,10,20)
}
function seg(p,options,selected,y=78,x=20,w=350){
 const b=box(p,'View options',x,y,w,42,'E9EEE7',13)
 let a=(w-8)/options.length
 options.forEach((s,i)=>pill(b,s,4+i*a,4,a,34,i===selected?white:'',i===selected?pine:gray,'',13,10))
}
function calhead(p,i){
 head(p,'Calendar')
 seg(p,['Month','Week','Day','Agenda'],i)
 txt(p,'December',20,139,22,ink,3);txt(p,'2026',141,143,17,gray,1)
 pill(p,'Today',222,136,68,35,white,pine,'',13,11,line)
 ic(p,'left',302,144,20);ic(p,'right',345,144,20)
 nav(p)
}
const names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
function strip(p,y,sel=2){
 let b=box(p,'Week of 14 Dec',20,y,350,66)
 names.forEach((s,i)=>{
 const c=box(b,s,50*i+3,0,44,66,i===sel?pine:'',14)
 txt(c,s,0,6,12,i===sel?white:gray,1,44,'CENTER')
 txt(c,14+i,0,24,17,i===sel?white:ink,3,44,'CENTER')
 dot(c,20,53,4,i===sel?'CDF49D':tone[i%3])
 })
}
function source(p,n,x,y,size=12){
 dot(p,x,y+4,8,tone[n]);txt(p,sources[n],x+14,y,size,dark[n],2)
}
function legend(p,y){source(p,0,21,y);source(p,1,148,y);source(p,2,305,y)}
function event(p,x,y,w,h,label,detail,n){
 let a=box(p,label,x,y,w,h,light[n],8)
 rect(a,0,0,3,h,tone[n],1,'Source')
 txt(a,label,9,5,w<120?12:14,dark[n],3)
 if(detail)txt(a,detail,9,24,w<120?11:12,dark[n],1)
 return a
}
function lineItem(p,y,time,label,sub,n,mins=''){
 let a=box(p,label,20,y,350,58)
 txt(a,time,0,8,14,ink,2);if(mins)txt(a,mins,0,30,12,gray)
 rect(a,68,8,4,41,tone[n],2,'Source')
 txt(a,label,85,5,16,ink,2);txt(a,sub,85,29,13,gray);ic(a,'right',330,18,17,gray)
}
function calendar(p,x,y,w,cellH,mini=false){
 const cw=w/7
 names.forEach((s,i)=>txt(p,s,x+i*cw,y,mini?11:12,gray,2,cw,'CENTER'))
 for(let i=0;i<35;i++){
 let d=i===0?30:i>31?i-31:i,dim=i===0||i>31,sel=i===16
 let f=box(p,'Dec grid · '+d,x+i%7*cw,y+23+Math.floor(i/7)*cellH,cw,cellH)
 if(sel)rect(f,(cw-(mini?25:34))/2,0,mini?25:34,mini?25:34,pine,mini?13:16,'Selected date')
 txt(f,d,0,mini?4:6,mini?12:16,sel?white:dim?'89948C':ink,sel?3:1,cw,'CENTER')
 let dots=dim||[5,6,13,20,27,28].includes(i)?[]:i===16?[0,1,2]:i%4===0?[1,2]:i%3===0?[0,1]:[i%3]
 if(!mini)dots.forEach((n,j)=>dot(f,(cw-dots.length*8)/2+j*8+1,36,5,tone[n]))
 }
}

page.name='Re-Schedule   /   Calendar & mobile app'
page.backgrounds=''
sectionLabel('01    Calendar',0)
const month=screen('01  /  Month & selected day',0,0)
calhead(month,0)
calendar(month,20,188,350,47)
rect(month,20,454,350,1)
txt(month,'Wednesday, Dec 16',20,472,19,ink,3)
pill(month,'4 plans',299,470,71,30,mist,pine,'',12)
lineItem(month,509,'8:00','Take a walk','Re-Schedule  ·  Morning',0,'30 min')
lineItem(month,568,'9:30','Studio check-in','Google Calendar  ·  Work',1,'45 min')
lineItem(month,627,'11:00','Review wireframes','Notion  ·  Design tasks',2,'1 hour')
lineItem(month,686,'Anytime','Read a book','Re-Schedule  ·  Mini',0,'10 min')
const wk=screen('02  /  Full week',1,0)
calhead(wk,1)
const daysX=48,cw=47
names.forEach((s,i)=>{
 let x=daysX+cw*i
 txt(wk,s,x,186,11,gray,2,cw,'CENTER')
 if(i===2)dot(wk,x+8,203,31,pine)
 txt(wk,14+i,x,208,15,i===2?white:ink,3,cw,'CENTER')
 rect(wk,x,243,1,464,line)
})
txt(wk,'Any',8,249,11,gray,1)
;['Read','','Read','Book','','Read',''].forEach((s,i)=>{if(s)pill(wk,s,daysX+i*cw+2,245,43,24,light[0],pine,'',10,6)})
for(let i=0;i<10;i++){let y=281+i*47;txt(wk,String(8+i).padStart(2,'0'),9,y-8,12,gray);rect(wk,45,y,332,1)}
;[[0,0,2,1,'Plan'],[0,5,1,0,'Walk'],[1,2,2,2,'Brief'],[1,6,2,1,'Call'],[2,0,1,0,'Walk'],[2,1.5,1,1,'Sync'],[2,3,1.4,2,'Wire-\nframe'],[3,0,2,1,'Team'],[3,4,2,0,'Read'],[4,1,2,2,'Draft'],[4,6,1,1,'Call'],[5,3,2,0,'Hike'],[6,5,1,0,'Walk']].forEach(([i,j,d,n,s])=>{
 const a=box(wk,s,50+i*cw,283+j*47,43,d*47-4,light[n],6)
 rect(a,0,0,3,a.height,tone[n],1,'Source');txt(a,s,5,5,10,dark[n],3)
})
rect(wk,48,406,328,1.5,'BD4E3C');dot(wk,140,403,7,'BD4E3C')
txt(wk,'10:40',8,398,11,'A03929',3);legend(wk,723)
const day=screen('03  /  Day timeline',2,0);calhead(day,2);strip(day,183)
txt(day,'Anytime',18,271,13,gray,2)
pill(day,'Read a book   ·   10 min',90,263,277,34,light[0],pine,'read' in paths?'read':'anytime',13,9)
for(let i=0;i<7;i++){let y=321+i*64;txt(day,(8+i)+':00',18,y-8,12,gray);rect(day,68,y,301,1)}
event(day,76,323,294,46,'Take a walk','8:00 – 8:30   ·   Full',0)
event(day,76,419,294,49,'Studio check-in','9:30 – 10:15   ·   Google Meet',1)
rect(day,66,492,303,1.5,'BD4E3C');dot(day,64,489,7,'BD4E3C')
txt(day,'10:40',17,484,12,'A03929',3)
event(day,76,516,294,59,'Review wireframes','11:00 – 12:00   ·   Design tasks',2)
pill(day,'Add to open time',119,611,202,42,white,pine,'plus',14,13,line)
legend(day,725)
const ag=screen('04  /  Agenda',3,0);calhead(ag,3)
;[[192,'Today, Dec 16'],[488,'Tomorrow, Dec 17'],[669,'Friday, Dec 18']].forEach(([y,s])=>{rect(ag,20,y,350,1);txt(ag,s,20,y+11,17,ink,3)})
lineItem(ag,240,'8:00','Take a walk','Re-Schedule  ·  Full',0,'30 min')
lineItem(ag,300,'9:30','Studio check-in','Google Calendar  ·  Work',1,'45 min')
lineItem(ag,360,'11:00','Review wireframes','Notion  ·  Design tasks',2,'1 hour')
lineItem(ag,420,'Anytime','Read a book','Re-Schedule  ·  Mini',0,'10 min')
lineItem(ag,536,'8:00','Team workshop','Google Calendar  ·  Studio',1,'2 hours')
lineItem(ag,596,'12:00','Read a book','Re-Schedule  ·  Full',0,'30 min')
lineItem(ag,706,'9:00','Draft project notes','Notion  ·  Design tasks',2,'2 hours')

import fs from 'node:fs';fs.writeFileSync('tools/design/archive/boards.json',JSON.stringify(page.children));console.log(boards.length)
