// Podo Rosien - interactie. Geen externe bibliotheken, geen cookies.
(function () {
  'use strict';
  var all = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var one = function (s) { return document.querySelector(s); };
  document.documentElement.classList.add('js');

  // Menu op tablet en mobiel
  var burger = one('.burger'), nav = one('.nav');
  function menu(open) { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); }
  burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); }
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });

  // Klachtenwijzer: tabbladen en aanwijspunten in de tekening
  var tabs = all('[role=tab]');
  function kies(id, focus) {
    tabs.forEach(function (t) {
      var on = t.dataset.zone === id;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      document.getElementById('p-' + t.dataset.zone).hidden = !on;
      if (on && focus) t.focus();
    });
    all('.dot,.glow').forEach(function (d) { d.classList.toggle('on', d.dataset.zone === id); });
  }
  if (tabs.length) {
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { kies(t.dataset.zone); });
      t.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); kies(tabs[(i + d + tabs.length) % tabs.length].dataset.zone, true); }
      });
    });
    all('.dot').forEach(function (d) { d.addEventListener('click', function () { kies(d.dataset.zone); }); });
    kies('onderkant');
  }

  // Zool: print kiezen
  all('input[name=print]').forEach(function (r) {
    r.addEventListener('change', function () { one('#print').setAttribute('href', r.dataset.img); });
  });

  // Openingstijden: vandaag markeren
  var rij = one('.uren tr[data-dag="' + new Date().getDay() + '"]');
  if (rij) rij.classList.add('nu');

  // Alleen voor de schets
  var klok;
  function toast(tekst) {
    var t = one('.toast'); t.textContent = tekst; t.hidden = false;
    clearTimeout(klok); klok = setTimeout(function () { t.hidden = true; }, 4000);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#schets"]');
    if (a) { e.preventDefault(); toast('Deze pagina is nog niet uitgewerkt in de schets.'); }
  });
  var form = one('form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault(); toast('Dit is een schets: er wordt niets verstuurd.');
  });
})();
