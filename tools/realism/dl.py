import json,urllib.request,base64,sys,os,time,concurrent.futures as F
S='work/kv/'
def cdn(u): return 'https://cdn.kartaview.org/pr:sharp/'+base64.urlsafe_b64encode(u.encode()).decode().rstrip('=')
def get(a):
    u,f=a
    if os.path.exists(f): return 1
    for _ in range(2):
        try:
            b=urllib.request.urlopen(urllib.request.Request(cdn(u),headers={'User-Agent':'webgame-dev/0.1'}),timeout=15).read(); open(f,'wb').write(b); return len(b)
        except Exception as e: err=str(e)[:80]
    return err
def many(J,n=10):
    with F.ThreadPoolExecutor(n) as ex: return list(ex.map(get,J))
