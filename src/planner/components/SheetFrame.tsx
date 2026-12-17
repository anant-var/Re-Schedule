import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type FrameProps = {title:string;children:ReactNode;onClose:()=>void;reduced:boolean};

export default function SheetFrame({children,onClose,reduced}:FrameProps) {
  const insets = useSafeAreaInsets();
  const [offset] = useState(()=>new Animated.Value(reduced?0:24));
  useEffect(()=>{
    if (reduced) { offset.setValue(0); return; }
    const enter = Animated.timing(offset,{toValue:0,duration:190,easing:Easing.out(Easing.cubic),useNativeDriver:true});
    enter.start();
    return ()=>enter.stop();
  },[offset,reduced]);
  return <Modal visible transparent animationType="none" onRequestClose={onClose}>
    <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined}
      style={{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(19,48,39,.4)',paddingTop:insets.top+12}}>
      <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onClose}/>
      <Animated.View accessibilityViewIsModal style={{maxHeight:'96%',width:'100%',maxWidth:560,alignSelf:'center',
        borderTopLeftRadius:24,borderTopRightRadius:24,backgroundColor:'#FAFBF7',transform:[{translateY:offset}]}}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:20,paddingBottom:insets.bottom+20}}>
          {children}
        </ScrollView>
      </Animated.View>
    </KeyboardAvoidingView>
  </Modal>;
}
