import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { entryKey } from '../../shared/domain';
import { isRest, itemsOn, tierFor } from '../data/model';
import type { PlannerProps } from '../data/model';
import { Art, Button, Heading, Row, c, f, s } from '../components/ui';

const circumference = 2 * Math.PI * 110;

function Dial({seconds, duration}: {seconds:number; duration:number}) {
  const minutes = Math.floor(seconds / 60);
  const digits = [minutes, seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  return <View style={{alignItems:'center', justifyContent:'center', minHeight:232, marginVertical:12}}>
    <Svg width={232} height={232} viewBox="0 0 232 232" style={{position:'absolute'}} aria-hidden>
      <Circle cx={116} cy={116} r={110} stroke="#CCE6C2" strokeWidth={8} fill="none"/>
      {seconds < duration && <Circle cx={116} cy={116} r={110} stroke={c.action} strokeWidth={8} fill="none"
        transform="rotate(-90 116 116)" strokeLinecap="round" strokeDasharray={[circumference,circumference]}
        strokeDashoffset={circumference * seconds / duration}/>}
    </Svg>
    <Text accessibilityRole="timer" accessibilityLabel={minutes+' minutes '+seconds%60+' seconds remaining'}
      style={{fontFamily:f.bold,fontVariant:['tabular-nums'],fontSize:digits.length>5?42:54,color:c.action}}
      maxFontSizeMultiplier={1.2}>{digits}</Text>
    <Text style={s.small}>of {duration / 60} {duration===60?'minute':'minutes'}</Text>
  </View>;
}

export default function Timer({state,today,selectedId,go,open,save,add}:PlannerProps) {
  const resting = isRest(state,today);
  const choices = resting ? [] : itemsOn(state,today).filter(item => {
    const entry = state.entries[entryKey(item.id,today)];
    return (item.kind==='habit' || item.kind==='weekly') && !entry?.done && !entry?.skipped;
  });
  const requested = choices.find(item => item.id===selectedId);
  const active = state.timer?.day===today ? choices.find(item => item.id===state.timer?.id) : undefined;
  const item = active ?? requested;
  const timer = active && state.timer;
  const until = timer?.until;
  const [now,setNow] = useState(Date.now);
  // Recalculate from the deadline on every wake, including after backgrounding.
  useEffect(()=>{
    if (!until || until<=now) return;
    const tick = setTimeout(()=>setNow(Date.now()), (until-now)%1000 || 1000);
    return ()=>clearTimeout(tick);
  },[until,now]);

  const heading = <Heading title="Focus timer" back={()=>go(selectedId?'today':'more')}/>;
  if (!item) return <>
    {heading}
    {choices.length ? <View style={{gap:8}}>
      <Text style={s.heading}>Choose a habit for today</Text>
      {choices.map(choice=>{
        const tier = tierFor(state,choice,today);
        return <Row key={choice.id} title={choice.name} detail={tier+' · '+choice.minutes[tier]+' min'}
          icon="timer" onPress={()=>go('timer',choice.id)}/>;
      })}
    </View> : <>
      <Text style={s.body}>{resting?'Timers are paused for your rest day.':'No open habits left today.'}</Text>
      {resting ? <Button label="View rest day" onPress={()=>go('rest')}/> :
        <Button label="Add a habit" icon="plus" onPress={()=>add(today)}/>}
    </>}
  </>;

  const tier = tierFor(state,item,today);
  const duration = timer?.duration ?? item.minutes[tier]*60;
  const remaining = until ? Math.max(0,(until-now)/1000) : timer?.remaining ?? duration;
  const switching = requested && requested.id!==item.id;
  const reset = ()=>save({...state,timer:undefined});
  const toggle = () => {
    const instant = Date.now();
    const next = {day:today,id:item.id,duration, remaining};
    const value = until ? {...next,remaining:Math.max(0,(until-instant)/1000)}
      : {...next,until:instant+remaining*1000};
    if (save({...state,timer:value})) setNow(instant);
  };
  return <>
    {heading}
    <View style={{width:'100%', maxWidth:440, alignSelf:'center', gap:16}}>
      <View style={{alignItems:'center',gap:8}}>
        <Art name={item.icon} size={66}/>
        <Text style={[s.heading,{textAlign:'center',fontSize:22,marginTop:8}]}>{item.name}</Text>
        <Text style={[s.body,{textAlign:'center',color:c.muted}]}>{tier} · {item.versions[tier]}</Text>
      </View>
      <Dial seconds={Math.ceil(remaining)} duration={duration}/>
      <Text accessibilityLiveRegion="polite" style={[s.small,{textAlign:'center'}]}>
        {!remaining?'Time’s up. Check in when you’re ready.':until?'Timer running':timer?'Paused':'Check in after you finish to earn 2 points.'}
      </Text>
      {remaining>0 && <Button label={until?'Pause':timer?'Resume':'Start timer'} icon={until?'pause':'play'}
        variant={until?'secondary':'primary'} onPress={toggle}/>}
      {timer && <Button label="Finish and check in" icon="check" variant={remaining&&!until?'secondary':'primary'}
        onPress={()=>open(item,today)}/>}
      {switching ? <View style={{gap:4}}>
        <Text style={[s.body,{textAlign:'center'}]}>Reset this timer to switch to {requested.name}?</Text>
        <Button variant="secondary" label="Reset and switch" onPress={reset}/>
      </View> : timer ? <Button variant="plain" label="Reset timer" onPress={reset}/> :
        <Button variant="plain" label="Choose another habit" onPress={()=>go('timer')}/>}
    </View>
  </>;
}
