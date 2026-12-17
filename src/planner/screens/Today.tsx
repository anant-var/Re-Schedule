import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { face } from '../../../design/wix-preview/art';
import { clockLabel, energies, entryKey, shiftDay, windowForTime, windows } from '../../shared/domain';
import { sampleEvents, sources } from '../data/calendar-data';
import { formatDay, isRest, itemsOn, tierFor, timeFor, weekDays } from '../data/model';
import type { Item, PlannerProps, PlannerState } from '../data/model';
import { checkIn, starters } from '../data/plan';
import { Art, Button, Heading, Icon, Row, c, f, s } from '../components/ui';
import { valley } from '../components/valley';

const weekday = {weekday:'long',month:'short',day:'numeric'} as const;
function Landscape({day,today,subtitle,wide}: {day:string;today:string;subtitle:string;wide:boolean}) {
  return <View style={[styles.valley,wide&&{minHeight:210,padding:30}]}>
    <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden>
      <SvgXml width="100%" height="100%" xml={valley}/>
    </View>
    <Text style={[s.body,{fontFamily:f.medium,fontSize:wide?16:13}]}>{formatDay(day,weekday)}</Text>
    <Text accessibilityRole="header" style={[s.title,wide?{fontSize:56,lineHeight:70}:{fontSize:38,lineHeight:48}]}>
      {today===day?'Today':formatDay(day,{weekday:'long'})}
    </Text>
    <Text style={[s.body,{fontSize:wide?16:13,fontFamily:f.medium}]}>{subtitle}</Text>
  </View>;
}

function Week({state,day,select,today}:{state:PlannerState;day:string;select:(d:string)=>void;today:string}) {
  return <View style={{flexDirection:'row'}}>
    {weekDays(day).map((d,i)=>{
      const active=day===d;
      const items=itemsOn(state,d);
      const count=items.filter(h=>state.entries[entryKey(h.id,d)]?.done).length;
      const text=active?c.white:c.ink;
      return <Pressable key={d} accessibilityRole="button" accessibilityState={{selected:active}} aria-pressed={active}
        accessibilityLabel={formatDay(d,{weekday:'short'})+' '+Number(d.slice(-2))+' '+formatDay(d,{month:'long'})+(d===today?', today':'')+', '+count+' of '+items.length+' done'+(isRest(state,d)?', rest day':'')}
        style={{flex:1,alignItems:'center'}} onPress={()=>select(d)}>
        <View style={[styles.date,active&&{backgroundColor:c.action}]}>
          <Text style={{fontSize:12,fontFamily:f.medium,color:active?text:c.muted}}>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</Text>
          <Text style={{fontSize:17,fontFamily:f.bold,color:text}}>{Number(d.slice(-2))}</Text>
          <View style={{width:5,height:5,borderRadius:3,backgroundColor:active?'#C5E595':items.length||d===today?c.action:'transparent'}}/>
        </View>
      </Pressable>;
    })}
  </View>;
}

function HabitRow({item,day,props}:{item:Item;day:string;props:PlannerProps}) {
  const {today,state,save,open}=props;
  const log=state.entries[entryKey(item.id,day)];
  const done=!!log?.done;
  const tier=tierFor(state,item,day);
  const task=item.kind==='task';
  const limit=item.kind==='limit';
  const time=timeFor(state,item,day);
  const subtitle=limit?(log?.count??0)+' of '+item.target+' '+item.unit:task?'One-off task':tier+' · '+item.versions[tier];
  const label=done?'Undo':limit?'Log':'Done';
  function act(){
    if (limit&&!done) {open(item,day);return;}
    const next=checkIn(state,item,day,!done);
    if (next) save(next,item.name+(done?' undone':' completed')+(task?'.':done?' · −2 points':' · +2 points'));
  }
  return <View style={[s.row,styles.planRow,done&&{backgroundColor:'#F1F6ED'}]}>
    <Pressable accessibilityRole="button" accessibilityLabel={'Open '+item.name+', '+subtitle} onPress={()=>open(item,day)}
      style={[s.row,{flex:1,gap:12,minHeight:50}]}>
      <Art name={item.icon}/>
      <View style={{flex:1,gap:3}}>
        <Text style={[s.bold,{fontSize:16}]}>{item.name}</Text>
        <Text style={s.small}>{done?'Completed · ':log?.skipped?'Skipped · ':''}{time?clockLabel(time)+' · ':''}{subtitle}</Text>
      </View>
    </Pressable>
    {day===today && (done||task||!isRest(state,day)) ?
      <Button label={label} accessibilityLabel={label+' · '+item.name} icon={done?'undo':limit?'plus':'check'}
        variant={done?'secondary':'primary'} style={{minWidth:89,paddingHorizontal:10}} onPress={act}/>
      : <Icon name={done?'check':'right'} size={18}/>}
  </View>;
}

function GardenLink({state,go}:PlannerProps) {
  return <Pressable accessibilityRole="button" onPress={()=>go('garden')} style={{gap:12}}>
    <View style={s.between}>
      <Text style={s.heading}>{state.garden.started?state.garden.name:'My garden'}</Text>
      <Icon name="right" size={20}/>
    </View>
    <View testID="garden-scene" style={{width:'100%',aspectRatio:2.12,borderRadius:16,overflow:'hidden',backgroundColor:c.pale}}>
      <Image source={require('../../../assets/garden/Sprouts.png')} accessible={false} resizeMode="stretch"
        style={{width:'100%',height:'230%',position:'absolute',top:'-9%'}}/>
    </View>
    <Text style={s.small}>{state.garden.started?'Tend your plants and read the garden journal.':'Plant your first seed. Your completed habits will water it.'}</Text>
  </Pressable>;
}

export default function Today(props:PlannerProps) {
  const {state,today,go,edit,add,wide}=props;
  const [chosen,select]=useState<string>();
  const day=chosen??today;
  const current=day===today;
  const resting=isRest(state,day);
  const items=itemsOn(state,day).sort((a,b)=>(timeFor(state,a,day)??'').localeCompare(timeFor(state,b,day)??''));
  const done=items.filter(item=>state.entries[entryKey(item.id,day)]?.done);
  const open=items.filter(item=>!done.includes(item)&&(!resting||item.kind==='task'));
  const samples=sampleEvents(state,day);
  const count=done.length+open.length;
  const summary=resting?'Rest day':count?done.length+' of '+count+' done':current?'A fresh start':'No plans yet';
  const empty=!state.items.some(h=>!h.end && (h.kind!=='task'||h.start>=today));
  const icons=['morning','sun','moon','anytime'];
  const remaining=open.reduce((m,i)=>m+i.minutes[tierFor(state,i,day)],0);
  return <View style={wide?styles.split:{gap:24}}>
    <View style={{flex:wide?1:undefined,gap:18}}>
      <Landscape day={day} today={today} wide={wide} subtitle={summary}/>
      <Week state={state} day={day} today={today} select={select}/>
      <View style={s.between}>
        <Text style={[s.heading,wide&&{fontSize:24,lineHeight:32}]}>{current?'My plan':formatDay(day,weekday)}</Text>
        {current ? <Button label={state.energy[today]??'Energy'} icon="bolt" variant="secondary" style={{backgroundColor:'#FCEFD2'}}
          onPress={()=>go('energy')}/> : <Button label="Today" variant="secondary" onPress={()=>select(undefined)}/>}
      </View>
      {resting && <Row icon="moon" title="Rest day" detail="Unfinished habits are excused." onPress={()=>go('rest')}/>}
      {state.timer?.day===today && current && <Row icon="timer" title="Return to focus timer" onPress={()=>go('timer')}/>}
      {windows.map((win,i)=>{
        const group=open.filter(item=>{
          const time=timeFor(state,item,day);
          return (time?windowForTime(time):item.window)===win;
        });
        if (!group.length) return null;
        const minutes=group.reduce((m,h)=>m+h.minutes[tierFor(state,h,day)],0);
        return <View key={win} style={{gap:9}}>
          <View style={s.between}>
            <View style={s.row}><Icon name={icons[i]} size={18} color="#8A4A1A"/><Text style={s.bold}>{win}</Text></View>
            <Text style={s.small}>{minutes} min</Text>
          </View>
          {group.map(item=><HabitRow key={item.id} item={item} day={day} props={props}/>)}
        </View>;
      })}
      {samples.length>0 && <View style={{gap:8}}>
        <Text style={s.bold}>Sample events</Text>
        {samples.map(event=><Pressable accessibilityRole="button" key={event.id} onPress={()=>go('calendar',current?event.id:undefined)}
          style={{padding:12,borderRadius:8,backgroundColor:sources[event.key].tint,borderLeftWidth:3,borderLeftColor:sources[event.key].color}}>
          <Text style={s.bold}>{event.name}</Text><Text style={s.body}>{clockLabel(event.time)} · {event.source}</Text>
        </Pressable>)}
      </View>}
      {!count && !resting && <View style={{gap:12}}>
        <Text style={s.body}>{empty&&current?'Start with a habit or make your own.':'No habits or tasks scheduled for this day.'}</Text>
        {empty&&current&&starters(today).map(item=><Pressable key={item.icon} style={[s.row,styles.planRow]}
          accessibilityRole="button" accessibilityLabel={'Set up '+item.name+' '+item.window+' · '+item.minutes.Micro+'–'+item.minutes.Full+' min'} onPress={()=>edit(item)}>
          <Art name={item.icon}/><View style={{flex:1,gap:3}}><Text style={s.bold}>{item.name}</Text>
            <Text style={s.small}>{item.window} · {item.minutes.Micro}–{item.minutes.Full} min</Text></View>
          <View style={[s.target,{backgroundColor:c.pale}]}><Icon name="plus"/></View>
        </Pressable>)}
        {today<=day && <Button icon="plus" label={empty?'Create your own':'Add a plan'} onPress={()=>add(day)}/>}
      </View>}
      {done.length>0&&<View style={{gap:9}}>
        <View style={s.between}><Text style={s.bold}>Completed</Text><Text style={s.small}>+{done.filter(h=>h.kind!=='task').length*2} pts</Text></View>
        {done.map(item=><HabitRow key={item.id} item={item} day={day} props={props}/>)}
      </View>}
    </View>
    <View style={wide?styles.aside:{gap:20}}>
      {wide&&<View style={{gap:10}}>
        <Text style={s.heading}>{current?'Today’s overview':'Day overview'}</Text>
        <Text style={[s.title,{fontSize:29}]}>{remaining} min left</Text>
        <View style={{height:7,backgroundColor:'#DFE8DA',borderRadius:4,overflow:'hidden'}}>
          <View style={{width:count?(done.length/count*100)+'%' as `${number}%`:'0%',height:7,backgroundColor:c.action}}/>
        </View>
        <Text style={s.small}>{count?summary:'Add a habit to see your daily progress.'}</Text>
      </View>}
      <View>
        <Row title="Focus timer" icon="timer" onPress={()=>go('timer')}/>
        <Row title={isRest(state,today)?'Manage rest day':'Plan a rest day'} icon="moon" onPress={()=>go('rest')}/>
        <Row title="My habits" icon="list" onPress={()=>go('habits')}/>
      </View>
      <GardenLink {...props}/>
    </View>
  </View>;
}

export function Energy({state,save,go,today,open}:PlannerProps) {
  const [energy,choose]=useState(state.energy[today]??'Steady');
  const suggested={...state,energy:{...state.energy,[today]:energy}};
  const eligible=itemsOn(state,today).filter(i=>(i.kind==='habit'||i.kind==='weekly')&&!state.entries[entryKey(i.id,today)]?.done);
  return <>
    <Heading title="Energy check-in" back={()=>go('today')}/>
    <Text style={s.heading}>How do you feel?</Text>
    <Text style={s.body}>Choose a starting size for today. Sizes you picked yourself stay in place.</Text>
    <View style={s.row}>
      {energies.map((level,i)=><Pressable key={level} accessibilityRole="button" accessibilityState={{selected:energy===level}} aria-pressed={energy===level}
        onPress={()=>choose(level)} style={[s.card,{flex:1,alignItems:'center',paddingHorizontal:4,paddingVertical:22},
          level===energy&&{borderColor:c.action,backgroundColor:c.pale}]}>
        <SvgXml width={48} height={48} aria-hidden xml={face(i).replace(' aria-hidden="true"','')}/><Text style={s.bold}>{level}</Text>
      </Pressable>)}
    </View>
    {eligible.length>0&&!isRest(state,today)&&<View>
      <Text style={s.heading}>Suggested for you</Text>
      {eligible.map(item=>{
        const tier=tierFor(suggested,item,today);
        return <Row key={item.id} title={item.name} detail={tier+' · '+item.minutes[tier]+' min'} onPress={()=>open(item,today)}/>;
      })}
    </View>}
    <Button label={'Use '+({Low:'Micro',Steady:'Mini',High:'Full'})[energy]+' today'} onPress={()=>{if(save(suggested,'Energy saved for today.'))go('today');}}/>
    <Button variant="plain" label="Skip for now" onPress={()=>go('today')}/>
  </>;
}

export function Rest({state,today,go,save}:PlannerProps) {
  const [day,select]=useState(today);
  const resting=isRest(state,day);
  const past=day<today;
  return <>
    <Heading title="Rest day" back={()=>go('today')}/>
    <View style={s.between}>
      <Text style={s.bold}>{formatDay(day,weekday)}</Text>
      <View style={s.row}>
        <Button variant="plain" label="Previous" disabled={day<=today} onPress={()=>select(shiftDay(day,-7))}/>
        <Button variant="plain" label="Next" onPress={()=>select(shiftDay(day,7))}/>
      </View>
    </View>
    <Week state={state} day={day} today={today} select={select}/>
    <Landscape day={day} today={today} wide={false} subtitle={resting?'Rest day':'Your schedule'}/>
    <Text style={[s.title,{fontSize:26,lineHeight:34}]}>{past?'This day has closed.':resting?'Your habits are on pause.':'Take a day off'}</Text>
    <Text style={s.body}>A rest day excuses unfinished habits and protects your garden. Completed habits keep their points. Tasks stay on the calendar.</Text>
    {!past && <Button label={resting?(day===today?'Resume today':'Remove rest day'):'Plan rest for '+formatDay(day)} onPress={()=>{
      const rest=resting?state.rest.filter(d=>d!==day):[...state.rest,day];
      if(save({...state,rest,timer:!resting&&day===today?undefined:state.timer},resting?'Plan resumed.':'Rest day saved.'))go('today');
    }}/>}
  </>;
}

const styles=StyleSheet.create({
  valley:{minHeight:148,padding:18,borderRadius:17,backgroundColor:'#F3F5E5',overflow:'hidden'},
  date:{alignItems:'center',justifyContent:'center',width:'94%',maxWidth:60,minHeight:66,gap:3,borderRadius:14},
  planRow:{paddingVertical:12,paddingHorizontal:12,backgroundColor:c.white,borderWidth:1,borderColor:c.line,borderRadius:16,gap:12},
  split:{flexDirection:'row',gap:40,alignItems:'flex-start'},
  aside:{width:310,gap:28,paddingLeft:28,borderLeftWidth:1,borderLeftColor:c.line},
});
