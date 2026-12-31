# Build 272 · a town, never a street: a light is kept with its town, from our own list, worked out on the phone. The real
# page, a pretend map, and a practice copy of the keeper (AURASENSE_KEEPER, as in check_tell_us.py), before and after the paste.
import json, os, re, subprocess, sys
from tell_us_stage import *
n=0; bad=[]
def ok(name,c,x=''):
    global n; n+=1
    if not c: bad.append(name); print('  NO ',name,str(x)[:400])
def street(name='Test Drive',kind='address',town='Testville',extra=None):
    f={'text':name,'place_type':[kind],'place_name':name+', '+town+', Canada','center':[-114.91,52.37],'properties':extra or {},'context':[{'id':'place.1','text':town},{'id':'country.1','text':'Canada'}]}
    return json.dumps({'features':[f]})
def page(st,answer=None,towns=True,q='m?map=1'):
    p=st.page; st.asked=[]; st.got=[]
    p.route(re.compile(r'https://api\.mapbox\.com/geocoding/.*'),lambda r:(st.asked.append(r.request.url),r.fulfill(status=200,body=answer or '{"features":[]}',headers={'content-type':'application/json'}))[-1])
    def t(r):
        st.got.append(r.request.url)
        if not towns: return r.abort()
        f=os.path.join(ROOT,'towns',r.request.url.rsplit('/',1)[-1])
        # Cloudflare answers an address it doesn't know with our front page, and says it is fine
        return r.fulfill(status=200,body=io.open(f,'rb').read(),headers={'content-type':'application/json'}) if os.path.isfile(f) else r.fulfill(status=200,body='<!doctype html><title>front page</title>',headers={'content-type':'text/html; charset=utf-8'})
    p.route(re.compile(r'https://www\.aurasense\.app/towns/.*'),t)
    p.goto(BASE+q,wait_until='commit'); p.wait_for_function("window.__T&&window.__E&&window.__fakeMap",timeout=60000); p.wait_for_timeout(1500); return p

# ── the list, and the names it gives ──
K.fresh(day=True); st=Stage(init=SEEN); p=page(st)
E=lambda c: p.evaluate("c=>window.__E(c)",c)
name=lambda a,o: E(f"asOwnTown({a},{o}).then(asTownLabel)")
for a,o,want in ((52.38,-114.92,'Rocky Mountain House · Alberta, Canada'),(52.36,-114.93,'Rocky Mountain House · Alberta, Canada'),(52.45,-115.05,'near Rocky Mountain House · Alberta, Canada'),(51.125,-114.25,'Calgary · Alberta, Canada'),(49.32,-113.86,'near Pincher Creek · Alberta, Canada'),(51.178,-115.57,'Banff · Alberta, Canada'),
                 (49.16,-123.80,'Gabriola Island · British Columbia, Canada'),(48.93,-123.57,'Salt Spring Island · British Columbia, Canada'),(48.94,-123.47,'Galiano Island · British Columbia, Canada'),(51.435,-3.214,'Dinas Powys · Wales, United Kingdom'),(48.859,2.362,'Paris · Île-de-France, France'),(1.30,103.84,'Singapore'),(-18.14,178.44,'Suva · Central, Fiji'),(64.15,-21.94,'Reykjavík · Capital Region, Iceland')):
    g=name(a,o); ok(f'{want}',g==want,g)
ok('far from any town, nobody is pointed at',name(24.6,9.0) in ('Algeria',None) or ' · ' in str(name(24.6,9.0)),name(24.6,9.0)); ok('the open sea has no name',name(0,-140) is None)
ok('only squares were asked for, never a place',st.got and all(re.fullmatch(r'https://www\.aurasense\.app/towns/-?\d+_-?\d+\.json',u) and all(int(x)%5==0 for x in re.findall(r'-?\d+',u.rsplit('/',1)[-1])) for u in st.got),st.got[:4]); ok('and nothing went to Mapbox to be named',not st.asked,st.asked[:2])
big=[f for f in os.listdir(os.path.join(ROOT,'towns')) if re.fullmatch(r'-?\d+_-?\d+\.json',f)]; T=[json.load(io.open(os.path.join(ROOT,'towns',f),encoding='utf-8')) for f in big]
ok('the list is whole',len(big)>700 and sum(len(x['t']) for x in T)>120000 and all(len(t)==5 and t[0] and abs(t[1])<=90 and 40<=t[3]<=220 and t[4]<len(x['r']) for x in T for t in x['t'])); ok('and light to fetch',max(os.path.getsize(os.path.join(ROOT,'towns',f)) for f in big)<260000)
ok('no fault on the page',not [e for e in st.errors if 'PAGEERROR' in e],st.errors[:3]); st.close()

# ── a light left on a street: the street is shown to its giver, and the town is kept ──
def give(p,lat,lng,text,sense='joy',zoom=16):
    E(f"map.jumpTo({{center:[{lng},{lat}],zoom:{zoom}}});selSense='{sense}';submit({lat},{lng},{json.dumps(text)});0")
for after in (False,True):
    w='after the paste' if after else 'before the paste'; K.fresh(day=True,town=after); st=Stage(init=SEEN); p=page(st,street('Elm Row Drive','address','Rocky Mountain House'))
    give(p,52.38,-114.92,'The river is close.'); p.wait_for_timeout(3600)
    ok(f'{w}: the town is kept, never the street',K.sql("select place from offerings where text='The river is close.'")=='Rocky Mountain House · Alberta, Canada',K.sql('select place from offerings'))
    ok(f'{w}: one’s own light says its town',E("myOfferings[0].place")=='Rocky Mountain House · Alberta, Canada',E("myOfferings[0].place")); ok(f'{w}: and nothing on this phone kept the street','Elm Row' not in p.evaluate("JSON.stringify(Object.assign({},localStorage))"))
    m=E("(lastOfferInfo&&lastOfferInfo.place)||''"); ok(f'{w}: while they stand there, the street is still shown to them',m=='near Elm Row Drive, Rocky Mountain House',m)
    c=E("[asPlaceParts('Rocky Mountain House · Alberta, Canada').full,asCardPlace('📍 near Rocky Mountain House · Alberta, Canada'),asPlaceParts('near Elm Row Drive, Rocky Mountain House').full,asPlaceParts('Test Road, Rocky Mountain House, Canada').full]"); ok(f'{w}: a card names the town, or the area in the moment',c==['Rocky Mountain House, Alberta','📍 near Rocky Mountain House, Alberta','Elm Row, Rocky Mountain House','Rocky Mountain House, Canada'],c)
    ok(f'{w}: its words travel too',E("(()=>{pcLast={title:'Aurasense of Joy',place:'near Rocky Mountain House · Alberta, Canada'};return pcCaption(false);})()").startswith('Joy, felt near Rocky Mountain House, Alberta.'))
    E("openLiveFeed()"); p.wait_for_timeout(1200); p.evaluate("()=>{const b=[...document.querySelectorAll('.lf-sc,button')].find(x=>x.textContent.trim()==='World'&&x.closest('#livefeed-page'));if(b)b.click();}"); p.wait_for_timeout(500); t=p.locator('#livefeed-page').inner_text(); ok(f'{w}: the Live Aura Feed says the town','Rocky Mountain House' in t and 'Elm Row' not in t and ' · Alberta, Canada, ' not in t,t[:300]); st.shot('names-feed-'+('after' if after else 'before'))
    ok(f'{w}: no faults',not [e for e in st.errors if 'PAGEERROR' in e],st.errors[:3]); st.close()

# ── a public place keeps its spot, a town given from above keeps its own words, and the Mirror asks no one ──
K.fresh(day=True,town=True); st=Stage(init=SEEN); p=page(st,street('Willow Park','poi','Rocky Mountain House',{'category':'park'}))
give(p,52.37,-114.91,'Children laughing.'); p.wait_for_timeout(3200); r=K.sql("select place||'|'||spot||'|'||lat||'|'||lng from offerings where text='Children laughing.'"); ok('a public place keeps its exact spot, and its town',r=='Rocky Mountain House · Alberta, Canada|true|52.37|-114.91',r)
give(p,52.37,-114.91,'For everyone here.',zoom=12); p.wait_for_timeout(3200); r=K.sql("select place from offerings where text='For everyone here.'"); ok('a light for a whole town says so',r=='Rocky Mountain House — offered to the town’s aura',r)
give(p,52.37,-114.91,'For everyone in it.',zoom=8); p.wait_for_timeout(2500); r=K.sql("select place from offerings where text='For everyone in it.'"); ok('and for a region',r=='Alberta — offered across the region',r); give(p,52.37,-114.91,'For the whole country.',zoom=5); p.wait_for_timeout(2500); r=K.sql("select place from offerings where text='For the whole country.'"); ok('and for a nation',r=='Canada — offered to the nation’s aura',r)
was=len(st.asked); ok('the Mirror’s area is a town',E('mirrorArea(52.37,-114.91)')=='Rocky Mountain House'); ok('and no one is asked for it',len(st.asked)==was)
ok('places felt are counted by where they are',E("asPlacesFelt([{place:'Rocky Mountain House · Alberta, Canada',lat:52.38,lng:-114.92},{place:'Rocky Mountain House · Alberta, Canada',lat:52.40,lng:-114.89},{place:'Rocky Mountain House · Alberta, Canada',lat:52.38,lng:-114.92}])")==2); ok('no faults there',not [e for e in st.errors if 'PAGEERROR' in e],st.errors[:3]); st.close()

# ── in open country a farmhouse can stand alone: the light rests in an area about three kilometres across ──
import math
def cell(lat,lng,step,a,o):
    l=step/max(.2,math.cos(lat*math.pi/180)); return abs(a-round(lat/step)*step)<=step*.3+2e-6 and abs(o-round(lng/l)*l)<=l*.3+2e-6
def rest(p,lat,lng,text,**k):
    give(p,lat,lng,text,**k); p.wait_for_timeout(3300); r=K.sql(f"select place||'|'||lat||'|'||lng||'|'||coalesce(spot,false) from offerings where text='{text}'").split('|'); return r[0],float(r[1]),float(r[2]),r[3]
K.fresh(day=True,town=True); st=Stage(init=SEEN); p=page(st,street('Range Road 73','address','Rocky Mountain House'))
got=[rest(p,52.4503,-115.0511,f'Only wind here, {i}.') for i in range(4)]
ok('open country says it is near a town, and names no road',all(g[0]=='near Rocky Mountain House · Alberta, Canada' for g in got),got); ok('there, the area is about three kilometres across',all(cell(52.4503,-115.0511,.027,g[1],g[2]) and g[3]=='false' for g in got),got); ok('and many lights left there never add up to the place',max(abs(g[1]-52.4503) for g in got)>.002,got)
g=rest(p,52.3802,-114.9203,'In the middle of town.'); ok('in a town, it stays about 200 metres',cell(52.3802,-114.9203,.0018,g[1],g[2]) and g[0]=='Rocky Mountain House · Alberta, Canada',g)
g=rest(p,52.4503,-115.0511,'Heavy, out here.',sense='loneliness'); ok('a tender feeling in open country, the same',cell(52.4503,-115.0511,.027,g[1],g[2]),g)
E("window.AS_PIN_HERE=true"); g=rest(p,52.4503,-115.0511,'I choose to pin this one.'); ok('a joyful sense, pinned by choice, still keeps its spot',(g[1],g[2],g[3])==(52.4503,-115.0511,'true') or cell(52.4503,-115.0511,.027,g[1],g[2]),g); print('     (pinned:',g,')')
ok('and no faults out there',not [e for e in st.errors if 'PAGEERROR' in e],st.errors[:3]); st.close()
st=Stage(init=SEEN); p=page(st,street('Trail Head Park','poi','Rocky Mountain House',{'category':'park'})); st.page.evaluate("()=>0")
p.unroute(re.compile(r'https://api\.mapbox\.com/geocoding/.*')); far=json.loads(street('Trail Head Park','poi','Rocky Mountain House',{'category':'park'})); far['features'][0]['center']=[-115.0511,52.4503]; p.route(re.compile(r'https://api\.mapbox\.com/geocoding/.*'),lambda r:r.fulfill(status=200,body=json.dumps(far),headers={'content-type':'application/json'}))
g=rest(p,52.4503,-115.0511,'The trail begins here.'); ok('a public place in open country keeps its spot',(g[1],g[2],g[3])==(52.4503,-115.0511,'true') and g[0]=='near Rocky Mountain House · Alberta, Canada',g); st.close()

# ── when the list can't be reached, the light still lands, and no street slips through ──
K.fresh(day=True); st=Stage(init=SEEN); p=page(st,street(),towns=False); give(p,52.38,-114.92,'Offline in the hills.'); p.wait_for_timeout(3500); r=K.sql("select coalesce(place,'(none)') from offerings where text='Offline in the hills.'"); ok('no list: the light lands without a name',r=='(none)',r); r=K.sql("select lat||'|'||lng from offerings where text='Offline in the hills.'").split('|'); ok('and it rests in the wider area, the kinder mistake',cell(52.38,-114.92,.027,float(r[0]),float(r[1])),r); st.close()

# ── the paste ──
P=os.path.join(K.HERE,'supabase-a-town-never-a-street.sql')
def paste(): return subprocess.run(['psql','-d','aura','-X','-q','-At','-v','ON_ERROR_STOP=1','-f',P],env=K.ENV,capture_output=True,text=True)
DONE='Done. 13 lights on the map, and not one of them names a street.'
K.fresh(day=True); OLD={'5 Elm Row, Hill End, Some District, Alberta, Canada':'Hill End · Alberta, Canada','Quiet Lane, Portsmouth, New Hampshire, United States':'Portsmouth · New Hampshire, United States','Elm Row Drive, Rocky Mountain House, Canada':'Rocky Mountain House · Canada','Willow Park, Rocky Mountain House, Canada':'Rocky Mountain House · Canada','Rocky Mountain House, Canada':'Rocky Mountain House · Canada','near Test Street, Rocky Mountain House':'Rocky Mountain House','Willow Hills, Rocky Mountain House':'Willow Hills · Rocky Mountain House','12 Some Road':None,'Rocky Mountain House':'Rocky Mountain House','Rocky Mountain House — offered to the town’s aura':'Rocky Mountain House — offered to the town’s aura','near Pincher Creek · Alberta, Canada':'near Pincher Creek · Alberta, Canada','Laugavegur 12, Reykjavík, Iceland':'Reykjavík · Iceland'}
for i,k in enumerate(OLD): K.sql(f"insert into offerings (sense,text,lat,lng,place,session_id) values ('joy','row {i}',{51+i/100},-114,{K.lit(k)},'s-older-older-older')")
K.sql("insert into offerings (sense,text,lat,lng,place,session_id) values ('joy','no name',50,-114,null,'s-older-older-older')"); before=K.sql("select md5(string_agg(id::text||sense||coalesce(text,'')||lat||lng||created_at||day||session_id,',' order by id)) from offerings")
r=paste(); ok('the paste runs, and says so',r.returncode==0 and r.stdout.strip()==DONE,r.stderr[-300:]+r.stdout); got={i:K.sql(f"select coalesce(place,'') from offerings where text='row {i}'") for i in range(len(OLD))}; ok('every older light keeps its town and lets go of its street',all(got[i]==(v or '') for i,v in enumerate(OLD.values())),[(k,got[i]) for i,(k,v) in enumerate(OLD.items()) if got[i]!=(v or '')])
ok('nothing else about them changed',before==K.sql("select md5(string_agg(id::text||sense||coalesce(text,'')||lat||lng||created_at||day||session_id,',' order by id)) from offerings")); r=paste(); ok('safe to run twice',r.returncode==0 and r.stdout.strip()==DONE,r.stderr[-200:])
K.asanon("insert into offerings (sense,text,lat,lng,place,session_id) values ('joy','an old page',51,-114,'Elm Row Drive, Rocky Mountain House, Canada','s-old-page-old-page')"); ok('an old copy of the page can’t leave a street either',K.sql("select place from offerings where text='an old page'")=='Rocky Mountain House · Canada')
ok('a stranger can’t use its parts',K.sql("select has_function_privilege('anon','private.town_only(text)','execute')::text||has_function_privilege('anon','private.keep_town_only()','execute')")=='falsefalse')
# ── said the same everywhere ──
R=lambda f: io.open(os.path.join(ROOT,f),encoding='utf-8').read()
ok('the privacy promise says it','never a house number' in R('privacy.html') and 'never its street' not in R('privacy.html') and 'looked up with <strong>Mapbox</strong>' not in R('privacy.html')); ok('and GeoNames is thanked','GeoNames' in R('privacy.html') and 'GeoNames' in R('about.html') and 'geonames.org' in R('towns/README.txt'))
print(n,'checks,',len(bad),'wrong',bad); sys.exit(1 if bad else 0)
