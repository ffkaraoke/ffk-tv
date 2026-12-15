exec(open('t10.py').read().split("with sync_playwright() as p:")[0].replace("8772","8886"))
STUB="""window.__fala=[];Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:function(){return [{lang:'pt-BR',name:'Google português do Brasil'},{lang:'pt-PT',name:'Joana'},{lang:'pt-BR',name:'Daniel'}]},speak:function(u){window.__fala.push([u.voice&&u.voice.name,u.rate,u.pitch,u.text]);setTimeout(function(){u.onend&&u.onend()},300)},cancel:function(){},onvoiceschanged:null}});window.SpeechSynthesisUtterance=function(t){this.text=t};"""
DB['tv']['fila'][ID]={'a1':{'nome':'Ana','t':'Nguxi','a':'Banda','k':'m1','ts':1},'a2':{'nome':'Rui','t':'Outra Musica','a':'Cantor','k':'m2','ts':2}}
DB['tv']['fotos'][ID]={'a1':open('selfie.b64').read()}
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_context(viewport={'width':1920,'height':1080}).new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.route(re.compile('firebasedatabase'),h);pg.route(re.compile('ffk-musicas'),vid)
    pg.add_init_script("localStorage.setItem('ffktv_id','%s')"%ID);pg.goto(F+'?espera=40');pg.wait_for_timeout(2500)
    pg.keyboard.press('Enter');pg.wait_for_timeout(500)
    DB['tv']['fila'][ID]['a1']['go']=True
    f=lambda:pg.evaluate("(function(){var g=document.getElementById('mc_foto');return !!g&&g.style.display!=='none'})()")
    for k in range(40):
        pg.wait_for_timeout(500)
        if f():break
    print('foto no rosto depois do karaoke:',f(),'| balão:',pg.inner_text('#mcB')[:50]);pg.screenshot(path='n41_foto.png')
    pg.wait_for_timeout(32000)
    print('foto some depois das falas:',not f())
    print(errs);b.close()
