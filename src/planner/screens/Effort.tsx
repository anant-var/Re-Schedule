import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { clockLabel, entryKey, isClockTime, tiers } from '../../shared/domain';
import { fitsDay, formatDay, isRest, tierFor, timeFor, weekly } from '../data/model';
import type { Item, PlannerProps } from '../data/model';
import { checkIn, withLog } from '../data/plan';
import { Art, Button, Icon, IconButton, Row, Sheet, c, f, s } from '../components/ui';
import DateTime from '../components/DateTime';

type Props = PlannerProps & {item:Item; day:string; close:()=>void};
export default function Effort({state,item,today,day,close,go,save,edit}:Props) {
  const [moving,move] = useState(false);
  const start=timeFor(state,item,day);
  const [time,setTime] = useState(start??'08:00');
  const key=entryKey(item.id,day);
  const entry=state.entries[key];
  const count=entry?.count??0;
  const tier=tierFor(state,item,day);
  const done=!!entry?.done;
  const task=item.kind==='task';
  const limit=item.kind==='limit';
  const rest=!task && isRest(state,day);
  const canChange=day>=today&&!done&&!rest;
  const goal=item.kind==='weekly'?weekly(state,item,day):null;
  function toggle(){
    const next=checkIn(state,item,day,!done);
    if (next && save(next,item.name+(done?' undone': ' completed')+(task?'.':done?' · −2 points':' · +2 points'))) close();
  }
  if (moving) return <Sheet title="Move this occurrence" onClose={close}>
    <Text style={s.body}>{item.name} · {formatDay(day)}. Other dates stay the same.</Text>
    <DateTime label="New time" type="time" value={time} onChange={setTime}/>
    {isClockTime(time)&&!fitsDay(item,time)&&<Text accessibilityRole="alert" style={[s.body,{color:c.red}]}>Choose an earlier time so the plan finishes by midnight.</Text>}
    <Button label="Save time" disabled={!isClockTime(time)||!fitsDay(item,time)} onPress={()=>{
      if (save(withLog(state,item,day,{time}),item.name+' moved to '+clockLabel(time)+'.')) close();
    }}/>
    <Button label="Back" variant="plain" onPress={()=>move(false)}/>
  </Sheet>;
  return <Sheet title={item.name} onClose={close}>
    <View style={s.row}>
      <Art name={item.icon} size={52}/>
      <View style={{flex:1}}>
        <Text style={s.bold}>{start?clockLabel(start):item.window} · {formatDay(day,{weekday:'short',month:'short',day:'numeric'})}</Text>
        <Text style={s.small}>{done?'Completed':rest?'Rest day':goal?goal.completed.length+' of '+goal.target+' days this week':task?'One-off task':limit?'Daily limit':'Scheduled habit'}</Text>
      </View>
    </View>
    {limit ? <>
      <View style={{backgroundColor:'#FCEDE2',borderRadius:16,padding:20,alignItems:'center',gap:12}}>
        <Text style={[s.title,{fontSize:28}]}>{count} of {item.target} {item.unit}</Text>
        {canChange&&day===today&&<View style={s.row}>
          <IconButton name="minus" label="Subtract one" style={{backgroundColor:c.white}} disabled={count===0} onPress={()=>save(withLog(state,item,day,{count:count-1}))}/>
          <Button label="Add one" icon="plus" onPress={()=>save(withLog(state,item,day,{count:count+1}))}/>
        </View>}
      </View>
      <Text style={s.body}>{count>item.target?'You’re over today’s limit. You can correct a counting mistake.':done?'You confirmed this total.':'Confirm your total at the end of the day. A tally alone earns no points.'}</Text>
    </> : task ? <Text style={s.body}>Tasks don’t change your points. You can reschedule an open task by editing its date.</Text> : <>
      <Text style={s.heading}>{canChange?'Choose a size':'Effort'}</Text>
      <View style={{gap:8}}>
        {tiers.filter(t=>item.versions[t]).map(t=><Pressable key={t} disabled={!canChange} accessibilityRole="button"
          accessibilityLabel={t+', '+item.versions[t]+', '+item.minutes[t]+' minutes'} accessibilityState={{selected:t===tier,disabled:!canChange}} aria-pressed={t===tier}
          style={[s.card,s.row,t===tier&&{backgroundColor:'#DDF1DF',borderColor:'#8EBE99'}]}
          onPress={()=>save(withLog(state,item,day,{tier:t}))}>
          <View style={{flex:1}}><Text style={s.bold}>{t}</Text><Text style={s.small}>{item.versions[t]}</Text></View>
          <Text style={[s.small,{fontFamily:f.medium,color:c.action}]}>{item.minutes[t]} min</Text>
          <View style={{width:19}}>{t===tier&&<Icon name="check" size={18}/>}</View>
        </Pressable>)}
      </View>
      <Text style={s.small}>Every size earns 2 points. This choice applies to {day===today?'today':formatDay(day)} only.</Text>
    </>}
    {canChange && <View>
      <Row icon="clock" title={day===today?'Move today':'Change time'} detail="Keep other dates unchanged" onPress={()=>move(true)}/>
      {!item.end && <Row icon="edit" title={task?'Edit task':'Edit plan'} detail={task?'Change the date or time':'Update your repeating schedule'} onPress={()=>edit(item)}/>}
    </View>}
    {!done && task && day<today && !item.end && <Button label="Reschedule task" onPress={()=>edit(item)}/>}
    {day===today && (done||!rest) && <View style={s.row}>
      {canChange&&!task&&!limit&&!entry?.skipped&&<Button label="Timer" icon="timer" variant="secondary" onPress={()=>go('timer',item.id)}/>}
      <Button label={done?'Undo':limit?'Confirm outcome':task?'Done':'Done +2 pts'} disabled={!done&&limit&&count>item.target}
        style={{flex:1}} icon={done?'undo':'check'} onPress={toggle}/>
    </View>}
    {canChange && day===today && !task && <Button variant="plain" label={entry?.skipped?'Return to plan':'Skip for today'} onPress={()=>{
      const next=withLog(state,item,day,{skipped:!entry?.skipped});
      if(next.timer?.id===item.id)next.timer=undefined;
      if(save(next,entry?.skipped?'Back on your plan.':'Skipped. You can still finish today.')) close();
    }}/>}
  </Sheet>;
}
