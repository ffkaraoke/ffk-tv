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
    A=cantor('Ana');R=cantor('Rui')
    # pré-escuta 5 s
    A.fill('#gM','nguxi');A.click('#gGo');A.wait_for_timeout(600)
    A.click('button[data-pv]');A.wait_for_timeout(1500)
    print('1 pré-escuta a tocar:',A.evaluate("typeof pa!=='undefined'&&pa?1:0") if False else A.inner_text('button[data-pv]'))
    A.wait_for_timeout(5200);print('  depois de 5 s:',A.inner_text('button[data-pv]'))
    A.click('button[data-k=m1]');A.wait_for_timeout(900)
    print('2 Ana vFila:',A.inner_text('#fLs').replace('\n',' | ')[:150])
    R.fill('#gM','outra');R.click('#gGo');R.wait_for_timeout(600);R.click('button[data-k=m2]');R.wait_for_timeout(900)
    print('3 Rui vFila:',R.inner_text('#fLs').replace('\n',' | ')[:150])
    tvp.wait_for_timeout(3000)
    print('4 TV espera:',tvp.inner_text('#pMsg')[:90],'| tags:',tvp.eval_on_selector_all('.tg','e=>e.map(x=>x.textContent)'),'| a tocar:',tvp.evaluate("!document.getElementById('pv').paused"))
    A.wait_for_timeout(4200);print('5 Ana vê botão Começar:',A.is_visible('button[data-a=go]'))
    A.click('button[data-a=go]');tvp.wait_for_timeout(7000)
    print('6 TV depois de Ana começar → a tocar:',tvp.evaluate("!document.getElementById('pv').paused"),'| tags:',tvp.eval_on_selector_all('.tg','e=>e.map(x=>x.textContent)'))
    A.wait_for_timeout(4200);print('   Ana vê:',A.inner_text('#fLs').replace('\n',' | ')[:80])
    # Rui anula
    R.once('dialog',lambda d:d.accept());R.click('button[data-a=x]');R.wait_for_timeout(1200)
    print('7 Rui anulou; fila no servidor:',[v['nome'] for v in DB['tv']['fila'][ID].values()],'| Rui vê:',R.inner_text('#fLs').replace('\n',' | ')[:60])
    # fim do vídeo da Ana
    tvp.wait_for_timeout(5000);A.wait_for_timeout(4200)
    print('8 depois do fim → fila:',list(DB['tv']['fila'][ID]),'| Ana vê:',A.inner_text('#fLs').replace('\n',' | ')[:60]);print(errs);b.close()
