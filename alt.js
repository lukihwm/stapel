/* Für iPhones vor iOS 17.5 und ältere Browser: Sie kennen die Farbangabe light-dark() nicht, Stapel stünde dort ohne Farben da.
   Dieses Skript schreibt die Stilvorlage dann einmal beim Start um. Alle neueren Geräte überspringen es sofort. */
(function () {
  if (window.CSS && CSS.supports && CSS.supports('color', 'light-dark(#000,#fff)')) return;
  var K = 'light-dark(', HELL = '--H:initial;--D: ;', DUNKEL = '--H: ;--D:initial;',
    kopf = ':root{' + HELL + '}@media(prefers-color-scheme:dark){:root{' + DUNKEL + '}}:root[data-theme=light]{' + HELL + '}:root[data-theme=dark]{' + DUNKEL + '}';
  function um(s) {
    var o = '', i = 0, j, k, t, m;
    while ((j = s.indexOf(K, i)) >= 0) {
      o += s.slice(i, j); k = j + K.length; t = 1; m = -1;
      for (; k < s.length && t; k++) { var c = s[k]; if (c === '(') t++; else if (c === ')') t--; else if (c === ',' && t === 1 && m < 0) m = k; }
      o += 'var(--H,' + s.slice(j + K.length, m) + ') var(--D,' + s.slice(m + 1, k - 1) + ')'; i = k;
    }
    return o + s.slice(i);
  }
  fetch('style.css').then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (t) {
    var e = document.createElement('style'), l = document.querySelector('link[href="style.css"]');
    e.textContent = kopf + um(t); document.head.appendChild(e); if (l) l.disabled = true;
  }).catch(function () {});
})();
