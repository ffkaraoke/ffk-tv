from playwright.sync_api import sync_playwright
import re,json,copy,time
F='file:///tmp/claude-0/s/969790167956/scratchpad/app/index.html'
VID='https://ffaustoforteskk.github.io/ffk-musicas/m/clip.webm'
ID='abcdefghjkmnpqrstuvwxyz2'
DB={'tv':{'regs':{ID:{'nome':'Bar','tel':'923456789','estado':'ativo','teste':3600}},'uso':{ID:10},
 'catalogo':{'m1':{'t':'Nguxi','a':'Banda Maravilha','u':VID},'m2':{'t':'Outra Musica','a':'Cantor','u':VID}},'fila':{ID:{}},'fotos':{ID:{}}}}
def nav(path,create=False):
    n=DB;ks=[x for x in path.split('/') if x]
    for k in ks[:-1]:
        if not isinstance(n,dict):return None,None
        if k not in n:
            if not create:return None,None
            n[k]={}
        n=n[k]
    return n,ks[-1]
def h(route,req):
    cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
    if req.method=='OPTIONS':return route.fulfill(status=204,headers=cors)
    path=re.search(r'firebasedatabase\.app/([^?]*)\.json',req.url).group(1)
    n,k=nav(path,req.method=='PUT')
    if req.method=='DELETE':
        if n is not None:n.pop(k,None)
        return route.fulfill(status=200,headers=cors,content_type='application/json',body='null')
    if req.method=='PUT':
        v=json.loads(req.post_data);n[k]=v;return route.fulfill(status=200,headers=cors,content_type='application/json',body=req.post_data)
    v=n.get(k) if n is not None else None
    route.fulfill(status=200,headers=cors,content_type='application/json',body=json.dumps(v))
def vid(route,req):route.fulfill(status=200,headers={'access-control-allow-origin':'*','accept-ranges':'none'},content_type='video/webm',body=open('long.webm','rb').read())
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    tvp=b.new_context(viewport={'width':1920,'height':1080}).new_page();errs=[]
    tvp.on('pageerror',lambda e:errs.append('TV '+str(e)));tvp.route(re.compile('firebasedatabase'),h);tvp.route(re.compile('ffk-musicas'),vid)
    tvp.add_init_script("localStorage.setItem('ffktv_id','%s')"%ID);tvp.goto(F+'?espera=40');tvp.wait_for_timeout(1500)
    def cantor(nome):
        c=b.new_context(viewport={'width':390,'height':844},permissions=[]);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(nome+' '+str(e)));pg.route(re.compile('firebasedatabase'),h);pg.route(re.compile('ffk-musicas'),vid)
        pg.add_init_script("localStorage.setItem('ffktv_foto_abcdefghjk','data:image/jpeg;base64,AAAA');localStorage.setItem('ffktv_nome_abcdefghjk','%s')"%nome)
        pg.goto(F+'?c='+ID);pg.wait_for_timeout(900);pg.fill('#gN',nome);return pg
    A=cantor('Ana')
    A.add_init_script("window.__au=[];var _P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__au.push(this);return _P.apply(this,arguments)}")
    A.reload();A.wait_for_timeout(900);A.fill('#gN','Ana')
    A.fill('#gM','nguxi');A.click('#gGo');A.wait_for_timeout(600)
    cnt="(function(){var n=0;(window.__au||[]).forEach(function(e){if(!e.paused)n++});return n})()"
    # caso 1: ouvir e parar depois de carregar
    A.click('button[data-pv]');A.wait_for_timeout(1800);print('a tocar:',A.evaluate(cnt),'|',A.inner_text('button[data-pv]'))
    A.click('button[data-pv]');A.wait_for_timeout(1500);print('depois de parar:',A.evaluate(cnt),'|',A.inner_text('button[data-pv]'))
    # caso 2: parar enquanto carrega (clique duplo rápido)
    A.click('button[data-pv]');A.wait_for_timeout(40);A.click('button[data-pv]');A.wait_for_timeout(3000)
    print('duplo clique rápido -> a tocar:',A.evaluate(cnt),'|',A.inner_text('button[data-pv]'))
    # caso 3: ouvir e deixar passar 10 s
    A.click('button[data-pv]');A.wait_for_timeout(1800);print('a tocar:',A.evaluate(cnt));A.wait_for_timeout(11000);print('passados 10 s:',A.evaluate(cnt),'|',A.inner_text('button[data-pv]'))
    print(errs);b.close()
