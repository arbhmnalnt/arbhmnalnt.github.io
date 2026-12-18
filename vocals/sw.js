'use strict';
/* Service worker لأداة «الصوت بس».
   وظيفته الوحيدة: استقبال ملف فيديو/صوت جاي من «مشاركة» (Web Share Target)
   وحفظه مؤقتًا في Cache Storage لحد ما الصفحة تفتح وتعالجه على الجهاز.
   مش بيخزّن الصفحة نفسها، عشان الأداة تفضل دايمًا بأحدث نسخة. */

var SHARED_CACHE = 'vocals-shared-v1';

self.addEventListener('install', function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
  var url = new URL(event.request.url);
  var isShareTarget = event.request.method === 'POST' &&
    url.pathname.endsWith('/share-target');
  if (!isShareTarget) return; // باقي الطلبات تعدي للشبكة عادي

  event.respondWith((function () {
    return event.request.formData().then(function (form) {
      var file = form.get('media');
      if (file && typeof file !== 'string' && file.size > 0) {
        return caches.open(SHARED_CACHE).then(function (cache) {
          var headers = new Headers();
          headers.set('content-type', file.type || 'application/octet-stream');
          headers.set('x-file-name', encodeURIComponent(file.name || 'shared-media'));
          return cache.put('shared-media', new Response(file, { headers: headers }));
        }).then(function () {
          return Response.redirect(new URL('./?shared=1', url).href, 303);
        });
      }
      // مشاركة رابط/نص بس (زي منشور فيسبوك أو يوتيوب): مفيش ملف وصل.
      return Response.redirect(new URL('./?shared=link', url).href, 303);
    }).catch(function () {
      return Response.redirect(new URL('./?shared=link', url).href, 303);
    });
  })());
});
