// Menu mobile
//
// Le pagine di ringraziamento non hanno il menu: hanno un'intestazione
// ridotta, senza il pulsante e senza la tendina. Senza questo controllo la
// riga qui sotto sollevava un errore e il file si fermava li' -- portandosi
// dietro TUTTO quello che viene dopo, compreso il banner dei cookie e il
// caricamento di Google Analytics. Su quelle cinque pagine non partiva nulla.
const mobileBtn = document.querySelector('.nav-mobile-btn');
const mobileMenu = document.getElementById('mobileMenu');
if (mobileBtn && mobileMenu) {
  mobileBtn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    mobileBtn.setAttribute('aria-expanded', isOpen);
    mobileBtn.textContent = isOpen ? '✕' : '☰';
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    mobileBtn.setAttribute('aria-expanded', 'false');
    mobileBtn.textContent = '☰';
  }));
}

// FAQ accordion
document.querySelectorAll('.faq-item').forEach(item => {
  item.querySelector('.faq-q').addEventListener('click', () => {
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(o => o.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});

// Scroll reveal
const revealEls = document.querySelectorAll('section .container > *');
revealEls.forEach(el => el.classList.add('reveal'));
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('reveal-in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => io.observe(el));

// Animazione demo Telegram (solo pagina Servizi)
const tgScrollEl = document.getElementById('tgScroll');
if (tgScrollEl) {
  const tgMessages = [
    {type:'buy', text:'🟢 <b>Compra</b> Virgil 90 &lt; 30K'},
    {type:'buy', text:'🟢 <b>Compra</b> Donnarumma 89 &lt; 20K'},
    {type:'sell', text:'🔴 <b>Vendi</b> Virgil 90 &gt; 45K 💰'},
    {type:'buy', text:'🟢 <b>Compra</b> qualsiasi TOTW &lt; 12K'},
    {type:'sell', text:'🔴 <b>Vendi</b> Donnarumma 89 &gt; 30K 💰'},
    {type:'sell', text:'🔴 <b>Vendi</b> TOTW &gt; 20K 💰'},
    {type:'buy', text:'🟢 <b>Compra</b> Rashford 80 &lt; 5K'},
    {type:'sell', text:'🔴 <b>Vendi</b> Rashford 80 &gt; 9K 💰'},
    {type:'final', text:'💰 Fare profitto non è mai stato così semplice, ti basterà seguire le istruzioni.'},
  ];
  const tgBodyHeight = 480 - 68;
  let tgI = 0;

  function tgAddMessage() {
    const msg = tgMessages[tgI % tgMessages.length];
    const div = document.createElement('div');
    div.className = 'bubble ' + msg.type;
    div.innerHTML = msg.text;
    tgScrollEl.appendChild(div);

    requestAnimationFrame(() => {
      const contentHeight = tgScrollEl.scrollHeight;
      const offset = Math.max(0, contentHeight - tgBodyHeight);
      tgScrollEl.style.transform = `translateY(-${offset}px)`;
    });

    tgI++;
    if (tgI % tgMessages.length === 0) {
      setTimeout(() => {
        tgScrollEl.innerHTML = '';
        tgScrollEl.style.transform = 'translateY(0)';
        setTimeout(tgLoop, 600);
      }, 2800);
    } else {
      setTimeout(tgLoop, msg.type === 'final' ? 0 : 1300);
    }
  }
  function tgLoop() { tgAddMessage(); }
  tgLoop();
}

// ── GESTIONE CONSENSO COOKIE ──
(function () {
  const CONSENT_KEY = 'mago_fut_cookie_consent';

  function loadAnalytics() {
    if (!window.GA_MEASUREMENT_ID || window.__gaLoaded) return;
    window.__gaLoaded = true;
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + window.GA_MEASUREMENT_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', window.GA_MEASUREMENT_ID);
  }

  function getConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }
  function setConsent(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) {}
  }

  function showBanner() {
    const banner = document.getElementById('cookieBanner');
    if (banner) banner.style.display = 'flex';
  }
  function hideBanner() {
    const banner = document.getElementById('cookieBanner');
    if (banner) banner.style.display = 'none';
  }

  // Espone una funzione globale per riaprire il banner (usata dalla pagina Cookie Policy)
  window.reopenCookieBanner = function () {
    showBanner();
  };

  document.addEventListener('DOMContentLoaded', function () {
    const consent = getConsent();
    if (consent === 'accepted') {
      loadAnalytics();
    } else if (consent !== 'rejected') {
      showBanner();
    }

    const acceptBtn = document.getElementById('cookieAccept');
    const rejectBtn = document.getElementById('cookieReject');
    if (acceptBtn) acceptBtn.addEventListener('click', function () {
      setConsent('accepted');
      loadAnalytics();
      hideBanner();
    });
    if (rejectBtn) rejectBtn.addEventListener('click', function () {
      setConsent('rejected');
      hideBanner();
    });
  });
})();

// Tema di Natale (CHIESTO il 16/12/2026): un filo di lucine sotto la barra in
// alto e un po' di neve leggera. Niente di radicale: il sito resta quello.
// Si accende da solo dalla mezzanotte del 17/12 a tutto l'1/1, ora italiana,
// e si spegne da solo il 2/1 senza ripubblicare. Chi ha chiesto meno
// movimento (prefers-reduced-motion) vede le lucine ferme e niente neve.
// Per provarlo fuori dalle date, solo fuori dal sito vero: ?natale=1.
(function () {
  function oggiItalia() {
    try {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      return p.slice(0, 10);
    } catch (e) { return ''; }
  }
  var g = oggiItalia();
  var nelleDate = g >= '2026-12-17' && g <= '2027-01-01';
  var prova = /[?&]natale=1\b/.test(location.search) && !/(^|\.)ilmagodifut\.(it|com)$/.test(location.hostname);
  if (!nelleDate && !prova) return;
  var fermo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var stile = document.createElement('style');
  stile.textContent =
    '.fm-luci{position:absolute;left:0;right:0;bottom:-15px;height:22px;pointer-events:none;overflow:hidden}' +
    '.fm-luci svg{display:block;width:100%;height:22px}' +
    '.fm-luci .l{animation:fm-luce 2.6s ease-in-out infinite}' +
    '.fm-luci .l:nth-child(3n){animation-delay:.9s}.fm-luci .l:nth-child(3n+1){animation-delay:1.7s}' +
    '@keyframes fm-luce{0%,100%{opacity:1}50%{opacity:.45}}' +
    '@media (prefers-reduced-motion: reduce){.fm-luci .l{animation:none}}' +
    '.fm-neve{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99}';
  document.head.appendChild(stile);

  // Il filo di lucine, appeso sotto la barra in alto. Si ridisegna sulla
  // larghezza vera della barra, cosi' le lampadine restano tonde anche sul telefono.
  var nav = document.querySelector('nav');
  if (nav) {
    var COLORI = ['#ffcf5a', '#ff5a4e', '#39ff14', '#fff1c2', '#5ab4ff'];
    var luci = document.createElement('div');
    luci.className = 'fm-luci';
    luci.setAttribute('aria-hidden', 'true');
    nav.appendChild(luci);
    var ultima = 0;
    var appendi = function () {
      var W = Math.max(320, Math.round(nav.clientWidth));
      if (W === ultima) return;
      ultima = W;
      var passo = W < 700 ? 34 : 40, n = Math.round(W / passo); passo = W / n;
      var filo = 'M0 3';
      for (var k = 0; k < n; k++) filo += ' Q' + ((k + .5) * passo).toFixed(1) + ' 11 ' + ((k + 1) * passo).toFixed(1) + ' 3';
      var svg = '<svg viewBox="0 0 ' + W + ' 22" width="' + W + '" height="22"><path d="' + filo + '" fill="none" stroke="#1d2420" stroke-width="1.5"/>';
      for (var i = 0; i < n; i++) {
        var c = COLORI[i % COLORI.length], cx = ((i + .5) * passo).toFixed(1);
        svg += '<g class="l"><circle cx="' + cx + '" cy="12" r="6" fill="' + c + '" opacity=".25"/>' +
          '<ellipse cx="' + cx + '" cy="12.5" rx="2.6" ry="3.6" fill="' + c + '"/></g>';
      }
      luci.innerHTML = svg + '</svg>';
    };
    appendi();
    window.addEventListener('resize', appendi);
  }

  // La neve: pochi fiocchi lenti, si ferma quando la scheda non si vede.
  if (fermo) return;
  var tela = document.createElement('canvas');
  tela.className = 'fm-neve';
  tela.setAttribute('aria-hidden', 'true');
  document.body.appendChild(tela);
  var ctx = tela.getContext('2d');
  if (!ctx) return;
  var dpr = Math.min(window.devicePixelRatio || 1, 2), larg = 0, alt = 0, fiocchi = [];
  function misura() {
    larg = window.innerWidth; alt = window.innerHeight;
    tela.width = larg * dpr; tela.height = alt * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var quanti = larg < 700 ? 28 : 55;
    while (fiocchi.length < quanti) fiocchi.push(nuovo(true));
    fiocchi.length = quanti;
  }
  function nuovo(ovunque) {
    return { x: Math.random() * larg, y: ovunque ? Math.random() * alt : -6, r: .8 + Math.random() * 2.2,
      v: .25 + Math.random() * .6, d: Math.random() * 6.28, a: .35 + Math.random() * .45 };
  }
  var prima = 0, giro = 0;
  function disegna(t) {
    var dt = prima ? Math.min((t - prima) / 16.7, 3) : 1; prima = t;
    ctx.clearRect(0, 0, larg, alt);
    for (var k = 0; k < fiocchi.length; k++) {
      var f = fiocchi[k];
      f.y += f.v * dt; f.d += .01 * dt; f.x += Math.sin(f.d) * .3 * dt;
      if (f.y > alt + 6) fiocchi[k] = f = nuovo(false);
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fillStyle = '#fff'; ctx.fill();
    }
    giro = requestAnimationFrame(disegna);
  }
  misura();
  window.addEventListener('resize', misura);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { cancelAnimationFrame(giro); prima = 0; } else giro = requestAnimationFrame(disegna);
  });
  giro = requestAnimationFrame(disegna);
})();
