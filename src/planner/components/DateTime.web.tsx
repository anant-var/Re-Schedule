import type { InputProps } from './DateTime';
export default function DateTime({label,type,value,onChange,min}:InputProps) {
  return <label className="planner-field">{label}
    <input type={type} value={value} min={min} onChange={event=>onChange(event.target.value)}/>
  </label>;
}
