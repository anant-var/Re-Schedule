import {icon,badge,face,tree} from './art.js'
import {windows,sizes,days,energy,date,iso,shift,weekday,monday,fmt,range,week,key,db,today,entry,update,scheduled,goal,habit,list,ledger,total,status} from './model.js'

const $=s=>document.querySelector(s)
const dialog=$('dialog')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(act,body,cls='',label='')=>`<button type="button" data-do="${esc(act)}" class="${cls}" ${label?'aria-label="'+esc(label)+'"':''}>${body}</button>`
const ib=(act,i,label)=>btn(act,icon(i),'square',label)
const link=(page,text,i)=>`<a href="#${page}" class="link">${i?icon(i):''}${text}</a>`
const primary=(act,text,i)=>btn(act,(i?icon(i):'')+text,'primary wide')
const row=(act,i,name,desc='')=>btn(act,`${typeof i==='string'&&i.startsWith('<')?i:icon(i)}<span>${esc(name)}${desc?' <small>'+esc(desc)+'</small>':''}</span>${icon('right',17)}`,'row')
const section=(title,content,action='')=>`<section><div class="line"><h2>${title}</h2>${action}</div>${content}</section>`
const card=content=>`<div class="panel">${content}</div>`
const note=text=>`<p class="note">${text}</p>`
const title=(name,desc='',back='')=>`${back?link(back,labels[back],'left'):''}<h1>${name}</h1>${desc?'<p>'+desc+'</p>':''}`
const labels={today:'Today',week:'Week',progress:'Progress',more:'More',habits:'My habits',history:'Calendar history',points:'Point history',garden:'My garden',sharing:'Private sharing',settings:'Settings',review:'Weekly review',reminders:'Reminders',health:'Health data',screens:'Screen guide'}
const tabs=['today','week','progress','more']
const symbols={habits:'list',history:'week',points:'points',garden:'leaf',sharing:'share',review:'progress',reminders:'bell',health:'heart'}
const categories=['Health','Learning','Home','Personal','Work','Other']
const windowArt=['morning','sun','moon','anytime']
const sorted=['Morning','Afternoon','Anytime','Night']
let page='today',day=today,anchor=today,month=today,filter='All',historyId='0',timer,toastTimer
let score=ledger()
const active=()=>db.habits.filter(h=>!h.end||h.end>today)
const sign=n=>n>0?'+'+n:n===0?'0':'−'+Math.abs(n)
const long=k=>fmt(k,{weekday:'long',month:'long',day:'numeric'})
const effort=rows=>{
 const mins=rows.reduce((n,h)=>n+(h.minutes||0),0),unknown=rows.filter(h=>!h.minutes).length
 return [mins?mins+' min':'',unknown?unknown+' untimed':''].filter(Boolean).join(' + ')
}
function toast(message){
 clearTimeout(toastTimer)
 $('#toast').textContent=message
 toastTimer=setTimeout(()=>$('#toast').textContent='',3200)
}
function close(){dialog.close();clearInterval(timer)}
function sheet(name,body){
 clearInterval(timer)
 dialog.innerHTML=`<div class="line"><h2 id="title">${esc(name)}</h2>${ib('close','close','Close')}</div>${body}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 dialog.querySelector('button').focus({preventScroll:true})
}
function save(message='Saved'){
 close()
 const previous=document.activeElement?.dataset?.do
 score=ledger()
 render()
 if(previous)document.querySelector('[data-do="'+CSS.escape(previous)+'"]')?.focus({preventScroll:true})
 try{localStorage.setItem(key,JSON.stringify(db));toast(message)}
 catch{sheet('Changes kept in this tab',note('Browser storage is unavailable. Your changes are still here. Allow storage and try again.')+primary('retry','Retry'))}
}
function go(p){
 close()
 if(p==='today'){day=today;filter='All'}
 if(location.hash==='#'+p)route()
 else location.hash=p
}
function route(){
 close()
 const hash=location.hash.slice(1)
 page=Object.hasOwn(labels,hash)?hash:'today'
 render()
 window.scrollTo(0,0)
 $('main').focus({preventScroll:true})
}
function navigation(){
 const current=tabs.includes(page)?page:['history','points','garden','review'].includes(page)?'progress':'more'
 const tab=p=>`<a href="#${p}" ${current===p?'aria-current="page"':''}>${icon(p,22)}${labels[p]}</a>`
 const add=btn('add',icon('plus',25)+'<span>Add new</span>','primary add','Add new')
 $('header').innerHTML=`<div class="bar"><a class="brand" href="#today"><img src="mark.svg" alt="" width="36" height="36">Re-Schedule</a><div class="tabs">${tabs.map(tab).join('')}</div><div class="actions">${btn('go:points',icon('leaf',18)+score.balance+' pts','score')}${ib('go:reminders','bell','Reminders')}${add}</div></div>`
 $('nav').innerHTML=tab('today')+tab('week')+add+tab('progress')+tab('more')
}
function strip(k){
 return `<div class="strip">${week(k).map((d,i)=>{
 const rows=list(d)
 return `<button data-do="day:${d}" aria-label="${long(d)}${d===today?', today':''}" aria-pressed="${d===k}" class="${d===today?'current':''}"><span>${days[i]}</span><b>${date(d).getDate()}</b><i class="${db.rest[d]?'rest':rows.some(h=>h.done)?'checked':rows.length?'due':''}"></i></button>`
 }).join('')}</div>`
}
function energyView(){
 const mood=db.moods[today]
 return `<div class="faces">${energy.map((e,i)=>btn('mood:'+e,face(i)+e,mood===e?'selected':'')).join('')}</div>${mood?note('Try '+['Micro','Mini','Full'][energy.indexOf(mood)]+' today. You can change any size.')+btn('apply','Use suggested sizes','link'):''}`
}
function bars(k){
 return `<div class="chart">${week(k).map((d,i)=>{
 const rows=list(d).filter(h=>h.type!=='Task'&&(!db.rest[d]||h.done)),n=rows.filter(h=>h.done).length
 return `<button data-do="day:${d}" aria-label="${long(d)}, ${n} completed"><span>${n}</span><i style="height:${Math.max(6,rows.length*13)}px"><b style="height:${n/(rows.length||1)*100}%"></b></i>${days[i][0]}</button>`
 }).join('')}</div>`
}
function leaves(){
 let n=0
 for(let k=db.start;k<=today;k=shift(k,7))if(total(k).count)n++
 return n
}
function gardenLink(){
 return btn('go:garden',`<span><strong>My garden</strong><small>${leaves()} leaves grown</small><span class="link">Visit garden ${icon('right',15)}</span></span>${tree(leaves())}`,'garden')
}
function rail(){
 const t=total(today)
 return `<div class="panel pad"><h2>How’s your energy?</h2>${energyView()}</div>
 <div class="panel pad"><div class="line"><h2>This week</h2>${ib('go:review','right','Weekly review')}</div><p>${t.count} of ${t.planned} habits completed</p>${bars(today)}${link('progress','View progress','progress')}</div>${db.garden&&page!=='garden'?gardenLink():''}${btn('rest',icon('moon')+(db.rest[today]?'Resume today':'Take a rest day'),'wide quiet')}`
}
function item(h,k){
 const current=k===today
 const detail=h.type==='Task'?'Task · '+h.category:h.type==='Limit'?`${h.tally||0} of ${h.max} ${esc(h.unit)}`:`${sizes[h.size]}${h.minutes?' · '+h.minutes+' min':''}${h.mode==='flex'?' · '+goal(h,k).count+'/'+goal(h,k).target+' this week':''}`
 const state=status(h,k)
 const done=h.done?current?btn('undo:'+h.id,icon('undo',17)+'Undo','quiet','Undo '+h.name):'<small>Done</small>':
 !current?`<small>${state}</small>`:h.skipped?btn('unskip:'+h.id,'Reopen','quiet'):h.type==='Limit'?btn('detail:'+h.id,'Tally','done'):btn('done:'+h.id,icon('check',17)+'Done','done','Done · '+h.name)
 return `<div class="item ${h.done?'finished':''}">${btn('detail:'+h.id+':'+k,badge(h.art)+`<span>${esc(h.name)}<small>${h.done&&h.reward?'+2 pts · ':''}${detail} ${current&&!h.done?icon('down',13):''}</small></span>`,'mainitem')}${done}</div>`
}
function dayPage(){
 const isToday=day===today,all=list(day),done=all.filter(h=>h.done)
 const rows=all.filter(h=>filter==='All'||h.category===filter)
 const rest=db.rest[day]
 const open=rows.filter(h=>!h.done&&!h.skipped&&!rest)
 const focus=open.find(h=>h.id===db.focus[day])
 const mood=db.moods[today]
 const count=rest?'Rest day':all.length?`${done.length} of ${all.length} done`:'No plans yet'
 const hero=`<div class="hero"><div>${isToday?long(day):fmt(day,{month:'long',day:'numeric',year:'numeric'})}</div><h1>${isToday?'Today':days[weekday(day)]}</h1><div class="meter"><progress value="${done.length}" max="${all.length||1}"></progress>${count}</div></div>`
 let content=hero+strip(day)
 content+=`<div class="line plan"><h2>${isToday?'My plan':fmt(day,{weekday:'long'})}</h2><div class="actions">${isToday?btn('energy',mood?face(energy.indexOf(mood)):icon('bolt',17), 'energy square', 'Energy check-in'):btn('go:today','Today','link')}${btn('filter',icon('filter',17)+esc(filter),'filter')}${ib('options','dots','Plan options')}</div></div>`
 const group=(name,symbol,items)=>items.length?`<div class="group"><h3>${icon(symbol,18)}${name}<small>${effort(items)}</small></h3>${card(items.map(h=>item(h,day)).join(''))}</div>`:''
 if(rest){
 let resume=range(shift(day,1),60).find(k=>!db.rest[k]&&list(k).length)
 content+=card(`<div class="pad"><h2>Taking a rest</h2>${note((resume?'Your plan resumes '+long(resume)+'. ':'')+'Completed habits keep their points.')}${isToday?primary('rest','Resume today'):''}</div>`)
 }else{
 if(focus)content+=group('Today’s focus','focus',[focus])
 for(const w of sorted)content+=group(w,windowArt[windows.indexOf(w)],open.filter(h=>h.window===w&&h!==focus))
 if(!open.length)content+=note(!rows.length?(filter==='All'?'Nothing planned. Add a habit to get started.':'No plans in this category.'):'No open items left.')
 const skipped=rows.filter(h=>h.skipped&&!h.done)
 if(skipped.length)content+=section('Skipped',card(skipped.map(h=>item(h,day)).join('')))
 }
 const completed=rows.filter(h=>h.done)
 if(completed.length)content+=section('Completed · '+completed.length,card(completed.map(h=>item(h,day)).join('')))
 if(day>=today)content+=btn('new:Habit',icon('plus')+'Add a habit','wide quiet')
 return content
}
const pager=(caption,act)=>`<div class="line pager">${ib(act+':-1','left','Previous')}<strong>${caption}</strong>${ib(act+':1','right','Next')}</div>`
function weekPage(){
 const dates=week(anchor)
 return title('Week','Pick a day to see your plan.')+pager(fmt(dates[0])+' – '+fmt(dates[6],{month:'short',day:'numeric',year:'numeric'}),'week')+card(dates.map((d,i)=>{
 const rows=list(d)
 return btn('day:'+d,`<span class="weekday">${days[i]}<b>${date(d).getDate()}</b></span><span>${db.rest[d]?'Rest day':rows.length?rows.map(h=>esc(h.name)).join(' · '):'Open day'}<small>${rows.filter(h=>h.done).length} done ${db.rest[d]?'':effort(rows.filter(h=>!h.done))?' · '+effort(rows.filter(h=>!h.done)):''}</small></span>${icon('right',17)}`,'row weekrow '+(d===today?'selected':''))
 }).join(''))+section('Flexible targets',card(active().filter(h=>h.mode==='flex').map(h=>row('detail:'+h.id,badge(h.art),h.name,goal(h,anchor).count+' of '+goal(h,anchor).target+' this week')).join('')||note('No weekly goals.')))+btn('new:Habit',icon('plus')+'Add a habit','quiet wide')
}
const historyRows=n=>card(score.changes.slice(0,n).map(c=>`<div class="row"><span>${esc(c.label)}<small>${fmt(c.k)} · Balance ${c.balance}</small></span><b class="${c.delta<0?'danger':'gain'}">${sign(c.delta)}</b></div>`).join(''))
function progress(){
 const t=total(today)
 return title('Progress')+`<div class="hero balance"><div>Point balance</div><h1>${score.balance} pts</h1>${btn('rules','How points work '+icon('right',14),'link')}</div>`+section('This week',card(`<div class="pad"><p>${t.count} of ${t.planned} habits completed · ${t.micro} Micro</p>${bars(today)}</div>`),link('review','Review','right'))+section('Recent changes',historyRows(4),link('points','See all'))+section('Explore',card(row('go:history','week','Calendar history','View a month or export records')+row('go:garden','leaf','My garden',leaves()+' leaves grown')))+btn('go:today','Back to today','primary wide')
}
function calendar(){
 const h=habit(historyId),first=month.slice(0,8)+'01'
 const codes={Full:'F',Mini:'M',Micro:'μ',Missed:'×',Rest:'R',Unscheduled:'–',Flexible:'~',Open:'○',Planned:'○',Done:'✓',Skipped:'S',Unfinished:'×'}
 const listDays=range(first,31).filter(k=>k.slice(0,7)===first.slice(0,7))
 return title('Calendar history','','progress')+select('historyId','Habit',db.habits.map(h=>[h.id,h.name+(h.end?' (past schedule)':'')]),historyId)+pager(fmt(month,{month:'long',year:'numeric'}),'month')+card(`<div class="calendar">${days.map(d=>'<small>'+d+'</small>').join('')}${'<i></i>'.repeat(weekday(first))}${listDays.map(k=>{
 const s=status(h,k)
 return btn('detail:'+h.id+':'+k,date(k).getDate()+'<b>'+codes[s]+'</b>',s,long(k)+', '+s)
 }).join('')}</div>`)+note('F Full · M Mini · μ Micro · ✓ Done · R Rest · × Missed or unfinished · – Unscheduled · ~ Flexible · ○ Planned · S Skipped')+primary('export','Export month as CSV','export')
}
function review(){
 const stats=total(anchor),dates=week(anchor)
 const lows=dates.filter(d=>db.moods[d]==='Low').flatMap(d=>list(d).filter(h=>h.done&&h.size===2))
 return title('Weekly review','','progress')+pager(fmt(dates[0])+' – '+fmt(dates[6]),'week')+card(`<div class="pad"><h2>${stats.count} of ${stats.planned} completed</h2>${bars(anchor)}${note(stats.micro+' Micro check-ins, including '+lows.length+' on low-energy days.')}</div>`)+section('Flexible goals',card(db.habits.filter(h=>h.mode==='flex'&&goal(h,anchor).target).map(h=>{
 const g=goal(h,anchor)
 return row('detail:'+h.id,badge(h.art),h.name,g.count+' of '+g.target+' · '+Math.max(0,g.target-g.count)+(dates[6]<today?' short at close':' remaining'))
 }).join('')||note('No flexible goals this week.')))+timing()+primary('go:today','See today’s plan')
}
function timing(){
 const h=habit('0')
 const n=range(shift(today,-7),7).filter(d=>entry(d,'0').time?.startsWith('19')).length
 return h&&!h.end&&h.window!=='Night'&&n>=2&&!db.keep?section('Timing pattern',card(`<div class="pad"><p>${n} walks after 7 pm in the past seven days. Move future walks to Night?</p>${primary('night','Move future walks')+btn('keep','Keep current time','wide quiet')}</div>`)):''
}
function more(){
 return title('More')+section('Plan',card(row('go:habits','list','My habits','Edit schedules, limits and archived habits')+row('go:reminders','bell','Reminders')+row('energy','bolt','Energy check-in',db.moods[today]||'Optional')+row('rest','moon',db.rest[today]?'Resume today':'Take a rest day')))+section('Reflect',card(row('go:review','progress','Weekly review')+row('go:history','week','Calendar history & export')+row('go:garden','leaf','My garden')))+section('Preferences',card(row('go:sharing','share','Private sharing')+row('go:health','heart','Health data')+row('go:settings','settings','Settings')))+section('App preview',card(row('go:screens','more','Screen guide','Explore the concept with sample data')))
}
function secondary(){
 switch(page){
 case 'habits':return title('My habits','','more')+card(active().map(h=>row('detail:'+h.id,badge(h.art),h.name,h.type+' · '+h.window)).join('')||note('No active habits.'))+primary('add','Add new','plus')+section('Past schedules',card(db.habits.filter(h=>h.end&&h.end<=today).map(h=>row('calendar:'+h.id,'archive',h.name,'Ended '+fmt(h.end))).join('')||note('Archived habits keep their history here.')))
 case 'points':return title('Point history',score.balance+' points today','progress')+btn('rules','How points work','link')+historyRows()
 case 'garden':return title('My garden','','progress')+`<div class="garden big">${tree(leaves())}<h2>${leaves()} leaves grown</h2><p>Each week with a completed habit grows one leaf. All your leaves stay, even when you rest.</p></div>`+section('Weeks in bloom',card(Array.from({length:leaves()+1},(_,i)=>shift(monday(today),-7*i)).filter(k=>total(k).count).map(k=>row('review:'+k,'leaf','Week of '+fmt(k),total(k).count+' habits completed')).join('')))
 case 'settings':return title('Settings','','more')+section('Habit day',card(row('boundary','clock','Start of day',String(db.nextBoundary??db.boundary).padStart(2,'0')+':00 local time'+(db.nextBoundary!==undefined?' · Pending':''))+row('toggle:garden','leaf','Garden on overview',db.garden?'On':'Off')+row('rules','points','Point rules')))+section('Preview data',card(row('go:history','export','Export calendar')+row('reset','undo','Reset sample data')))+note('This interactive preview saves changes in this browser. Use sample information only. No account or device access is needed.')
 case 'health':return title('Health data','Preview a walking workout import. No device data is read.','more')+card(row('toggle:health','heart','Walking workouts',db.health?'Connected in preview · Disconnect':'Off · Connect sample data'))+note('Manual check-ins stay available. A workout and a manual entry count once per day.')+(db.health?primary('sync','Import sample walk'):'')
 case 'sharing':return title('Private sharing','Each friend sees only one habit and its progress. Your balance, energy and other plans stay private.','more')+section('Shared habits',card(Object.keys(db.share).map(id=>row('friend:'+id,'share',habit(id).name,'Shared with Sam · Preview')).join('')||note('Sharing is off.')))+primary('invite','Invite a friend','share')+note('This preview simulates an invitation. No message is sent.')
 case 'reminders':return title('Reminders','Preview prompts here. Device notifications are simulated.','more')+card(row('toggle:alerts','bell','Daily reminders',db.alerts?'On':'Off'))+section('Your reminders',card(active().filter(h=>h.reminder||h.after).map(h=>row('edit:'+h.id,badge(h.art),h.name,(h.after?'After '+habit(h.after).name:h.reminder)+(h.adaptive?' · Adaptive':''))).join('')||note('Set reminders in the habit editor.')))+section('Today',card(list(today).filter(h=>!h.done&&!db.rest[today]&&db.alerts&&(h.reminder||h.after&&entry(today,h.after).done)).map(h=>row('prompt:'+h.id,'bell',h.name,db.snooze[h.id]===today?'Later today':'Preview reminder')).join('')||note('No pending reminders.')))+btn('go:habits','Manage habits','quiet wide')
 case 'screens':return title('Screen guide','Explore sample interactions. No messages, permissions or real notifications are triggered.','more')+card(Object.entries(labels).filter(([id])=>id!=='screens').map(([id,name])=>row('go:'+id,symbols[id]||id,name)).join(''))+section('Try a flow',card(row('new:Habit','plus','Create a habit')+row('new:Task',badge('box'),'Plan a task')+row('new:Limit','focus','Set a limit')+row('detail:0','clock','Change size, move or time a walk')+row('detail:6',badge('cup'),'Tally coffee')+row('energy','bolt','Check in on energy')+row('rest','moon','Plan rest')))
 default:return more()
 }
}
function render(){
 navigation()
 document.title=labels[page]+' · Re-Schedule'
 $('main').innerHTML=({today:dayPage,week:weekPage,progress,history:calendar,review}[page]||secondary)()
 $('aside').innerHTML=rail()
 for(const meter of document.querySelectorAll('progress'))meter.setAttribute('aria-label','Daily plan')
}

function select(name,label,options,value){
 return `<label>${label}<select name="${name}">${options.map(o=>{
 const [v,l]=Array.isArray(o)?o:[o,o]
 return `<option value="${esc(v)}" ${v==value?'selected':''}>${esc(l)}</option>`
 }).join('')}</select></label>`
}
const field=(name,label,value='',type='text',attr='')=>`<label>${label}<input type="${type}" name="${name}" value="${esc(value)}" ${attr}></label>`
function editor(type,h){
 const task=type==='Task',regular=type==='Habit'
 const next=h&&!task?shift(today,1):day<today?today:day
 const start=h?.start>next?h.start:next
 const submit=h?'Save changes':'Add '+type.toLowerCase()
 sheet(h?'Edit '+type.toLowerCase():'New '+type.toLowerCase(),`<form id="editor">
 ${field('name',task?'Task':regular?'Habit name':'What are you limiting?',h?.name,'text',`required maxlength="60" placeholder="${task?'Collect my parcel':regular?'Read a book':'Coffee'}"`)}
 ${!task&&!regular?'<div class="pair">'+field('max','Daily limit',h?.max||2,'number','required min="1" max="999"')+field('unit','Unit',h?.unit||'cups','text','required maxlength="18"')+'</div>':''}
 ${select('category','Category',[...categories,'Uncategorized'],h?.category||'Uncategorized')}
 ${field('start',task?'Date':h?'Apply from':'Start date',start,'date',`required min="${next}"`)}
 ${task?'':select('mode','Repeat',[['daily','Every day'],['days','Specific days'],['flex','Any days this week'],['once','Once']],h?.mode)}
 <fieldset id="weekdays"><legend>Repeat days</legend><div class="pickdays">${days.map((d,i)=>`<label><input type="checkbox" name="days" value="${i}" ${h?.days.includes(i)?'checked':''}><span>${d}</span></label>`).join('')}</div></fieldset>
 <div id="target">${field('target','Days per week',h?.target||3,'number','min="1" max="7" required')}</div>
 ${select('window','Preferred time',windows,h?.window||'Anytime')}
 <div id="preview" aria-live="polite"></div>
 ${regular?`<h3>Your versions</h3><small>Each size earns 2 points. Minutes are optional.</small>${sizes.map((s,i)=>'<div class="version">'+field('v'+i,s+(i?' (optional)':''),h?.versions[i],'text',(i?'':'required ')+`maxlength="80" placeholder="${['One chapter','Five pages','One line'][i]}"`)+field('m'+i,'Min',h?.mins[i]||'','number','min="1" max="1440"')+'</div>').join('')}`:''}
 <h3>Reminders</h3>
 ${field('reminder','Preferred time (optional)',h?.reminder,'time')}
 <label class="toggle"><input name="adaptive" type="checkbox" ${h?.adaptive?'checked':''}>Adapt to my usual check-in time</label>
 ${select('after','Remind me after',[['','No linked habit'],...active().filter(a=>a.id!==h?.id&&a.type==='Habit').map(a=>[a.id,a.name])],h?.after)}
 <button type="submit" class="primary wide">${submit}</button></form>`)
 const form=$('#editor')
 const read=()=>{
 const data=new FormData(form)
 const draft=Object.fromEntries(data)
 return {...draft,type,mode:task?'once':draft.mode,days:data.getAll('days').map(Number),target:Number(draft.target),versions:sizes.map((_,i)=>String(draft['v'+i]||'').trim()),mins:sizes.map((_,i)=>Number(draft['m'+i])||0)}
 }
 function preview(){
 const a=read()
 $('#weekdays').hidden=a.mode!=='days'
 $('#target').hidden=a.mode!=='flex'
 form.elements.target.disabled=a.mode!=='flex'
 const dates=a.start?range(a.start,22).filter(k=>scheduled(a,k)).slice(0,3):[]
 $('#preview').innerHTML=note((a.mode==='flex'?'Any '+a.target+' days each week from '+fmt(a.start||today):dates.length?'Next up · '+dates.map(d=>fmt(d)).join(', '):'Choose a date and repeat days.')+(h&&!task?' Earlier dates stay as planned.':''))
 form.elements.name.setCustomValidity(a.name.trim()?'':'Enter a name.')
 if(regular)form.elements.v0.setCustomValidity(a.versions[0]?'':'Describe your Full version.')
 }
 form.oninput=preview
 preview()
 form.onsubmit=e=>{
 e.preventDefault()
 const a=read()
 if(a.mode==='days'&&!a.days.length){form.querySelector('[name=days]').focus();return}
 a.id=String(db.habits.length)
 a.size=a.versions[h?.size]?h.size:0
 a.art=h?.art||(task?'box':!regular?'cup':/read|book/i.test(a.name)?'read':/walk|run/i.test(a.name)?'walk':/writ/i.test(a.name)?'write':'plant')
 if(h&&task)Object.assign(h,{...a,id:h.id})
 else{
 if(h)revise(h,a)
 db.habits.push(a)
 }
 save(h?'Schedule updated':type+' added')
 if(!h||task){
 const first=range(a.start,7).find(k=>scheduled(a,k))
 go('today');day=first;render()
 }
 }
}
function revise(h,a){
 h.end=a.start
 for(const other of db.habits)if(other.after===h.id)other.after=a.id
}
function detail(id,k=today){
 const h=habit(id),r=entry(k,id)
 const live=k===today&&scheduled(h,k)&&!db.rest[k]
 const size=r.size??h.size
 const task=h.type==='Task',limit=h.type==='Limit'
 const isCurrent=!h.end||h.end>today
 let body=`<div class="intro">${badge(h.art)}<span>${h.type} · ${esc(h.category)}<small>${fmt(k)} · ${r.window||h.window} · ${status(h,k)}</small></span></div>`
 if(live&&!task&&!limit){
 body+=section('Choose a size',h.versions.map((v,i)=>v?btn('size:'+id+':'+i,`<span>${sizes[i]}<small>${esc(v)}</small></span><span>${h.mins[i]?h.mins[i]+' min':''}</span>${i===size?icon('check',18):''}`,'row choice '+(size===i?'selected':'')):'').join(''))+note(h.mode==='flex'&&goal(h,k).count>=goal(h,k).target&&!r.done?'Weekly goal met. Extra check-ins go in your history.':'Full, Mini and Micro each earn 2 points.')
 if(!r.done)body+=btn('timer:'+id,icon('timer')+'Start timer','quiet wide')
 }
 if(live&&limit){
 body+=`<div class="line tally">${ib('less:'+id,'undo','Remove one')}<strong>${r.tally||0} / ${h.max} ${esc(h.unit)}</strong>${ib('more:'+id,'plus','Add one')}</div>`+note((r.tally||0)>h.max?'Limit exceeded · 1 point at day close.':'Confirm your final tally to earn 2 points.')
 }
 if(live)body+=r.done?primary('undo:'+id,'Undo completion','undo'):limit&&r.tally>h.max?'':primary('done:'+id,limit?'Confirm outcome':'Done','check')
 if(live&&!r.done){
 body+=section('Today only',card(row('move:'+id,'clock','Move today')+(task?row('defer:'+id,'week','Defer task','Tasks have no effect on points'):row('focus:'+id,'focus',db.focus[today]===id?'Remove focus':'Make today’s focus')+row((r.skipped?'unskip:':'skip:')+id,'right',r.skipped?'Reopen':'Skip today',h.mode==='flex'?'Your weekly goal stays open.':'Unfinished at day close costs 1 point.'))))
 }
 if(isCurrent)body+=section('Schedule',card((task&&r.done?'':row('edit:'+id,'edit',task?'Edit task':'Edit repeat days',task?fmt(h.start):'Change future dates, sizes and reminders'))+row('calendar:'+id,'week','Calendar history')+row('archive:'+id,'archive','Archive '+h.type.toLowerCase())))
 sheet(h.name,body)
}
function done(id){
 const h=list(today).find(a=>a.id===id)
 if(!h||h.done||db.rest[today]||h.tally>h.max)return
 update(id,{done:true,skipped:false,size:h.size,time:new Date().toTimeString().slice(0,5)})
 const target=list(today).find(a=>a.after===id&&!a.done&&a.prompted!==today)
 if(target&&db.alerts)update(target.id,{prompted:today})
 save(h.name+' done · '+sign(h.reward)+' pts · Balance '+(score.balance+h.reward))
 if(target&&db.alerts)promptHabit(target.id)
}
function promptHabit(id){
 const h=habit(id)
 sheet('Ready for '+h.name+'?',note(h.versions?.[entry(today,id).size??h.size]&&h.type==='Habit'?esc(h.versions[entry(today,id).size??h.size]):'Check in when you’re ready.')+primary((h.type==='Limit'?'detail:':'done:')+id,h.type==='Limit'?'Open tally':'Done')+(h.versions?.[2]?btn('size:'+id+':2','Do Micro','wide quiet'):'')+btn('later:'+id,'Later today','wide link'))
}
function countdown(id){
 const h=habit(id),minutes=h.mins[entry(today,id).size??h.size]||5
 let left=minutes*60,end=Date.now()+left*1000,paused=false
 sheet(h.name,'<div class="timer"></div>'+primary('done:'+id,'Finish & check in','check')+btn('pause','Pause','wide quiet'))
 const pause=dialog.querySelector('[data-do=pause]')
 pause.onclick=()=>{
 paused=!paused
 if(!paused)end=Date.now()+left*1000
 pause.textContent=paused?'Resume':'Pause'
 }
 const tick=()=>{
 if(paused)return
 left=Math.max(0,Math.ceil((end-Date.now())/1000))
 $('.timer').textContent=left?String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0'):'Time’s up'
 if(!left){clearInterval(timer);pause.hidden=true}
 }
 timer=setInterval(tick,250);tick()
}
function exportMonth(){
 const first=month.slice(0,8)+'01',h=habit(historyId)
 const rows=[['Date','Habit','Status','Window','Minutes'],...range(first,31).filter(d=>d.slice(0,7)===first.slice(0,7)).map(d=>[d,h.name,status(h,d),entry(d,h.id).window||h.window,entry(d,h.id).done?h.mins?.[entry(d,h.id).size]||'':''])]
 const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}))
 a.download='Re-Schedule-'+first.slice(0,7)+'.csv'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}

function action(code){
 const [a,id,arg]=code.split(':'),h=habit(id),r=entry(today,id)
 switch(a){
 case 'close':return close()
 case 'go':return go(id)
 case 'day':go('today');day=id;render();return
 case 'week':anchor=shift(anchor,7*Number(id));return render()
 case 'review':anchor=id;return go('review')
 case 'month':{
 const m=date(month.slice(0,8)+'01')
 m.setMonth(m.getMonth()+Number(id));month=iso(m);return render()
 }
 case 'calendar':historyId=id;month=today;return go('history')
 case 'export':return exportMonth()
 case 'filter':return sheet('Filter by category',['All',...new Set(list(day).map(o=>o.category))].map(c=>btn('category:'+c,esc(c)+(c===filter?icon('check'):''),'row')).join(''))
 case 'category':filter=id;close();return render()
 case 'options':return sheet('Plan options',card((day>=today?row('add','plus','Add to plan'):'')+row('go:habits','list','Manage habits')+(day===today?row('rest','moon',db.rest[today]?'Resume today':'Take a rest day'):'')+row('go:week','week','View week')))
 case 'add':return sheet('Add to your plan',card(row('new:Habit',badge('plant'),'Habit','Specific days or a weekly target')+row('new:Task',badge('box'),'One-off task','A single date, no points')+row('new:Limit',badge('cup'),'Daily limit','Track a maximum amount')))
 case 'new':return editor(id)
 case 'edit':return editor(h.type,h)
 case 'detail':return detail(id,arg)
 case 'done':return done(id)
 case 'undo':update(id,{done:false});return save('Completion undone · Balance '+ledger().balance)
 case 'size':h.size=Number(arg);update(id,{size:h.size});save('Size changed · '+sizes[h.size]);return detail(id)
 case 'timer':return countdown(id)
 case 'more':case 'less':{
 const tally=Math.max(0,(r.tally||0)+(a==='more'?1:-1))
 update(id,{tally,done:false});save('Tally updated · Confirm your outcome');return detail(id)
 }
 case 'move':return sheet('Move today',note('Only today changes. Your usual time stays '+h.window+'.')+windows.map((w,i)=>row('window:'+id+':'+w,windowArt[i],w,(r.window||h.window)===w?'Current':'')).join(''))
 case 'window':update(id,{window:arg});return save('Moved to '+arg+' today')
 case 'focus':db.focus[today]=db.focus[today]===id?'':id;return save('Focus updated')
 case 'skip':case 'unskip':update(id,{skipped:a==='skip'});return save(a==='skip'?'Skipped today':'Reopened')
 case 'defer':return sheet('Defer task',field('defer','Move to',shift(today,1),'date','min="'+shift(today,1)+'" required')+primary('deferred:'+id,'Move task'))
 case 'deferred':{
 const input=$('[name=defer]')
 if(input.reportValidity()){h.start=input.value;save('Task moved to '+fmt(h.start))}
 return
 }
 case 'archive':return sheet('Archive '+h.name+'?',note('Your past check-ins stay in Calendar history. This removes upcoming plans.')+primary('archived:'+id,'Archive')+btn('close','Cancel','wide quiet'))
 case 'archived':h.end=r.done?shift(today,1):today;delete db.share[id];return save('Archived · History kept')
 case 'rest':return sheet(db.rest[today]?'Resume today?':'Take a rest day?',note(db.rest[today]?'Today’s open habits will return.':'Keep your completed habits and points. Unfinished plans are excused for today.')+primary('rested',db.rest[today]?'Resume today':'Rest today','moon')+btn('close','Cancel','quiet wide'))
 case 'rested':db.rest[today]=!db.rest[today];save(db.rest[today]?'Rest day set':'Plan resumed');return go('today')
 case 'energy':return sheet('How’s your energy?',note('Choose a level for a size suggestion, or skip this check-in.')+energyView()+btn('close','Skip for now','wide link'))
 case 'mood':db.moods[today]=id;save('Energy saved');return action('energy')
 case 'apply':{
 const size=2-energy.indexOf(db.moods[today])
 for(const o of list(today))if(!o.done&&o.type==='Habit'&&o.versions[size])update(o.id,{size})
 return save('Available sizes updated for today')
 }
 case 'rules':return sheet('How points work',note('Start with 100 points. Each completed habit earns 2 points, once per day, at any size.')+note('Each unfinished or skipped fixed habit costs 1 point at day close. Weekly goals lose 1 per missing day at Sunday close. Your balance never drops below zero.')+note('Tasks, rest days and unscheduled days cost nothing. Undo removes the credit for that check-in.')+primary('go:points','Point history'))
 case 'boundary':return sheet('Start of day',note('With a 4 am start, Tuesday at 1 am still counts as Monday. Changes start after today closes.')+select('boundary','Local time',[0,1,2,3,4,5,6].map(n=>[n,n?n+' am':'Midnight']),db.nextBoundary??db.boundary)+primary('setboundary','Save day boundary'))
 case 'setboundary':db.nextBoundary=Number($('[name=boundary]').value);db.changed=today;return save('Saved for the next habit day')
 case 'toggle':db[id]=!db[id];return save()
 case 'sync':{
 const walk=list(today).find(o=>o.art==='walk'&&o.type==='Habit')
 if(!walk||db.rest[today])return toast('No walk scheduled today')
 return walk.done?toast('Walk already counted · No extra points'):done(walk.id)
 }
 case 'night':{
 const walk=habit('0')
 const next={...walk,start:shift(today,1),id:String(db.habits.length),window:'Night'}
 revise(walk,next);db.habits.push(next);return save('Future walks moved to Night')
 }
 case 'keep':db.keep=true;return save('Current schedule kept')
 case 'prompt':return promptHabit(id)
 case 'later':db.snooze[id]=today;return save('Moved to later today')
 case 'invite':return sheet('Share with Sam',note('Choose one habit to preview what Sam can see. Only sample sharing is available.')+active().filter(o=>o.type==='Habit').map(o=>row('share:'+o.id,badge(o.art),o.name)).join(''))
 case 'share':db.share[id]=true;save('Preview access granted');return action('friend:'+id)
 case 'friend':return sheet('Sam’s view',card('<div class="pad"><h2>'+esc(h.name)+'</h2>'+note(week(today).filter(k=>entry(k,id).done).length+' check-ins this week')+'</div>')+primary('encourage','Send sample encouragement','heart')+btn('revoke:'+id,'Revoke access','wide quiet'))
 case 'encourage':close();return toast('Sam · Cheering you on!')
 case 'revoke':delete db.share[id];return save('Access revoked')
 case 'retry':return save()
 case 'reset':return sheet('Reset this preview?',note('This replaces your changes in this browser with the original sample plan.')+primary('resetnow','Reset preview')+btn('close','Cancel','wide quiet'))
 case 'resetnow':localStorage.removeItem(key);location.reload();return
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(b){action(b.dataset.do);return}
 const a=e.target.closest('a[href="#today"]')
 if(a){e.preventDefault();go('today')}
 if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)close()
})
document.addEventListener('change',e=>{
 if(e.target.name==='historyId'){historyId=e.target.value;render();$('[name=historyId]').focus()}
})
dialog.addEventListener('cancel',()=>clearInterval(timer))
window.addEventListener('hashchange',route)
route()
