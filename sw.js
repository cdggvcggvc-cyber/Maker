/* PWA APP MAKER SERVICE WORKER */

"use strict";

const CACHE_NAME = "pwa-app-cache-v1";

const APP_FILES = [
"./",
"./index.html",
"./manifest.json",
"./icon-192.png",
"./icon-512.png",
"./sw.js"
];

/* Установка и предварительное кэширование */

self.addEventListener("install", function(event){

event.waitUntil(
caches.open(CACHE_NAME)
.then(function(cache){
return cache.addAll(APP_FILES);
})
.then(function(){
return self.skipWaiting();
})
);

});

/* Активация и очистка старых кэшей */

self.addEventListener("activate", function(event){

event.waitUntil(
caches.keys()
.then(function(cacheNames){

return Promise.all(
cacheNames.map(function(cacheName){

if(cacheName !== CACHE_NAME){
return caches.delete(cacheName);
}

return Promise.resolve();

})
);

})
.then(function(){
return self.clients.claim();
})
);

});

/* Обработка запросов */

self.addEventListener("fetch", function(event){

const request = event.request;

if(request.method !== "GET"){
return;
}

const requestUrl = new URL(request.url);

if(requestUrl.origin !== self.location.origin){
return;
}

/* Для переходов по страницам сначала пробуем сеть */

if(request.mode === "navigate"){

event.respondWith(

fetch(request)
.then(function(response){

const responseCopy = response.clone();

caches.open(CACHE_NAME)
.then(function(cache){
cache.put(request,responseCopy);
});

return response;

})
.catch(function(){

return caches.match(request)
.then(function(cached){

return cached || caches.match("./index.html");

});

})

);

return;

}

/* Для остальных файлов используем Cache First */

event.respondWith(

caches.match(request)
.then(function(cached){

if(cached){
return cached;
}

return fetch(request)
.then(function(response){

if(
response &&
response.status === 200 &&
response.type === "basic"
){

const responseCopy = response.clone();

caches.open(CACHE_NAME)
.then(function(cache){
cache.put(request,responseCopy);
});

}

return response;

});

})

);

});

/* Сообщение для принудительной активации новой версии */

self.addEventListener("message", function(event){

if(event.data && event.data.type === "SKIP_WAITING"){
self.skipWaiting();
}

});

