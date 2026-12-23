/* 啟動 + 離線快取（service worker 只在 https / localhost 下才會註冊） */
window.KLP.start();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(function () { /* 不支援就算了 */ });
}
