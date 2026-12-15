import json,sys
OWNERS=sys.argv[1:] or ['ffkaraokee@gmail.com'];OWNER=OWNERS[0]
r=json.load(open('regras-completas3.json',encoding='utf8'))
tv=r['rules']['tv']
G="(auth != null && root.child('tv').child('gestores').child(auth.uid).exists())"
OW="(auth != null && ("+" || ".join("auth.token.email === '%s'"%e for e in OWNERS)+"))"
idok="$id.length >= 20 && $id.length <= 40"
pidok="$pid.length >= 20 && $pid.length <= 40"
# gestores
tv['gestores']={".read":G,"$uid":{".read":G+" || (auth != null && auth.uid === $uid)",".write":OW+" || ("+G+" && auth.uid === $uid)",".validate":"newData.hasChildren(['nome','tel','email']) && newData.child('nome').isString() && newData.child('nome').val().length <= 60 && newData.child('tel').isString() && newData.child('tel').val().length <= 20 && newData.child('email').isString() && newData.child('email').val().length <= 80",
  "nome":{".validate":True},"tel":{".validate":True},"email":{".validate":True},"$outro":{".validate":False}}}
# regs
regs=tv['regs'];regs['.read']=G
rid=regs['$id']
rid['.write']="("+idok+" && !data.exists() && newData.exists()) || "+G
rid['.validate']="newData.hasChildren(['nome','tel','email','estado','criado','teste']) && (data.exists() || (newData.child('estado').val() === 'ativo' && newData.child('teste').val() === 3600 && root.child('tv').child('tels').child(newData.child('tel').val()).val() === $id))"
tv['uso']['.read']=G
tv['cred']={".read":G,"$id":{".read":idok,".write":G,".validate":"newData.isNumber() && newData.val() >= 0 && newData.val() <= 36000000"}}
# pacotes
CLAIM_OK="auth != null && auth.token.email === newData.val()"
tv['pacotes']={".read":G,".indexOn":["ts"],"$pid":{
  ".read":pidok,
  ".write":pidok+" && !data.exists() && newData.exists()",
  ".validate":"newData.hasChildren(['tvid','nome','tel','horas','ts','estado']) && newData.child('horas').isNumber() && newData.child('horas').val() >= 1 && newData.child('horas').val() <= 200 && newData.child('ts').isNumber() && (data.exists() || newData.child('estado').val() === 'novo') && root.child('tv').child('regs').child(newData.child('tvid').val()).exists()",
  "tvid":{".validate":"newData.isString() && newData.val().length >= 20 && newData.val().length <= 40"},
  "nome":{".validate":"newData.isString() && newData.val().length <= 60"},
  "tel":{".validate":"newData.isString() && newData.val().length <= 20"},
  "horas":{".validate":True},"ts":{".validate":True},
  "estado":{".write":G+" || ("+pidok+" && data.val() === 'novo' && newData.val() === 'comprovativo' && root.child('tv').child('comprovativos').child($pid).exists())",
            ".validate":"newData.isString() && (newData.val() === 'novo' || newData.val() === 'comprovativo' || newData.val() === 'feito' || newData.val() === 'recusado')"},
  "gestor":{".write":G+" && ((!data.exists() && newData.val() === auth.token.email) || (data.exists() && data.val() === auth.token.email && (!newData.exists() || newData.val() === auth.token.email)))",
            ".validate":"newData.isString() && newData.val().length <= 80"},
  "gnome":{".write":G+" && root.child('tv').child('pacotes').child($pid).child('gestor').val() === auth.token.email",".validate":"newData.isString() && newData.val().length <= 60"},
  "gtel":{".write":G+" && root.child('tv').child('pacotes').child($pid).child('gestor').val() === auth.token.email",".validate":"newData.isString() && newData.val().length <= 20"},
  "recibo":{".write":G+" && root.child('tv').child('pacotes').child($pid).child('gestor').val() === auth.token.email",".validate":"newData.isString() && newData.val().length <= 20"},
  "$outro":{".validate":False}}}
tv['comprovativos']={"$pid":{".read":G,".write":pidok+" && !data.exists() && newData.exists() && root.child('tv').child('pacotes').child($pid).exists()",
  ".validate":"newData.isString() && newData.val().length < 450000 && newData.val().beginsWith('data:image/jpeg;base64,')"}}
# pedidos de música
pe=tv['pedidos'];pe['.read']=G;pe['.indexOn']=["ts"]
pp=pe['$pid']
pp['.write']="("+pidok+" && !data.exists() && newData.exists()) || "+G
pp['.validate']="newData.hasChildren(['tvid','nome','texto','ts','estado']) && (newData.child('estado').val() === 'novo' || (data.exists() && (newData.child('estado').val() === 'pronto' || newData.child('estado').val() === 'removido'))) && newData.child('texto').isString() && newData.child('texto').val().length <= 100 && newData.child('nome').isString() && newData.child('nome').val().length <= 40 && newData.child('ts').isNumber() && root.child('tv').child('regs').child(newData.child('tvid').val()).exists()"
tv['disponiveis']={".read":True,"$k":{".write":G,".validate":"$k.length <= 60 && newData.hasChildren(['f']) && newData.child('f').isString() && newData.child('f').val().length <= 200",
  "f":{".validate":True},"t":{".validate":"newData.isString() && newData.val().length <= 120"},"a":{".validate":"newData.isString() && newData.val().length <= 120"},"$outro":{".validate":False}}}
tv['config']={".read":True,"versao":{".write":OW,".validate":"newData.isNumber()"}}
open('regras-transicao.json','w',encoding='utf8').write(json.dumps(r,indent=2,ensure_ascii=False))
json.loads(open('regras-transicao.json',encoding='utf8').read());print('ok',OWNER,len(json.dumps(r)))
