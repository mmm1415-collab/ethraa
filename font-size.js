/* تكبير الخط في إثراء: يُضاف إلى كل عدد بسطر واحد قبل </body>
   <script src="font-size.js"></script>
   يحفظ اختيار القارئ على جهازه، ويسري على جميع الأعداد. */
(function () {
  'use strict';
  var LEVELS = [1, 1.15, 1.3, 1.5, 1.75];
  var KEY = 'ethraa-font-level';
  var root = document.documentElement;
  var home = document.getElementById('home');
  var isIssue = !!home;

  var css = document.createElement('style');
  css.textContent = [
    '.fz{display:flex;align-items:center;gap:8px;direction:rtl}',
    '.fz button{-webkit-appearance:none;appearance:none;width:50px;height:44px;margin:0;padding:0;border-radius:12px;border:1.5px solid rgba(243,217,139,.85);background:rgba(10,28,58,.55);color:#f3d98b;font:800 21px/1 "Tajawal",-apple-system,Tahoma,Arial,sans-serif;touch-action:manipulation;cursor:pointer}',
    '.fz button[aria-disabled=true]{opacity:.4}',
    /* داخل الأبواب: في الشريط السفلي بجوار زر الرئيسية */
    '.fz-page{position:fixed;z-index:50;left:14px;bottom:calc(9px + env(safe-area-inset-bottom))}',
    '#r-home:checked ~ .fz-page{display:none}',
    '.page .bar .back{padding-left:134px !important}',
    /* في الواجهة */
    '.fz-home{position:relative;z-index:1;justify-content:center;color:#fff;font:700 17px/1.3 "Tajawal",-apple-system,Tahoma,Arial,sans-serif}',
    '#home .fz-home{margin-bottom:8px}',
    'body > .fz-home{margin:0 0 26px}',
    '.fz-home .fz-t{margin-left:4px}',
    '.fz-home .fz-v{min-width:52px;text-align:center;direction:ltr}',
    '#home .shell{height:auto !important}',
    /* عند التكبير */
    '.fz-on #home .tile{height:auto !important;min-height:50px;padding-top:7px !important;padding-bottom:7px !important}',
    '.fz-on .page .en{white-space:normal !important}',
    '.fz-on .page{overflow-wrap:break-word}',
    '.fz-on .frbody p,.fz-on .arnote,.fz-on .tnote,.fz-on .tsrc,.fz-on .mpnotes{text-align:right !important;text-align-last:auto !important}',
    /* الجداول: العنوان فوق محتواه بدل الأعمدة الضيقة */
    '.fz-big .sttab,.fz-big .sttab tbody,.fz-big .sttab tr,.fz-big .sttab th,.fz-big .sttab td{display:block;width:auto !important}',
    '.fz-big .page .frbody .cmp{grid-template-columns:minmax(0,1fr) minmax(0,1fr) !important}',
    '.fz-big .cmp .rh{grid-column:1/-1}',
    '.fz-big .cmp .ch:empty{display:none}'
  ].join('\n');
  document.head.appendChild(css);

  /* كل عنصر فيه نص مباشر، مع حجمه الأصلي */
  var items = [];
  (isIssue ? document.querySelectorAll('.page *') : document.querySelectorAll('body *')).forEach(function (el) {
    if (el.closest('svg,script,style,.back,.logo,.issue')) return;
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && n.nodeValue.trim()) {
        items.push([el, parseFloat(getComputedStyle(el).fontSize)]);
        break;
      }
    }
  });

  function read() {
    try {
      var n = parseInt(localStorage.getItem(KEY), 10);
      return n >= 0 && n < LEVELS.length ? n : 0;
    } catch (e) { return 0; }
  }
  function save() { try { localStorage.setItem(KEY, level); } catch (e) { /* التصفح الخاص */ } }

  var level = 0, controls = [];

  function apply() {
    var s = LEVELS[level];
    root.classList.toggle('fz-on', level > 0);
    root.classList.toggle('fz-big', s >= 1.3);
    items.forEach(function (it) {
      if (!level) { it[0].style.removeProperty('font-size'); return; }
      /* العناوين كبيرة أصلًا، فتكبر بنصف المقدار */
      var k = it[1] > 20 ? 1 + (s - 1) / 2 : s;
      it[0].style.setProperty('font-size', (it[1] * k).toFixed(1) + 'px', 'important');
    });
    controls.forEach(function (c) {
      c.minus.setAttribute('aria-disabled', level === 0);
      c.plus.setAttribute('aria-disabled', level === LEVELS.length - 1);
      if (c.value) c.value.textContent = Math.round(s * 100) + '%';
    });
  }

  function step(d) {
    var next = Math.max(0, Math.min(LEVELS.length - 1, level + d));
    if (next === level) return;
    /* إبقاء القارئ عند السطر الذي يقرؤه */
    var el = document.elementFromPoint(innerWidth / 2, innerHeight / 3);
    var page = el && el.closest('.page');
    var top = el && el.getBoundingClientRect().top;
    level = next;
    apply();
    save();
    if (page && page.scrollTop > 0) page.scrollTop += el.getBoundingClientRect().top - top;
  }

  function button(text, label, d) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', function () { step(d); });
    return b;
  }
  function control(cls, full) {
    var box = document.createElement('div'), c = {};
    box.className = 'fz ' + cls;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'حجم الخط');
    c.plus = button('أ+', 'تكبير الخط', 1);
    c.minus = button('أ−', 'تصغير الخط', -1);
    if (full) {
      var t = document.createElement('span');
      t.className = 'fz-t';
      t.textContent = 'حجم الخط';
      c.value = document.createElement('span');
      c.value.className = 'fz-v';
      c.value.setAttribute('aria-live', 'polite');
      box.append(t, c.plus, c.value, c.minus);
    } else {
      box.append(c.plus, c.minus);
    }
    controls.push(c);
    return box;
  }

  if (isIssue) {
    home.querySelector('.tiles .tile').before(control('fz-home', true));
    home.parentNode.appendChild(control('fz-page', false));
  } else {
    document.querySelector('.latest').after(control('fz-home', true));
  }

  function sync() { level = read(); apply(); }
  sync();
  /* عند الرجوع إلى صفحة محفوظة في ذاكرة المتصفح */
  addEventListener('pageshow', function (e) { if (e.persisted) sync(); });
})();
