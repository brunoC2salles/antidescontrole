/* Entradas ao rolar: cada lote de elementos que aparece junto entra como uma onda.
   O título (lead) vem primeiro e sobe mais; o resto segue com atrasos que encolhem. */
(function () {
  var root = document.documentElement;
  window.__rv = 1;
  if (!('IntersectionObserver' in window)) { root.classList.remove('js'); return; }

  var LEAD = '.hero .h1 > span, .display:not(.h1)';
  var DECO = '.tag, .kicker, .scroll, .sub';
  var ART = '.hero__art img';
  var SUPPORT = [
    '.hero .lead', '.deal',
    '.sec .wrap > p:not(.sub)', '.cols__head > p', '.cols__body > p', '.cols__head > .btn',
    '.narrow > p', '.narrow > .btn', '.narrow > .micro',
    '.checks:not(.panel .checks):not(.card .checks) > li',
    '.panel', '.card', '.pillars > li', '.compare .row', '.proofs > div', '.faq details'
  ].join(',');

  var els = [];
  function tag(sel, role) {
    document.querySelectorAll(sel).forEach(function (el) {
      // Uma entrada por contêiner: o que está dentro de painel ou cartão vem junto com ele
      var box = el.closest('.panel, .card');
      if (box && box !== el) return;
      if (el.classList.contains('rv')) return;
      el.classList.add('rv', 'rv--' + role);
      els.push(el);
    });
  }
  tag(ART, 'art');
  tag(LEAD, 'lead');
  tag(DECO, 'deco');
  tag(SUPPORT, 'support');

  // Atrasos que encolhem: 0, 110, 200, 275, 335, 385, 425... (teto em ~480ms)
  function delay(i) {
    var d = 0, gap = 110;
    for (var k = 0; k < i; k++) { d += gap; gap = Math.max(36, gap * 0.82); }
    return Math.min(Math.round(d), 480);
  }

  var io = new IntersectionObserver(function (entries) {
    var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
    batch.sort(function (a, b) {
      var ra = a.classList.contains('rv--lead') ? 0 : 1, rb = b.classList.contains('rv--lead') ? 0 : 1;
      if (ra !== rb && a.closest('section, header') === b.closest('section, header')) return ra - rb;
      return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    batch.forEach(function (el, i) {
      el.style.setProperty('--d', (el.classList.contains('rv--art') ? 120 : delay(i)) + 'ms');
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

  els.forEach(function (el) { io.observe(el); });

  // Âncora "Começa aqui" e qualquer salto: o que já passou da tela entra na hora
  window.addEventListener('hashchange', function () {
    els.forEach(function (el) {
      if (!el.classList.contains('is-in') && el.getBoundingClientRect().bottom < 0) {
        el.style.setProperty('--d', '0ms'); el.classList.add('is-in'); io.unobserve(el);
      }
    });
  });
})();
