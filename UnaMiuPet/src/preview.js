/* 主控面板：動作預覽（目前主角的 12 個表情 + 走路 + 探頭） */
(function () {
  'use strict';
  var S = window.PetSettings;
  var LIST = [
    ['normal', '平常'], ['happy', '開心'], ['cheer', '加油'], ['shy', '害羞'], ['angry', '生氣'],
    ['hungry', '肚子餓'], ['attention', '求關注'], ['love', '喜歡'], ['satisfied', '滿足'],
    ['sleepy', '想睡'], ['surprised', '驚訝'], ['thinking', '思考'], ['walk', '走路'], ['peek', '探頭']
  ];

  var css = document.createElement('style');
  css.textContent =
    '#pv-open{position:fixed;top:12px;right:12px;z-index:40}' +
    '#pv{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;gap:8px;' +
      'padding:12px;background:#141a33;color:#fff;box-sizing:border-box}' +
    '#pv[hidden]{display:none}' +
    '#pv-big{flex:1;min-height:0;width:100%;object-fit:contain}' +
    '#pv-big.flip{transform:scaleX(-1)}' +
    '#pv-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;width:100%}' +
    '#pv-grid button{display:flex;flex-direction:column;align-items:center;padding:4px;font-size:12px;min-width:0}' +
    '#pv-grid img{width:100%;aspect-ratio:1;object-fit:contain}' +
    '#pv-grid button.on{outline:2px solid #8fe3ff}' +
    '#pv-grid button.miss{color:#ff9a9a}' +
    '#pv-bar{display:flex;gap:8px}';
  document.head.appendChild(css);

  var openBtn = document.createElement('button');
  openBtn.id = 'pv-open';
  openBtn.textContent = '動作預覽';
  var box = document.createElement('div');
  box.id = 'pv';
  box.hidden = true;
  box.innerHTML =
    '<strong id="pv-title"></strong><img id="pv-big" alt="">' +
    '<div id="pv-grid"></div>' +
    '<div id="pv-bar"><button id="pv-play">自動播放</button><button id="pv-flip">左右翻轉</button>' +
    '<button id="pv-close">關閉</button></div>';
  document.body.appendChild(openBtn);
  document.body.appendChild(box);

  var el = function (id) { return document.getElementById(id); };
  var pet = null, index = 0, timer = null;

  function srcOf(key) {
    return S.petImage(pet, 'normal').replace(/normal(\.\w+)/, key + '$1');
  }
  function show(i) {
    index = i;
    var key = LIST[i][0];
    el('pv-big').src = srcOf(key);
    el('pv-title').textContent = pet.name + '・' + LIST[i][1] + '（' + key + '）';
    Array.prototype.forEach.call(el('pv-grid').children, function (b, n) {
      b.classList.toggle('on', n === i);
    });
  }
  function stop() {
    clearInterval(timer); timer = null;
    el('pv-play').textContent = '自動播放';
  }
  function open() {
    var settings = S.loadSettings();
    var list = S.rosterList(window.ROSTER);
    pet = S.findPet(list, settings.mainId) || list[0];
    if (!pet) return;
    var filter = S.petFilter(settings.petColor);
    el('pv-big').style.filter = filter;
    el('pv-grid').textContent = '';
    LIST.forEach(function (item, i) {
      var b = document.createElement('button');
      var img = document.createElement('img');
      var label = document.createElement('span');
      label.textContent = item[1];
      img.alt = '';
      img.style.filter = filter;
      img.onerror = function () { b.classList.add('miss'); label.textContent = item[1] + ' 缺圖'; };
      img.src = srcOf(item[0]);
      b.appendChild(img); b.appendChild(label);
      b.addEventListener('click', function () { stop(); show(i); });
      el('pv-grid').appendChild(b);
    });
    el('pv-big').classList.remove('flip');
    box.hidden = false;
    show(0);
  }

  openBtn.addEventListener('click', open);
  el('pv-close').addEventListener('click', function () { stop(); box.hidden = true; });
  el('pv-flip').addEventListener('click', function () { el('pv-big').classList.toggle('flip'); });
  el('pv-play').addEventListener('click', function () {
    if (timer) { stop(); return; }
    el('pv-play').textContent = '停止';
    timer = setInterval(function () { show((index + 1) % LIST.length); }, 1200);
  });
})();
