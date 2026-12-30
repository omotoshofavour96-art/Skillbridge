# Verify each picked video through YouTube oEmbed and write src/data/videoMap.json
import json,sys,urllib.request
from concurrent.futures import ThreadPoolExecutor
P=[l.split() for l in open(sys.argv[1]).read().strip().split('\n')]
def go(p):
    u='https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v='+p[1]
    try:
        d=json.load(urllib.request.urlopen(u,timeout=20)); return p[0],{'v':p[1],'title':d['title'],'channel':d['author_name']}
    except Exception as e: return p[0],{'error':str(e),'v':p[1]}
R=dict(ThreadPoolExecutor(8).map(go,P))
bad={k:v for k,v in R.items() if 'error' in v}
json.dump({k:v for k,v in R.items() if k not in bad},open('/home/user/src/data/videoMap.json','w'),ensure_ascii=False,indent=1)
print('verified',len(R)-len(bad),'bad',bad)
