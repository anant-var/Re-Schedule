import { Field } from './ui';
export type InputProps = {label:string;type:'date'|'time';value:string;onChange:(text:string)=>void;min?:string};
export default function DateTime({label,type,value,onChange}:InputProps) {
  const format = type==='date'?'YYYY-MM-DD':'HH:MM';
  return <Field label={label+' ('+format+')'} value={value} onChangeText={onChange} placeholder={format} autoCorrect={false} maxLength={format.length}/>;
}
