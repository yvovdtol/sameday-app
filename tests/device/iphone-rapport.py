"""Vat de foutrapporten van de iPhone-simulator samen: soort fout, reden en de plek in de code."""
import glob, json, os, sys

files = sorted(glob.glob(os.path.expanduser('~/Library/Logs/DiagnosticReports/SameDay*.ips')), key=os.path.getmtime)
for f in files[-int(sys.argv[1] if len(sys.argv) > 1 else 2):]:
    d = json.loads(open(f).read().split('\n', 1)[1])
    img = d.get('usedImages', [])
    print('== ', os.path.basename(f), d.get('exception'), json.dumps(d.get('asi')), d.get('termination', {}).get('indicator'))

    def show(name, frames):
        print('--', name)
        for x in frames[:45]:
            lib = img[x['imageIndex']].get('name', '?') if x.get('imageIndex', -1) < len(img) else '?'
            print('  ', lib, (x.get('symbol') or hex(x.get('imageOffset', 0)))[:170], x.get('sourceFile', ''), x.get('sourceLine', ''))

    if d.get('lastExceptionBacktrace'):
        show('uitzondering', d['lastExceptionBacktrace'])
    for i, t in enumerate(d['threads']):
        if t.get('triggered'):
            show(f"draad {i} {t.get('name') or t.get('queue')}", t['frames'])
