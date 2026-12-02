// Czarniecki Meble - menu mobilne, cień paska, wejścia przy przewijaniu, galeria (lightbox),
// licznik ważności dema, chowanie dolnego paska przy stopce.
document.documentElement.classList.add('js');

// OKNO NA NIERUCHOME ZDJĘCIE: tło włączamy, gdy sekcja zbliża się do kadru
(function () {
  var okna = document.querySelectorAll('.stopklatka');
  if (!okna.length) return;
  if (!('IntersectionObserver' in window)) { okna.forEach(function (o) { o.classList.add('on'); }); return; }
  var io = new IntersectionObserver(function (wpisy) {
    wpisy.forEach(function (w) { w.target.classList.toggle('on', w.isIntersecting); });
  }, { rootMargin: '200px 0px 200px 0px' });
  okna.forEach(function (o) { io.observe(o); });
})();

(function () {
  // ---- menu mobilne ----
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  var nav = document.getElementById('nav');
  var backdrop = document.createElement('div');
  backdrop.className = 'nav-backdrop';
  document.body.appendChild(backdrop);
  function closeMenu(){ if (!links) return; links.classList.remove('open'); toggle.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); backdrop.classList.remove('show'); }
  function openMenu(){ links.classList.add('open'); toggle.classList.add('open'); toggle.setAttribute('aria-expanded','true'); backdrop.classList.add('show'); }
  if (toggle && links) {
    toggle.addEventListener('click', function(){ links.classList.contains('open') ? closeMenu() : openMenu(); });
    links.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); });
  }
  backdrop.addEventListener('click', closeMenu);

  // ---- cień paska po przewinięciu ----
  function onScroll(){ if (nav) nav.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive:true });
  requestAnimationFrame(onScroll);

  // ---- wejścia przy przewijaniu ----
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  function pokazWidoczne(){
    var h = window.innerHeight || document.documentElement.clientHeight;
    els.forEach(function(el){
      if (el.classList.contains('in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < h - 20 && r.bottom > 0) el.classList.add('in');
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold:.12, rootMargin:'0px 0px -40px 0px' });
    els.forEach(function(el){ io.observe(el); });
    // bezpiecznik: karta w tle potrafi uśpić observer - dosłaniamy to, co jest w kadrze
    requestAnimationFrame(pokazWidoczne);
    window.addEventListener('scroll', pokazWidoczne, { passive:true });
    window.addEventListener('resize', pokazWidoczne);
    document.addEventListener('visibilitychange', pokazWidoczne);
    setTimeout(pokazWidoczne, 1200);
  } else {
    els.forEach(function(el){ el.classList.add('in'); });
  }

  // ---- galeria: lightbox ----
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = document.getElementById('lbImg');
    var lbCap = document.getElementById('lbCap');
    var tiles = [].slice.call(document.querySelectorAll('.gallery .tile'));
    var idx = 0;
    function show(i){ idx = (i + tiles.length) % tiles.length; var t = tiles[idx]; lbImg.src = t.getAttribute('href'); lbImg.alt = t.getAttribute('data-cap') || ''; lbCap.textContent = t.getAttribute('data-cap') || ''; }
    function openLb(i){ show(i); lb.classList.add('open'); lb.setAttribute('aria-hidden','false'); document.body.style.overflow = 'hidden'; }
    function closeLb(){ lb.classList.remove('open'); lb.setAttribute('aria-hidden','true'); document.body.style.overflow = ''; }
    tiles.forEach(function(t,i){ t.addEventListener('click', function(ev){ ev.preventDefault(); openLb(i); }); });
    document.getElementById('lbClose').addEventListener('click', closeLb);
    document.getElementById('lbPrev').addEventListener('click', function(){ show(idx-1); });
    document.getElementById('lbNext').addEventListener('click', function(){ show(idx+1); });
    lb.addEventListener('click', function(e){ if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function(e){
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') show(idx-1);
      if (e.key === 'ArrowRight') show(idx+1);
    });
  }
})();

// LICZNIK WAŻNOŚCI DEMA (K. 09.08): wjeżdża po zejściu z pierwszego ekranu, po wygaśnięciu rusza od nowa.
(function () {
  var el = document.querySelector('.demo-wazne');
  if (!el || !el.getAttribute('data-do')) return;
  var koniec = new Date(el.getAttribute('data-do') + 'T23:59:59');
  if (isNaN(koniec)) return;
  var txt = el.querySelector('.dw-txt') || el;
  var dwa = function (n) { return (n < 10 ? '0' : '') + n; };
  var cykl = parseInt(el.getAttribute('data-cykl') || '0', 10);
  function tyka() {
    var teraz = new Date(), ms = koniec - teraz;
    while (ms <= 0 && cykl > 0) { koniec = new Date(koniec.getTime() + cykl * 86400000); ms = koniec - teraz; }
    if (ms <= 0) { txt.innerHTML = 'Wersja pokazowa wygasła'; el.classList.add('is-koniec'); return false; }
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400);
    var g = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sek = s % 60;
    var zegar = dwa(g) + ':' + dwa(m) + ':' + dwa(sek);
    txt.innerHTML = d > 0
      ? 'Wersja pokazowa · <b>' + d + ' dni</b> <span class="dw-zeg">' + zegar + '</span>'
      : 'Wersja pokazowa · <b class="dw-pilne">' + zegar + '</b>';
    el.classList.toggle('is-pilne', d === 0);
    return true;
  }
  if (tyka() !== false) setInterval(tyka, 1000);
  el.hidden = false;
  var tick = false;
  function stan() { el.classList.toggle('is-on', (window.scrollY || 0) > window.innerHeight * 0.55); tick = false; }
  window.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(stan); }, { passive: true });
  stan();
})();

// DOLNY PASEK NA TELEFONIE: chowa się, gdy w kadrze jest stopka albo pas CTA (te same przyciski).
(function () {
  try {
    var pasek = document.querySelector('.sticky-call');
    if (!pasek || !('IntersectionObserver' in window)) return;
    var cele = document.querySelectorAll('footer, .ctaband, .contact');
    if (!cele.length) return;
    var widoczne = 0;
    var io = new IntersectionObserver(function (wpisy) {
      wpisy.forEach(function (w) { widoczne += w.isIntersecting ? 1 : -1; });
      if (widoczne < 0) widoczne = 0;
      pasek.classList.toggle('schowany', widoczne > 0);
    }, { threshold: 0.01 });
    cele.forEach(function (el) { io.observe(el); });
  } catch (e) {}
})();
