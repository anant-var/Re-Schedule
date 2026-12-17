export const windows=['Morning','Afternoon','Night','Anytime']
export const sizes=['Full','Mini','Micro']
export const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
export const energy=['Low','Steady','High']
export const date=k=>new Date(k+'T12:00:00')
export function iso(d){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function shift(k,n){
 const d=date(k)
 d.setDate(d.getDate()+n)
 return iso(d)
}
export const weekday=k=>(date(k).getDay()+6)%7
export const monday=k=>shift(k,-weekday(k))
export const fmt=(k,options={month:'short',day:'numeric'})=>date(k).toLocaleDateString('en-US',options)
export const range=(k,n)=>Array.from({length:n},(_,i)=>shift(k,i))
export const week=k=>range(monday(k),7)
export const now=(boundary=0)=>{
 const d=new Date()
 return shift(iso(d),d.getHours()<boundary?-1:0)
}
export const key='rs-preview-1'
export function seed(){
 const k=now(),start=shift(monday(k),-35)
 const habits=[
  {name:'Take a walk',art:'walk',category:'Health',versions:['30 minutes outdoors','Around the block','To the end of the street'],mins:[30,10,3],reminder:'08:30',adaptive:true},
  {name:'Water the plants',art:'plant',category:'Home',versions:['All balcony plants','Just the herbs','One pot'],mins:[10,5,1],mode:'flex',target:3,after:'0'},
  {name:'Read a book',art:'read',category:'Learning',window:'Afternoon',versions:['One chapter','Five pages','One paragraph'],mins:[25,10,2],size:1},
  {name:'Collect my parcel',art:'box',category:'Home',window:'Anytime',type:'Task',mode:'once',start:k},
  {name:'Write in my journal',art:'write',category:'Personal',window:'Night',versions:['One page','Three lines','One word'],mins:[10,4,1]},
  {name:'Morning stretch',art:'leaf',category:'Health',versions:['Stretch for 10 minutes','Touch my toes','Roll my shoulders'],mins:[10,3,1]},
  {name:'Coffee',art:'cup',type:'Limit',category:'Health',max:2,unit:'cups',window:'Anytime',start:k},
 ].map((h,i)=>({id:String(i),start,type:'Habit',mode:'daily',window:'Morning',size:0,days:[],...h}))
 const records={},rest={},moods={}
 for(let d=start;d<k;d=shift(d,1)){
   let i=weekday(d)
   if(i===6){rest[d]=true;continue}
   moods[d]=energy[i%3]
   records[d]={}
   for(const h of habits){
     if(h.start>d||h.type!=='Habit'||(h.mode==='flex'&&![1,3,5].includes(i)))continue
     if((Number(d.slice(-2))+Number(h.id))%4===0)continue
     records[d][h.id]={done:true,size:i%3===0?2:i%3===1?1:0,time:h.id==='0'?'19:20':'08:45'}
   }
 }
 records[k]={5:{done:true,size:0,time:'07:50'}}
 return {habits,records,moods,rest,start,boundary:0,share:{},focus:{},alerts:true,health:false,garden:true,snooze:{}}
}
function load(){
 try{return JSON.parse(localStorage.getItem(key))||seed()}catch{return seed()}
}
export const db=load()
if(db.nextBoundary!==undefined&&now(db.boundary)>db.changed&&now(db.nextBoundary)>db.changed){
 db.boundary=db.nextBoundary
 delete db.nextBoundary
}
export const today=now(db.boundary)
try{localStorage.setItem(key,JSON.stringify(db))}catch{/* The session still works in memory. */}
export const entry=(k,id)=>db.records[k]?.[id]||{}
export function update(id,change,k=today){
 db.records[k]??={}
 db.records[k][id]={...entry(k,id),...change}
}
export function scheduled(h,k){
 return k>=h.start&&(!h.end||k<h.end)&&(h.mode==='once'?h.start===k:h.mode==='days'?h.days.includes(weekday(k)):true)
}
export function goal(h,k){
 const dates=week(k).filter(d=>scheduled(h,d)&&(!db.rest[d]||entry(d,h.id).done))
 const done=dates.filter(d=>entry(d,h.id).done)
 return {target:Math.min(dates.length,h.target),count:done.length,done}
}
export const habit=id=>db.habits.find(h=>h.id===id)
export function list(k){
 return db.habits.filter(h=>scheduled(h,k)||entry(k,h.id).done).map(h=>{
 const r=entry(k,h.id)
 const size=r.size??h.size
 return {...h,...r,size,minutes:h.mins?.[size],reward:h.type==='Task'?0:h.mode==='flex'&&goal(h,k).done.filter(d=>d<k).length>=goal(h,k).target?0:2}
 })
}
export function ledger(){
 let balance=100
 const changes=[]
 function log(k,label,delta){
   delta=Math.max(-balance,delta)
   balance+=delta
   changes.unshift({k,label,delta,balance})
 }
 log(db.start,'Starting balance',0)
 for(let k=db.start;k<=today;k=shift(k,1)){
  const rows=list(k)
  for(const h of rows)if(h.done&&h.reward)log(k,h.name+' · '+(h.type==='Limit'?'Confirmed':sizes[h.size]),h.reward)
  if(k===today)break
  for(const h of rows)if(!h.done&&h.type!=='Task'&&h.mode!=='flex'&&!db.rest[k])log(k,h.name+' · Unfinished',-1)
  if(weekday(k)===6)for(const h of db.habits.filter(h=>h.mode==='flex')){
    const {target,count}=goal(h,k)
    if(count<target)log(k,h.name+' · Weekly shortfall',count-target)
  }
 }
 return {balance,changes}
}
export function total(k){
 const dates=week(k),rows=dates.flatMap(d=>list(d).filter(h=>h.type!=='Task'&&(!db.rest[d]||h.done)))
 const planned=rows.filter(h=>h.mode!=='flex').length+db.habits.filter(h=>h.mode==='flex').reduce((n,h)=>n+goal(h,k).target,0)
 const completed=rows.filter(h=>h.done&&h.reward)
 return {planned,count:completed.length,micro:completed.filter(h=>h.size===2).length}
}
export function status(h,k){
 const r=entry(k,h.id)
 if(r.done)return h.type==='Habit'?sizes[r.size]:'Done'
 if(!scheduled(h,k))return 'Unscheduled'
 if(db.rest[k])return 'Rest'
 if(k<today)return h.mode==='flex'?'Flexible':h.type==='Task'?'Unfinished':'Missed'
 return r.skipped?'Skipped':k===today?'Open':'Planned'
}
