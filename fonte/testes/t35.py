exec(open('t10.py').read().split("with sync_playwright() as p:")[0].replace("8772","8870"))
STUB="""window.__fala=[];Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:function(){return [{lang:'pt-BR',name:'Google português do Brasil'},{lang:'pt-PT',name:'Joana'},{lang:'pt-BR',name:'Daniel'}]},speak:function(u){window.__fala.push([u.voice&&u.voice.name,u.rate,u.pitch,u.text]);setTimeout(function(){u.onend&&u.onend()},300)},cancel:function(){},onvoiceschanged:null}});window.SpeechSynthesisUtterance=function(t){this.text=t};"""
DB['tv']['fila'][ID]={'a1':{'nome':'Ana','t':'Nguxi','a':'Banda','k':'m1','ts':1},'a2':{'nome':'Rui','t':'Outra Musica','a':'Cantor','k':'m2','ts':2}}
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_context(viewport={'width':1920,'height':1080}).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.route(re.compile('firebasedatabase'),h);pg.route(re.compile('ffk-musicas'),vid)
    pg.add_init_script(STUB);pg.add_init_script("localStorage.setItem('ffktv_id','%s')"%ID);pg.goto(F+'?espera=40');pg.wait_for_timeout(2500)
    S=lambda:pg.evaluate("(function(){var v=document.getElementById('pv');return {src:(v.getAttribute('src')||'').split('/').pop().slice(0,22),paused:v.paused,vol:+v.volume.toFixed(2),loop:v.loop,t:+v.currentTime.toFixed(1)}})()")
    print('1 antes de tudo (sem gesto):',S(),'| botão/etiqueta:',pg.evaluate("!!document.getElementById('fbDica')"))
    pg.keyboard.press('Enter');pg.wait_for_timeout(500)   # o OK que a pessoa já carrega no comando ao registar / começar
    DB['tv']['fila'][ID]['a1']['go']=True;pg.wait_for_timeout(8000);print('2 karaoke da Ana a tocar:',S())
    pg.wait_for_timeout(3500);print('3 logo que acaba o karaoke:',S())
    pg.wait_for_timeout(2500);print('4 +2,5 s:',S())
    print('5 vozes usadas:',pg.evaluate('window.__fala.map(function(x){return x.slice(0,3).join("|")+" «"+x[3].slice(0,50)+"»"})'))
    DB['tv']['fila'][ID]['a2']['go']=True;pg.wait_for_timeout(8000);print('6 Rui começa → karaoke volta:',S())
    print(errs);b.close()
