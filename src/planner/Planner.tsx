import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, AppState, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display/400Regular';
import { isCivilDay } from '../shared/domain';
import Calendar from './screens/Calendar';
import Editor from './screens/Editor';
import Effort from './screens/Effort';
import Garden from './screens/Garden';
import More, { dueReminders } from './screens/More';
import Progress from './screens/Progress';
import Timer from './screens/Timer';
import Today, { Energy, Rest } from './screens/Today';
import { itemFor, ledger, pages, plannerDate } from './data/model';
import type { Item, Page, PlannerProps, PlannerState } from './data/model';
import { blankPlan, newItem } from './data/plan';
import { read, watch, write } from './data/storage';
import { Button, Icon, IconButton, Reduced, SaveError, c, f, s } from './components/ui';

const screens = {
  today:Today, calendar:Calendar, sources:Calendar, progress:Progress, review:Progress,
  history:Progress, points:Progress, habits:Progress, garden:Garden, journal:Garden, care:Garden,
  more:More, settings:More, health:More, sharing:More, reminders:More, boundary:More,
  timer:Timer, energy:Energy, rest:Rest,
};
const mark='<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="13" fill="#175542"/><path d="M8 21Q12 20 15 24L18 27Q24 13 32 12" fill="none" stroke="#fffef1" stroke-width="4" stroke-linecap="round"/><path d="M18 18Q9 18 10 9Q19 9 18 18" fill="#c5e595"/></svg>';

function Navigation({page, go, wide, today, add}:PlannerProps) {
  const active = screens[page]===Progress ? 'progress' : screens[page]===Calendar ? 'calendar'
    : screens[page]===Garden ? wide?'garden':'more' : screens[page]===More ? 'more' : 'today';
  function tab(name:Page,label:string) {
    const selected=name===active;
    const color=selected ? c.action:c.muted;
    return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{selected}} aria-current={selected?'page':undefined}
      onPress={()=>go(name)} style={({pressed})=>[s.target,wide?[s.row,{paddingHorizontal:14}]:{flex:1,gap:4,paddingVertical:5},
        (pressed||(wide&&selected))&&{backgroundColor:c.pale}]}>
      <Icon name={name} color={color} size={wide?18:22}/>
      <Text style={{fontSize:wide?15:12,fontFamily:selected?f.bold:f.medium,color}}>{label}</Text>
    </Pressable>;
  }
  return <View style={wide?s.row:[s.row,styles.bottom]}>
    {tab('today','Today')}{tab('calendar','Calendar')}
    {!wide&&<Pressable accessibilityRole="button" accessibilityLabel="Add a plan" style={[s.target,styles.plus]}
      onPress={()=>add(today)}><Icon name="plus" color={c.white} size={27}/></Pressable>}
    {tab('progress','Progress')}{wide&&tab('garden','Garden')}{tab('more','More')}
  </View>;
}

function Header(props:PlannerProps) {
  const {state,today,wide,go,add,page}=props;
  const balance=useMemo(()=>ledger(state,today).balance,[state,today]);
  const due=dueReminders(state,today).length;
  return <View style={styles.bar}>
    <View style={[s.between,styles.header,wide&&{minHeight:80,paddingHorizontal:32}]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Re-Schedule home" style={[s.row,{minHeight:44}]} onPress={()=>go('today')}>
        <SvgXml width={wide?38:33} height={wide?38:33} xml={mark}/>
        <Text style={[s.heading,{fontSize:wide?22:19,letterSpacing:-.7}]}>Re-Schedule</Text>
      </Pressable>
      {wide&&<Navigation {...props}/>}
      <View style={s.row}>
        <Pressable accessibilityRole="button" accessibilityLabel={balance+' points'} style={[s.row,s.target,{paddingHorizontal:8}]}
          onPress={()=>go('points')}>
          <Icon name="leaf" size={19}/><Text style={s.bold}>{balance}</Text>
        </Pressable>
        <View>
          <IconButton name="bell" label={due?due+' reminders due':'Reminders'} onPress={()=>go('reminders')}/>
          {!!due&&<View pointerEvents="none" style={styles.alert}/>}
        </View>
        {wide&&page!=='calendar'&&<Button icon="plus" label="Add plan" onPress={()=>add(today)}/>}
      </View>
    </View>
  </View>;
}

function loadPlan(raw:string|null):PlannerState {
  if (raw===null) return blankPlan();
  const state:PlannerState=JSON.parse(raw);
  if (!Number.isInteger(state.revision) || !Array.isArray(state.items) ||
    !state.items.every(item=>isCivilDay(item.start) && item.minutes && item.versions && Array.isArray(item.days)) ||
    !state.entries || !state.garden?.beds || !state.reminders || !state.energy ||
    !Array.isArray(state.sources) || !Array.isArray(state.rest)) throw new Error('Invalid saved plan');
  return state;
}

export default function Planner() {
  const params=useLocalSearchParams<{page?:string;id?:string}>();
  const page=pages.find(p=>p===params.page)??'today';
  const selectedId=params.id||undefined;
  const {width,fontScale}=useWindowDimensions();
  const wide=width>=1040 && fontScale<=1.25;
  const [loaded,fontError]=useFonts({
    DMSans:DMSans_400Regular,DMMedium:DMSans_500Medium,DMBold:DMSans_700Bold,DMSerif:DMSerifDisplay_400Regular,
  });
  const [reduced,setReduced]=useState(true);
  const [stored,setState]=useState<PlannerState>();
  const [now,tick]=useState(()=>new Date());
  const [message,notify]=useState('');
  const [error,report]=useState('');
  const [editor,editItem]=useState<Item>();
  const [active,setActive]=useState<{id:string;day:string}>();
  const snapshot=useRef<string|null>(null);
  const close=useCallback(()=>{editItem(undefined);setActive(undefined);},[]);
  const reload=useCallback(()=>{
    try {
      const raw=read();
      setState(loadPlan(raw));
      snapshot.current=raw;
      report('');
      close();
    } catch {
      report('Couldn’t read your planner on this device. Check storage access and try again. Your data has been left in place.');
    }
  },[close]);
  useEffect(()=>{
    const start=setTimeout(reload,0);
    const unwatch=watch(reload);
    const refresh=()=>tick(new Date());
    const interval=setInterval(refresh,30000);
    const app=AppState.addEventListener('change',status=>{if(status==='active')refresh();});
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const motion=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);
    return ()=>{clearTimeout(start);unwatch();clearInterval(interval);app.remove();motion.remove();};
  },[reload]);
  useEffect(()=>{
    if (!message) return;
    if (Platform.OS==='ios') AccessibilityInfo.announceForAccessibility(message);
    const handle=setTimeout(()=>notify(''),3200);
    return ()=>clearTimeout(handle);
  },[message]);
  const today=stored?plannerDate(stored,now):'';
  const state=useMemo(()=>{
    if (!stored) return;
    let current=stored;
    if (stored.nextBoundary && today>stored.nextBoundary.after)
      current={...stored,boundary:stored.nextBoundary.hour,nextBoundary:undefined};
    if (current.timer && current.timer.day!==today) current={...current,timer:undefined};
    return current;
  },[stored,today]);
  if (!state || (!loaded && !fontError)) return <View style={[s.target,{flex:1,padding:32,gap:16}]}>
    {error?<><Text accessibilityRole="alert">{error}</Text><Button label="Retry" onPress={reload}/></>:
      <ActivityIndicator accessibilityLabel="Opening your planner" color={c.action}/>}
  </View>;
  function go(next:Page,id?:string){
    close();
    notify('');
    router.setParams({page:next,id:id??''});
  }
  const save:PlannerProps['save']=(next,note)=>{
    try {
      if (read()!==snapshot.current || (snapshot.current && JSON.parse(snapshot.current).revision!==next.revision)) {
        reload();
        notify('Your plan changed in another window. Please try again.');
        return false;
      }
      if (plannerDate(next)!==today) {
        tick(new Date());close();notify('Your day changed. Review today’s plan.');return false;
      }
      const updated={...next,revision:next.revision+1};
      const raw=JSON.stringify(updated);
      write(raw);
      snapshot.current=raw;
      setState(updated);
      report('');
      if(note)notify(note);
      return true;
    } catch {
      report('Couldn’t save changes. Check available storage and try again.');
      return false;
    }
  };
  const props:PlannerProps={
    state,today,page,selectedId,wide,reduced,go,save,
    open:(item,day)=>setActive({id:item.id,day}),
    edit:item=>{setActive(undefined);editItem(state.items.find(i=>i.id===item.id)??item);},
    add:(day,time)=>editItem(newItem(day,time)),
  };
  const item=state.items.find(i=>i.id===active?.id);
  const Screen=screens[page];
  const desktop=wide&&['today','progress','garden','more'].includes(page);
  return <Reduced.Provider value={reduced}><SaveError.Provider value={error}>
    <SafeAreaView style={{flex:1,backgroundColor:c.paper}}>
      <StatusBar style="dark"/>
      {(wide||page==='today')&&<Header {...props}/>}
      {!!error&&<Text accessibilityRole="alert" style={[s.body,{padding:12,color:c.red}]}>{error}</Text>}
      <View key={page+selectedId+today} style={{flex:1}}>
        {page==='calendar'?<Calendar {...props}/>:<ScrollView keyboardShouldPersistTaps="handled"
          contentContainerStyle={{alignSelf:'center',maxWidth:desktop?1180:680,width:'100%',padding:wide?32:20,paddingBottom:48,gap:20}}>
          <Screen {...props}/>
        </ScrollView>}
        {!!message&&<View pointerEvents="none" style={styles.toast}>
          <Text accessibilityLiveRegion="polite" style={[s.body,{color:c.white}]}>{message}</Text>
        </View>}
      </View>
      {!wide&&<Navigation {...props}/>}
      {editor&&<Editor state={state} today={today} save={save} initial={editor} close={close}/>}
      {item&&active&&<Effort {...props} item={itemFor(item,active.day)} day={active.day} close={close}/>}
    </SafeAreaView>
  </SaveError.Provider></Reduced.Provider>;
}

const styles=StyleSheet.create({
  bar:{backgroundColor:c.white,borderBottomColor:c.line,borderBottomWidth:1},
  header:{width:'100%',maxWidth:1480,alignSelf:'center',minHeight:64,paddingHorizontal:20},
  bottom:{paddingVertical:8,paddingHorizontal:8,backgroundColor:c.white,borderTopWidth:1,borderTopColor:c.line,gap:2},
  plus:{width:52,height:52,borderRadius:18,backgroundColor:c.action},
  alert:{position:'absolute',right:7,top:8,width:10,height:10,borderRadius:5,backgroundColor:'#B44424'},
  toast:{position:'absolute',bottom:16,alignSelf:'center',maxWidth:'92%',paddingVertical:12,paddingHorizontal:18,borderRadius:12,backgroundColor:c.ink},
});
