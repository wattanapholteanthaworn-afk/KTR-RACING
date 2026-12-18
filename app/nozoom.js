// แอพ KTR บนเว็บ (มาจาก MFB-PRO 1.10.1): กันจอซูมตอนแตะช่องพิมพ์ แล้วปิดแป้นพิมพ์แล้วไม่ซูมกลับ
// - Flutter รุ่นใหม่ใส่ viewport เป็น maximum-scale=5.0 เอง (ทับของเราทุกครั้ง) -> เบราว์เซอร์มือถือซูมเข้าช่องพิมพ์ที่ตัวเล็กกว่า 16px
// - คอยแก้ viewport กลับเป็น maximum-scale=1 (ซูมไม่ได้ / ไม่ซูมเองตอนพิมพ์) และถ้ายังค้างซูม ดึงกลับ 1 เท่าเมื่อปิดแป้นพิมพ์
// - ช่องพิมพ์ที่ซ่อนอยู่ของ Flutter ตั้งตัวอักษร 16px (iPhone ไม่ซูมเข้าช่องที่ตัวอักษร 16px ขึ้นไป) — มองไม่เห็นอยู่แล้ว หน้าตาแอพไม่เปลี่ยน
(function () {
  var LOCK = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
  var busy = false;

  function want(cur) {
    var fit = /viewport-fit\s*=\s*(auto|contain|cover)/i.exec(cur || '');
    return fit ? LOCK + ', viewport-fit=' + fit[1] : LOCK;
  }
  function fix(force) {
    if (busy) return;
    busy = true;
    try {
      var ms = document.head ? document.head.querySelectorAll('meta[name="viewport"]') : [];
      if (!ms.length && document.head) {
        var m0 = document.createElement('meta');
        m0.name = 'viewport';
        document.head.appendChild(m0);
        ms = [m0];
      }
      for (var i = 0; i < ms.length; i++) {
        var cur = ms[i].getAttribute('content') || '';
        var w = want(cur);
        if (force) ms[i].setAttribute('content', w + ', minimum-scale=1.0'); // เปลี่ยนค่าแล้วเปลี่ยนกลับ = บังคับเบราว์เซอร์คืน 1 เท่า
        if (force || cur !== w) ms[i].setAttribute('content', w);
      }
    } catch (e) {}
    busy = false;
  }
  function zoomed() {
    var vv = window.visualViewport;
    return !!(vv && vv.scale > 1.01);
  }
  function unzoom() {
    if (zoomed()) fix(true);
  }

  var css = document.createElement('style');
  css.textContent = 'input,textarea,.flt-text-editing{font-size:16px!important}';
  (document.head || document.documentElement).appendChild(css);

  fix(false);
  // Flutter สร้าง viewport ใหม่ตอนเริ่มแอพ / เปลี่ยนขนาดจอ -> คอยแก้ทุกครั้ง
  try {
    new MutationObserver(function () { fix(false); }).observe(document.head || document.documentElement, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['content']
    });
  } catch (e) {}
  // ปิดแป้นพิมพ์ / ออกจากช่องพิมพ์ / หมุนจอ แล้วยังค้างซูม = ดึงกลับ
  document.addEventListener('focusout', function () { setTimeout(unzoom, 150); setTimeout(unzoom, 600); }, true);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', function () { setTimeout(unzoom, 250); });
  }
  window.addEventListener('orientationchange', function () { setTimeout(unzoom, 400); });
})();
