exec(open('t10.py').read().split("with sync_playwright() as p:")[0].replace("8772","8889"))
STUB="""window.__fala=[];Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:function(){return [{lang:'pt-BR',name:'Google português do Brasil'},{lang:'pt-PT',name:'Joana'},{lang:'pt-BR',name:'Daniel'}]},speak:function(u){window.__fala.push([u.voice&&u.voice.name,u.rate,u.pitch,u.text]);setTimeout(function(){u.onend&&u.onend()},300)},cancel:function(){},onvoiceschanged:null}});window.SpeechSynthesisUtterance=function(t){this.text=t};"""
DB['tv']['fila'][ID]={'a1':{'nome':'Ana','t':'Nguxi','a':'Banda','k':'m1','ts':1},'a2':{'nome':'Rui','t':'Outra Musica','a':'Cantor','k':'m2','ts':2}}
DB['tv']['regs'][ID]['estado']='suspenso';DB['tv']['fila'][ID]={}
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_context(viewport={'width':1280,'height':720}).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.route(re.compile('firebasedatabase'),h);pg.route(re.compile('ffk-musicas'),vid)
    pg.add_init_script("localStorage.setItem('ffktv_id','%s')"%ID);pg.goto(F);pg.wait_for_timeout(3500)
    vis=lambda i:pg.evaluate("(function(){var e=document.getElementById('%s');return !!e&&e.className.indexOf('on')>=0})()"%i)
    print('ecrã suspenso:',vis('vBad'),'|',pg.inner_text('#bTx')[:70])
    pg.click('#bPed');pg.wait_for_timeout(500)
    print('ecrã pacotes:',vis('vLock'),'| botões:',[x.inner_text() for x in pg.query_selector_all('#pks button')])
    pg.click('#pks button >> nth=0');pg.click('#lPed');pg.wait_for_timeout(1500)
    pk=DB['tv'].get('pacotes',{});print('pedido criado:',[(v['horas'],v['estado']) for v in pk.values()],'|',pg.inner_text('#lPt')[:90])
    pg.screenshot(path='susp1.png')
    k=list(pk.keys())[0];pk[k]['estado']='feito';DB['tv'].setdefault('cred',{})[ID]=7200;DB['tv']['regs'][ID]['estado']='ativo'
    pg.wait_for_timeout(5000);print('TV abriu sozinha:',vis('vMain'),'| erros:',errs);b.close()
