import Storage from 'expo-sqlite/kv-store';

const key = 're-schedule.planner.v1';
export const read = (): string | null => Storage.getItemSync(key);
export const write = (value:string) => Storage.setItemSync(key,value);
export const watch = (_reload:()=>void) => () => {};
