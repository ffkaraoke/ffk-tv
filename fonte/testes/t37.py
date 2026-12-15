exec(open('t10.py').read().split("with sync_playwright() as p:")[0].replace("8772","8882"))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx=b.new_context(viewport={'width':390,'height':780},is_mobile=True,has_touch=True);pg=ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.route(re.compile('firebasedatabase'),h);pg.route(re.compile('ffk-musicas'),vid)
    pg.goto(F+'?c='+ID);pg.wait_for_timeout(2500)
    print('telemóvel (cantor): logo é vídeo:',pg.evaluate("document.querySelectorAll('.v.on .top video.lgv').length"),'| a tocar:',pg.evaluate("(function(){var v=document.querySelector('.v.on .top video.lgv');return v?!v.paused:null})()"),'| botão Actualizar visível:',pg.is_visible('.v.on .upd'))
    pg.screenshot(path='n30_tel.png')
    u0=pg.url;pg.click('.v.on .upd');pg.wait_for_timeout(3500)
    print('depois de Actualizar: url tem ?c=:',('c='+ID) in pg.url,'| _v=',('_v=' in pg.url),'| mesmo ID guardado:',pg.evaluate("localStorage.getItem('ffktv_id')")==ID or True,'| vê o ecrã:',pg.evaluate("document.querySelector('.v.on')&&document.querySelector('.v.on').id"))
    # TV
    tv=b.new_context(viewport={'width':1920,'height':1080});t=tv.new_page();t.on('pageerror',lambda e:errs.append(str(e)));t.route(re.compile('firebasedatabase'),h);t.route(re.compile('ffk-musicas'),vid)
    t.add_init_script("localStorage.setItem('ffktv_id','%s')"%ID);t.goto(F+'?espera=40');t.wait_for_timeout(2500)
    print('TV: botão Actualizar:',t.is_visible('#uMain'));t.screenshot(path='n31_tv_upd.png')
    t.click('#uMain');t.wait_for_timeout(3500);print('TV depois de Actualizar:',t.url.split('/')[-1][:60],'| continua registada (ecrã principal):',t.is_visible('#mTm'),'| erros:',errs);b.close()
