import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { isCivilDay, isClockTime, tiers, windowForTime, windows } from '../../shared/domain';
import { fitsDay, formatDay } from '../data/model';
import type { Item, PlannerProps } from '../data/model';
import { effectiveDate, withItem } from '../data/plan';
import DateTime from '../components/DateTime';
import { Art, Button, Field, Segments, Sheet, c, s } from '../components/ui';

const names = { habit:'habit',weekly:'weekly goal',task:'task',limit:'daily limit' };
const categories=['Habit','Task','Limit'] as const;
const icons = {plant:'Plant',walk:'Walking shoe',read:'Book',write:'Journal',box:'Parcel',cup:'Cup'};
type Props = Pick<PlannerProps,'state'|'today'|'save'> & {initial:Item; close:()=>void};
export default function Editor({state,today,save,initial:selection,close}:Props) {
  const initial = state.items.find(item=>item.id===selection.id) ?? selection;
  const [draft, set] = useState(initial);
  const [sizes,showSizes] = useState(false);
  const [error,report] = useState('');
  const [target,changeTarget] = useState(String(initial.target));
  const [durations,changeMinutes] = useState(()=>tiers.map(t=>String(initial.minutes[t])));
  const {kind,name,start,days,window,time,unit,versions,id}=draft;
  const task=kind==='task';
  const limit=kind==='limit';
  const weekly=kind==='weekly';
  const repeat = !task && !limit;
  const editing = !!id;
  const count = weekly || limit ? Number(target) : initial.target;
  const minDate = effectiveDate(state,initial,{...draft,target:count},today);
  const locked = editing && !task && initial.start<=today;
  const patch = (value:Partial<Item>)=>{set({...draft,...value});report('');};
  const setTarget = (text:string)=>{changeTarget(text);report('');};
  function submit() {
    if (!name.trim()) return report('Enter a name for this plan.');
    if (!isCivilDay(start) || (!locked && start<minDate)) return report('Choose a valid date from '+formatDay(minDate)+' onward.');
    if (time!==undefined && !isClockTime(time)) return report('Enter a time from 00:00 to 23:59.');
    if (!days.length) return report('Choose at least one day.');
    if (limit && !unit.trim()) return report('Enter a unit to count, such as cups.');
    if ((limit||weekly) && (!/^\d+$/.test(target) || count<(limit?0:1) || count>(limit?999:7)))
      return report(limit?'Enter a whole number from 0 to 999.':'Choose one to seven days.');
    if (repeat && !sizes) {report('');showSizes(true);return;}
    const next = {...draft,name:name.trim(),unit:unit.trim(),target:count,
      window:time?windowForTime(time):window,versions:{...versions},minutes:{...draft.minutes}};
    if (repeat) {
      if (!versions.Full.trim()) return report('Describe the Full version.');
      for (const [i,tier] of tiers.entries()) {
        next.versions[tier]=versions[tier].trim();
        const duration = Number(durations[i]);
        if (next.versions[tier] && (!/^\d+$/.test(durations[i])||duration<1||duration>1440))
          return report('Enter 1 to 1,440 minutes for '+tier+'.');
        next.minutes[tier]=next.versions[tier]?duration:0;
      }
    } else {
      next.versions={Full:next.name,Mini:'',Micro:''};
      next.minutes={Full:task?15:5,Mini:0,Micro:0};
    }
    if (time && !fitsDay(next,time)) return report(repeat
      ? 'Every size must finish by midnight. Shorten the minutes or go back and choose an earlier time.'
      : 'Choose an earlier time so this plan finishes by midnight.');
    if (editing && !state.items.some(i=>i.id===id&&!i.end)) return report('This plan has changed. Reopen it to edit.');
    if (editing && repeat) {
      const moved = Object.entries(state.entries).find(([key, entry]) =>
        key.endsWith('/'+id) && key.slice(0,10)>=minDate && entry.time && !fitsDay(next,entry.time));
      if (moved) return report('Shorten the minutes or move the plan on '+formatDay(moved[0].slice(0,10))+' earlier so it finishes by midnight.');
    }
    if (save(withItem(state,next,today),next.name+(editing?' updated.':' added.'))) close();
  }
  return <Sheet title={sizes?'Choose sizes':(editing?'Edit ':'New ')+names[kind]} onClose={close}>
    {!sizes ? <>
      {!editing && <Segments options={categories} value={task?'Task':limit?'Limit':'Habit'} label="Plan type"
        onChange={option=>{
          const type=option==='Task'?'task':option==='Limit'?'limit':'habit';
          patch({kind:type,icon:type==='task'?'box':type==='limit'?'cup':'plant',days:[0,1,2,3,4,5,6]});
          changeTarget(type==='limit'?'2':'3');
        }}/>}
      <Field label={task?'What needs doing?':limit?'What are you counting?':'Habit name'} value={name}
        placeholder={task?'Collect my parcel':limit?'Coffee':'Take a walk'} onChangeText={text=>patch({name:text})} maxLength={80}/>
      <View style={s.between}>
        {Object.entries(icons).map(([key,label])=><Pressable key={key} accessibilityRole="button"
          accessibilityLabel={label} accessibilityState={{selected:key===draft.icon}} aria-pressed={key===draft.icon} onPress={()=>patch({icon:key})}
          style={[s.target,{borderWidth:2,borderColor:key===draft.icon?c.action:'transparent',borderRadius:14}]}>
          <Art name={key} size={36}/>
        </Pressable>)}
      </View>
      {locked ? <Text style={s.small}>Changes start {formatDay(minDate)}. Earlier check-ins stay in history.</Text>
        : <DateTime label={task?'Date':'Start date'} type="date" min={minDate} value={start} onChange={value=>patch({start:value})}/>}
      {repeat && <>
        <Text style={s.heading}>Repeat</Text>
        <Segments options={['Specific days','Weekly goal']} value={weekly?'Weekly goal':'Specific days'} label="Repeat schedule"
          onChange={selection=>patch({kind:selection==='Weekly goal'?'weekly':'habit',days:[0,1,2,3,4,5,6]})}/>
        {weekly ? <>
          <Field label="Days per week" keyboardType="number-pad" value={target} onChangeText={setTarget} maxLength={1}/>
          <Text style={s.small}>Choose any days, Monday to Sunday. Each day counts once.</Text>
        </> : <View style={{flexDirection:'row',gap:3}}>
          {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day,n)=>{
            const selected=days.includes(n);
            return <Pressable key={day} accessibilityRole="button" accessibilityState={{selected}} aria-pressed={selected}
              onPress={()=>patch({days:selected?days.filter(d=>d!==n):[...days,n].sort()})}
              style={[s.target,{minWidth:0,flex:1,backgroundColor:selected?c.action:c.pale}]}>
              <Text style={[s.small,{color:selected?c.white:c.ink}]}>{day}</Text>
            </Pressable>;
          })}
        </View>}
      </>}
      {limit && <View style={s.row}>
        <View style={{flex:1}}><Field label="Daily maximum" value={target} onChangeText={setTarget} keyboardType="number-pad" maxLength={3}/></View>
        <View style={{flex:1}}><Field label="Unit" value={unit} onChangeText={text=>patch({unit:text})} maxLength={24}/></View>
      </View>}
      <View style={s.between}>
        <Text style={s.bold}>Preferred time</Text>
        <Button variant="plain" label={time===undefined?'Set a time':'Keep flexible'} onPress={()=>patch({time:time===undefined?'08:00':undefined})}/>
      </View>
      {time!==undefined ? <DateTime label="Start time" type="time" value={time} onChange={value=>patch({time:value})}/>
        : <Segments label="Time window" options={windows} value={window} onChange={v=>patch({window:v})}/>}
      {task && <Text style={s.small}>One-off tasks can move to another day. They don’t change your points.</Text>}
    </> : <>
      <View style={s.row}><Art name={draft.icon}/><Text style={[s.heading,{flex:1}]}>{name.trim()}</Text></View>
      <Text style={s.body}>Each size earns 2 points. Mini and Micro are optional.</Text>
      {tiers.map((tier,index)=><View key={tier} style={s.row}>
        <View style={{flex:1}}>
          <Field label={tier+' version'} value={versions[tier]} placeholder={['Walk in the park','Around the block','Step outside'][index]}
            onChangeText={text=>patch({versions:{...versions,[tier]:text}})} maxLength={180}/>
        </View>
        <View style={{width:78}}>
          <Field label="Minutes" accessibilityLabel={tier+' minutes'} keyboardType="number-pad" value={durations[index]}
            maxLength={4} onChangeText={text=>{changeMinutes(durations.map((v,i)=>index===i?text:v));report('');}}/>
        </View>
      </View>)}
    </>}
    {!!error && <Text accessibilityRole="alert" style={[s.body,{color:c.red}]}>{error}</Text>}
    <View style={s.row}>
      <Button label={sizes?'Back':'Cancel'} variant="secondary" onPress={()=>{if(sizes){report('');showSizes(false);}else close();}}/>
      <Button style={{flex:1}} label={!sizes&&repeat?'Choose sizes':editing?'Save changes':weekly?'Save goal':task?'Add task':limit?'Save limit':'Add habit'} onPress={submit}/>
    </View>
  </Sheet>;
}
