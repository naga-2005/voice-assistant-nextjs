importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.5.4/workbox-sw.js');
workbox.precaching.precacheAndRoute([
  {url:'/whisper-tiny.en.q5_1.bin', revision: '1'},
  {url:'/tts_model.bin', revision: '1'}
]);
self.addEventListener('fetch', evt => {
  if (evt.request.url.includes('api.openai.com')) return;
  evt.respondWith(fetch(evt.request).catch(_=> caches.match(evt.request)));
});
