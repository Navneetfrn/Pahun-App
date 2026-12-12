import json, sys, time, urllib.request, urllib.parse, re, os
UA='PahunContentBot/1.0 (craft catalogue; https://pahun.in)'
OK=re.compile(r'^(public domain|pd|cc0|cc[ -]by(-sa)?[ -]?\d)', re.I)
out=sys.argv[2]; res=json.load(open(out)) if os.path.exists(out) else {}
def get(u):
    for i in range(6):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=40); return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (429,500,502,503): time.sleep(10*(i+1)); continue
            raise
    raise Exception('gave up')
strip=lambda h: re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',h or '')).strip()
for line in open(sys.argv[1]):
    cid,q=line.rstrip('\n').split('\t')
    if cid in res: continue
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'search','gsrnamespace':6,'gsrsearch':q+' filetype:bitmap','gsrlimit':8,'prop':'imageinfo','iiprop':'url|extmetadata|size','iiurlwidth':800})
    try: d=get(u)
    except Exception as e: print(cid,'ERR',e); continue
    pages=sorted((d.get('query') or {}).get('pages',{}).values(), key=lambda p:p.get('index',99))
    cands=[]
    for p in pages:
        ii=(p.get('imageinfo') or [{}])[0]; m=ii.get('extmetadata',{})
        lic=strip(m.get('LicenseShortName',{}).get('value'))
        if not OK.match(lic) or ii.get('width',0)<500: continue
        cands.append({'file':p['title'],'thumb':ii.get('thumburl'),'lic':lic,'licUrl':m.get('LicenseUrl',{}).get('value',''),'artist':strip(m.get('Artist',{}).get('value'))[:80],'page':ii.get('descriptionurl')})
    res[cid]=cands[:6]; print(cid,len(cands),flush=True)
    json.dump(res,open(out,'w'),indent=0)
    time.sleep(1)
