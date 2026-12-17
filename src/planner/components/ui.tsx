import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { StyleProp, TextInputProps, ViewStyle } from 'react-native';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { art, paths } from '../../../design/wix-preview/art';
import SheetFrame from './SheetFrame';

export const c = {
  ink:'#193B32', action:'#185A45', paper:'#FAFBF7', white:'#FFFFFF', muted:'#586D63',
  line:'#DFE7E0', pale:'#E8F1E5', red:'#A4372C', blue:'#E2EDFF', peach:'#FFE8D9',
};
export const f = { regular:'DMSans', medium:'DMMedium', bold:'DMBold', serif:'DMSerif' };
export const Reduced = createContext(true);
export const SaveError = createContext('');
export const s = StyleSheet.create({
  row:{flexDirection:'row',alignItems:'center',gap:8},
  between:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},
  title:{fontFamily:f.serif,fontSize:34,lineHeight:42,color:c.ink,flexShrink:1},
  heading:{fontFamily:f.bold,fontSize:19,lineHeight:26,color:c.ink},
  body:{fontFamily:f.regular,fontSize:15,lineHeight:22,color:c.ink},
  bold:{fontFamily:f.bold,fontSize:15,lineHeight:21,color:c.ink},
  small:{fontFamily:f.regular,fontSize:13,lineHeight:19,color:c.muted},
  card:{backgroundColor:c.white,padding:16,borderWidth:1,borderColor:c.line,borderRadius:16,gap:12},
  line:{height:1,backgroundColor:c.line},
  field:{backgroundColor:c.white,borderRadius:12,borderWidth:1,borderColor:'#81978B',paddingHorizontal:12,paddingVertical:11,minHeight:48},
  target:{minHeight:44,minWidth:44,alignItems:'center',justifyContent:'center',borderRadius:12},
  menuRow:{minHeight:60,paddingVertical:10,gap:14,borderBottomColor:c.line,borderBottomWidth:1,borderRadius:0},
});

const symbols:Record<string,string> = {
  calendar:paths.week, sliders:paths.filter, history:'M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m4 0v5l3 2',
  book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  droplet:'M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2Z',
  minus:'M4 12h16', play:'M6 3v18l14-9z', pause:'M8 4v16m8-16v16',
  garden:'M12 21V10q0-8 9-8 0 8-9 8Zm0 5Q3 15 3 7q9 0 9 8ZM6 21h12',
  ...paths,
};
export function Icon({name,size=21,color=c.action}:{name:string;size?:number;color?:string}) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
    <Path d={symbols[name] ?? paths.leaf} stroke={color} strokeWidth={name==='progress'?2.6:1.8} strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>;
}
export function Art({name,size=44}:{name:string;size?:number}) {
  const [backgroundColor,stroke,shape] = art[name] ?? art.plant;
  return <View style={{backgroundColor,width:size,height:size,borderRadius:size*.3,alignItems:'center',justifyContent:'center'}}>
    <SvgXml width={size*.72} height={size*.72} xml={`<svg viewBox="0 0 36 36" fill="none" stroke="${stroke}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`}/>
  </View>;
}
type Action = { label:string; onPress:()=>void; disabled?:boolean; style?:StyleProp<ViewStyle> };
export function Button({label, onPress, variant='primary', disabled, style, icon, accessibilityLabel}:Action & {
  variant?:'primary'|'secondary'|'plain'|'danger'; icon?:string; accessibilityLabel?:string;
}) {
  const color = variant==='primary'||variant==='danger'? c.white:c.action;
  const backgroundColor = {primary:c.action,danger:c.red,secondary:c.pale,plain:'transparent'}[variant];
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} disabled={disabled}
    accessibilityState={{disabled:!!disabled}} onPress={onPress}
    style={({pressed})=>[s.row,s.target,{backgroundColor,paddingHorizontal:variant==='plain'?6:15,paddingVertical:10},style,
      {opacity:disabled?.46:pressed?.78:1}]}>
    {icon && <Icon name={icon} size={18} color={color}/>}
    <Text style={{fontSize:14,lineHeight:20,fontFamily:f.bold,color,textAlign:'center',flexShrink:1}}>{label}</Text>
  </Pressable>;
}
export function IconButton({name,label,onPress,disabled,style}:Action & { name:string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} disabled={disabled}
    style={({pressed})=>[s.target,{backgroundColor:pressed?c.pale:'transparent',opacity:disabled?.45:1},style]}>
    <Icon name={name} color={c.ink}/>
  </Pressable>;
}
export function Heading({title,back,right}:{title:string;back?:()=>void;right?:ReactNode}) {
  return <View style={s.between}>
    {back && <IconButton name="left" label="Back" onPress={back} style={{marginLeft:-10}}/>}
    <Text accessibilityRole="header" style={[s.title,{flex:1}]}>{title}</Text>
    {right}
  </View>;
}
export function Row({title,detail,icon,onPress,right}:{title:string;detail?:string;icon?:string;onPress?:()=>void;right?:ReactNode}) {
  const content = <>
    {icon && <Icon name={icon}/>}
    <View style={{flex:1,gap:3}}>
      <Text style={s.bold}>{title}</Text>
      {!!detail && <Text style={s.small}>{detail}</Text>}
    </View>
    {right ?? (onPress && <Icon name="right" color={c.muted} size={17}/>)}
  </>;
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress}
    style={({pressed})=>[s.row,s.menuRow,pressed && {backgroundColor:c.pale}]}>{content}</Pressable>
    : <View style={[s.row,s.menuRow]}>{content}</View>;
}

export function Segments<T extends string>({options,value,onChange,label}:{
  options:readonly T[]; value:T; onChange:(option:T)=>void; label:string;
}) {
  const reduced = useContext(Reduced);
  const [width, measure] = useState(0);
  const [offset] = useState(()=>new Animated.Value(0));
  const selected = options.indexOf(value);
  const target = selected * width;
  useEffect(()=>{
    if (!width || reduced) { offset.setValue(target); return; }
    const animation = Animated.timing(offset,{toValue:target,duration:150,easing:Easing.out(Easing.quad),useNativeDriver:Platform.OS!=='web'});
    animation.start();
    return ()=>animation.stop();
  },[target,offset,width,reduced]);
  return <View accessibilityLabel={label} style={{borderWidth:1,borderColor:c.line,padding:3,borderRadius:16,backgroundColor:'#E9EEE6'}}>
    <View style={{flexDirection:'row'}} onLayout={event=>{
      const next=event.nativeEvent.layout.width/options.length;
      if (next!==width) {offset.setValue(selected*next);measure(next);}
    }}>
      {width>0 && selected>=0 && <Animated.View pointerEvents="none" style={{position:'absolute',top:0,bottom:0,width,
        backgroundColor:c.white,borderRadius:12,transform:[{translateX:offset}]}}/>}
      {options.map(option=><Pressable key={option} accessibilityRole="button" accessibilityState={{selected:value===option}} aria-pressed={value===option}
        onPress={()=>{if(option!==value)onChange(option);}} style={[s.target,{flex:1,paddingVertical:6}]}>
        <Text style={{color:value===option?c.action:c.muted,fontSize:13,fontFamily:value===option?f.bold:f.medium,textAlign:'center'}}>{option}</Text>
      </Pressable>)}
    </View>
  </View>;
}

export function Field({label,style,...props}:TextInputProps & {label:string}) {
  return <View style={{gap:6}}>
    <Text style={[s.bold,{fontSize:14}]}>{label}</Text>
    <TextInput accessibilityLabel={label} placeholderTextColor={c.muted} style={[s.body,s.field,style]} {...props}/>
  </View>;
}
export function Sheet({title, onClose, children}:{title:string;onClose:()=>void;children:ReactNode}) {
  const reduced = useContext(Reduced);
  const error = useContext(SaveError);
  return <SheetFrame title={title} onClose={onClose} reduced={reduced}>
    <View style={{gap:18}}>
      <View style={s.between}>
        <Text style={[s.title,{fontSize:30,lineHeight:38}]} accessibilityRole="header">{title}</Text>
        <IconButton name="close" label="Close" onPress={onClose} style={{borderWidth:1,borderColor:c.line,backgroundColor:c.white}}/>
      </View>
      {!!error&&<Text accessibilityRole="alert" style={[s.body,{color:c.red}]}>{error}</Text>}
      {children}
    </View>
  </SheetFrame>;
}
