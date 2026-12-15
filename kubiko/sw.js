/* Gestor FF: abre sempre a versão mais recente; sem cache dos dados */
var V='kubiko-v1',FICH=['./','./index.html','icon-192.png'];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(V).then(function(c){return c.addAll(FICH).catch(function(){})}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(V).then(function(ch){ch.put(e.request,c)}).catch(function(){});return r}).catch(function(){return caches.match(e.request).then(function(m){return m||caches.match('./index.html')})}))});
