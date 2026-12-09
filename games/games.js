// 小游戏铺：读 games.json 渲染卡片、分类筛选、随便来一款。
// 两个地方用它：games/ 独立页，和主页的「小游戏」Tab + 首屏那一排（script 标签带 data-page="home"）。
// 加一款游戏 = 在 games.json 的 games 里加一项，封面放 covers/，这个文件不用动。
(function () {
  var WX = 'jskjkf007';
  var FAN = ['poop-challenge', 'tada-noboru', 'ride-the-horse']; // 独立页首屏叠着的三张封面
  var me = document.currentScript;
  var HOME = me && me.getAttribute('data-page') === 'home';
  // 数据和封面都相对 games/ 这个文件夹找，主页和独立页通用
  var BASE = me ? new URL('.', me.src).href : '';
  var grid = document.getElementById('g-grid');
  var chipsBox = document.getElementById('g-chips');
  var descBox = document.getElementById('g-cat-desc');
  var games = [], filters = [], current = 'all';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function track(name, data) {
    try { if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, data); } catch (e) {}
  }
  function hasTag(g, t) { return (g.tags || []).indexOf(t) !== -1; }
  function each(sel, fn) { [].forEach.call(document.querySelectorAll(sel), fn); }
  function no(g) { return 'No.' + (g._no < 10 ? '0' : '') + g._no; }

  fetch(BASE + 'games.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(init)
    .catch(function () { if (grid) grid.innerHTML = '<p class="g-loading">游戏列表没加载出来，刷新一下试试。</p>'; });

  function init(data) {
    games = (data.games || []).filter(function (g) { return g.status !== 'removed'; })
      .sort(function (a, b) { return a.sort - b.sort; });
    // 网友作品按收录顺序编号，和 X 上那条帖子的 1～20 对得上
    var n = 0;
    games.forEach(function (g) {
      if (!g.own) { n += 1; g._no = n; }
      g._cover = new URL(g.cover, BASE).href;
    });
    var catName = {};
    (data.categories || []).forEach(function (c) { catName[c.id] = c.name; });
    games.forEach(function (g) { g._cat = catName[g.category] || ''; });

    each('#g-count, .g-count', function (el) { el.textContent = games.length; });
    var up = document.getElementById('g-updated');
    if (up && data.updated) up.textContent = data.updated;

    filters = [{ id: 'all', name: '全部', desc: '按收录顺序排。点卡片直接去作者的网站玩。', match: function () { return true; } }]
      .concat((data.categories || []).map(function (c) {
        return { id: c.id, name: c.name, desc: c.desc, match: function (g) { return g.category === c.id; } };
      }))
      .concat([
        { id: 'zh', name: '有中文', desc: '界面能切成中文，上手不用猜。', match: function (g) { return hasTag(g, '有中文'); } },
        { id: 'own', name: '杰哥自制', desc: '杰哥自己做的。', cls: 'chip-own', match: function (g) { return g.own; } }
      ])
      .filter(function (f) { return games.some(f.match); });

    if (chipsBox && grid) {
      chipsBox.innerHTML = filters.map(function (f) {
        var count = games.filter(f.match).length;
        return '<button type="button" role="tab" class="chip ' + (f.cls || '') + '" data-c="' + f.id + '">' + esc(f.name) + '<i>' + count + '</i></button>';
      }).join('');
      chipsBox.addEventListener('click', function (e) {
        var b = e.target.closest('.chip');
        if (!b) return;
        select(b.getAttribute('data-c'), true);
        track('games-filter', { c: b.getAttribute('data-c'), page: HOME ? 'home' : 'games' });
      });
      var m = /c=([\w-]+)/.exec(location.hash);
      select(m ? m[1] : 'all', false);
    }
    buildFan();
    buildStrip();
    buildSlot();
  }

  function select(id, fromClick) {
    var f = filters.filter(function (x) { return x.id === id; })[0] || filters[0];
    current = f.id;
    [].forEach.call(chipsBox.children, function (b) {
      var on = b.getAttribute('data-c') === current;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (descBox) descBox.textContent = f.desc || '';
    grid.innerHTML = games.filter(f.match).map(card).join('');
    if (fromClick) {
      // 主页上分类记在 #games&c=xx 里，独立页记在 #c=xx 里；刷新、分享都能回到同一个分类
      var hash = HOME ? '#games' + (current === 'all' ? '' : '&c=' + current) : (current === 'all' ? '' : '#c=' + current);
      try { history.replaceState(null, '', hash || location.pathname + location.search); } catch (e) {}
      // 筛选条已经吸顶时，换分类后把列表顶部带回来
      var bar = document.getElementById('g-bar');
      var top = grid.getBoundingClientRect().top;
      var barBottom = bar ? bar.getBoundingClientRect().bottom : 0;
      if (top < barBottom) window.scrollBy({ top: top - barBottom - 40, behavior: 'smooth' });
      var active = chipsBox.querySelector('.chip.on');
      if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }
  }

  function byline(g) {
    var name = g.authorName, dom = g.sourceDomain;
    if (!name) return '来源 ' + dom;
    if (!dom || name === dom) return name;
    return name + ' · ' + dom;
  }

  function link(g, from) {
    var external = !g.own;
    return 'href="' + esc(g.url) + '"' + (external ? ' target="_blank" rel="noopener"' : '') +
      ' data-umami-event="game-play" data-umami-event-game="' + esc(g.id) + '" data-umami-event-from="' + from + '"';
  }

  function card(g) {
    var external = !g.own;
    var cls = 'gc' + (g.own ? ' gc-own' : '') + (g.status === 'maintenance' ? ' gc-off' : '');
    var badge = '<span class="gc-no">' + (g.own ? '杰哥自制' : no(g)) + '</span>';
    var tags = (g.tags || []).map(function (t) { return '<span' + (t === '有中文' ? ' class="zh"' : '') + '>' + esc(t) + '</span>'; }).join('');
    var go = g.status === 'maintenance' ? '去看看 ↗' : (external ? '去玩 ↗' : '打开就玩 →');
    var orig = g.titleOriginal && g.titleOriginal !== g.title ? '<div class="gc-orig" lang="ja">' + esc(g.titleOriginal) + '</div>' : '';
    return '<a class="' + cls + '" ' + link(g, HOME ? 'home-grid' : 'grid') + '>' +
        '<div class="gc-cover"><img src="' + esc(g._cover) + '" alt="' + esc(g.title) + ' 游戏画面" loading="lazy" width="640" height="400">' +
          badge + (g._cat ? '<span class="gc-cat">' + esc(g._cat) + '</span>' : '') + '</div>' +
        '<div class="gc-body"><div class="gc-main">' +
          '<div class="gc-title">' + esc(g.title) + '</div>' + orig +
          '<p class="gc-sum">' + esc(g.summary) + '</p>' +
          (tags ? '<div class="gc-tags">' + tags + '</div>' : '') +
        '</div><div class="gc-foot"><span class="gc-by">' + esc(byline(g)) + '</span><span class="gc-go">' + go + '</span></div></div>' +
      '</a>';
  }

  // 独立页首屏叠着的三张
  function buildFan() {
    var box = document.getElementById('g-fan');
    if (!box) return;
    var pick = FAN.map(function (id) { return games.filter(function (g) { return g.id === id; })[0]; }).filter(Boolean);
    box.innerHTML = pick.map(function (g) {
      return '<a class="fc" ' + link(g, 'hero') + '>' +
        '<img src="' + esc(g._cover) + '" alt="' + esc(g.title) + '" width="640" height="400"><b>' + esc(g.title) + '</b></a>';
    }).join('');
  }

  // 主页首屏那一排：全部游戏横着排，最后一张去「小游戏」Tab
  function buildStrip() {
    var strip = document.getElementById('g-strip');
    if (!strip) return;
    strip.innerHTML = games.map(function (g) {
      var cls = 'gs' + (g.own ? ' gs-own' : '') + (g.status === 'maintenance' ? ' gs-off' : '');
      var sub = g.status === 'maintenance' ? '原站维护中' : (g._cat || '') + (hasTag(g, '有中文') ? ' · 有中文' : '');
      return '<a class="' + cls + '" ' + link(g, 'home-strip') + '>' +
        '<span class="gs-cover"><img src="' + esc(g._cover) + '" alt="' + esc(g.title) + ' 游戏画面" loading="lazy" width="640" height="400"><em>' + (g.own ? '杰哥自制' : no(g)) + '</em></span>' +
        '<b>' + esc(g.title) + '</b><small>' + esc(sub) + '</small></a>';
    }).join('') +
      '<a class="gs gs-more" href="#games" data-umami-event="home-tab" data-umami-event-tab="games" data-umami-event-from="strip-end">' +
        '<strong>' + games.length + '</strong><span>款全在这，看全部 →</span></a>';

    var wrap = strip.parentNode;
    var prev = wrap.querySelector('.hg-arrow.prev'), next = wrap.querySelector('.hg-arrow.next');
    function arrows() {
      if (prev) prev.disabled = strip.scrollLeft < 8;
      if (next) next.disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 8;
    }
    function step(dir) { strip.scrollBy({ left: dir * Math.max(200, strip.clientWidth * 0.8), behavior: 'smooth' }); }
    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    strip.addEventListener('scroll', arrows, { passive: true });
    window.addEventListener('resize', arrows);
    arrows();
  }

  // 小游戏 Tab 的摇号机：先随机摆好一款，点「摇一款」封面转一阵，停在新的一款上
  function buildSlot() {
    var zh = document.getElementById('gx-zh'), makers = document.getElementById('gx-makers');
    if (zh) zh.textContent = games.filter(function (g) { return hasTag(g, '有中文'); }).length;
    if (makers) {
      var seen = {};
      games.forEach(function (g) { if (!g.own) seen[g.authorName || g.sourceDomain] = 1; });
      makers.textContent = Object.keys(seen).length;
    }
    var slot = document.getElementById('gx-slot');
    if (!slot) return;
    var pool = games.filter(function (g) { return g.status === 'online'; });
    if (!pool.length) return;
    function $(id) { return document.getElementById(id); }
    var img = $('gx-img'), screen = $('gx-screen'), go = $('gx-go'), roll = $('gx-roll');
    var cur = null, busy = false, warm = [];
    function any() { return pool[Math.floor(Math.random() * pool.length)]; }
    function other() { var g; do { g = any(); } while (pool.length > 1 && g === cur); return g; }
    function aim(a, g) {
      a.href = g.url;
      if (g.own) a.removeAttribute('target'); else a.target = '_blank';
      a.setAttribute('data-umami-event-game', g.id);
    }
    function show(g, land) {
      img.src = g._cover; img.alt = g.title + ' 游戏画面';
      $('gx-no').textContent = g.own ? '杰哥自制' : no(g);
      $('gx-cat').textContent = g._cat || '';
      $('gx-title').textContent = g.title;
      if (!land) return;
      cur = g;
      $('gx-sum').textContent = g.summary;
      $('gx-by').textContent = byline(g);
      aim(screen, g); aim(go, g);
    }
    // 转的时候要换封面，先悄悄载好一批，免得闪白
    function preload() {
      if (warm.length) return;
      for (var i = 0; i < 12; i++) { var g = any(); new Image().src = g._cover; warm.push(g); }
    }
    show(other(), true);
    roll.addEventListener('pointerenter', preload);
    setTimeout(preload, 3000);
    roll.addEventListener('click', function () {
      if (busy) return;
      preload();
      var target = other();
      new Image().src = target._cover;
      var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var steps = still ? 0 : 10, i = 0, delay = 50;
      busy = true; slot.classList.add('rolling');
      (function tick() {
        if (i < steps) {
          show(warm[i % warm.length], false);
          i += 1; delay *= 1.16;
          setTimeout(tick, delay);
          return;
        }
        show(target, true);
        slot.classList.remove('rolling'); busy = false;
      })();
    });
  }

  // 随便来一款：只在能玩的里面挑
  each('#g-random, .g-random', function (btn) {
    btn.addEventListener('click', function () {
      var pool = games.filter(function (g) { return g.status === 'online'; });
      if (!pool.length) return;
      var g = pool[Math.floor(Math.random() * pool.length)];
      track('game-play', { game: g.id, from: btn.getAttribute('data-from') || 'random' });
      show('去玩：' + g.title);
      if (g.own) location.href = g.url;
      else window.open(g.url, '_blank', 'noopener');
    });
  });

  // 提示条；复制微信号在主页由 main.js 管，独立页由这里管
  var toast = document.getElementById('toast'), timer = null;
  function show(text) {
    if (!toast) return;
    toast.textContent = text; toast.classList.add('show');
    clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }
  if (HOME) return;
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } finally { document.body.removeChild(ta); }
    return Promise.resolve();
  }
  each('.copy-wx', function (el) {
    el.addEventListener('click', function () {
      copy(WX).then(function () { show('微信号已复制：' + WX + '，打开微信搜索添加'); }, function () { show('微信：' + WX); });
    });
  });
})();
