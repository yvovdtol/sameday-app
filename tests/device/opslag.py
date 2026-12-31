"""Zet gegevens in de opslag van de app op de emulator, of toont hoe ze bewaard zijn (tests/device/gegevens.sh)."""
import os, sqlite3, subprocess, sys

DB = '/data/data/app.sameday.mobile/databases/RKStorage'
KEY = 'sameday:data:v1'
adb = lambda *a: subprocess.run(['adb', *a], check=True, capture_output=True, text=True).stdout
adb('shell', 'am force-stop app.sameday.mobile')
for f in ('/tmp/rk', '/tmp/rk-wal', '/tmp/rk-journal'):
    if os.path.exists(f): os.remove(f)
adb('pull', DB, '/tmp/rk')
subprocess.run(['adb', 'pull', DB + '-wal', '/tmp/rk-wal'], capture_output=True)
c = sqlite3.connect('/tmp/rk')
how = sys.argv[1]
if how == 'toon':
    for k, n, v in c.execute('select key, length(value), substr(value, 1, 14) from catalystLocalStorage order by key'): print(k, n, v)
    sys.exit()
data = open(sys.argv[2]).read()
c.execute('delete from catalystLocalStorage where key like ?', (KEY + '%',))
put = lambda k, v: c.execute('insert into catalystLocalStorage(key, value) values(?, ?)', (k, v))
if how == 'heel': put(KEY, data)
else:
    n = 400_000
    parts = [data[i:i + n] for i in range(0, len(data), n)]
    for i, p in enumerate(parts): put(f'{KEY}:part:proef:{i}', p)
    put(KEY, f'sdparts1:{len(parts)}:proef:{KEY}:part:')
c.commit(); c.execute('pragma wal_checkpoint(truncate)'); c.close()
print(how, len(data), 'tekens')
owner = adb('shell', f'stat -c %U:%G {DB}').strip()
adb('push', '/tmp/rk', DB)
adb('shell', f'rm -f {DB}-wal {DB}-shm {DB}-journal; chown {owner} {DB}; chmod 660 {DB}; restorecon {DB}')
