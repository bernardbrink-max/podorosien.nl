// Podo Rosien, versie 2. Geen externe bibliotheken, geen cookies.
(function () {
  'use strict';
  var all = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var one = function (s, r) { return (r || document).querySelector(s); };
  var el = function (t, tekst, href) { var e = document.createElement(t); if (tekst) e.textContent = tekst; if (href) e.href = href; return e; };
  var D = window.ROSIEN;
  var start = one('.start'), beeld = one('.beeld'), paneel = one('.paneel'), laatste;
  document.documentElement.classList.add('js');

  // Melding voor onderdelen die nog niet in de schets zitten
  var klok;
  function toast(t) {
    var b = one('.toast'); b.textContent = t; b.hidden = false;
    clearTimeout(klok); klok = setTimeout(function () { b.hidden = true; }, 4000);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]'); if (!a) return;
    if (zoek.open) zoek.close();
    if (a.getAttribute('href') === '#schets') { e.preventDefault(); toast('Deze pagina is nog niet uitgewerkt in de schets.'); }
  });

  // Zoeken
  var zoek = one('#zoek'), veld = one('#q'), res = one('.zr');
  var plat = function (t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  function toon() {
    var w = plat(veld.value).split(/\s+/).filter(Boolean), h;
    if (!w.length) h = D.zoek.filter(function (z) { return z[4]; });
    else h = D.zoek.map(function (z) {
      var t = plat(z[0]), x = t + ' ' + plat(z[3]);
      var raak = w.every(function (a) { return x.indexOf(a) > -1; });
      return [raak ? (t.indexOf(w[0]) === 0 ? 3 : (' ' + x).indexOf(' ' + w[0]) > -1 ? 2 : 1) : 0, z];
    }).filter(function (r) { return r[0]; }).sort(function (a, b) { return b[0] - a[0]; })
      .slice(0, 12).map(function (r) { return r[1]; });
    res.replaceChildren();
    h.forEach(function (z) { var a = el('a', '', z[2]); a.append(el('span', z[0]), el('small', z[1])); res.append(a); });
    if (!h.length) res.append(el('p', 'Niets gevonden. Probeer een ander woord, of bel 0592-345948.'));
  }
  function openZoek() { veld.value = ''; toon(); zoek.showModal(); veld.focus(); }
  all('[data-zoek]').forEach(function (b) { b.addEventListener('click', openZoek); });
  veld.addEventListener('input', toon);
  one('.sluit', zoek).addEventListener('click', function () { zoek.close(); });
  zoek.addEventListener('click', function (e) { if (e.target === zoek) zoek.close(); });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); if (!zoek.open) openZoek(); }
    if (e.key === 'Escape' && paneel && !paneel.hidden && !zoek.open) uitzoom();
  });

  // Startscherm: tik op de voet
  function inzoom(p) {
    var z = D.zones[p.dataset.zone], lijst = one('.keuze', paneel), d = beeld.parentNode, s = z.s;
    laatste = p;
    one('h2', paneel).textContent = z.naam;
    lijst.replaceChildren();
    z.klachten.forEach(function (k) { var a = el('a', k[0], k[1]); a.append(one('#pijl').content.cloneNode(true)); lijst.append(a); });
    var mob = matchMedia('(max-width:680px)').matches;
    var b = beeld.offsetWidth, h = beeld.offsetHeight, L = beeld.offsetLeft, T = beeld.offsetTop;
    var tx = d.clientWidth * (mob ? 0.5 : 0.33) - L - b * z.x / 100 * s;
    var ty = d.clientHeight * (mob ? 0.45 : 0.5) - T - h * z.y / 100 * s;
    tx = Math.min(-L, Math.max(d.clientWidth - L - b * s, tx));
    ty = Math.min(-T, Math.max(d.clientHeight - T - h * s, ty));
    beeld.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
    start.classList.add('in'); paneel.hidden = false;
    one('.sluit', paneel).focus({ preventScroll: true });
  }
  function uitzoom() {
    beeld.style.transform = ''; start.classList.remove('in'); paneel.hidden = true;
    if (laatste) laatste.focus({ preventScroll: true });
  }
  if (start) {
    all('.punt').forEach(function (p) { p.addEventListener('click', function () { inzoom(p); }); });
    one('.sluit', paneel).addEventListener('click', uitzoom);
  }

  // Open of gesloten, altijd in Nederlandse tijd
  var licht = one('.licht');
  if (licht) {
    var nu = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { nu[p.type] = p.value; });
    var dag = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(nu.weekday), min = +nu.hour * 60 + +nu.minute;
    var tot = [0, 1260, 1020, 1020, 1020, 990, 0][dag], open = tot > 0 && min >= 510 && min < tot;
    var bel = tot > 0 && ((min >= 510 && min < 720) || (min >= 780 && min < 990));
    licht.textContent = open ? 'Nu open tot ' + Math.floor(tot / 60) + '.' + ('0' + tot % 60).slice(-2) : 'Nu gesloten';
    licht.classList.toggle('aan', open);
    one('#belnu').textContent = bel ? 'We zijn nu ook telefonisch bereikbaar.' : 'Bellen kan op werkdagen van 8.30 tot 12.00 en van 13.00 tot 16.30 uur.';
    var r = one('.nacht li[data-dag="' + dag + '"]'); if (r) r.classList.add('nu');
  }

  // Vergoeding opzoeken
  function vul(s, namen) { s.replaceChildren(); namen.forEach(function (n, i) { var o = el('option', n); o.value = i; s.append(o); }); }
  var vz = one('#verz'), pk = one('#pak');
  function pakket() { one('#verg').textContent = D.verz[vz.value][1][pk.value][1]; }
  function verzekeraar() {
    var p = D.verz[vz.value][1];
    vul(pk, p.map(function (x) { return x[0] || 'Alle pakketten'; })); pk.disabled = p.length < 2; pakket();
  }
  if (vz) {
    vul(vz, D.verz.map(function (v) { return v[0]; }));
    vz.value = D.verz.findIndex(function (v) { return v[0] === 'Zilveren Kruis'; });
    verzekeraar(); pk.value = 2; pakket();
    vz.addEventListener('change', verzekeraar); pk.addEventListener('change', pakket);
  }

  // Kosten, verwijzing en locatie
  var P = { nieuw: ['251,00', '273,50', '296,00'], terug: ['193,00', '216,50', '239,00'] };
  function waarde(n) { return one('input[name=' + n + ']:checked').value; }
  function bij(sel, fn) { all(sel).forEach(function (i) { i.addEventListener('change', fn); }); if (one(sel)) fn(); }
  bij('input[name=soort],input[name=leeftijd]', function () {
    one('.prijs').textContent = '€ ' + P[waarde('soort')][waarde('leeftijd')];
    one('#prijsuitleg').textContent = waarde('soort') === 'nieuw' ? 'Eerste onderzoek met zolen, inclusief nacontrole.' : '(Half)jaarlijkse controle met nieuwe zolen, inclusief afleveren.';
  });
  bij('input[name=ziek]', function () {
    one('.antw').textContent = waarde('ziek') === 'ja' ? 'Ja, voor medische voetzorg heb je een verwijzing van de huisarts nodig. Die zorg valt onder de basisverzekering.' : 'Nee, je kunt rechtstreeks een afspraak maken.';
  });
  var loc = one('#loc');
  if (loc) {
    vul(loc, D.loc.map(function (l) { return l[0]; }));
    bij('#loc', function () {
      var l = D.loc[loc.value];
      one('.adres').textContent = l[1] + ', ' + l[2] + (l[3] ? '. ' + l[3] + '.' : '');
      one('#route').href = 'https://www.google.nl/maps/search/?api=1&query=' + encodeURIComponent(l[1] + ' ' + l[2]);
    });
  }

  // Schuifbaan
  var baan = one('.baan');
  if (baan) all('.pijlen button').forEach(function (b, i) {
    b.addEventListener('click', function () { baan.scrollBy({ left: (i ? 1 : -1) * (one('li', baan).offsetWidth + 12), behavior: 'smooth' }); });
  });

  // Behandelingen uitklappen
  all('.uitklap li').forEach(function (li, i, lijst) {
    one('button', li).addEventListener('click', function () {
      lijst.forEach(function (x) { var o = x === li; x.classList.toggle('open', o); one('button', x).setAttribute('aria-expanded', o); });
    });
  });

  // Team filteren
  all('.filter button').forEach(function (b, i, k) {
    b.addEventListener('click', function () {
      k.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      all('.gez li').forEach(function (l) { l.hidden = b.dataset.g !== 'alle' && l.dataset.g !== b.dataset.g; });
    });
  });

  // Klachtpagina: ernst en oefenklok
  bij('input[name=stadium]', function () { all('.blad').forEach(function (b) { b.hidden = b.id !== 's' + waarde('stadium'); }); });
  all('.klok').forEach(function (k) {
    var n = +k.dataset.sec, o = one('output', k), b = one('button', k), v = one('i', k.previousElementSibling), t = 0;
    function stop(tekst) { clearInterval(t); t = 0; o.textContent = n; v.style.transform = ''; b.textContent = tekst; }
    b.addEventListener('click', function () {
      if (t) return stop('Start');
      var s = Date.now(); b.textContent = 'Stop';
      t = setInterval(function () {
        var r = n - (Date.now() - s) / 1000;
        if (r <= 0) return stop('Nog een keer');
        o.textContent = Math.ceil(r); v.style.transform = 'scaleX(' + (1 - r / n) + ')';
      }, 100);
    });
  });

  // Afspraak in stappen
  var f = one('#afspraak');
  if (f) {
    var st = all('.stp', f), nr = 0, fout = one('.fout', f), vor = one('.vor', f), vol = one('.vlg', f);
    var ga = function (n, focus) {
      nr = n; fout.textContent = '';
      st.forEach(function (x, i) { x.hidden = i !== n; });
      all('.voort i', f).forEach(function (x, i) { x.classList.toggle('af', i <= n); });
      one('#stapnr').textContent = n < 4 ? 'Stap ' + (n + 1) + ' van 4' : 'Klaar';
      vor.hidden = n === 0 || n === 4; vol.hidden = n === 4;
      vol.textContent = n === 3 ? 'Verstuur aanvraag' : 'Volgende';
      if (focus) { var d = one('h1,input:checked', st[n]) || one('input', st[n]); d.focus({ preventScroll: true }); scrollTo(0, 0); }
    };
    var door = function () {
      var leeg = all('input', st[nr]).find(function (i) { return !i.checkValidity(); });
      if (leeg) {
        fout.textContent = nr < 3 ? 'Kies eerst een antwoord.' : leeg.type === 'checkbox' ? 'Vink aan dat je akkoord bent.' : leeg.name === 'naam' ? 'Vul je naam in.' : 'Vul een geldig telefoonnummer in.';
        leeg.focus(); return;
      }
      if (nr === 3) all('.klaar dd', f).forEach(function (d) {
        var i = one('input[name=' + d.dataset.v + ']:checked', f) || one('input[name=' + d.dataset.v + ']', f); d.textContent = i.value;
      });
      ga(nr + 1, true);
    };
    f.noValidate = true;
    f.addEventListener('submit', function (e) { e.preventDefault(); door(); });
    // Tikken op een antwoord gaat meteen door; met het toetsenbord kies je zelf Volgende
    f.addEventListener('click', function (e) {
      if (!e.target.closest('.ops label') || e.target.tagName === 'INPUT') return;
      var h = nr; setTimeout(function () { if (nr === h) door(); }, 260);
    });
    vor.addEventListener('click', function () { ga(nr - 1, true); });
    ga(0);
  }
})();
