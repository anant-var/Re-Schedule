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
 let daysMap={14:[0,1],15:[1,2],16:[0,1,2],17:[0,1],18:[1,2],19:[0],20:[0]};let dots=daysMap[i]|| (dim||[5,6,13,20,27,28].includes(i)?[]:i===16?[0,1,2]:i%4===0?[1,2]:i%3===0?[0,1]:[i%3])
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
;['Read','','Read','','','Read',''].forEach((s,i)=>{if(s)pill(wk,s,daysX+i*cw+2,245,43,24,light[0],pine,'',10,6)})
for(let i=0;i<10;i++){let y=281+i*47;txt(wk,String(8+i).padStart(2,'0'),9,y-8,12,gray);rect(wk,45,y,332,1)}
;[[0,0,2,1,'Plan'],[0,5,1,0,'Walk'],[1,2,2,2,'Brief'],[1,6,2,1,'Call'],[2,0,.55,0,'Walk'],[2,1.5,.75,1,'Sync'],[2,3,1,2,'Review'],[3,0,2,1,'Team'],[3,4,2,0,'Read'],[4,1,2,2,'Draft'],[4,6,1,1,'Call'],[5,3,2,0,'Hike'],[6,5,1,0,'Walk']].forEach(([i,j,d,n,s])=>{
 const a=box(wk,s,50+i*cw,283+j*47,43,d*47-4,light[n],6)
 rect(a,0,0,3,a.height,tone[n],1,'Source');txt(a,s,5,5,10,dark[n],3)
})
rect(wk,48,406,328,1.5,'BD4E3C');dot(wk,140,403,7,'BD4E3C')
txt(wk,'10:40',8,398,11,'A03929',3);legend(wk,723)
const day=screen('03  /  Day timeline',2,0);calhead(day,2);strip(day,183)
txt(day,'Anytime',18,271,13,gray,2)
pill(day,'Read a book   ·   10 min',90,263,277,34,light[0],pine,'read' in paths?'read':'anytime',13,9)
for(let i=0;i<7;i++){let y=321+i*64;txt(day,(8+i)+':00',18,y-8,12,gray);rect(day,68,y,301,1)}
event(day,76,323,294,30,'Take a walk    ·    8:00 – 8:30','',0)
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
lineItem(ag,696,'9:00','Draft project notes','Notion  ·  Design tasks',2,'2 hours')

function sub(p,label,y,x=20){txt(p,label,x,y,18,ink,3)}
function copy(p,s,y,x=20,w=350){txt(p,s,x,y,14,gray,1,w,'LEFT',21)}
function act(p,s,y=685,sym=''){pill(p,s,20,y,350,51,pine,white,sym,15,15)}
function setting(p,y,label,detail,key='right',mode='right',n=-1){
 const b=box(p,label,20,y,350,70)
 if(n!==-1){dot(b,5,26,14,tone[n])}else ic(b,key,1,23,22,pine)
 txt(b,label,36,10,16,ink,2);txt(b,detail,36,35,13,gray)
 if(mode==='right')ic(b,'right',329,23,18,gray)
 else if(mode==='on'||mode==='off'){
 const on=mode==='on'
 rect(b,304,22,44,26,on?pine:'CED8D0',13,'Visibility')
 dot(b,on?324:307,25,20,white)
 }else if(mode)txt(b,mode,252,24,13,pine,2,96,'RIGHT')
 rect(b,36,69,314,1)
}
function input(p,label,value,y,k='down'){
 txt(p,label,20,y,13,gray,2)
 const b=box(p,label,20,y+23,350,48,white,12,'CEDBD1')
 txt(b,value,14,13,15,ink,2)
 if(k)ic(b,k,315,15,18,gray)
}
function tab(p,label,sym='close',which=3){head(p,label,sym);nav(p,which)}
function panel(p,y,h,c=white){return box(p,'Panel',20,y,350,h,c,17,line)}
function bar(p,label,time,y,key){
 ic(p,key,20,y+2,19,'966123');txt(p,label,47,y,16,ink,3);txt(p,time,240,y+1,13,gray,1,130,'RIGHT')
}
function habitrow(p,y,name,sub,key,action='Done'){
 const b=panel(p,y,77);art(b,key,12,16,44);txt(b,name,68,15,16,ink,3);txt(b,sub,68,40,13,gray)
 if(action==='Done')pill(b,action,255,17,82,43,pine,white,'check',14)
 else pill(b,action,253,17,84,43,mist,pine,'',14)
}
sectionLabel('02    Connected calendars',1)
const sync=screen('05  /  Calendar sources',0,1);tab(sync,'My calendars','plus',1)
copy(sync,'Choose what appears in your planner.',80)
sub(sync,'Re-Schedule',134)
setting(sync,166,'My habits','Daily and weekly goals','','on',0)
setting(sync,236,'Tasks','One-off plans','','on',0)
sub(sync,'Google Calendar',332)
setting(sync,362,'Work','Studio team  ·  Read only','','on',1)
setting(sync,432,'Personal','Hidden from this view','','off',1)
sub(sync,'Notion',532)
setting(sync,562,'Design tasks','Due date  ·  Read only','','on',2)
act(sync,'Manage connections',679,'settings')
const conn=screen('06  /  Connect a calendar',1,1);tab(conn,'Connections','close',1)
copy(conn,'See meetings and deadlines beside your habits.\nChoose which calendars to include.',84)
const cards=[['Google Calendar','Use a calendar you already have.','Connect Google Calendar'],['Notion','Choose a database with a date property.','Choose a workspace']]
cards.forEach(([s,d,a],i)=>{
 const b=panel(conn,160+195*i,173)
 rect(b,17,18,40,40,light[i+1],13,'Account');ic(b,i?'list':'week',26,27,22,dark[i+1])
 txt(b,s,70,26,18,ink,3);txt(b,d,17,73,14,gray);pill(b,a,17,108,316,47,light[i+1],dark[i+1],'',15)
})
sub(conn,'You control access',578)
copy(conn,'Imported events are read only. They never\nchange your points. Disconnect an account\nto remove its events from this planner.',614)
const ev=screen('07  /  Imported event',2,1);tab(ev,'Event details','close',1)
const meet=panel(ev,94,189,light[1]);source(meet,1,19,20,14)
txt(meet,'Studio check-in',19,56,27,dark[1],3);txt(meet,'Wednesday, December 16',19,106,16,dark[1],2);txt(meet,'9:30 – 10:15 am   ·   45 min',19,136,15,dark[1],1)
setting(ev,306,'Google Meet','Video call','share')
setting(ev,376,'Work calendar','Read only  ·  Synced 2 min ago','week','')
setting(ev,446,'Reminder','10 minutes before','bell')
sub(ev,'Before your next meeting',552)
copy(ev,'You have 45 minutes free until 11:00.',583)
pill(ev,'Plan a habit in this gap',20,620,350,46,mist,pine,'plus',15)
act(ev,'Open in Google Calendar',683)
const conflict=screen('08  /  Schedule conflict',3,1);tab(conflict,'Find a time','close',1)
sub(conflict,'Wednesday, Dec 16',91)
copy(conflict,'Your new walk overlaps a team meeting.',126)
for(let i=0;i<4;i++){txt(conflict,(9+i)+':00',20,184+i*77,13,gray);rect(conflict,70,194+i*77,300,1)}
event(conflict,78,233,146,58,'Studio check-in','9:30 – 10:15',1)
event(conflict,228,241,139,48,'Take a walk','9:40 – 10:10',0)
event(conflict,78,349,288,74,'Review wireframes','11:00 – 12:00  ·  Notion',2)
sub(conflict,'Available times',462)
pill(conflict,'10:15 – 10:45',20,506,168,46,pine,white,'check',14)
pill(conflict,'12:00 – 12:30',200,506,170,46,white,pine,'',14,11,line)
copy(conflict,'Only today’s walk will move. Future walks\nkeep their usual schedule.',579)
act(conflict,'Move walk to 10:15',682)
sectionLabel('03    Daily habits',2)
const valley="<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" viewBox=\"0 0 760 208\" width=\"760\" height=\"208\">\n  <defs>\n    <radialGradient id=\"sky\" cx=\".73\" cy=\".39\" r=\".52\">\n      <stop stop-color=\"#fff4c7\"/>\n      <stop offset=\".58\" stop-color=\"#f8f5de\"/>\n      <stop offset=\"1\" stop-color=\"#f3f5e5\"/>\n    </radialGradient>\n    <linearGradient id=\"sun\" x2=\"0\" y2=\"1\">\n      <stop stop-color=\"#ffca5a\"/><stop offset=\"1\" stop-color=\"#ff9f50\"/>\n    </linearGradient>\n    <linearGradient id=\"field\" x2=\".25\" y2=\"1\">\n      <stop stop-color=\"#c7d88b\"/><stop offset=\"1\" stop-color=\"#78ae76\"/>\n    </linearGradient>\n    <path id=\"fir\" d=\"M0 0l-4 16 1-1-4 10 3-1-6 14 4-2-5 9 2-1-6 10 6-2-3 6 5-2-10 15 7-2-3 5 7-2-13 16 11-2-5 5 12-3v12h3V86l13 3-3-4 8 1-13-16 8 3-3-6 6 2-11-14 6 2-4-7 6 3-10-19 5 2-6-13 3 2-4-10 1 1z\"/>\n    <g id=\"grove\">\n      <use xlink:href=\"#fir\" transform=\"translate(0 10) scale(.25 .37)\"/>\n      <use xlink:href=\"#fir\" transform=\"translate(6 19) scale(.21 .31)\"/>\n      <use xlink:href=\"#fir\" transform=\"translate(11 4) scale(.32 .42)\"/>\n      <use xlink:href=\"#fir\" transform=\"translate(17 12) scale(.27 .38)\"/>\n      <use xlink:href=\"#fir\" transform=\"translate(22 0) scale(.3 .47)\"/>\n      <use xlink:href=\"#fir\" transform=\"translate(29 10) scale(.22 .35)\"/>\n      <use xlink:href=\"#fir\" transform=\"translate(34 16) scale(.32 .36)\"/>\n    </g>\n    <path id=\"bird\" d=\"M0 0q6-.4 8 3.3Q10-1 16-2 11 0 9 5.6l-1.6.2Q5 1.7 0 0\" fill=\"#335849\"/>\n    <g id=\"sprig\">\n      <path fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" d=\"M0 0Q-3-13-13-28\"/>\n      <path fill=\"currentColor\" d=\"M-8-19Q-21-23-17-34q11 5 9 15m1 3q-1-11 5-14 4 8-5 14m3 7q-11 0-15-11Q-7-21-4-9m1 2q0-11 6-13Q7-10-3-7\"/>\n    </g>\n    <g id=\"bloom\">\n      <path d=\"M0 0l1-14\" fill=\"none\" stroke=\"#9bb16d\" stroke-width=\"1.4\"/>\n      <path d=\"M1-13q-6-3-4-6t4 2q1-8 4-4t-4 8\" fill=\"currentColor\"/>\n    </g>\n    <filter id=\"paper\"><feTurbulence baseFrequency=\".68\" numOctaves=\"3\" stitchTiles=\"stitch\"/></filter>\n    <pattern id=\"grain\" width=\"110\" height=\"110\" patternUnits=\"userSpaceOnUse\">\n      <path d=\"M0 0h110v110H0z\" filter=\"url(#paper)\" opacity=\".1\"/>\n    </pattern>\n  </defs>\n\n  <path fill=\"url(#sky)\" d=\"M0 0h760v208H0z\"/>\n  <circle fill=\"#ffe8a8\" opacity=\".43\" cx=\"555\" cy=\"75\" r=\"53\"/>\n  <circle fill=\"url(#sun)\" cx=\"555\" cy=\"75\" r=\"37\"/>\n  <g fill=\"#fffef3\">\n    <path d=\"M377 73q8-3 24-3 10-9 21-5 4-11 23-9 21-29 47-2 13 0 18 8 22-4 27 5 13 0 15 3z\"/>\n    <path d=\"M591 49q6-3 19-3 6-7 18-4 10-16 27-13 15 1 20 12 21-3 27 5l30 2z\"/>\n    <path d=\"M497 80l38-1 6 2-45 1zM566 91q6-4 18-4 6-7 18-4 5-8 21-6l23 13z\"/>\n  </g>\n  <use xlink:href=\"#bird\" transform=\"translate(450 29) rotate(-6) scale(.94)\"/>\n  <use xlink:href=\"#bird\" transform=\"translate(473 20) rotate(12) scale(.68)\"/>\n  <use xlink:href=\"#bird\" transform=\"translate(486 35) rotate(6) scale(.56)\"/>\n  <path fill=\"#c5d7b1\" d=\"M208 182Q384 152 447 103L473 89q4-2 13 3l44 24 30-6 43-25 26-12q8-5 17 0l26 17 43 12 45 4v66L208 194z\"/>\n  <path fill=\"#a4c3a0\" d=\"M405 146l69-36 14-1 21-8 29 9 37 15 26 6 55 27H405z\"/>\n  <path fill=\"#8cb598\" d=\"M495 140q58-19 80-35 15-11 27-10 21-4 47-17l9-6 32-5L760 40v112z\"/>\n  <path fill=\"#79a98c\" d=\"M317 159q57-7 107-29l38-13q17-5 34 1l71 23-98 36z\"/>\n  <g fill=\"#5a977e\">\n    <use xlink:href=\"#grove\" transform=\"translate(548 118) rotate(-15) scale(.47 .37)\"/>\n    <use xlink:href=\"#grove\" transform=\"translate(566 113) rotate(-9) scale(.6 .47)\"/>\n    <use xlink:href=\"#grove\" transform=\"translate(587 104) rotate(-9) scale(.6 .57)\"/>\n    <use xlink:href=\"#grove\" transform=\"translate(606 97) scale(.77 .64)\"/>\n    <path d=\"M518 143q34-7 64-22l36-7q60-37 142-45v86z\"/>\n  </g>\n  <path fill=\"#d6df92\" d=\"M418 152q103-29 251-21l-38 22-155 21z\"/>\n  <path fill=\"#82ac67\" d=\"M542 135q26-7 64-6l76-11-8 32-76 29-73-19 29-9 44-7z\"/>\n  <g fill=\"#397e69\">\n    <use xlink:href=\"#grove\" transform=\"translate(576 115) rotate(-6) scale(.83 .58)\"/>\n    <use xlink:href=\"#grove\" transform=\"translate(604 94) scale(.98 .95)\"/>\n    <use xlink:href=\"#grove\" transform=\"translate(631 83) scale(1.32 1.08)\"/>\n    <use xlink:href=\"#grove\" transform=\"translate(674 67) scale(1.6 1.4)\"/>\n    <path d=\"M549 145q67-15 94-35l117-29v82z\"/>\n  </g>\n  <g fill=\"#337461\">\n    <use xlink:href=\"#grove\" transform=\"translate(409 122) scale(.92 .68)\"/>\n    <use xlink:href=\"#fir\" transform=\"translate(446 101) scale(.45 .53)\"/>\n    <use xlink:href=\"#fir\" transform=\"translate(457 114) scale(-.36 .37)\"/>\n    <use xlink:href=\"#grove\" transform=\"translate(479 125) scale(.75 .49)\"/>\n    <path d=\"M345 160l72-21 50-5 67 12-48 22z\"/>\n  </g>\n  <path fill=\"url(#field)\" d=\"M113 200q203-51 308-58 89-8 170 7l42 42-47 17H113z\"/>\n  <path fill=\"#fcf1bf\" d=\"M515 134c9-3 68-2 34 5s-10 7 17 10c58 7 45 15-17 25s-34 19 20 34h-99c-49-26 16-36 78-43s48-11 5-15-29-8-8-12c32-6-17-5-30-4\"/>\n  <g transform=\"translate(457 125)\">\n    <path fill=\"none\" stroke=\"#fffbed\" stroke-width=\"1.8\" stroke-linecap=\"round\" opacity=\".73\" d=\"M29-6q-1-5-7-7c-13-4-4-7-12-10\"/>\n    <path fill=\"#884635\" d=\"M26-4h5V6h-5z\"/>\n    <path fill=\"#ffe5a5\" d=\"M0 17V5l10-9L20 6v11z\"/>\n    <path fill=\"#f6b361\" d=\"M19 17V6h19v11z\"/>\n    <path fill=\"#cc552b\" d=\"M-3 8L9-5h20L41 8H19L9-2-1 8z\"/>\n    <path fill=\"#fa7e3d\" d=\"M13-4h16l10 10H22z\"/>\n    <path fill=\"#613f32\" d=\"M6 17v-7h5v7zm17-3v-4h4v4zm8 0v-4h4v4zM8 7V4h3v3z\"/>\n  </g>\n  <path fill=\"#649e63\" d=\"M180 203q113-16 210-45t123-8q-21 4-70 21z\"/>\n  <path fill=\"#4c9167\" d=\"M526 188q34-36 234-84v104H620z\"/>\n  <path fill=\"#347e60\" d=\"M582 175q78-28 178-73v106H571z\"/>\n  <g fill=\"#1e614f\">\n    <use xlink:href=\"#fir\" transform=\"translate(619 105) scale(.5 .61)\"/>\n    <use xlink:href=\"#fir\" transform=\"translate(641 75) scale(.77 .88)\"/>\n    <use xlink:href=\"#fir\" transform=\"translate(659 98) scale(-.56 .65)\"/>\n    <use xlink:href=\"#fir\" transform=\"translate(704 57) scale(.8 1.12)\"/>\n    <use xlink:href=\"#fir\" transform=\"translate(745 28) scale(.97 1.23)\"/>\n    <path d=\"M497 208q14-23 54-24 19-19 33-15 10-11 32-8 52-17 144-70v117z\"/>\n  </g>\n  <path fill=\"#448967\" d=\"M0 190q81-13 204-1c96 8 170-19 227-25q54-5 81 1-62 6-73 22-6 7 17 21H0z\"/>\n  <g fill=\"#184e43\">\n    <use xlink:href=\"#fir\" transform=\"translate(677 35) scale(1.12 1.43)\"/>\n    <use xlink:href=\"#fir\" transform=\"translate(722 12) scale(-1.27 1.64)\"/>\n    <path d=\"M559 208q11-17 29-15 8-12 27-11 14-14 35-11 16-29 37-21 36-29 73-28v86z\"/>\n    <path d=\"M0 175c80 0 203 46 315 17q14-15 29-8 15-19 33-3 13-2 20 7 23-3 43 20H0z\"/>\n  </g>\n  <g color=\"#5f9869\">\n    <use xlink:href=\"#sprig\" transform=\"translate(385 208) rotate(-12)\"/>\n    <use xlink:href=\"#sprig\" transform=\"translate(392 212) rotate(60) scale(.84)\"/>\n    <use xlink:href=\"#sprig\" transform=\"translate(633 201) rotate(49)\"/>\n    <use xlink:href=\"#sprig\" transform=\"translate(648 202) rotate(68) scale(.66)\"/>\n    <use xlink:href=\"#sprig\" transform=\"translate(705 203) rotate(-9) scale(1.29)\"/>\n    <use xlink:href=\"#sprig\" transform=\"translate(712 193) rotate(54) scale(.92)\"/>\n  </g>\n  <g color=\"#ffb341\">\n    <use xlink:href=\"#bloom\" transform=\"translate(351 202) rotate(-14)\"/>\n    <use xlink:href=\"#bloom\" transform=\"translate(357 202) rotate(16) scale(.75)\"/>\n    <use xlink:href=\"#bloom\" transform=\"translate(610 207) rotate(16) scale(1.28)\"/>\n    <use xlink:href=\"#bloom\" transform=\"translate(606 203) rotate(-15) scale(.87)\"/>\n    <use xlink:href=\"#bloom\" transform=\"translate(680 190) rotate(-12) scale(1.14)\"/>\n    <use xlink:href=\"#bloom\" transform=\"translate(677 195) rotate(-36)\"/>\n    <use xlink:href=\"#bloom\" transform=\"translate(683 194) rotate(9) scale(.85)\"/>\n  </g>\n  <path fill=\"#123f36\" d=\"M243 208q54-18 79-5 21-12 46-4l34 9zm358 0q70-28 87-11 25-22 46-15l26-10v36z\"/>\n  <path fill=\"#f9e5a8\" d=\"M332 192a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-6 4a1 1 0 1 1-2 0 1 1 0 1 1 2 0m48-6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m175-5a2 2 0 1 1-4 0 2 2 0 1 1 4 0m30-4a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-6 4a1 1 0 1 1-2 0 1 1 0 1 1 2 0m69-16a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-8 4a1 1 0 1 1-2 0 1 1 0 1 1 2 0\"/>\n  <path fill=\"url(#grain)\" d=\"M0 0h760v208H0z\"/>\n</svg>\n"
const home=screen('09  /  Today',0,2)
brand(home,20,23);pill(home,'118 pts',236,21,89,36,mist,pine,'leaf',14,18);ic(home,'bell',347,28,21);nav(home,0)
let hero=box(home,'Morning valley',20,78,350,148,'F3F5E5',17)
svg(hero,valley,-124,0,541,148,'Illustrated valley')
txt(hero,'Wednesday, Dec 16',17,18,14,ink,2);txt(hero,'Today',17,36,38,ink,4);txt(hero,'1 of 2 done',17,90,13,pine,2)
strip(home,243);sub(home,'My plan',340);pill(home,'Energy',260,334,110,36,sand,'76460D','bolt',14)
bar(home,'Anytime','10 min',393,'anytime');habitrow(home,425,'Read a book','Mini  ·  Five pages','read')
bar(home,'Up next','11:00 am',526,'clock')
event(home,20,558,350,58,'Review wireframes','11:00 – 12:00   ·   Notion',2)
bar(home,'Completed','+2 pts',641,'check');habitrow(home,670,'Take a walk','Full  ·  8:00 am','walk','Undo')
const addHabit=screen('10  /  Create habit',1,2);tab(addHabit,'New habit','close',0)
seg(addHabit,['Habit','Task','Limit'],0)
input(addHabit,'Habit name','Take a walk',147,'edit');input(addHabit,'Start date','Wednesday, December 16',233,'week')
sub(addHabit,'Repeat',335);seg(addHabit,['Specific days','Any days this week'],0,370)
names.forEach((s,i)=>{let on=[0,2,4].includes(i);pill(addHabit,s,20+i*51,430,44,44,on?pine:white,on?white:gray,'',12,13,line)})
input(addHabit,'Preferred time','Morning',501);copy(addHabit,'Next up   Dec 16, 18 and 21',601);act(addHabit,'Choose sizes',680,'right')
const detail=screen('11  /  Effort & check-in',2,2);tab(detail,'Read a book','dots',0)
art(detail,'read',20,90,52);txt(detail,'Anytime  ·  Learning',87,94,16,ink,2);txt(detail,'Daily  ·  Wednesday, Dec 16',87,120,14,gray)
sub(detail,'Choose a size',182)
;[['Full','One chapter','25 min'],['Mini','Five pages','10 min'],['Micro','One paragraph','2 min']].forEach(([s,d,m],i)=>{
 let a=panel(detail,222+i*84,72,i===1?light[0]:white)
 txt(a,s,15,11,16,ink,3);txt(a,d,15,36,14,gray);txt(a,m,237,24,14,pine,2)
 if(i===1)ic(a,'check',312,24,22,pine)
})
copy(detail,'Every size earns 2 points.',476)
setting(detail,520,'Move today','Keep other dates unchanged','clock')
setting(detail,590,'Edit repeat days','Change future plans','week')
pill(detail,'Timer',20,685,119,51,mist,pine,'timer',15)
pill(detail,'Done   +2 pts',150,685,220,51,pine,white,'check',15)
const rest=screen('12  /  Planned rest',3,2)
tab(rest,'Rest day','moon',0);strip(rest,94)
const vista=box(rest,'Valley at rest',20,192,350,152,'F3F5E5',16);svg(vista,valley,-183,0,555,152,'Mountain trail')
txt(rest,'Your plan resumes tomorrow.',20,384,23,ink,4)
copy(rest,'Your morning walk still counts. The rest of\ntoday’s habits are excused, and you keep\nyour 2 points.',432)
habitrow(rest,535,'Take a walk','Completed  ·  8:00 am','walk','+2 pts')
act(rest,'Resume today',680)

const illustrations=["<svg aria-hidden=\"true\" viewBox=\"0 0 160 150\" width=\"155\" height=\"145\">\n<ellipse cx=\"80\" cy=\"139\" rx=\"48\" ry=\"6\" fill=\"#aec88f\" opacity=\".6\"/>\n<path d=\"M80 99Q69 50 81 22\" fill=\"none\" stroke=\"#386748\" stroke-width=\"3\"/>\n<g transform=\"translate(76 94) scale(1 1) rotate(-18)\"><path d=\"M0 0Q-5-30-49-36Q-44 1 0 0\" fill=\"#327553\"/><path d=\"M0 0-35-25\" stroke=\"#204a31\" stroke-width=\"1.5\" fill=\"none\"/></g><g transform=\"translate(76 86) scale(-1 1) rotate(-14)\"><path d=\"M0 0Q-5-30-49-36Q-44 1 0 0\" fill=\"#78a54d\"/><path d=\"M0 0-35-25\" stroke=\"#204a31\" stroke-width=\"1.5\" fill=\"none\"/></g><g transform=\"translate(76 78) scale(1 1) rotate(-10)\"><path d=\"M0 0Q-5-30-49-36Q-44 1 0 0\" fill=\"#42885b\"/><path d=\"M0 0-35-25\" stroke=\"#204a31\" stroke-width=\"1.5\" fill=\"none\"/></g><g transform=\"translate(76 70) scale(-1 1) rotate(-6)\"><path d=\"M0 0Q-5-30-49-36Q-44 1 0 0\" fill=\"#9abb54\"/><path d=\"M0 0-35-25\" stroke=\"#204a31\" stroke-width=\"1.5\" fill=\"none\"/></g><g transform=\"translate(78 62) scale(1 1) rotate(-2)\"><path d=\"M0 0Q-5-30-49-36Q-44 1 0 0\" fill=\"#327553\"/><path d=\"M0 0-35-25\" stroke=\"#204a31\" stroke-width=\"1.5\" fill=\"none\"/></g><g transform=\"translate(78 54) scale(-1 1) rotate(2)\"><path d=\"M0 0Q-5-30-49-36Q-44 1 0 0\" fill=\"#78a54d\"/><path d=\"M0 0-35-25\" stroke=\"#204a31\" stroke-width=\"1.5\" fill=\"none\"/></g>\n<path d=\"M48 98h64l-9 36q-23 9-46 0z\" fill=\"#ce6941\"/><path d=\"M48 98h49l-9 39-31-3z\" fill=\"#eb905d\"/><rect x=\"44\" y=\"92\" width=\"72\" height=\"13\" fill=\"#ef9e64\" rx=\"4\"/><path d=\"M65 117q10 10 20 0\" fill=\"none\" stroke=\"#883d27\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>","<svg aria-hidden=\"true\" viewBox=\"0 0 36 36\" width=\"34\" height=\"34\" fill=\"none\" stroke=\"#354632\" stroke-width=\"1.65\" stroke-linecap=\"round\"><circle cx=\"18\" cy=\"18\" r=\"15\" fill=\"#cfdef1\"/><path d=\"M9 16q2 2 5 0m8 0q2 2 5 0m-12 7h6\"/></svg>","<svg aria-hidden=\"true\" viewBox=\"0 0 36 36\" width=\"34\" height=\"34\" fill=\"none\" stroke=\"#354632\" stroke-width=\"1.65\" stroke-linecap=\"round\"><circle cx=\"18\" cy=\"18\" r=\"15\" fill=\"#fce28e\"/><path d=\"M12 14v2m12-2v2m-11 5q5 5 10 0\"/></svg>","<svg aria-hidden=\"true\" viewBox=\"0 0 36 36\" width=\"34\" height=\"34\" fill=\"none\" stroke=\"#354632\" stroke-width=\"1.65\" stroke-linecap=\"round\"><circle cx=\"18\" cy=\"18\" r=\"15\" fill=\"#c5e4a2\"/><path d=\"M10 16q2-5 5 0m6 0q2-5 5 0M12 21q6 10 12 0z\" fill=\"#354632\"/></svg>"]
sectionLabel('04    Flexible planning',3)
const flex=screen('13  /  Weekly target',0,3);tab(flex,'Weekly goal','edit',0)
art(flex,'walk',20,97,52);txt(flex,'Take a walk',86,97,19,ink,3);txt(flex,'Health  ·  Morning',86,124,14,gray)
seg(flex,['Specific days','Any days this week'],1,190)
input(flex,'Weekly target','3 days per week',268)
let target=panel(flex,377,181,mist);txt(target,'2 of 3 walks',18,18,22,ink,3);txt(target,'Dec 14 – 20',229,24,14,gray)
names.forEach((s,i)=>{
 dot(target,19+i*46,70,34,i===0||i===2?pine:white)
 if(i===0||i===2)ic(target,'check',27+i*46,78,18,white)
 txt(target,s,14+i*46,112,12,gray,1,44,'CENTER')
})
copy(flex,'One more walk by Sunday reaches your goal.\nExtra walks stay in your history.',587)
act(flex,'Save goal')
const task=screen('14  /  One-off task',1,3);tab(task,'New task','close',0);seg(task,['Habit','Task','Limit'],1)
input(task,'What needs doing?','Collect my parcel',156,'edit')
input(task,'Date','Thursday, December 17',254,'week')
input(task,'Time window','Afternoon',352)
input(task,'Category','Home',450)
setting(task,543,'Set a reminder','3:30 pm','bell','on');copy(task,'Tasks can move to another day without losing points.',633)
act(task,'Add task')
const lim=screen('15  /  Daily limit',2,3);tab(lim,'Daily limit','edit',0)
const cup=panel(lim,100,301,'FEF1E7')
art(cup,'cup',144,26,62);txt(cup,'Coffee',0,107,23,ink,3,350,'CENTER');txt(cup,'1 of 2 cups',0,143,35,ink,4,350,'CENTER')
pill(cup,'−',56,223,48,46,white,pine,'',20);pill(cup,'Add cup',116,223,178,46,pine,white,'plus',15)
sub(lim,'Ready to confirm?',454);copy(lim,'Confirm your total when you’re done for the\nday. An empty tally won’t count as success.',499)
setting(lim,577,'Daily reminder','8:30 pm','bell','on');act(lim,'Confirm outcome')
const energy=screen('16  /  Energy',3,3);tab(energy,'Energy check-in','close',0)
txt(energy,'How do you feel?',20,113,24,ink,3);copy(energy,'Choose a size for the rest of today.',159)
;['Low','Steady','High'].forEach((s,i)=>{
 let f=box(energy,s,20+i*121,220,108,123,i===1?mist:white,18,i===1?pine:line)
 svg(f,illustrations[i+1],28,16,52,52,'Mood');txt(f,s,0,81,16,ink,2,108,'CENTER')
})
sub(energy,'Suggested for you',406);habitrow(energy,449,'Read a book','Mini  ·  10 minutes','read','Change')
copy(energy,'Every size earns the same points. Your usual\nplan stays in place for tomorrow.',552)
pill(energy,'Skip for now',20,622,350,44,'',pine,'',15);act(energy,'Use Mini today')
sectionLabel('05    Progress & reflection',4)
const prog=screen('17  /  Progress',0,4);tab(prog,'Progress','week',3)
const score=panel(prog,94,145,pine)
txt(score,'Point balance',20,18,14,'D6EAC9',2);txt(score,'118 pts',20,39,40,white,4);txt(score,'+2 today   ·   Started at 100',20,102,14,white)
ic(score,'leaf',261,37,67,'B7D995')
function chart(p,y){
const b=panel(p,y,212)
txt(b,'This week',16,14,18,ink,3);txt(b,'5 of 12 habits   ·   2 Micro',16,42,14,gray)
names.forEach((s,i)=>{
 const x=21+i*46,d=[2,2,1,0,0,0,0][i],a=[2,2,2,2,2,1,1][i]
 rect(b,x,162-a*39,29,a*39,shade,7,'Planned')
 if(d)rect(b,x,162-d*39,29,d*39,tone[0],7,'Done')
 txt(b,s,x-6,173,12,gray,1,41,'CENTER')
})
}
chart(prog,256)
sub(prog,'Recent changes',495)
setting(prog,531,'Take a walk','Today  ·  Full','check','+2 pts')
setting(prog,601,'Read a book','Yesterday  ·  Micro','check','+2 pts')
pill(prog,'View point history',20,689,350,46,mist,pine,'list',15)
const review=screen('18  /  Weekly review',1,4);tab(review,'Weekly review','filter',3)
txt(review,'December 14 – 20',20,88,18,ink,3);ic(review,'left',297,89,21);ic(review,'right',344,89,21)
chart(review,141)
sub(review,'Your patterns',384)
copy(review,'Both Micro check-ins happened on low-energy\ndays. You still earned 4 points.',427)
const recommendation=panel(review,509,215,mist)
txt(recommendation,'Move walks to Night?',17,18,19,ink,3)
copy(recommendation,'You walked after 7 pm on four of your\nlast six walks. Change future walks?',58,17,310)
pill(recommendation,'Move future walks',16,119,318,45,pine,white,'moon',14)
pill(recommendation,'Keep current time',16,168,318,40,'',pine,'',14)
const hist=screen('19  /  Habit history',2,4);tab(hist,'Habit history','export',3)
input(hist,'Habit','Read a book',88);sub(hist,'December 2026',201);ic(hist,'left',297,201);ic(hist,'right',345,201)
names.forEach((d,i)=>txt(hist,d,20+i*50,252,12,gray,2,50,'CENTER'))
for(let i=1;i<=31;i++){
 let j=i>16?5:[4,0,1,3,2,4,3,0,1,1,2,3,4,2,0,2,5][i]
 let a=box(hist,'December '+i,23+(i%7)*50,283+Math.floor(i/7)*50,44,45,[pine,'BBDCB9','E6EFD7','FCE0CB','E6E5FA',shade][j],10,i===16?pine:'')
 txt(a,i,0,4,14,j===0?white:ink,2,44,'CENTER');txt(a,['F','M','μ','×','R','–'][j],0,23,12,j===0?white:ink,2,44,'CENTER')
}
copy(hist,'F  Full       M  Mini       μ  Micro       R  Rest\n×  Missed       –  No entry',565)
act(hist,'Export December as CSV',682,'export')

function gardenScene(p,img,y=83){
 const b=add(p,'IMAGE','Pixel garden · '+img,3,y,384,416,'',0);b.image=img
}
function gardenScreen(p,img,heading,desc,a,b){
 tab(p,'My garden','settings',3);gardenScene(p,img)
 txt(p,heading,20,522,22,ink,3)
 copy(p,desc,563)
 pill(p,a,20,649,203,49,pine,white,'',15,14)
 pill(p,b,233,649,137,49,mist,pine,'',15,14)
 txt(p,'Willowbrook   ·   Week 6',0,720,13,gray,2,390,'CENTER')
}
const garden=screen('20  /  Willowbrook garden',3,4)
gardenScreen(garden,'Pip','Look who’s back!','Pip ate a carrot and left a tiny paw print.\nThis is her third visit to your garden.','Feed Pip','My journal')
sectionLabel('06    Tools & preferences',5)
const timer=screen('21  /  Focus timer',0,5);tab(timer,'Reading timer','dots',0)
art(timer,'read',162,108,66);txt(timer,'Read a book',0,196,23,ink,3,390,'CENTER');txt(timer,'Mini  ·  Five pages',0,234,15,gray,1,390,'CENTER')
dot(timer,80,302,230,'CDE7C3');dot(timer,88,310,214,paper);txt(timer,'06:24',0,365,54,pine,3,390,'CENTER');txt(timer,'of 10 minutes',0,447,15,gray,1,390,'CENTER')
pill(timer,'Pause',20,613,350,47,mist,pine,'timer',15);act(timer,'Finish and check in',682,'check')
const rem=screen('22  /  Reminders',1,5);tab(rem,'Reminders','bell',4)
sub(rem,'Take a walk',92);input(rem,'Preferred reminder','8:00 am',142,'clock')
setting(rem,246,'Adaptive reminders','Use my usual check-in time','clock','on')
input(rem,'Also remind me after','Finish breakfast',345)
sub(rem,'Reminder preview',459)
let msg=panel(rem,500,150)
art(msg,'walk',16,15,46);txt(msg,'Ready for a walk?',77,19,17,ink,3);txt(msg,'Around the block  ·  Mini',77,44,14,gray)
;['Done','Do Micro','Later today'].forEach((s,i)=>pill(msg,s,13+i*109,87,103,43,i===0?pine:mist,i===0?white:pine,'',13))
act(rem,'Save reminders')
const priv=screen('23  /  Private sharing',2,5);tab(priv,'Private sharing','share',4)
copy(priv,'Share a single habit with one friend.',89);input(priv,'Habit','Take a walk',154)
input(priv,'Friend','Sam',249,'share')
sub(priv,'What Sam sees',370)
let preview=panel(priv,418,152,mist)
art(preview,'walk',16,17,47);txt(preview,'Take a walk',76,16,17,ink,3);txt(preview,'2 of 3 walks this week',76,42,14,gray)
pill(preview,'Send encouragement',16,86,318,47,white,pine,'heart',15)
copy(priv,'Your energy, other habits and overall balance\nstay private.',604)
pill(priv,'Revoke access',20,683,350,50,'FFE7DD','95391F','',15)
const prefs=screen('24  /  Preferences',3,5);tab(prefs,'More','settings',4)
;[['My habits','Repeat days, versions and archive','list'],['Connected calendars','Google Calendar and Notion','week'],['Reminders','Time, routines and suggestions','bell'],['Start of day','4:00 am  ·  Local time','clock'],['Health data','Walking workouts  ·  Off','heart'],['Private sharing','One shared habit','share'],['My garden','6 leaves','leaf'],['Calendar history','Monthly view and export','export'],['Rest day','Pause unfinished habits today','moon']].forEach(([s,d,k],i)=>setting(prefs,96+i*71,s,d,k))

sectionLabel('07    Management & history',6)
const library=screen('25  /  My habits',0,6);tab(library,'My habits','plus',4);seg(library,['Active','Archived'],0)
sub(library,'Daily routines',160)
habitrow(library,207,'Read a book','Anytime  ·  Daily','read','Edit')
habitrow(library,296,'Take a walk','Morning  ·  M W F','walk','Edit')
sub(library,'Flexible goals',418)
habitrow(library,464,'Water the plants','2 of 3 days this week','plant','Edit')
copy(library,'Archiving a habit keeps your past check-ins\nand stops future reminders.',585)
act(library,'Add a habit',683,'plus')
const boundary=screen('26  /  Day boundary',1,6);tab(boundary,'Start of day','close',4)
sub(boundary,'When does your day end?',112);copy(boundary,'Late shifts can run past midnight. Choose\nthe time your planner switches to tomorrow.',163)
input(boundary,'Local time','4:00 am',265,'clock')
const ex=panel(boundary,388,184,mist)
txt(ex,'Tuesday at 1:00 am',19,20,19,ink,3);copy(ex,'A walk at this time still counts toward\nMonday. Tuesday begins at 4:00 am.',65,19,312)
rect(ex,19,138,312,5,'BCD7BA',2);rect(ex,19,138,210,5,pine,2);dot(ex,217,133,15,pine)
copy(boundary,'Changes take effect after this habit day ends.\nPrevious dates stay the same.',600)
act(boundary,'Save day boundary')
const health=screen('27  /  Health permissions',2,6);tab(health,'Health data','heart',4)
art(health,'walk',20,95,61);sub(health,'Walking workouts',188);copy(health,'Match a recorded walk to your planned habit.\nYou can still check in manually.',233)
setting(health,329,'Automatic check-ins','Allow walking workouts only','heart','on')
setting(health,399,'Match to habit','Take a walk','list')
const sample=panel(health,502,131,mist);txt(sample,'Already checked in',15,14,17,ink,3);copy(sample,'Your 8:00 am walk was counted once.\nThe workout added no extra points.',56,15,318)
pill(health,'Disconnect health data',20,682,350,51,'FFE7DD','95391F','',15)
const ledger=screen('28  /  Point history',3,6);tab(ledger,'Point history','filter',3)
txt(ledger,'118 points',20,92,33,pine,3);copy(ledger,'Full, Mini and Micro earn the same credit.',152)
;[['Take a walk','Today  ·  Full','check','+2 pts'],['Read a book','Dec 15  ·  Micro','check','+2 pts'],['Water the plants','Dec 15  ·  Mini','check','+2 pts'],['Take a walk','Dec 14  ·  Full','check','+2 pts'],['Read a book','Dec 14  ·  Full','check','+2 pts'],['Weekly shortfall','Dec 13  ·  2 of 3 walks','week','−1 pt'],['Rest day','Dec 12  ·  No deduction','moon','0 pts']].forEach(([s,d,k,m],i)=>setting(ledger,204+i*70,s,d,k,m))
txt(ledger,'Starting balance   ·   100 points',20,718,14,gray)
function desktop(index,row,mode){
 const p=screen(index+'  /  Desktop '+mode,0,row,1552,856,white)
 const rail=box(p,'Calendar sidebar',0,0,264,856,paper)
 brand(rail,23,25)
 pill(rail,'New plan',20,94,224,48,pine,white,'plus',16,14)
 txt(rail,'December 2026',22,184,17,ink,3);ic(rail,'left',186,186,17);ic(rail,'right',224,186,17)
 calendar(rail,19,229,226,32,true)
 rect(rail,20,433,224,1);txt(rail,'My calendars',22,464,18,ink,3);ic(rail,'filter',220,465,18)
 ;['Re-Schedule','Work · Google','Design · Notion'].forEach((s,i)=>{
 rect(rail,22,515+i*43,19,19,tone[i],5);ic(rail,'check',24,517+i*43,15,white);txt(rail,s,54,514+i*43,15,ink,2)
 })
 ic(rail,'plus',21,660,20,pine);txt(rail,'Connect calendar',54,660,15,pine,2)
 rect(rail,20,759,224,1);ic(rail,'settings',23,793,21);txt(rail,'Calendar settings',54,793,15,ink,2)
 rect(p,264,0,1,856)
 txt(p,'December 2026',299,23,31,ink,4)
 pill(p,'Today',568,24,84,40,white,ink,'',14,10,line);ic(p,'left',670,33,21);ic(p,'right',714,33,21)
 seg(p,['Month','Week','Day','Agenda'],mode==='week'?1:0,23,1096,354)
 ic(p,'bell',1491,33,23)
 rect(p,265,88,1287,1)
 return p
}
sectionLabel('08    Desktop calendar   /   Week',7)
const wide=desktop('29',7,'week')
const colW=170
txt(wide,'IST',287,123,13,gray,2)
txt(wide,'Anytime',279,179,13,gray,2)
rect(wide,265,163,1287,1)
names.forEach((n,i)=>{
 let x=348+i*colW
 if(i===2)rect(wide,x,89,colW,767,'F4F9F2',0,'Today')
 txt(wide,n,x,99,13,gray,2,colW,'CENTER');if(i===2)dot(wide,x+66,119,38,pine)
 txt(wide,14+i,x,124,20,i===2?white:ink,3,colW,'CENTER');rect(wide,x,163,1,693)
 if([0,2,5].includes(i))pill(wide,'Read a book',x+7,173,colW-14,30,light[0],pine,'anytime',13,7)
})
for(let i=0;i<=10;i++){
 let y=217+i*60
 txt(wide,(8+i)+':00',277,y-9,13,gray,1,54,'RIGHT');rect(wide,344,y,1194,1)
}
;[[0,0,2,1,'Weekly planning','8:00 – 10:00'],[0,5,1,0,'Take a walk','1:00 – 2:00 pm'],[1,2,2,2,'Write brief','10:00 – noon'],[1,6,2,1,'Client call','2:00 – 4:00 pm'],[2,0,.5,0,'Walk · 30 min',''],[2,1.5,.75,1,'Studio check-in','9:30 – 10:15'],[2,3,1,2,'Review wireframes','11:00 – noon'],[3,0,2,1,'Team workshop','8:00 – 10:00'],[3,4,1,0,'Read a book','12:00 – 1:00 pm'],[4,1,2,2,'Draft project notes','9:00 – 11:00'],[4,6,1,1,'Design review','2:00 – 3:00 pm'],[5,3,2,0,'Hike','11:00 – 1:00 pm'],[6,5,1,0,'Take a walk','1:00 – 2:00 pm']].forEach(([i,j,d,n,s,t])=>event(wide,353+i*colW,219+j*60,160,d*60-3,s,t,n))
rect(wide,343,377,1194,1.2,'BD4E3C');dot(wide,684,373,9,'BD4E3C');txt(wide,'10:40',294,368,13,'A03929',3)
sectionLabel('09    Desktop calendar   /   Month',8)
const full=desktop('30',8,'month')
const planned={14:[[0,'Read a book'],[1,'Weekly planning'],[0,'Take a walk']],15:[[2,'Write brief'],[1,'Client call']],16:[[0,'8:00   Take a walk'],[1,'9:30   Studio check-in'],[2,'11:00   Wireframes'],[0,'Read a book']],17:[[1,'Team workshop'],[0,'Read a book']],18:[[2,'Draft project notes'],[1,'Design review']],19:[[0,'Read a book'],[0,'Hike']],20:[[0,'Take a walk']]}
names.forEach((d,i)=>txt(full,d,265+i*183,104,14,gray,2,183,'CENTER'))
for(let i=0;i<35;i++){
 let d=i===0?30:i>31?i-31:i,dim=i===0||i>31,sel=i===16
 const a=box(full,'Day '+d,265+i%7*183,139+Math.floor(i/7)*143,183,143,sel?'F5FAF1':white)
 rect(a,0,0,183,1);rect(a,0,0,1,143);if(sel)dot(a,7,7,29,pine)
 txt(a,d,6,11,15,sel?white:dim?'91988F':ink,2,31,'CENTER')
 let plans=dim||[5,6,13,27,28].includes(i)?[]:planned[i]||(i%4===0?[[1,'Team call'],[2,'Update roadmap']]:i%3===0?[[0,'Read a book'],[1,'Studio check-in']]:[[i%3,['Take a walk','Team workshop','Project brief'][i%3]]])
 plans.slice(0,3).forEach(([n,s],j)=>{let b=box(a,s,8,41+j*26,167,23,light[n],5);txt(b,s,8,3,12,dark[n],2)})
 if(plans.length>3)txt(a,'+1 more',14,119,12,gray,2)
}

sectionLabel('10    Willowbrook   /   Growth & recovery',9)
gardenScreen(screen('31  /  Planting',0,9),'Sprouts','Your first shoots','Your morning walk watered the carrots.\nThe apple tree has its first blossoms.','Choose a new seed','My journal')
gardenScreen(screen('32  /  Harvest',1,9),'Harvest','The pumpkins are ready','Save a pumpkin for seeds or share one\nwith the animals by the orchard.','Harvest pumpkins','Save for Pip')
gardenScreen(screen('33  /  Wilting',2,9),'Wilt','One tomato needs water','The leaves are curling. A Micro check-in\nis enough to water this bed.','Choose a Micro habit','Use rainwater')
gardenScreen(screen('34  /  Replanting',3,9),'Rain','A space for new growth','One tomato plant died. Its compost is ready\nfor a new seed. Your trees are still here.','Plant a tomato','Pick a seed')
sectionLabel('11    Willowbrook   /   Wildlife & memories',10)
gardenScreen(screen('35  /  Friendly visitor',0,10),'Pip','Pip found the carrots','Leave a snack near the fence and she’ll\ncome back without digging up your crops.','Leave a carrot','Fence the bed')
gardenScreen(screen('36  /  A fresh start',1,10),'Return','Welcome back, Maya','A new tomato has grown where you planted\nthe seed. Your orchard is in bloom.','Save this memory','View garden')
const journal=screen('37  /  Garden journal',2,10);tab(journal,'Garden journal','edit',3)
txt(journal,'Willowbrook',20,91,21,ink,3);copy(journal,'6 weeks together   ·   3 visits from Pip',129)
;[['Pip came back','Dec 16   ·   One carrot shared','Pip'],['Our first pumpkin','Dec 12   ·   Saved two seeds','Harvest'],['Apple blossoms','Dec 2   ·   A new tree','Sprouts'],['The rain came','Nov 23   ·   Replanted tomatoes','Rain']].forEach(([s,d,img],i)=>{
 let f=panel(journal,184+i*121,108);let b=add(f,'IMAGE','Memory',9,9,83,90,'',11);b.image=img
 txt(f,s,108,24,17,ink,3);txt(f,d,108,57,13,gray)
})
pill(journal,'Rename garden',20,689,350,45,mist,pine,'edit',15)
const care=screen('38  /  Garden care',3,10);tab(care,'Garden care','close',3)
sub(care,'What grows with you',94)
copy(care,'Full, Mini and Micro each give one watering.\nTrees, visitors and memories stay with you.',138)
setting(care,216,'Wildlife visits','Pip and friends may visit','heart','on')
setting(care,293,'Protect crops','Visitors eat from a feeder instead','leaf','off')
setting(care,370,'Gentle mode','Plants can wilt but won’t die','sun','off')
setting(care,447,'Reduced motion','Follow device settings','settings','on')
const restCare=panel(care,563,149,mist);ic(restCare,'moon',17,17,23);txt(restCare,'Rest days protect the garden',52,18,17,ink,3)
copy(restCare,'Growth pauses while you rest. Crops stay\nsafe, and no extra check-ins are needed\nwhen you come back.',56,18,316)

import fs from 'node:fs';fs.writeFileSync('tools/design/boards.json',JSON.stringify(page.children));console.log(boards.length)
