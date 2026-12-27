# Build 269 · the day, never the time; and a kind page where the map can't be drawn. The real page, a pretend map, and
# a practice copy of the keeper (AURASENSE_KEEPER, as in check_tell_us.py), both before and after the paste.
import datetime as dt, json, os, re, subprocess, sys
from tell_us_stage import *
n=0; bad=[]
def ok(name,c,x=''):
    global n; n+=1
    if not c: bad.append(name); print('  NO ',name,str(x)[:400])
SEEN="try{localStorage.setItem('as_seeking_seen','1');localStorage.setItem('as_landing_done','1');localStorage.setItem('as_gl_seen','1');localStorage.setItem('as_guide','0');}catch(e){}"
TABLES=('offerings','world_events','accord_lights')
def refused(q,role='anon'):
    try: K.asanon(q,role=role); return False
    except RuntimeError as e: return 'permission denied' in str(e)
def light(t,hours,sense='sound',lat=51.19,lng=-114.47,s='s-other-other-1'): return K.sql(f"insert into offerings (sense,text,lat,lng,place,session_id,created_at) values ({K.lit(sense)},{K.lit(t)},{lat},{lng},'near Test Street, Cochrane','{s}',now()-interval '{hours} hours') returning id")

# ── the keeper ──
K.fresh(day=True)
for t in TABLES:
    for role in ('anon','authenticated'):
        ok(f'{t}: the time cannot be read ({role})',refused(f'select created_at from {t}',role)); ok(f'{t}: nor sorted by, nor searched ({role})',refused(f'select id from {t} order by created_at',role) and refused(f"select id from {t} where created_at>now()-interval '1 hour'",role))
        ok(f'{t}: nor everything at once ({role})',refused(f'select * from {t}',role)); ok(f'{t}: the day can ({role})',not refused(f'select id,day from {t} order by day desc',role))
at=lambda when,lng: K.sql(f"with a as (insert into offerings (sense,lat,lng,session_id,created_at) values ('sound',0,{lng},'s-x-x-x-x-x-x','{when}+00') returning day) select day from a")
ok('the day is the sun’s, where the light was left',[at('2026-12-24 01:30',-114.47),at('2026-12-23 23:30',-114.47),at('2026-12-23 13:00',174.76),at('2026-12-23 23:30',0),at('2026-12-23 23:30',2.35)]==['2026-12-23','2026-12-23','2026-12-24','2026-12-23','2026-12-23'],[at('2026-12-24 01:30',-114.47),at('2026-12-23 13:00',174.76)])
mine=light('My own.',2,s='s-mine-mine-mine'); s,j=K.rpc('my_offerings',{'p_session':'s-mine-mine-mine'}); ok('one’s own lights still know their time',s==200 and len(j)==1 and 'T' in j[0]['created_at'],j)
v=K.asanon("insert into offerings (sense,text,lat,lng,session_id) values ('sound','new',51,-114,'s-new-new-new-1') returning id"); ok('a new light still lands, with its day',len(v)==36 and K.sql(f"select day is not null from offerings where id='{v}'")=='t')
ok('and is still taken back by its giver',K.rpc('take_back_light',{'p_id':v,'p_session':'s-new-new-new-1'})==(200,True))
def paste(): return subprocess.run(['psql','-d','aura','-X','-q','-v','ON_ERROR_STOP=1','-f',os.path.join(K.HERE,'supabase-the-day-not-the-time.sql')],env=K.ENV,capture_output=True,text=True)
before=K.sql('select count(*),max(created_at) from offerings'); r=paste(); ok('safe to run twice, and nothing is lost',r.returncode==0 and K.sql('select count(*),max(created_at) from offerings')==before,r.stderr[-200:])
K.fresh(paste=False); K.sql("drop function my_offerings(text)"); K.sql("create function my_offerings(p_session text) returns table(id uuid, created_at timestamptz, sense text, text text, priv boolean, lat double precision, lng double precision, place text, scale text, session_id text, user_id uuid, spot boolean) language sql stable security definer as $$ select * from offerings where session_id=p_session $$")
r=paste(); ok('if one’s own lights would not come back, it stops and changes nothing',r.returncode!=0 and 'nothing was changed' in r.stderr and K.sql("select count(*) from information_schema.columns where column_name='day'")=='0' and not refused('select created_at from offerings'),r.stderr[-300:])
K.fresh(); K.sql('grant select on world_events to anon'); r=paste(); ok('a table that was wide open keeps its open columns, and closes the time',r.returncode==0 and refused('select created_at from world_events') and refused('select submitter from world_events') and not refused('select id,title,note,status,witness_count,source_url,day from world_events'),r.stderr[-300:])

# ── the page, after the paste and before it ──
def world():
    L=[light('Left today.',0.2),light('Left yesterday.',26,lat=51.2),light('Left three days ago.',75,lat=51.21),light('Left long ago.',24*40,lat=51.22),light('A heavy one.',50,sense='loneliness',lat=51.23)]; light('My own light.',2,lat=51.24,s='s-mine-mine-mine')
    K.sql("insert into world_events (title,note,doorway,type,fam,lat,lng,status) values ('A river rises','n','d','need','news',51,-114,'unverified')"); return L
TIME=re.compile(r'\b\d+\s?(s|m|h|min|hour|hours|minutes)\s+ago\b|earlier today|just (now|offered)',re.I)
for after in (True,False):
    w='after the paste' if after else 'before the paste'; K.fresh(day=after); L=world()
    st=Stage(init=SEEN+"try{localStorage.setItem('as_sid','s-mine-mine-mine');localStorage.setItem('aurasense_sid','s-mine-mine-mine');}catch(e){}"); p=st.page; asked=[]; p.on('console',lambda m:None)
    p.goto(BASE+'m?map=1',wait_until='commit'); p.wait_for_function('window.__T&&window.__T.pts().length>=5',timeout=60000); p.wait_for_timeout(1200)
    pts=p.evaluate("window.__D.pts()"); others=[x for x in pts if not x['mine']]; ok(f'{w}: every other light carries a day, and only a day',len(others)>=5 and all(x['day'] and x['born']==x['midnight'] for x in others),[(x['text'],x['day']) for x in others])
    words={x['text']:x['words'] for x in others}; ok(f'{w}: said plainly',words.get('Left today.') in ('today','yesterday') and words.get('Left yesterday.') in ('yesterday','2 days ago') and re.fullmatch(r'[34] days ago',words.get('Left three days ago.','')) and re.fullmatch(r'[A-Z]\w+ \d{1,2}(, \d{4})?|\d{1,2} \w+( \d{4})?',words.get('Left long ago.','')) and words.get('A heavy one.')=='this week',words)
    ok(f'{w}: lights of one day each keep their own shape',len({x['shape'] for x in others})>=4,[x['shape'] for x in others])
    feed=p.evaluate("()=>{const e=document.querySelectorAll('.feed-item,.fi,#feed>*');return [...e].map(x=>x.innerText).join(' | ');}"); ok(f'{w}: the small feed says no times',not TIME.search(feed),feed[:200])
    for i,x in enumerate(pts):
        if x['mine']: continue
        p.evaluate(f'window.__T.card({i})'); p.wait_for_timeout(120); t=p.locator('.aura-popup').last.inner_text(); ok(f'{w}: a card never says “just offered”, or a time',not TIME.search(t),t[:120]); break
    ok(f'{w}: a place searched for never says “just offered” of another’s light',not TIME.search(p.evaluate('window.__D.label(51.19,-114.47)')))
    p.evaluate('window.__D.feed()'); p.wait_for_timeout(900); p.evaluate("()=>{const b=[...document.querySelectorAll('.lf-sc,button')].find(x=>x.textContent.trim()==='World'&&x.closest('#livefeed-page'));if(b)b.click();}"); p.wait_for_timeout(500); t=' | '.join(p.locator('#livefeed-page .lf-meta').all_text_contents()); ok(f'{w}: the Live Aura Feed speaks in days',('today' in t or 'yesterday' in t) and 'this week' in t and 'days ago' in t and not TIME.search(t),t)
    ok(f'{w}: world events still arrive',p.evaluate("window.__D.events()")>=1); ok(f'{w}: no faults',not [e for e in st.errors if 'PAGEERROR' in e],st.errors[:3]); st.close()

# ── two lights left in one place: the list says days ──
K.fresh(day=True); light('First.',30); light('Second.',5); st=Stage(init=SEEN); p=st.page; p.goto(BASE+'m?map=1',wait_until='commit'); p.wait_for_function('window.__T&&window.__T.pts().length>=2',timeout=60000); p.wait_for_timeout(800)
p.evaluate('window.__T.card(0)'); p.wait_for_timeout(200); t=' '.join(p.locator('.aura-popup .pop-time').all_inner_texts()); ok('two lights in one place: each with its day',len(re.findall(r'today|yesterday|2 days ago',t))==2 and not TIME.search(t),t); st.close()

# ── before it is given ──
for w,h in ((390,844),(360,640)):
    st=Stage(w,h,init=SEEN); p=st.page; p.goto(BASE+'m?map=1',wait_until='commit'); p.wait_for_function('window.__T',timeout=60000); p.wait_for_timeout(1500); p.get_by_role('button',name='✦ Offer an aurasense').first.click(); p.wait_for_timeout(900)
    p.evaluate("()=>{const q=document.getElementById('panel');q.classList.remove('locating');const c=[...q.querySelectorAll('.sc')];(c.find(e=>/Joy/.test(e.textContent))||c[0]).click();}"); p.wait_for_timeout(900)
    b=p.evaluate("()=>{const r=document.getElementById('seen-by').getBoundingClientRect(),s=getComputedStyle(document.getElementById('seen-by'));return {top:r.top,bottom:r.bottom,h:innerHeight,size:parseFloat(s.fontSize),text:document.getElementById('seen-by').textContent};}"); ok(f'{w}: what others will see is said, and is on screen',b['text'].startswith('Others see the sense, your words, the place and the day. Never the time') and b['bottom']<=b['h'] and b['size']>=13,b)
    p.evaluate("()=>{document.getElementById('memory-btn').click();document.getElementById('mem-private').click();}"); p.wait_for_timeout(900); ok(f'{w}: and for a memory kept private, that its words stay',p.locator('#seen-by').inner_text().startswith('Others see that a memory rests here') and 'Never your words' in p.locator('#seen-by').inner_text(),p.locator('#seen-by').inner_text()); st.close()

# ── where the map can't be drawn ──
CANT="window.mapboxgl={Map:function(){throw new Error('Failed to initialize WebGL.');},supported:function(){return false;},accessToken:''};"
for name,body,head in (('no 3D',CANT,'The map can’t open here'),('nothing arrived',None,'The map didn’t arrive')):
    for w,h,arriving in ((390,844,False),(360,640,True),(1100,800,False)):
        st=Stage(w,h,w<800,init='' if arriving else SEEN); p=st.page; p.route(re.compile('mapbox-gl.*js$'),lambda r:r.fulfill(status=200,body=body,headers={'content-type':'application/javascript'}) if body else r.abort())
        p.goto(BASE+('m' if arriving else 'm?map=1'),wait_until='commit'); p.wait_for_selector('#no-map h1',timeout=60000); p.wait_for_timeout(700)
        d=p.evaluate("""()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;},m=document.getElementById('no-map');
          return {h:m.querySelector('h1').textContent,others:[...document.body.children].filter(e=>e!==m&&v(e)).map(e=>e.id||e.tagName),links:[...m.querySelectorAll('a')].map(a=>[a.getAttribute('href'),Math.round(a.getBoundingClientRect().height)]),
          small:[...m.querySelectorAll('*')].filter(e=>parseFloat(getComputedStyle(e).fontSize)<16).length,wide:document.documentElement.scrollWidth-innerWidth,focus:document.activeElement===m.querySelector('h1'),again:!!m.querySelector('button')};}""")
        ok(f'{name}, {w}: said plainly, alone on the screen',d['h']==head and not d['others'] and d['focus'],d); ok(f'{name}, {w}: easy to read and to touch',d['small']==0 and d['wide']<=0 and all(x[1]>=44 for x in d['links'][:5]),d)
        ok(f'{name}, {w}: five rooms, and one for AIs',[x[0] for x in d['links']]==['/vesica','/gift','/open-hand','/look-around','/about','/llms.txt'] and d['again']==(body is None),d); ok(f'{name}, {w}: nothing else breaks',not [e for e in st.errors if 'PAGEERROR' in e],st.errors[:3])
        if w==390: st.shot('nomap_'+('a' if body else 'b'))
        st.close()

# ── said the same everywhere ──
R=lambda f: io.open(os.path.join(ROOT,f),encoding='utf-8').read()
ok('the privacy promise says it twice, short and long','<strong>its day, never its time</strong>' in R('privacy.html') and 'Other people see the day of an offering, never the time.' in R('privacy.html'))
ok('and the Learning Record owns it','Every light carried its exact time' in R('learning.html') and 'Every light carried its exact time' in R('learning.txt'))
m=R('index-mapbox.html'); ok('the page asks for no one else’s time',len(re.findall(r"created_at",m))<=7 and "asSoftTime" not in m,re.findall(r".{40}created_at.{20}",m))
print(n,'checks,',len(bad),'wrong',bad); sys.exit(1 if bad else 0)
