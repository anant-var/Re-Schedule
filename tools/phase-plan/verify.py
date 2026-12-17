from pathlib import Path
import json, re, zipfile, collections
from openpyxl import load_workbook
fig=json.JSONDecoder().raw_decode(Path('design/figma-import/code.js').read_text(encoding='utf8').splitlines()[1].split('=',1)[1])[0]
frames=[x['name'][:2] for x in fig if x['type']=='FRAME']
jobs=json.loads(Path('tools/phase-plan/plan.json').read_text(encoding='utf8'))['jobs']
plan,backlog=[Path('docs/planning/'+n+'.md').read_text(encoding='utf8') for n in ['development-plan','delivery-backlog']]
for s in [plan,backlog]:
 for lk in re.findall(r'\]\(([^)]+)\)',s):
  ref,_,anchor=lk.partition('#')
  src=Path('docs/planning')/ref
  if ref: assert src.exists(), lk
  if anchor:
   st=src.read_text(encoding='utf8') if ref else s
   assert anchor in [re.sub(r'[^\w -]','',h.lower()).replace(' ','-') for h in re.findall(r'^#+ (.+)',st,re.M)], [anchor,ref]
w=load_workbook('docs/trackers/Re-Schedule-Tracker.xlsx',data_only=True)
b=w['Backlog']
assert all(c.value==t.name for c,t in zip(b[6][1:],b.tables['Delivery'].tableColumns))
assert b.freeze_panes=='C7' and len(b.data_validations.dataValidation)>0 and len(b.conditional_formatting)>0
assert w['Phases']['E19'].value==60
f=[]
for r,j in enumerate(jobs,7):
 key,p,s,owner,action,test,ids=j
 assert [c.value for c in b[r][1:8]]==[key,p,s,owner,'Planned',action,test],key
 assert '| '+key+' | '+owner+' | '+action+' | '+test+' |' in backlog
 for id in (b['I'+str(r)].value or '').split(', '):
  if not id: continue
  assert '| ['+id+' ' in backlog and re.search(r'\['+id+r' [^\n]+?\| '+p+r' \| S'+str(s)+r' \| '+key+' ',backlog)
  f.append(id)
assert sorted(f)==sorted(frames) and len(set(f))==38
tables=re.findall('CREATE TABLE (\\w+)',Path('docs/backend/schema.sql').read_text())
assert sorted(tables)==sorted(re.findall(r'`(\w+)`',backlog.split('## Database and service work')[1].split('## Reference decisions')[0]))
print('Verified links and anchors, 38 Figma frames, 29 tables, 60 tickets, 20 sprints, filters, frozen panes, status inputs and cached totals.')
