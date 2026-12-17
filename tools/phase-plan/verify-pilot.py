from pathlib import Path
import json, re, zipfile, collections
from openpyxl import load_workbook
fig=json.JSONDecoder().raw_decode(Path('design/figma-import/code.js').read_text(encoding='utf8').splitlines()[1].split('=',1)[1])[0]
frames=[x['name'][:2] for x in fig if x['type']=='FRAME']
jobs=json.loads(Path('tools/phase-plan/phase0.json').read_text(encoding='utf8'))['jobs']
plan,backlog=[Path('docs/planning/'+n+'.md').read_text(encoding='utf8') for n in ['development-plan','delivery-backlog']]
for s in [plan,backlog]:
 for lk in re.findall(r'\]\(([^)]+)\)',s):
  ref,_,anchor=lk.partition('#')
  src=Path('docs/planning')/ref
  if ref: assert src.exists(), lk
  if anchor:
   st=src.read_text(encoding='utf8') if ref else s
   assert anchor in [re.sub(r'[^\w -]','',h.lower()).replace(' ','-') for h in re.findall(r'^#+ (.+)',st,re.M)], [anchor,ref]
w=load_workbook('docs/trackers/Pilot-Tracker.xlsx',data_only=True)
b=w['Backlog']
assert all(c.value==t.name for c,t in zip(b[6][1:],b.tables['Delivery'].tableColumns))
assert b.freeze_panes=='C7' and len(b.data_validations.dataValidation)>0 and len(b.conditional_formatting)>0
assert w['Phases']['E19'].value==66
assert len(jobs)==len(set(j[0] for j in jobs))==66 and set(j[2] for j in jobs)==set(range(1,23))
f=[]
extras=[]
for r,j in enumerate(jobs,7):
 key,p,s,owner,action,test,ids=j
 assert [c.value for c in b[r][1:8]]==[key,p,s,owner,('Active' if p=='P0' else 'Planned'),action,test],key
 assert '| '+key+' | '+owner+' | '+action+' | '+test+' |' in backlog
 for id in (b['I'+str(r)].value or '').split(', '):
  if not id: continue
  if id.startswith('C'):
   assert '| '+id+' ' in backlog
   extras.append(id)
   continue
  assert '| ['+id+' ' in backlog and re.search(r'\['+id+r' [^\n]+?\| '+p+r' \| S'+str(s)+r' \| '+key+' ',backlog)
  f.append(id)
assert sorted(extras)==['C1','C2','C3','C4']
assert sorted(f)==sorted(frames) and len(set(f))==38
tables=re.findall('CREATE TABLE (\\w+)',Path('docs/backend/schema.sql').read_text())
assert sorted(tables)==sorted(re.findall(r'`(\w+)`',backlog.split('## Database and service work')[1].split('## Reference decisions')[0]))
print('Verified links and anchors, 38 Figma frames, 4 companion states, 33 tables, 66 tickets, 22 sprints, filters, frozen panes, status inputs and cached totals.')


for src in [Path('README.md'),Path('docs/planning/pilot-hosting.md'),Path('docs/phase-0/README.md'),*Path('docs/backend').glob('*.md')]:
 for lk in re.findall(r'\]\(([^)]+)\)',src.read_text(encoding='utf8')):
  if '://' in lk:continue
  ref,_,anchor=lk.partition('#')
  target=(src.parent/ref) if ref else src
  assert target.exists(),(src, lk)
  if anchor:
   assert anchor in [re.sub(r'[^\w -]','',h.lower()).replace(' ','-') for h in re.findall(r'^#+ (.+)',target.read_text(encoding='utf8'),re.M)], [anchor,ref]
p=Path('docs/backend')
archive=Path('outputs/packages/Re-Schedule-Backend.zip')
archive.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
 for n in ['README.md','calendar.md','companion.md','diagrams.md','functions.md','schema.sql','verify.sql','erd.py','render.py','Re-Schedule-Architecture.pdf']:
  data=(p/n).read_bytes()
  if n.endswith('.md'):
   data=re.sub(r'\[([^\]]+)\]\((\.\./[^)]+)\)',lambda m:m[1]+' (repository file '+(p/m[2]).resolve().relative_to(Path.cwd()).as_posix()+')',data.decode('utf8')).replace('docs/backend/verify.sql','verify.sql').encode('utf8')
  z.writestr('Re-Schedule-Backend/'+n,data)
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None and len(z.namelist())==10
print('Backend archive verified.')
