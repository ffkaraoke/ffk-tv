// Service worker minimo: nao guarda nada em cache (a TV usa sempre a versao mais recente).
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(){});
