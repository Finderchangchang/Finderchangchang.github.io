// 小游戏铺：读 games.json 渲染卡片、分类筛选、随便来一款、复制微信号。
// 加一款游戏 = 在 games.json 的 games 里加一项，封面放 covers/，这个文件不用动。
(function () {
  var WX = 'jskjkf007';
  var FAN = ['poop-challenge', 'tada-noboru', 'ride-the-horse']; // 首屏叠着的三张封面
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

  fetch('games.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(init)
    .catch(function () { grid.innerHTML = '<p class="g-loading">游戏列表没加载出来，刷新一下试试。</p>'; });

  function init(data) {
    games = (data.games || []).filter(function (g) { return g.status !== 'removed'; })
      .sort(function (a, b) { return a.sort - b.sort; });
    // 网友作品按收录顺序编号，和 X 上那条帖子的 1～20 对得上
    var n = 0;
    games.forEach(function (g) { if (!g.own) { n += 1; g._no = n; } });
    var catName = {};
    (data.categories || []).forEach(function (c) { catName[c.id] = c.name; });
    games.forEach(function (g) { g._cat = catName[g.category] || ''; });

    document.getElementById('g-count').textContent = games.length;
    if (data.updated) document.getElementById('g-updated').textContent = data.updated;

    filters = [{ id: 'all', name: '全部', desc: '按收录顺序排。点卡片直接去作者的网站玩。', match: function () { return true; } }]
      .concat((data.categories || []).map(function (c) {
        return { id: c.id, name: c.name, desc: c.desc, match: function (g) { return g.category === c.id; } };
      }))
      .concat([
        { id: 'zh', name: '有中文', desc: '界面能切成中文，上手不用猜。', match: function (g) { return hasTag(g, '有中文'); } },
        { id: 'own', name: '杰哥自制', desc: '杰哥自己做的。', cls: 'chip-own', match: function (g) { return g.own; } }
      ])
      .filter(function (f) { return games.some(f.match); });

    chipsBox.innerHTML = filters.map(function (f) {
      var count = games.filter(f.match).length;
      return '<button type="button" role="tab" class="chip ' + (f.cls || '') + '" data-c="' + f.id + '">' + esc(f.name) + '<i>' + count + '</i></button>';
    }).join('');
    chipsBox.addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      select(b.getAttribute('data-c'), true);
      track('games-filter', { c: b.getAttribute('data-c') });
    });

    buildFan();
    var m = /c=([\w-]+)/.exec(location.hash);
    select(m ? m[1] : 'all', false);
  }

  function select(id, fromClick) {
    var f = filters.filter(function (x) { return x.id === id; })[0] || filters[0];
    current = f.id;
    [].forEach.call(chipsBox.children, function (b) {
      var on = b.getAttribute('data-c') === current;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    descBox.textContent = f.desc || '';
    grid.innerHTML = games.filter(f.match).map(card).join('');
    if (fromClick) {
      try { history.replaceState(null, '', current === 'all' ? location.pathname + location.search : '#c=' + current); } catch (e) {}
      // 筛选条已经吸顶时，换分类后把列表顶部带回来
      var bar = document.getElementById('g-bar');
      var top = grid.getBoundingClientRect().top;
      var barBottom = bar.getBoundingClientRect().bottom;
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

  function card(g) {
    var external = !g.own;
    var cls = 'gc' + (g.own ? ' gc-own' : '') + (g.status === 'maintenance' ? ' gc-off' : '');
    var badge = g.own ? '<span class="gc-no">杰哥自制</span>' : '<span class="gc-no">No.' + (g._no < 10 ? '0' : '') + g._no + '</span>';
    var tags = (g.tags || []).map(function (t) { return '<span' + (t === '有中文' ? ' class="zh"' : '') + '>' + esc(t) + '</span>'; }).join('');
    var go = g.status === 'maintenance' ? '去看看 ↗' : (external ? '去玩 ↗' : '打开就玩 →');
    var orig = g.titleOriginal && g.titleOriginal !== g.title ? '<div class="gc-orig" lang="ja">' + esc(g.titleOriginal) + '</div>' : '';
    return '<a class="' + cls + '" href="' + esc(g.url) + '"' + (external ? ' target="_blank" rel="noopener"' : '') +
      ' data-umami-event="game-play" data-umami-event-game="' + esc(g.id) + '" data-umami-event-from="grid">' +
        '<div class="gc-cover"><img src="' + esc(g.cover) + '" alt="' + esc(g.title) + ' 游戏画面" loading="lazy" width="640" height="400">' +
          badge + (g._cat ? '<span class="gc-cat">' + esc(g._cat) + '</span>' : '') + '</div>' +
        '<div class="gc-body"><div class="gc-main">' +
          '<div class="gc-title">' + esc(g.title) + '</div>' + orig +
          '<p class="gc-sum">' + esc(g.summary) + '</p>' +
          (tags ? '<div class="gc-tags">' + tags + '</div>' : '') +
        '</div><div class="gc-foot"><span class="gc-by">' + esc(byline(g)) + '</span><span class="gc-go">' + go + '</span></div></div>' +
      '</a>';
  }

  function buildFan() {
    var box = document.getElementById('g-fan');
    var pick = FAN.map(function (id) { return games.filter(function (g) { return g.id === id; })[0]; }).filter(Boolean);
    box.innerHTML = pick.map(function (g) {
      return '<a class="fc" href="' + esc(g.url) + '" target="_blank" rel="noopener" data-umami-event="game-play" data-umami-event-game="' + esc(g.id) + '" data-umami-event-from="hero">' +
        '<img src="' + esc(g.cover) + '" alt="' + esc(g.title) + '" width="640" height="400"><b>' + esc(g.title) + '</b></a>';
    }).join('');
  }

  // 随便来一款：只在能玩的里面挑
  document.getElementById('g-random').addEventListener('click', function () {
    var pool = games.filter(function (g) { return g.status === 'online'; });
    if (!pool.length) return;
    var g = pool[Math.floor(Math.random() * pool.length)];
    track('game-play', { game: g.id, from: 'random' });
    show('去玩：' + g.title);
    if (g.own) location.href = g.url;
    else window.open(g.url, '_blank', 'noopener');
  });

  // 复制微信号（和主页一样）
  var toast = document.getElementById('toast'), timer = null;
  function show(text) {
    toast.textContent = text; toast.classList.add('show');
    clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } finally { document.body.removeChild(ta); }
    return Promise.resolve();
  }
  document.querySelectorAll('.copy-wx').forEach(function (el) {
    el.addEventListener('click', function () {
      copy(WX).then(function () { show('微信号已复制：' + WX + '，打开微信搜索添加'); }, function () { show('微信：' + WX); });
    });
  });
})();
