(function () {
  'use strict';
  var maten = { desktop: [1600, 900], laptop: [1280, 760], tablet: [820, 1120], mobiel: [390, 800] }, maat = 'desktop';
  var podium = document.querySelector('.podium'), toestel = document.querySelector('.toestel'), frame = document.querySelector('iframe');
  function teken() {
    var m = maten[maat], w = m[0] + 28, h = m[1] + 28;
    frame.style.width = m[0] + 'px'; frame.style.height = m[1] + 'px';
    var s = Math.min(1, (podium.clientWidth - 40) / w, (podium.clientHeight - 24) / h);
    toestel.style.transform = 'scale(' + s + ') translateX(-50%)';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    if (b.dataset.maat) maat = b.dataset.maat; else frame.src = b.dataset.pagina;
    teken();
  });
  addEventListener('resize', teken); teken();
})();
