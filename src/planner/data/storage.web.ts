const key = 're-schedule.planner.v1';
export const read = () => localStorage.getItem(key);
export const write = (value:string) => localStorage.setItem(key,value);
export function watch(reload:()=>void) {
  const update = (event:StorageEvent) => { if (event.key === key) reload(); };
  window.addEventListener('storage',update);
  return ()=>window.removeEventListener('storage',update);
}
