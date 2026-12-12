import json, os, sys, time, urllib.request
UA='PahunContentBot/1.0 (craft catalogue; https://pahun.in)'
d=json.load(open(sys.argv[1])); os.makedirs('thumbs',exist_ok=True)
for cid,cs in d.items():
    for i,c in enumerate(cs):
        p=f'thumbs/{cid}__{i}.jpg'
        if os.path.exists(p) or not c.get('thumb'): continue
        for t in range(5):
            try:
                open(p,'wb').write(urllib.request.urlopen(urllib.request.Request(c['thumb'],headers={'User-Agent':UA}),timeout=60).read()); break
            except Exception as e:
                time.sleep(5*(t+1))
        time.sleep(0.3)
