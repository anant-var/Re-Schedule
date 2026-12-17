"""Refresh the physical ER views from the reference DDL. Uses the Python standard library."""
from pathlib import Path
import re

root = Path(__file__).resolve().parent
ddl = (root / 'schema.sql').read_text(encoding='utf8')
tables = dict(re.findall(r'CREATE TABLE (\w+) \((.*?)\n\);', ddl, re.S))
parts = {
    'Accounts and operation delivery': 'account day_policy device operation change_batch job legacy_import',
    'Scheduling and points': 'habit habit_rule habit_size habit_day occurrence checkin week_result point_entry task',
    'Reminders, health and sharing': 'reminder health_link suggestion share_grant encouragement',
    'External calendars': 'connection calendar_source calendar_item',
    'Willowbrook': 'garden plot inventory visitor garden_event',
    'Companion and weather': 'companion habit_context forecast_cache daily_proposal',
}
assert sorted(tables) == sorted(' '.join(parts.values()).split())
types = r'uuid|text|bigint|integer|smallint|boolean|date|time|timestamptz|jsonb'
fields = {}
for name, body in tables.items():
    cols = re.findall(r'(?:^|,)\s*(\w+)\s+(' + types + r')\b',body)
    assert cols, name
    pk = re.search(r'PRIMARY KEY\s*\(([^)]+)\)', body)
    keys = pk.group(1).split(',') if pk else [cols[0][0]]
    assert all(k in dict(cols) for k in keys)
    fields[name] = (cols,keys)

def relations(child):
    for line in tables[child].splitlines():
        match = re.search(r'REFERENCES (\w+)',line)
        if not match:
            continue
        parent = match.group(1)
        fk = re.search(r'FOREIGN KEY\s*\((.*?)\)',line)
        cols = fk.group(1).split(',') if fk else [line.split()[0]]
        optional = any(c in {'chosen_size','after_habit_id','action_id','monday','habit_id'} and
                       re.search(r'\b'+c+r'\s+(uuid|text|date)\s*[,\n]',tables[child])
                       for c in cols)
        a = '|o' if optional else '||'
        # The partial weekly_penalty index and the reason check cap this FK at one posting.
        weekly_charge = (parent, child) == ('week_result', 'point_entry')
        b = 'o|' if fields[child][1] == cols or weekly_charge else 'o{'
        yield parent, cols, '    '+parent+' '+a+'--'+b+' '+child+' : "'+', '.join(cols)+'"'

marker = '<!-- generated from schema.sql -->'
dest = root/'diagrams.md'
out = [dest.read_text(encoding='utf8').split(marker)[0].rstrip(), '',marker,'']
count = 0
for title, names in parts.items():
    names = names.split()
    links = [l for name in names for l in relations(name)]
    count += len(links)
    out.extend(['### '+title,'','```mermaid','erDiagram'])
    for name in names:
        cols, keys = fields[name]
        fks = {c for _,cs,_ in relations(name) for c in cs}
        out.append('    '+name+' {')
        for col, typ in cols:
            flags = ', '.join(v for v,test in [('PK',col in keys),('FK',col in fks)] if test)
            out.append(('        '+typ+' '+col+' '+flags).rstrip())
        out.append('    }')
    out.extend(l for _,_,l in links)
    out.extend(['```',''])
assert count == ddl.count('REFERENCES '), (count, ddl.count('REFERENCES '))
dest.write_text('\n'.join(out),encoding='utf8')
print(len(tables),'tables,',count,'foreign keys')

