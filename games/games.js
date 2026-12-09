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
  // 排序：hot = 按 X 上的热度（games.json 里每款的 x.likes：链接到这款游戏的帖子里，点赞最多那条的赞数），new = 最新收录在前
  var sortMode = /[#&]s=new/.test(location.hash) ? 'new' : 'hot';
  var DESC_ALL = {
    hot: '按 X 上的热度排：每款取链接到它的帖子里点赞最多的那条。点卡片直接去作者的网站玩。',
    'new': '按收录时间排，最新收的在最前面。点卡片直接去作者的网站玩。'
  };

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

    filters = [{ id: 'all', name: '全部', desc: '', match: function () { return true; } }]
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
      buildSort();
      var m = /c=([\w-]+)/.exec(location.hash);
      select(m ? m[1] : 'all', false);
    }
    buildFan();
    buildStrip();
  }

  function select(id, fromClick) {
    var f = filters.filter(function (x) { return x.id === id; })[0] || filters[0];
    current = f.id;
    [].forEach.call(chipsBox.children, function (b) {
      var on = b.getAttribute('data-c') === current;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (descBox) descBox.textContent = f.id === 'all' ? DESC_ALL[sortMode] : (f.desc || '');
    grid.innerHTML = sorted(games.filter(f.match)).map(card).join('');
    if (fromClick) {
      // 主页上分类记在 #games&c=xx 里，独立页记在 #c=xx 里；排序选了「最新收录」再带 s=new。刷新、分享都能回到同一个列表
      var parts = [];
      if (current !== 'all') parts.push('c=' + current);
      if (sortMode === 'new') parts.push('s=new');
      var hash = HOME ? '#games' + (parts.length ? '&' + parts.join('&') : '') : (parts.length ? '#' + parts.join('&') : '');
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

  function heat(g) { return (g.x && g.x.likes) || 0; }
  function sorted(list) {
    var arr = list.slice();
    if (sortMode === 'new') return arr.sort(function (a, b) { return b.sort - a.sort; });
    // 杰哥自制的单词擂台钉在最前，其余按热度从高到低；一样热的按收录顺序
    return arr.sort(function (a, b) {
      if (a.own !== b.own) return a.own ? -1 : 1;
      return heat(b) - heat(a) || a.sort - b.sort;
    });
  }
  function fmtHeat(n) {
    if (n >= 10000) return (Math.round(n / 1000) / 10).toString().replace(/\.0$/, '') + '万';
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // 列表上方右侧的「按热度 / 最新收录」切换
  function buildSort() {
    var box = document.createElement('div');
    box.className = 'g-sort';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', '排序');
    box.innerHTML = '<button type="button" data-s="hot">按热度</button><button type="button" data-s="new">最新收录</button>';
    var head = document.createElement('div');
    head.className = 'g-head';
    var anchor = descBox || grid;
    anchor.parentNode.insertBefore(head, anchor);
    if (descBox) head.appendChild(descBox);
    head.appendChild(box);
    function paint() {
      [].forEach.call(box.children, function (b) {
        var on = b.getAttribute('data-s') === sortMode;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    paint();
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b || b.getAttribute('data-s') === sortMode) return;
      sortMode = b.getAttribute('data-s');
      paint();
      select(current, true);
      track('games-sort', { s: sortMode, page: HOME ? 'home' : 'games' });
    });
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
    // 热度太低（不到 100 赞）就不挂角标，免得一排「♥ 3」看着冷清
    var h = heat(g);
    var hot = !g.own && h >= 100 ? '<span class="gc-heat" title="X 上链接这款游戏的帖子里，点赞最多那条的赞数">♥ ' + fmtHeat(h) + '</span>' : '';
    var tags = (g.tags || []).map(function (t) { return '<span' + (t === '有中文' ? ' class="zh"' : '') + '>' + esc(t) + '</span>'; }).join('');
    var go = g.status === 'maintenance' ? '去看看 ↗' : (external ? '去玩 ↗' : '打开就玩 →');
    var orig = g.titleOriginal && g.titleOriginal !== g.title ? '<div class="gc-orig" lang="ja">' + esc(g.titleOriginal) + '</div>' : '';
    return '<a class="' + cls + '" ' + link(g, HOME ? 'home-grid' : 'grid') + '>' +
        '<div class="gc-cover"><img src="' + esc(g._cover) + '" alt="' + esc(g.title) + ' 游戏画面" loading="lazy" width="640" height="400">' +
          badge + hot + (g._cat ? '<span class="gc-cat">' + esc(g._cat) + '</span>' : '') + '</div>' +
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
