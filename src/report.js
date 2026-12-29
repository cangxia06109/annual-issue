/* =====================================================================
   年度特刊 · 报告渲染
   暴露：window.AnnualReport = { esc, normalize, numBits, coverHTML, buildReportHTML, initReport }
   注意：initReport 会被 toString() 后写进导出的单文件 HTML，
        所以它必须完全自包含（内部用到的函数都写在它自己里面）。
   ===================================================================== */
(function () {
  'use strict';

  var MONTHS_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function clean(v) {
    return String(v == null ? '' : v).trim();
  }

  function normalize(d) {
    d = d || {};
    var year = clean(d.year) || String(new Date().getFullYear());
    if (!/^\d{4}$/.test(year)) year = String(new Date().getFullYear());

    var keywords = (d.keywords || []).map(function (k) {
      return { word: clean(k && k.word), note: clean(k && k.note) };
    }).filter(function (k) { return k.word; }).slice(0, 3);

    var numbers = (d.numbers || []).map(function (n) {
      return { value: clean(n && n.value), unit: clean(n && n.unit), label: clean(n && n.label) };
    }).filter(function (n) { return n.value; }).slice(0, 4);
    numbers.forEach(function (n) { if (!n.label) n.label = '年度数字'; });

    var highlights = (d.highlights || []).map(function (h) {
      return { month: clean(h && h.month), title: clean(h && h.title), note: clean(h && h.note) };
    }).filter(function (h) { return h.title; }).slice(0, 5);

    var favourites = (d.favourites || []).map(function (f) {
      return { cat: clean(f && f.cat) || '最爱', name: clean(f && f.name), note: clean(f && f.note) };
    }).filter(function (f) { return f.name; }).slice(0, 3);

    var photos = (d.photos || []).map(function (p) {
      return { data: p && p.data, caption: clean(p && p.caption) };
    }).filter(function (p) { return p.data; }).slice(0, 3);

    var letter = clean(d.letter);

    return {
      year: year,
      name: clean(d.name),
      motto: clean(d.motto),
      keywords: keywords,
      numbers: numbers,
      highlights: highlights,
      favourites: favourites,
      photos: photos,
      letter: letter
    };
  }

  /* 拆出数字本体与后缀，用于滚动计数：12 → {n:12,suffix:''}；3.5k → {n:3.5,suffix:'k'} */
  function numBits(v) {
    var s = clean(v);
    var m = s.match(/^(\d[\d,]*(?:\.\d+)?)(.*)$/);
    if (!m) return null;
    var n = parseFloat(m[1].replace(/,/g, ''));
    if (!isFinite(n)) return null;
    var frac = m[1].split('.')[1] || '';
    return {
      n: n,
      suffix: m[2] || '',
      comma: m[1].indexOf(',') >= 0,
      decimals: frac.length
    };
  }

  function coverHTML(raw) {
    var d = normalize(raw);
    var year = d.year;
    var name = d.name || '你的名字';
    var motto = d.motto || '这一年，值得一页。';

    var kw = '';
    if (d.keywords.length) {
      kw = '<ul class="cover-kw">' + d.keywords.map(function (k) {
        return '<li># ' + esc(k.word) + '</li>';
      }).join('') + '</ul>';
    }

    return '' +
      '<header class="cover">' +
        '<div class="cover-top">' +
          '<span>ANNUAL ISSUE</span>' +
          '<span class="cover-top-mid">年度特刊</span>' +
          '<span>VOL. ' + esc(year) + '</span>' +
        '</div>' +
        '<div class="cover-year-wrap">' +
          '<div class="cover-year">' + esc(year) + '</div>' +
          '<div class="seal" aria-hidden="true"><span>年</span><span>度</span><span>特</span><span>刊</span></div>' +
        '</div>' +
        '<div class="cover-meta">' +
          '<span>THE PERSON OF THE YEAR</span>' +
          '<span>封面人物 · 你自己</span>' +
        '</div>' +
        '<h1 class="cover-name">' + esc(name) + '</h1>' +
        '<p class="cover-deck">的 年 度 特 刊</p>' +
        '<p class="cover-motto"><span class="q">\u201C</span>' + esc(motto) + '<span class="q">\u201D</span></p>' +
        kw +
        '<div class="cover-bottom">' +
          '<span>' + esc(year) + ' · 01 — 12</span>' +
          '<span class="scroll-hint">向下翻开 <i>\u2193</i></span>' +
        '</div>' +
      '</header>';
  }

  function headHTML(no, cn, en) {
    return '<header class="ch-head reveal">' +
      '<span class="ch-no">' + no + '</span>' +
      '<div class="ch-titles"><h2>' + esc(cn) + '</h2><span class="ch-en">' + esc(en) + '</span></div>' +
      '</header>';
  }

  function folioHTML(no) {
    return '<div class="folio">— ' + no + ' —</div>';
  }

  function statsHTML(d, no) {
    var items = d.numbers.map(function (n, i) {
      var bits = numBits(n.value);
      var len = n.value.length;
      var sizeCls = '';
      if (!bits || len > 6) sizeCls = ' is-text';
      else if (len === 6) sizeCls = ' is-l6';
      else if (len === 5) sizeCls = ' is-l5';
      else if (len === 4) sizeCls = ' is-l4';
      else if (len === 3) sizeCls = ' is-l3';
      var attrs = '';
      if (bits) {
        attrs = ' data-count="' + bits.n + '" data-suffix="' + esc(bits.suffix) +
          '" data-comma="' + (bits.comma ? '1' : '0') + '" data-decimals="' + bits.decimals + '"';
      }
      return '<div class="stat reveal" style="--d:' + (i * 0.07).toFixed(2) + 's">' +
        '<div class="stat-top">' +
          '<span class="stat-value' + sizeCls + '"' + attrs + '>' + esc(n.value) + '</span>' +
          (n.unit ? '<span class="stat-unit">' + esc(n.unit) + '</span>' : '') +
        '</div>' +
        '<div class="stat-label">' + esc(n.label) + '</div>' +
      '</div>';
    }).join('');

    return '<section class="chapter stats-ch">' +
      headHTML(no, '年度数字', 'IN NUMBERS') +
      '<p class="ch-lede reveal">这一年，被这些数字悄悄记下了。</p>' +
      '<div class="stats">' + items + '</div>' +
      folioHTML(no) +
    '</section>';
  }

  function momentsHTML(d, no) {
    var items = d.highlights.map(function (h, i) {
      var m = /^\d{1,2}$/.test(h.month) ? ('0' + h.month).slice(-2) : '';
      var mi = parseInt(m, 10);
      var en = (mi >= 1 && mi <= 12) ? MONTHS_EN[mi - 1] : 'MEMORY';
      return '<article class="moment reveal" style="--d:' + (i * 0.06).toFixed(2) + 's">' +
        '<div class="moment-month">' + (m || '—') + '<small>' + en + '</small></div>' +
        '<div class="moment-body">' +
          '<h3>' + esc(h.title) + '</h3>' +
          (h.note ? '<p>' + esc(h.note) + '</p>' : '') +
        '</div>' +
      '</article>';
    }).join('');

    return '<section class="chapter moments-ch">' +
      headHTML(no, '高光时刻', 'HIGHLIGHTS') +
      '<p class="ch-lede reveal">把那些想再活一遍的瞬间，折进这一页。</p>' +
      '<div class="moments">' + items + '</div>' +
      folioHTML(no) +
    '</section>';
  }

  function keywordsHTML(d, no) {
    var items = d.keywords.map(function (k, i) {
      var idx = (i < 9 ? '0' : '') + (i + 1);
      return '<article class="kw-item reveal">' +
        '<div class="kw-line"><span class="kw-idx">' + idx + '</span><h3 class="kw-word">' + esc(k.word) + '</h3></div>' +
        (k.note ? '<p class="kw-note">' + esc(k.note) + '</p>' : '') +
      '</article>';
    }).join('');

    return '<section class="chapter chapter--dark keywords">' +
      headHTML(no, '年度关键词', 'KEYWORDS') +
      '<p class="ch-lede reveal">如果只能带走三个词，那就是它们了。</p>' +
      '<div class="kw-list">' + items + '</div>' +
      folioHTML(no) +
    '</section>';
  }

  function favouritesHTML(d, no) {
    var items = d.favourites.map(function (f) {
      return '<li class="fav reveal">' +
        '<span class="fav-cat">' + esc(f.cat) + '</span>' +
        '<div class="fav-body">' +
          '<span class="fav-name">' + esc(f.name) + '</span>' +
          (f.note ? '<span class="fav-note">' + esc(f.note) + '</span>' : '') +
        '</div>' +
      '</li>';
    }).join('');

    return '<section class="chapter favourites">' +
      headHTML(no, '年度最爱', 'BEST OF THE YEAR') +
      '<p class="ch-lede reveal">今年读到的、听到的、去到的——想推荐给你的。</p>' +
      '<ul class="fav-list">' + items + '</ul>' +
      folioHTML(no) +
    '</section>';
  }

  function framesHTML(d, no) {
    var items = d.photos.map(function (p) {
      return '<figure class="frame reveal">' +
        '<img src="' + esc(p.data) + '" alt="' + esc(p.caption || '年度画面') + '">' +
        (p.caption ? '<figcaption>' + esc(p.caption) + '</figcaption>' : '') +
      '</figure>';
    }).join('');

    return '<section class="chapter frames-ch">' +
      headHTML(no, '年度画面', 'FRAMES') +
      '<div class="frames" data-n="' + d.photos.length + '">' + items + '</div>' +
      folioHTML(no) +
    '</section>';
  }

  function letterHTML(d, no) {
    var next = String(parseInt(d.year, 10) + 1);
    return '<section class="chapter letter-ch">' +
      headHTML(no, '写给明年', 'A LETTER TO ' + next) +
      '<div class="letter-card reveal">' +
        '<div class="letter-mark" aria-hidden="true">\u201C</div>' +
        '<p class="letter-text">' + esc(d.letter) + '</p>' +
        '<div class="letter-sign">—— ' + esc(d.name || '我') + '，写于 ' + esc(d.year) + ' 年末</div>' +
      '</div>' +
      folioHTML(no) +
    '</section>';
  }

  function buildReportHTML(raw) {
    var d = normalize(raw);
    var chapters = [];
    var no = 0;
    function add(cn, en, html) {
      no += 1;
      var n = (no < 10 ? '0' : '') + no;
      chapters.push({ no: n, cn: cn, en: en, html: html });
    }

    if (d.numbers.length) {
      var n1 = ('0' + (no + 1)).slice(-2);
      add('年度数字', 'IN NUMBERS', statsHTML(d, n1));
    }
    if (d.highlights.length) {
      var n2 = ('0' + (no + 1)).slice(-2);
      add('高光时刻', 'HIGHLIGHTS', momentsHTML(d, n2));
    }
    if (d.keywords.length) {
      var n3 = ('0' + (no + 1)).slice(-2);
      add('年度关键词', 'KEYWORDS', keywordsHTML(d, n3));
    }
    if (d.favourites.length) {
      var n4 = ('0' + (no + 1)).slice(-2);
      add('年度最爱', 'BEST OF THE YEAR', favouritesHTML(d, n4));
    }
    if (d.photos.length) {
      var n5 = ('0' + (no + 1)).slice(-2);
      add('年度画面', 'FRAMES', framesHTML(d, n5));
    }
    if (d.letter) {
      var n6 = ('0' + (no + 1)).slice(-2);
      add('写给明年', 'A LETTER TO ' + (parseInt(d.year, 10) + 1), letterHTML(d, n6));
    }

    var toc = '';
    if (chapters.length) {
      toc = '<section class="toc reveal">' +
        '<div class="toc-head"><span class="toc-cn">本期目录</span><span class="toc-en">CONTENTS</span></div>' +
        '<ol class="toc-list">' + chapters.map(function (c) {
          return '<li>' +
            '<span class="toc-no">' + c.no + '</span>' +
            '<span class="toc-name">' + esc(c.cn) + '</span>' +
            '<span class="toc-dots"></span>' +
            '<span class="toc-en2">' + esc(c.en) + '</span>' +
          '</li>';
        }).join('') + '</ol>' +
      '</section>';
    }

    var next = String(parseInt(d.year, 10) + 1);
    var back = '<footer class="back">' +
      '<div class="back-year">' + esc(d.year) + '</div>' +
      '<p class="back-line">这一年，到此合卷。</p>' +
      '<p class="back-sub">已存档 · 下一期 ' + esc(next) + ' 见</p>' +
      '<div class="back-meta">' +
        '<span>年度特刊 · VOL. ' + esc(d.year) + '</span>' +
        '<span>编辑 / 设计 / 出品：你自己</span>' +
        '<span>THE END</span>' +
      '</div>' +
    '</footer>';

    return '<div class="grain" aria-hidden="true"></div>' +
      coverHTML(d) + toc +
      chapters.map(function (c) { return c.html; }).join('') +
      back;
  }

  /* 自包含：被 toString() 后放进导出 HTML 也能跑 */
  function initReport(root) {
    if (!root) return;
    var reduce = false;
    try {
      reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { reduce = false; }

    var fmt = function (el, v) {
      var suffix = el.getAttribute('data-suffix') || '';
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10) || 0;
      var comma = el.getAttribute('data-comma') === '1';
      var s = Number(v).toFixed(decimals);
      if (comma) {
        var parts = s.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        s = parts.join('.');
      }
      return s + suffix;
    };

    var animate = function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (!isFinite(target)) return;
      if (reduce) { el.textContent = fmt(el, target); return; }
      var start = null;
      var dur = 1100;
      var tick = function (t) {
        if (root.classList.contains('no-anim')) {
          el.textContent = fmt(el, target);
          return;
        }
        if (start === null) start = t;
        var p = Math.min(1, (t - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(el, target * e);
        if (p < 1) window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    };

    var nodes = root.querySelectorAll('.reveal, [data-count]');
    var i;

    if (reduce || !('IntersectionObserver' in window)) {
      for (i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        if (n.classList.contains('reveal')) n.classList.add('in');
        if (n.hasAttribute('data-count')) {
          var tv = parseFloat(n.getAttribute('data-count'));
          if (isFinite(tv)) n.textContent = fmt(n, tv);
        }
      }
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        if (el.classList.contains('reveal')) el.classList.add('in');
        if (el.hasAttribute('data-count')) animate(el);
        io.unobserve(el);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });

    for (i = 0; i < nodes.length; i++) io.observe(nodes[i]);
  }

  window.AnnualReport = {
    MONTHS_EN: MONTHS_EN,
    esc: esc,
    normalize: normalize,
    numBits: numBits,
    coverHTML: coverHTML,
    buildReportHTML: buildReportHTML,
    initReport: initReport
  };
})();
