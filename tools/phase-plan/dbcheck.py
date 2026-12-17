import subprocess as sp,tempfile,secrets,os,socket
from pathlib import Path
pg=Path('C:/Program Files/PostgreSQL/18/bin')
def run(name,*args):
    return sp.run([str(pg/(name+'.exe')),*map(str,args)],check=True,env=env,stdout=sp.PIPE if name=='psql' else sp.DEVNULL,text=True,timeout=100)
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0))
    port=sock.getsockname()[1]
Path('tmp').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(prefix='phase0-',dir='tmp') as t:
    t=Path(t).resolve()
    env={**os.environ,'PGPASSWORD':secrets.token_hex(24),'PGUSER':'phase0','PGHOST':'127.0.0.1','PGPORT':str(port)}
    db=t/'cluster'
    pw=t/'pw'
    pw.write_text(env['PGPASSWORD'])
    run('initdb','-D',db,'-U','phase0','-A','scram-sha-256','--pwfile',pw,'--no-locale','-E','UTF8')
    run('pg_ctl','-D',db,'-l',t/'log','-o',f'-p {port} -h 127.0.0.1','-w','start')
    try:
        print(run('psql','-X','-d','postgres','-f','docs/backend/verify.sql').stdout[-195:])
    finally:
        run('pg_ctl','-D',db,'-m','fast','-w','stop')
