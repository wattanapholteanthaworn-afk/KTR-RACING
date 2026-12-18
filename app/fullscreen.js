// แอพ KTR บนเบราว์เซอร์มือถือ (มาจาก MFB-PRO 1.8.8): ปุ่มเต็มจอ + บังคับแนวนอน
// - ปุ่มกลมเล็กชิดขอบขวา ลากย้ายได้ ขึ้นเฉพาะมือถือ/แท็บเล็ต และซ่อนตอนเต็มจออยู่แล้ว
// - Android (Chrome / Samsung): เต็มจอจริง + ล็อกแนวนอน
// - iPhone / iPad (Bluefy / Safari): หน้าเว็บสั่งเต็มจอ/ล็อกจอไม่ได้ -> บอกวิธีของแอพนั้นแทน
// - ถือแนวตั้ง = ซ่อนแอพ ขึ้นหน้า "หมุนจอเป็นแนวนอน"
(function () {
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var mobile = ios || /Android|Mobile/i.test(ua) || (window.matchMedia && matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0);
  if (!mobile) return;
  var bluefy = /Bluefy/i.test(ua);
  var PURPLE = '#b46bff';

  var css = document.createElement('style');
  css.textContent =
    '#mfbFs{position:fixed;right:6px;top:45%;width:44px;height:44px;border-radius:50%;z-index:2147483000;' +
    'background:rgba(40,20,70,.82);border:2px solid ' + PURPLE + ';display:flex;align-items:center;justify-content:center;' +
    'box-shadow:0 0 10px rgba(180,107,255,.5);touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none}' +
    '#mfbFs svg{width:22px;height:22px}' +
    '#mfbRot,#mfbTip{position:fixed;inset:0;z-index:2147483001;display:none;align-items:center;justify-content:center;flex-direction:column;' +
    'background:#0b0a10;color:#fff;font-family:Kanit,system-ui,-apple-system,sans-serif;text-align:center;padding:24px}' +
    '#mfbTip{background:rgba(0,0,0,.72)}' +
    '#mfbRot b{font-size:22px;margin-top:18px}#mfbRot span{color:#aaa;font-size:14px;margin-top:6px}' +
    '.mfbBtn{margin-top:22px;padding:12px 22px;border-radius:12px;border:2px solid ' + PURPLE + ';background:#2a1546;color:#fff;font-size:16px;font-weight:600}' +
    '#mfbTip .box{max-width:420px;background:#15121c;border:1.5px solid ' + PURPLE + ';border-radius:14px;padding:18px 18px 14px;text-align:left}' +
    '#mfbTip h3{margin:0 0 10px;color:' + PURPLE + ';font-size:17px}#mfbTip p{margin:6px 0;font-size:14px;line-height:1.5;color:#ddd}' +
    '@keyframes mfbTurn{0%,20%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}#mfbRot svg{animation:mfbTurn 2s ease-in-out infinite}';
  document.head.appendChild(css);

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var btn = document.createElement('div');
  btn.id = 'mfbFs';
  btn.innerHTML = ICON;
  btn.title = 'เต็มจอ';

  var rot = document.createElement('div');
  rot.id = 'mfbRot';
  rot.innerHTML =
    '<svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="' + PURPLE + '" stroke-width="1.6"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg>' +
    '<b>หมุนจอเป็นแนวนอน</b><span>แอพใช้งานแนวนอน</span>' +
    '<button class="mfbBtn" id="mfbRotBtn">เต็มจอ + หมุนจอ</button>';

  var tip = document.createElement('div');
  tip.id = 'mfbTip';

  function isFull() {
    if (document.fullscreenElement || document.webkitFullscreenElement) return true;
    if (navigator.standalone) return true; // เปิดจากไอคอนหน้าจอโฮม (iOS)
    try {
      if (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches) return true;
    } catch (e) {}
    return false;
  }
  function portrait() {
    try { return matchMedia('(orientation: portrait)').matches; } catch (e) { return window.innerHeight > window.innerWidth; }
  }
  function lockLand() {
    try {
      if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
    } catch (e) {}
  }
  function showTip() {
    var h = '<div class="box"><h3>เปิดเต็มจอ</h3>';
    if (ios) {
      var bf = '<p>Bluefy: เปิด <b>Full-screen Mode</b> ในเมนูของ Bluefy (ตั้งครั้งเดียว ครั้งต่อไปเต็มจอเลย)</p>';
      var sf = '<p>Safari: กดปุ่มแชร์ → <b>เพิ่มไปยังหน้าจอโฮม</b> แล้วเปิดแอพจากไอคอนนั้น</p>';
      h += bluefy ? bf : bf + sf; // ไม่แน่ใจว่าเป็นเบราว์เซอร์ไหน = บอกทั้งสองแบบ
      h += '<p>ล็อกแนวนอน: หมุนจอเป็นแนวนอน แล้วเปิด <b>ล็อกการหมุนจอ</b> ในศูนย์ควบคุม</p>';
    } else {
      h += '<p>เบราว์เซอร์นี้ไม่ยอมให้เต็มจอ — เปิดเมนูเบราว์เซอร์ → <b>เพิ่มลงในหน้าจอหลัก</b> แล้วเปิดจากไอคอน</p>';
    }
    h += '<div style="text-align:right"><button class="mfbBtn" id="mfbTipOk" style="margin-top:10px;padding:8px 18px">ตกลง</button></div></div>';
    tip.innerHTML = h;
    tip.style.display = 'flex';
    document.getElementById('mfbTipOk').onclick = function () { tip.style.display = 'none'; };
  }
  function goFull() {
    var el = document.documentElement;
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) { showTip(); return; }
    try {
      var p = req.call(el, { navigationUI: 'hide' });
      if (p && p.then) p.then(lockLand, showTip); else setTimeout(function () { if (isFull()) lockLand(); else showTip(); }, 400);
    } catch (e) { showTip(); }
  }

  function update() {
    var full = isFull();
    btn.style.display = full ? 'none' : 'flex';
    rot.style.display = portrait() ? 'flex' : 'none';
  }

  // ---- ลากปุ่มย้ายได้ (แตะเฉย ๆ = เต็มจอ) ----
  var drag = null;
  try {
    var pos = JSON.parse(localStorage.getItem('mfbFsPos') || 'null');
    if (pos) { btn.style.top = pos.t + 'px'; btn.style.right = pos.r + 'px'; }
  } catch (e) {}
  btn.addEventListener('pointerdown', function (e) {
    var r = btn.getBoundingClientRect();
    drag = { x: e.clientX, y: e.clientY, t: r.top, r: window.innerWidth - r.right, moved: false };
    try { btn.setPointerCapture(e.pointerId); } catch (x) {}
  });
  btn.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 8) return;
    drag.moved = true;
    var t = Math.max(4, Math.min(window.innerHeight - 48, drag.t + dy));
    var r = Math.max(4, Math.min(window.innerWidth - 48, drag.r - dx));
    btn.style.top = t + 'px';
    btn.style.right = r + 'px';
  });
  btn.addEventListener('pointerup', function () {
    if (!drag) return;
    var moved = drag.moved;
    drag = null;
    if (moved) {
      try { localStorage.setItem('mfbFsPos', JSON.stringify({ t: parseFloat(btn.style.top), r: parseFloat(btn.style.right) })); } catch (e) {}
    } else {
      goFull();
    }
  });
  btn.addEventListener('pointercancel', function () { drag = null; });

  function mount() {
    document.body.appendChild(btn);
    document.body.appendChild(rot);
    document.body.appendChild(tip);
    document.getElementById('mfbRotBtn').onclick = goFull;
    update();
  }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) { document.addEventListener(ev, update); });
  window.addEventListener('resize', update);
  window.addEventListener('orientationchange', function () { setTimeout(update, 200); });
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
