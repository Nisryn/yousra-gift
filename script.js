(function () {
  var NAME = 'Yuyu';                      // name used in the birthday title
  var BIRTH_MONTH = 11, BIRTH_DAY = 8;    // December 8 (month starts at 0, so 11 = December)

  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var f = function (n) { return n.toFixed(1); };
  var still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ================= PAGE 1: COUNTDOWN ================= */
  function target() {
  var n = new Date();
  var y = n.getFullYear();
  var t = new Date(y, BIRTH_MONTH, BIRTH_DAY, 22, 0, 0);

  if (n >= t) {
    t = new Date(y + 1, BIRTH_MONTH, BIRTH_DAY, 22, 0, 0);
  }

  return t;
}
  function tick() {
    var d = target() - new Date(), today = d <= 0;
    if (today) d = 0;
    var pad = function (x) { return (x < 10 ? '0' : '') + x; };
    $('cd-d').textContent = pad(Math.floor(d / 864e5));
    $('cd-h').textContent = pad(Math.floor(d / 36e5) % 24);
    $('cd-m').textContent = pad(Math.floor(d / 6e4) % 60);
    $('cd-s').textContent = pad(Math.floor(d / 1e3) % 60);
    if (today) {
      $('cd-title').innerHTML = 'Today is her <em>day.</em>';
    }
  }
  tick();
  setInterval(tick, 1000);
  var T = target();
  $('datepill').textContent = (T.getDate() < 10 ? '0' : '') + T.getDate() + ' ' + T.toLocaleDateString('en-US', { month: 'long' }).toUpperCase() + ' ' + T.getFullYear();
  $('arch-mo').textContent = T.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
  $('arch-day').textContent = (T.getDate() < 10 ? '0' : '') + T.getDate();
  $('arch-wd').textContent = T.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

  $('open-gift').onclick = function () {
    $('p2').classList.remove('hidden');   // the gift rises on top of the counter
  };

  /* ================= FLOWERS ================= */
  // Each palette goes from the outer petals (dark) to the inner petals (light)
  var PAL = {
    wine:  ['#5e1315', '#7d1f22', '#9b3236', '#b9575a', '#d98f8e'],
    rose:  ['#9c4a45', '#b8615b', '#cf827b', '#e3a9a2', '#f4d0ca'],
    rust:  ['#8f4d22', '#a9632f', '#c18047', '#d9a572', '#efcfab'],
    gold:  ['#b88a3e', '#cda257', '#ddbb7c', '#ecd4a4', '#f7ecd0'],
    cream: ['#e9c98a', '#f0d6a0', '#f6e3b8', '#faedcf', '#fff7e6'],
    lilac: ['#7b5aa6', '#9576bf', '#b09bd3', '#cbbce5', '#e6dcf3'],
    pinkP: ['#c24e7a', '#d46f95', '#e390ae', '#eeb0c7', '#f8d3e0']
  };

  // Lighten (amt > 0) or darken (amt < 0) a hex color
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16), t = amt < 0 ? 0 : 255, p = Math.abs(amt) / 100;
    var r = Math.round(((n >> 16) & 255) + (t - ((n >> 16) & 255)) * p);
    var g = Math.round(((n >> 8) & 255) + (t - ((n >> 8) & 255)) * p);
    var b = Math.round((n & 255) + (t - (n & 255)) * p);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // Shared gradients: petals are dark at the base and lighter at the tip
  var SH_XML = '<radialGradient id="sh"><stop offset="0" stop-color="#1a0a05" stop-opacity=".55"/>' +
    '<stop offset="1" stop-color="#1a0a05" stop-opacity="0"/></radialGradient>';
  var made = { sh: SH_XML }, svgDefs = document.createElementNS(NS, 'svg');
  svgDefs.setAttribute('width', 0); svgDefs.setAttribute('height', 0);
  svgDefs.style.position = 'absolute';
  svgDefs.innerHTML = '<defs>' + SH_XML + '</defs>';
  document.body.appendChild(svgDefs);
  var defs = svgDefs.firstChild;

  function grad(c) {
    var id = 'g' + c.slice(1);
    if (!made[id]) {
      made[id] = '<radialGradient id="' + id + '" cx=".5" cy="1" r="1.05">' +
        '<stop offset="0" stop-color="' + shade(c, -40) + '"/><stop offset=".3" stop-color="' + shade(c, -14) + '"/>' +
        '<stop offset=".65" stop-color="' + c + '"/><stop offset="1" stop-color="' + shade(c, 14) + '"/></radialGradient>';
      defs.insertAdjacentHTML('beforeend', made[id]);
    }
    return 'url(#' + id + ')';
  }

  // Round petal with a soft notch at the tip, slightly different every time
  function roundPetal(L, w) {
    var s = rnd(-.12, .12) * w;
    return 'M0,0C' + f(-w * 1.05 + s) + ',' + f(-L * .28) + ' ' + f(-w + s) + ',' + f(-L * .86) + ' ' + f(-w * .4) + ',' + f(-L * .98) +
           'Q0,' + f(-L * (1.03 + rnd(-.03, .03))) + ' ' + f(w * .4) + ',' + f(-L * .98) +
           'C' + f(w + s) + ',' + f(-L * .86) + ' ' + f(w * 1.05 + s) + ',' + f(-L * .28) + ' 0,0Z';
  }
  function pointPetal(L, w) {
    var s = rnd(-.1, .1) * w;
    return 'M0,0C' + f(-w + s) + ',' + f(-L * .4) + ' ' + f(-w * .3 + s) + ',' + f(-L * .78) + ' ' + f(s * .5) + ',' + f(-L) +
           'C' + f(w * .3 + s) + ',' + f(-L * .78) + ' ' + f(w + s) + ',' + f(-L * .4) + ' 0,0Z';
  }

  // One petal: shaded fill, thin edge, veins and a soft light spot near the tip
  function petal(shape, L, w, c, rot) {
    L *= rnd(.94, 1.05);
    var cc = shade(c, pick([-6, -3, 0, 3, 6]));
    var vein = 'M0,' + f(-L * .1) + 'L0,' + f(-L * .82) +
               'M0,' + f(-L * .15) + 'Q' + f(-w * .45) + ',' + f(-L * .5) + ' ' + f(-w * .55) + ',' + f(-L * .82) +
               'M0,' + f(-L * .15) + 'Q' + f(w * .45) + ',' + f(-L * .5) + ' ' + f(w * .55) + ',' + f(-L * .82);
    return '<g transform="rotate(' + f(rot) + ')">' +
      '<path d="' + shape(L, w) + '" fill="' + grad(cc) + '" stroke="' + shade(cc, -35) + '" stroke-opacity=".5" stroke-width=".5"/>' +
      '<path d="' + vein + '" stroke="' + shade(cc, -40) + '" stroke-opacity=".16" stroke-width=".45" fill="none"/>' +
      '<ellipse cx="0" cy="' + f(-L * .84) + '" rx="' + f(w * .5) + '" ry="' + f(L * .12) + '" fill="#fff" opacity=".13"/></g>';
  }

  function ring(n, L, w, shape, colorFn, off) {
    var s = '';
    for (var i = 0; i < n; i++) s += petal(shape, L, w, colorFn(), off + i * 360 / n + rnd(-5, 5));
    return s;
  }
  function shadowDisc(r) { return '<circle r="' + f(r) + '" fill="url(#sh)" opacity=".6"/>'; }

  function dots(n, rad, c, size) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var r = rad * Math.sqrt((i + .5) / n), a = i * 2.39996;
      s += '<circle cx="' + f(r * Math.cos(a)) + '" cy="' + f(r * Math.sin(a)) + '" r="' + size + '" fill="' + c + '"/>';
    }
    return s;
  }

  function wrap(s) {
    wrap.last = s;
    if (wrap.skip) return null;
    var e = document.createElementNS(NS, 'svg');
    e.setAttribute('viewBox', '-50 -50 100 100');
    e.innerHTML = s;
    return e;
  }

  // Big flowers (4 kinds)
  function bigFlower() {
    var r = Math.random(), s = '<circle cy="3" r="47" fill="url(#sh)" opacity=".75"/>', l;

    if (r < .36) {                       // ranunculus: many tight ruffled layers
      var p = PAL[pick(['wine', 'rose', 'rust', 'gold', 'rose', 'wine'])], ns = [8, 8, 7, 7, 6, 5], idx = [0, 1, 2, 2, 3, 4];
      for (l = 0; l < 6; l++) {
        if (l > 0) s += shadowDisc((47 - l * 7) * 1.05);
        s += (function (k) { return ring(ns[l], 47 - l * 7, (47 - l * 7) * .72, roundPetal, function () { return p[k]; }, l * 31); })(idx[l]);
      }
      s += '<circle r="3.6" fill="' + grad(p[3]) + '"/><path d="M-2.5,0A2.5,2.5 0 1 1 0,2.5" stroke="' + p[0] + '" stroke-opacity=".4" stroke-width=".6" fill="none"/>';

    } else if (r < .56) {                // dahlia: pointed petals
      var q = PAL[pick(['gold', 'rust', 'cream', 'wine', 'rose'])], nn = [18, 15, 12, 9, 7];
      for (l = 0; l < 5; l++) {
        if (l > 0) s += shadowDisc((47 - l * 8) * 1.05);
        s += (function (k) { return ring(nn[l], 47 - l * 8, (47 - l * 8) * .27, pointPetal, function () { return q[k]; }, l * 11); })(l);
      }
      s += '<circle r="4.5" fill="#e0a840"/>' + dots(9, 3.4, '#8f4d22', .8);

    } else if (r < .76) {                // anemone: wide petals + dark center
      var a = PAL[pick(['cream', 'rose', 'gold', 'cream'])];
      s += ring(8, 46, 28, roundPetal, function () { return pick([a[1], a[2]]); }, 0) + shadowDisc(34) +
           ring(8, 36, 21, roundPetal, function () { return pick([a[3], a[4]]); }, 22) +
           '<circle r="10" fill="' + grad('#4e2e1b') + '"/>' + dots(22, 12.5, '#3a2113', 1.1) + dots(10, 5, '#8a5c40', .8);

    } else {                             // peony / rose: big soft petals
      var b = PAL[pick(['rose', 'wine', 'cream', 'rose'])];
      s += ring(6, 46, 37, roundPetal, function () { return b[1]; }, 0) + shadowDisc(40) +
           ring(6, 38, 29, roundPetal, function () { return b[2]; }, 30) + shadowDisc(31) +
           ring(5, 29, 21, roundPetal, function () { return b[3]; }, 12) + shadowDisc(22) +
           ring(5, 20, 14, roundPetal, function () { return b[4]; }, 40) +
           dots(14, 6, '#d9a441', 1.2) + '<circle r="2.4" fill="#b88a3e"/>';
    }
    return wrap(s);
  }

  // Small filler flowers that fill the gaps between the big ones
  function fillerFlower() {
    var c = PAL[pick(['cream', 'gold', 'rose'])];
    return wrap('<circle cy="3" r="45" fill="url(#sh)" opacity=".6"/>' +
      ring(5, 44, 26, roundPetal, function () { return pick([c[2], c[3]]); }, 0) +
      '<circle r="8" fill="#d9a441"/>' + dots(8, 6, '#8f4d22', 1));
  }

  // Decorative flowers on page 1 (same realistic petals, pastel colors, yellow heart)
  function blossom(c, n) {
    var L = 46, w = L * Math.sin(Math.PI / n) * 1.4;
    return wrap('<circle cy="3" r="47" fill="url(#sh)" opacity=".45"/>' +
      ring(n, L, w, roundPetal, function () { return pick([c[1], c[2]]); }, 0) + shadowDisc(30) +
      ring(n, 34, w * .75, roundPetal, function () { return pick([c[2], c[3]]); }, 180 / n) +
      '<circle r="10" fill="' + grad('#e8b73a') + '"/>' + dots(18, 8, '#b8821f', 1.1));
  }
  [['lilac', 8, 'fl-a'], ['pinkP', 7, 'fl-b'], ['pinkP', 8, 'fl-c']].forEach(function (d, i) {
    var el = blossom(PAL[d[0]], d[1]);
    el.setAttribute('class', 'deco ' + d[2]);
    el.style.setProperty('--d', (i * .25) + 's');
    $('art').appendChild(el);
  });

  /* ================= PAGE 3: CAKE + WISH ================= */
  var CAKE_NAME = 'Yuyouti';
  var FINAL_TEXT = 'Joyeux anniversaire, mon petit trésor. Peu importe les années qui passent, tu resteras toujours une partie précieuse de mon cœur.';
  var CONFETTI = ['#a63a63', '#d46f95', '#b09bd3', '#e8b73a', '#f6dfaa', '#c24e7a'];

  // small flowers on the cake + corners of the page
  [['pinkP', 8, 'cf cf1'], ['lilac', 7, 'cf cf2'], ['pinkP', 7, 'cf cf3']].forEach(function (d) {
    var el = blossom(PAL[d[0]], d[1]); el.setAttribute('class', d[2]); $('cake').appendChild(el);
  });
  [['pinkP', 8, 'rf-a'], ['lilac', 8, 'rf-b'], ['pinkP', 7, 'rf-c']].forEach(function (d, i) {
    var el = blossom(PAL[d[0]], d[1]);
    el.setAttribute('class', 'deco ' + d[2]);
    el.style.setProperty('--d', (i * .25) + 's');
    $('r-art').appendChild(el);
  });

  function confetti() {
    for (var i = 0; i < 90; i++) {
      var d = document.createElement('div');
      d.className = 'fall';
      d.style.left = rnd(0, 100) + 'vw';
      d.style.background = CONFETTI[i % CONFETTI.length];
      document.body.appendChild(d);
      var an = d.animate([
        { transform: 'translate(0,0) rotate(0)' },
        { transform: 'translate(' + rnd(-80, 80) + 'px,' + (innerHeight + 40) + 'px) rotate(' + rnd(300, 900) + 'deg)' }
      ], { duration: rnd(2200, 4200), delay: rnd(0, 900), easing: 'ease-in', fill: 'forwards' });
      an.onfinish = (function (el) { return function () { el.remove(); }; })(d);
    }
  }
var SONG2 = new Audio('song2.mp3');
SONG2.loop = true;
SONG2.preload = 'auto';
SONG2.volume = 0.8;
  var cakeStarted = false;
  /* ================= BIRTHDAY COUNTDOWN ================= */

/* ================= BIRTHDAY COUNTDOWN ================= */

function startBirthdayCountdown() {
  var overlay = $('birthday-countdown');
  var number = $('count-number');

  overlay.classList.add('active');

  // Stop the previous song
  if (window.mainSongAudio) {
    window.mainSongAudio.pause();
  }

  // Start birthday music immediately
  SONG2.currentTime = 0;
  SONG2.play().catch(function (err) {
    console.log('Music playback error:', err);
  });

  var count = 10;
  number.textContent = count;

  var timer = setInterval(function () {
    count--;

    if (count >= 0) {
      number.classList.remove('change');
      void number.offsetWidth;
      number.textContent = count;
      number.classList.add('change');
    }

    if (count === 0) {
      clearInterval(timer);

      setTimeout(function () {
        overlay.classList.add('finished');

        setTimeout(function () {
          overlay.style.display = 'none';
          startCake();
        }, 1000);

      }, 1000);
    }

  }, 1000);
}
  function startCake() {
    if (cakeStarted) return;
    cakeStarted = true;
    var candles = Array.prototype.slice.call(document.querySelectorAll('.numc')), left = candles.length, stream = null;
    $('c-final').textContent = FINAL_TEXT;

    function win() {
   
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      stream = null;
      confetti();
      $('c-title').textContent = 'Âme sœur ❤️, ' + CAKE_NAME;
      $('c-blow').style.display = 'none';
      $('c-hint').style.opacity = 0;
      setTimeout(function () { $('c-final').classList.add('show'); }, 2600);
    }
    function out(c) {
      if (c.classList.contains('out')) return;
      c.classList.add('out');
      if (--left === 0) win();
    }
    candles.forEach(function (c) { c.onclick = function () { out(c); }; });
    $('c-blow').onclick = function () { candles.forEach(function (c, k) { setTimeout(function () { out(c); }, k * 300); }); };

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        stream = s;
        var ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser();
        an.fftSize = 512; ac.resume();
        ac.createMediaStreamSource(s).connect(an);
        var buf = new Uint8Array(an.fftSize), last = 0;
        (function loop() {
          if (!stream) return;
          an.getByteTimeDomainData(buf);
          var sum = 0;
          for (var k = 0; k < buf.length; k++) { var v = (buf[k] - 128) / 128; sum += v * v; }
          var now = Date.now();
          if (Math.sqrt(sum / buf.length) > .18 && now - last > 260) {   // lower .18 if blowing is not detected
            last = now;
            var live = candles.filter(function (c) { return !c.classList.contains('out'); });
            if (live.length) out(live[0]);
          }
          requestAnimationFrame(loop);
        })();
      }).catch(function () {});
    }
  }

  /* ================= PAGE 3: THE LONG PAGE ================= */
  // ---- Edit these ----
  var PHOTOS = ['photos/1.jpg', 'photos/2.jpg', 'photos/3.jpg', 'photos/4.jpg', 'photos/5.jpg', 'photos/6.jpg', 'photos/7.jpg'];
  // var SONG = { title: 'Notre chanson', artist: 'celle qui me fait penser à toi', audio: '', youtube: 'https://www.youtube.com/watch?v=5NU58H4k8ww' };   // audio: the song file next to index.html, for example 'song.mp3' (plays inside the page, most reliable). youtube: only used if audio is empty
  var SONG = {
  title: 'Notre chanson',
  artist: 'A little song, just for you ♡',
  audio: 'song.mp3',
  youtube: ''
};
  var HANG = [
    { label: 'un mot pour toi', back: 'Tu es la personne la plus lumineuse que je connaisse.', tint: '#fdeccf' },
    { label: 'un souvenir', back: 'Avec toi, même les journées ordinaires deviennent mes meilleurs souvenirs. Merci d’être mon refuge.', tint: '#fbe6ec' },
    { label: 'un vœu', back: 'Que cette nouvelle année t’apporte tous les rêves que tu portes en secret. Je serai toujours ta plus grande fan !', tint: '#e3ecf8' }
  ];
  var WISHES = [
    ['Sois fière', 'de tout le chemin parcouru, même des tout petits pas.'],
    ['Des rires immenses', 'de ceux qui font mal aux joues.'],
    ['Des rêves audacieux', 'et le courage de les poursuivre.'],
    ['Du repos', 'doux, sans culpabilité, quand tu en as besoin.'],
    ['Des gens vrais', 'qui t’aiment exactement comme tu es.'],
    ['Des aventures', 'petites ou grandes, mais toujours inoubliables.'],
    ['De la douceur', 'pour les autres, et surtout pour toi.'],
    ['Mille raisons de sourire', 'chaque jour de cette nouvelle année.']
  ];
  // --------------------

  (function longPage() {
    var qa = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

    // photos: if a file is missing, the soft colored placeholder stays
    var pols = qa('#collage .ph').concat(qa('.mp .ph')), grads = ['#f5c9d6,#d9c8ec', '#f8dd85,#f5c9d6', '#d9c8ec,#b4cdee', '#f6c9a8,#f5c9d6'];
    pols.forEach(function (ph, i) {
      ph.style.background = 'linear-gradient(145deg,' + grads[i % grads.length] + ')';
      ph.textContent = '+ photo';
      var img = new Image();
      img.onload = function () { ph.style.background = 'url("' + PHOTOS[i] + '") center/cover'; ph.textContent = ''; };
      img.src = PHOTOS[i] || '';
    });

    // song: real YouTube player if an id is given, otherwise the pretty player
    $('song-title').textContent = SONG.title;
    $('song-artist').textContent = SONG.artist;
    function ytId(v) {
      var m = String(v).match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
      return m ? m[1] : (/^[\w-]{11}$/.test(v) ? v : '');
    }
    var yid = ytId(SONG.youtube);
    if (SONG.audio) {                                  // the song plays inside the page, no YouTube needed
      var au = new Audio(SONG.audio), pp = qa('.pp')[0], bar = qa('.pl-bar i')[0], barBox = qa('.pl-bar')[0], disc = qa('.disc')[0], prev = qa('.pl-ctrl span')[0];
      au.preload = 'metadata';
      disc.style.animationPlayState = 'paused';
      bar.style.animation = 'none'; bar.style.width = '0%';
      pp.setAttribute('role', 'button'); pp.setAttribute('aria-label', 'Play'); pp.tabIndex = 0; pp.style.cursor = 'pointer';
      var toggle = function () { if (au.paused) au.play().catch(function () {}); else au.pause(); };
      pp.onclick = toggle;
      pp.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
      prev.style.cursor = 'pointer'; prev.onclick = function () { au.currentTime = 0; };
      au.onplay = function () { pp.innerHTML = '&#10074;&#10074;'; disc.style.animationPlayState = 'running'; };
      au.onpause = au.onended = function () { pp.innerHTML = '&#9654;'; disc.style.animationPlayState = 'paused'; };
      au.ontimeupdate = function () { bar.style.width = (au.duration ? au.currentTime / au.duration * 100 : 0) + '%'; };
      barBox.style.cursor = 'pointer';
      barBox.onclick = function (e) { var r = barBox.getBoundingClientRect(); if (au.duration) au.currentTime = au.duration * (e.clientX - r.left) / r.width; };
    } else if (yid) {
      var fr = document.createElement('iframe');
      fr.src = 'https://www.youtube.com/embed/' + yid + '?rel=0&playsinline=1';   // it must be the /embed/ address, not /watch?v=
      fr.title = SONG.title;
      fr.allow = 'autoplay; encrypted-media; picture-in-picture';
      fr.referrerPolicy = 'strict-origin-when-cross-origin';
      fr.setAttribute('allowfullscreen', '');
      $('player').appendChild(fr);
      qa('.pl-bar,.pl-ctrl').forEach(function (e) { e.style.display = 'none'; });
    }

    // HAPPY BIRTHDAY tiles
    var tc = ['#f6c4d2', '#d9c8ec', '#faecc9', '#f9d3bb', '#cfe5dc', '#c9daf2'], letters = 'HAPPY★BIRTHDAY'.split('');
    letters.forEach(function (ch, i) {
      var t = document.createElement('span');
      t.className = 'tile'; t.textContent = ch;
      t.style.background = ch === '★' ? '#e8b73a' : tc[i % tc.length];
      t.style.setProperty('--r', rnd(-6, 6).toFixed(1) + 'deg');
      $('tiles').appendChild(t);
      if (ch === '★') { var b = document.createElement('i'); b.className = 'brk'; $('tiles').appendChild(b); }
    });

    // clothesline cards: tap to turn them over
    HANG.forEach(function (c, i) {
      var d = document.createElement('div');
      d.className = 'hc'; d.style.setProperty('--r', [-3, 2, -2][i % 3] + 'deg');
      d.tabIndex = 0;
      d.innerHTML = '<span class="pin"></span><div class="in"><div class="face front"><div class="fi"></div><div class="lbl"></div><div class="tap">CLIQUE</div></div><div class="face back"></div></div>';
      d.querySelector('.lbl').textContent = c.label;
      d.querySelector('.back').textContent = c.back;
      d.querySelector('.back').style.background = c.tint;
      d.querySelector('.fi').appendChild(blossom(PAL[['pinkP', 'lilac', 'pinkP'][i % 3]], 8));
      var flip = function () { d.classList.toggle('flip'); };
      d.addEventListener('click', flip);
      d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
      $('hang').appendChild(d);
    });

    // 8 wishes
    var wt = ['#f5e1e8', '#ebe0f3', '#faecc9', '#f3e3da'];
    WISHES.forEach(function (w, i) {
      var d = document.createElement('div');
      d.className = 'w'; d.style.background = wt[i % wt.length];
      d.innerHTML = '<small></small><b></b><span></span>';
      d.querySelector('small').textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
      d.querySelector('b').textContent = w[0];
      d.querySelector('span').textContent = w[1];
      $('wgrid').appendChild(d);
    });

    // flowers (same realistic ones)
    [['lilac', 8, 'deco cl-a', 'collage'], ['pinkP', 7, 'deco cl-b', 'collage'],
     ['pinkP', 8, 'deco fa-a', 'art2'], ['lilac', 8, 'deco fa-b', 'art2'], ['pinkP', 7, 'deco fa-c', 'art2']].forEach(function (d, i) {
      var el = blossom(PAL[d[0]], d[1]);
      el.setAttribute('class', d[2]); el.style.setProperty('--d', (i * .2) + 's');
      $(d[3]).appendChild(el);
    });

    // gentle fade-in while scrolling
    var items = qa('.rv');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { root: $('p3'), threshold: .12 });
      items.forEach(function (e) { io.observe(e); });
    } else items.forEach(function (e) { e.classList.add('in'); });

    // last button: go to the cake
  $('to-cake').onclick = function () {
  $('p4').classList.remove('hidden');

  startBirthdayCountdown();

  setTimeout(function () {
    $('p3').classList.add('hidden');
  }, 1300);
};
  })();

  /* ================= PAGE 2: GIFT + BLOOM ================= */
  // ---- Settings you can change ----
  var DENSITY = .5;        // smaller = more flowers (.4 = a lot, .7 = fewer)
  var START_DELAY = 250;   // ms before the first flower comes out
  var SPAWN_MS = 1500;     // ms during which all the flowers come out
  var GROW_MS = 800;       // ms each flower takes to open
  var FALL_HOLD = 600;     // ms the full bouquet stays before it starts falling
  var FALL_MS = 1300;      // ms each flower takes to fall and fade
  var FALL_STAGGER = 900;  // ms between the first and the last flower starting to fall
  // ---------------------------------

  var gift = $('gift'), cv = $('bloom');
  var opened = false, ready = false, started = false, prepared = false;
  var sprites = { big: [], fill: [] };

  // Turn one flower drawing into a ready-made image (done once, so animating 250+ flowers stays smooth)
  function standalone(content, px) {
    var ids = {}, m, re = /url\(#([A-Za-z0-9]+)\)/g, d = '';
    while ((m = re.exec(content))) ids[m[1]] = 1;
    Object.keys(ids).forEach(function (id) { d += made[id]; });
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" viewBox="-50 -50 100 100"><defs>' + d + '</defs>' + content + '</svg>';
  }
  function makeSprite(content, px, cb) {
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = c.height = px;
      c.getContext('2d').drawImage(img, 0, 0, px, px);
      cb(c);
    };
    img.onerror = function () { cb(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(standalone(content, px));
  }
  function prepare() {
    if (prepared) return;
    prepared = true;
    var jobs = [], i, done = 0;
    for (i = 0; i < 22; i++) jobs.push('big');
    for (i = 0; i < 10; i++) jobs.push('fill');
    var total = jobs.length;
    (function next() {
      if (!jobs.length) return;
      var kind = jobs.shift();
      wrap.skip = true;
      if (kind === 'big') bigFlower(); else fillerFlower();
      wrap.skip = false;
      makeSprite(wrap.last, kind === 'big' ? 320 : 160, function (c) {
        if (c) sprites[kind].push(c);
        if (++done === total) { ready = true; if (opened) startBloom(); }
      });
      setTimeout(next, 30);      // small steps, so the page never freezes
    })();
  }
  setTimeout(prepare, 700);

  function startBloom() {
    if (started || !sprites.big.length) return;
    started = true;
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var ctx = cv.getContext('2d');
    var br = gift.getBoundingClientRect(), ex = br.left + br.width / 2, ey = br.top + 20;   // flowers come out of the box

    // Flowers scattered over the whole screen (big ones + small fillers)
    var S = Math.max(100, Math.min(190, Math.sqrt(W * H) / 4.6)), step = S * DENSITY, pts = [];
    for (var yy = -step * .3; yy < H + step * .6; yy += step) {
      for (var xx = -step * .3; xx < W + step * .6; xx += step) {
        var x = xx + rnd(-.42, .42) * step, y = yy + rnd(-.42, .42) * step;
        pts.push({ x: x, y: y, s: S * rnd(.8, 1.35), fill: false });
        if (Math.random() < .9) pts.push({ x: x + rnd(-.5, .5) * step, y: y + rnd(-.5, .5) * step, s: S * rnd(.3, .42), fill: true });
        if (Math.random() < .5) pts.push({ x: x + rnd(-.5, .5) * step, y: y + rnd(-.5, .5) * step, s: S * rnd(.25, .36), fill: true });
      }
    }
    pts.sort(function (a, b) { return Math.hypot(a.x - ex, a.y - ey) - Math.hypot(b.x - ex, b.y - ey); });
    var N = pts.length;
    pts.forEach(function (p, i) {
      p.spr = pick(sprites[p.fill && sprites.fill.length ? 'fill' : 'big']);
      p.rot = rnd(-Math.PI, Math.PI);
      p.start = START_DELAY + (i / N) * SPAWN_MS + rnd(0, 120);
      p.z = p.fill ? 300 : 200 - p.s;                    // small ones on top, big ones behind
    });
    var order = pts.slice().sort(function (a, b) { return a.z - b.z; });
    var end = START_DELAY + SPAWN_MS + 120 + GROW_MS, t0 = performance.now();
    var fallEnd = end + FALL_HOLD + FALL_STAGGER + 250 + FALL_MS;
    pts.forEach(function (p) {
      p.fs = end + FALL_HOLD + Math.max(0, Math.min(1, p.y / H)) * FALL_STAGGER + rnd(0, 250);   // top flowers fall first
      p.vx = rnd(-40, 40); p.spin = rnd(-1.6, 1.6); p.ph = rnd(0, 6);
    });
    var boxGone = false, p3Shown = false;

    function showPage3() {
      if (p3Shown) return; p3Shown = true;
      $('p3').classList.remove('hidden');        // page 3 appears underneath
      $('p2').classList.add('fading');           // the dark curtain fades away
    }
    function finish() {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      $('p2').classList.add('hidden');
    }

    function frame(now) {
      var t = now - t0;
      if (t >= end && !boxGone) { boxGone = true; gift.classList.add('done'); }   // the box disappears when all flowers are out
      if (t >= end + FALL_HOLD) showPage3();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (var k = 0; k < order.length; k++) {
        var p = order[k], u = (t - p.start) / GROW_MS;
        if (u <= 0) continue;
        if (u > 1) u = 1;
        var e = 1 - Math.pow(1 - u, 3);                                   // slides out smoothly
        var sc = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); // opens with a little bounce
        var size = p.s * Math.max(.02, sc);
        var x = ex + (p.x - ex) * e, y = ey + (p.y - ey) * e, a = p.rot - 3.5 * (1 - e), al = Math.min(1, u * 4);
        var v = (t - p.fs) / FALL_MS;                                      // falling + fading phase
        if (v > 0) {
          if (v >= 1) continue;
          y += (H + 250) * v * v;                                          // speeds up like gravity
          x += p.vx * v + Math.sin(v * 6 + p.ph) * 14;                     // little sway
          a += p.spin * v;
          al *= 1 - v * v;                                                 // fades out
        }
        ctx.setTransform(dpr, 0, 0, dpr, x * dpr, y * dpr);
        ctx.rotate(a);
        ctx.globalAlpha = al;
        ctx.drawImage(p.spr, -size / 2, -size / 2, size, size);
      }
      if (t < fallEnd) requestAnimationFrame(frame); else finish();
    }
    if (still) {                                                           // reduced motion: no animation, just switch pages
      p3Shown = false;
      pts.forEach(function (p) { ctx.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr); ctx.rotate(p.rot); ctx.drawImage(p.spr, -p.s / 2, -p.s / 2, p.s, p.s); });
      gift.classList.add('done');
      setTimeout(function () { showPage3(); setTimeout(finish, 600); }, 1200);
    } else {
      requestAnimationFrame(frame);
    }
  }

  function openGift() {
    if (opened) return;
    opened = true;
    gift.classList.add('open');
    $('hint').style.opacity = 0;
    if (ready) startBloom(); else prepare();      // if the flowers are still being prepared, they start as soon as they are ready
  }

  gift.addEventListener('click', openGift);
  gift.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGift(); }
  });
})();