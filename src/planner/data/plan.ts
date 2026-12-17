import { entryKey, localDay, shiftDay } from '../../shared/domain';
import type { Tier } from '../../shared/domain';
import { createGarden } from './garden-data';
import { isRest, itemsOn, monday, plannerDate, tierFor } from './model';
import type { Item, Log, PlannerState } from './model';

export function blankPlan():PlannerState {
  return { items:[], entries:{}, rest:[], energy:{}, garden:createGarden(localDay()), sources:[],
    boundary:0, revision:0, reminders:{} };
}

export function newItem(day:string,time?:string):Item {
  return {id:'',kind:'habit',start:day,name:'',days:[0,1,2,3,4,5,6],target:3,window:'Anytime',time,
    icon:'plant',versions:{Full:'',Mini:'',Micro:''},minutes:{Full:20,Mini:10,Micro:2},unit:'cups'};
}

export function starters(day:string):Item[] {
  const base = newItem(day);
  return [
    {...base,name:'Take a walk',window:'Morning',icon:'walk',minutes:{Full:30,Mini:10,Micro:3},
      versions:{Full:'Walk for half an hour',Mini:'Around the block',Micro:'Step outside'}},
    {...base,name:'Read a book',icon:'read',minutes:{Full:25,Mini:10,Micro:2},
      versions:{Full:'One chapter',Mini:'Five pages',Micro:'One paragraph'}},
    {...base,name:'Write in my journal',icon:'write',window:'Evening',minutes:{Full:10,Mini:4,Micro:1},
      versions:{Full:'One page',Mini:'Three lines',Micro:'One word'}},
  ];
}
export function effectiveDate(state:PlannerState, original:Item, draft:Item, today:string) {
  if (!original.id || original.kind==='task' || original.start>today) return today;
  const weeklyChange = original.kind!==draft.kind || (draft.kind==='weekly' && original.target!==draft.target);
  const done = state.entries[entryKey(original.id,today)]?.done;
  const from = weeklyChange ? shiftDay(monday(today),7) : done ? shiftDay(today,1) : today;
  const pending = original.history?.at(-1)?.until;
  return pending && pending > from ? pending : from;
}
export function withItem(state:PlannerState, draft:Item, today:string):PlannerState {
  const id = 'plan-'+(state.revision+1);
  if (!draft.id) return {...state,items:[...state.items,{...draft,id}]};
  const original = state.items.find(i=>i.id===draft.id);
  if (!original || original.end) throw new Error('This plan has changed. Reopen it before editing.');
  let updated = draft;
  if (original.kind!=='task' && original.start<=today) {
    const until = effectiveDate(state, original, draft, today);
    const { history = [], ...rule } = original;
    const since = history.at(-1)?.until ?? original.start;
    // Keep the same ID for check-ins, tallies, reminders and one-off moves.
    updated = { ...draft, start: original.start,
      history: since < until ? [...history, { ...rule, until }] : history };
  }
  return {...state,items:state.items.map(i=>i.id===draft.id?updated:i)};
}
export function withLog(state:PlannerState,item:Item,day:string,patch:Log) {
  const key=entryKey(item.id,day);
  return {...state,entries:{...state.entries,[key]:{...state.entries[key],...patch}}};
}
export function checkIn(state:PlannerState,plan:Item,day:string,done:boolean,tier?:Tier,count?:number) {
  const item=itemsOn(state,day).find(i=>i.id===plan.id);
  if (!item || day!==plannerDate(state)) return;
  const log=state.entries[entryKey(item.id,day)];
  if (!!log?.done===done) return;
  if (done && isRest(state,day) && item.kind!=='task') return;
  if (done && item.kind==='limit' && (count ?? log?.count ?? 0)>item.target) return;
  const next=withLog(state,item,day,{done,skipped:false,tier:tier??tierFor(state,item,day),count:count??log?.count});
  if (next.timer?.id===item.id) next.timer=undefined;
  return next;
}
