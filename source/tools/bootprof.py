from playwright.sync_api import sync_playwright
import sys,collections
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':440,'height':956},device_scale_factor=3);g=c.new_page();x=c.new_cdp_session(g);g.add_init_script("localStorage.setItem('hollowmarch.side','%s')"%sys.argv[1]);x.send('Profiler.enable');x.send('Profiler.setSamplingInterval',{'interval':200});x.send('Profiler.start');g.goto('http://localhost:8123/game/');g.wait_for_selector('.menu');g.wait_for_timeout(float(sys.argv[2]) if len(sys.argv)>2 else 100);r=x.send('Profiler.stop')['profile']
    N={n['id']:n for n in r['nodes']};par={};[par.__setitem__(k,n['id']) for n in r['nodes'] for k in n.get('children',[])];S=collections.Counter();T=collections.Counter()
    for s,d in zip(r['samples'],r['timeDeltas']):
        nm=lambda i:N[i]['callFrame']['functionName']+' '+N[i]['callFrame']['url'].split('/')[-1]+':'+str(N[i]['callFrame']['lineNumber']);S[nm(s)]+=d;q=set();i=s
        while i: q.add(nm(i));i=par.get(i)
        for z in q:T[z]+=d
    print('self');[print(round(v/1000,1),k) for k,v in S.most_common(12)];print('total');[print(round(v/1000,1),k) for k,v in T.most_common(28)]
