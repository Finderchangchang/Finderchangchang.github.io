// 杰哥的 AI 小白课（/learn/）
// 课文在 lessons.json，由 ai-sijiao-demo/tools/export-learn.py 从课程正本导出，别直接改 JSON。
// 右边的「问杰哥」第一期不接大模型：在浏览器里按课文找答案（照搬 ai-sijiao-demo 的双字匹配）。
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var track = function (n, d) { try { if (window.umami) window.umami.track(n, d); } catch (e) {} };

  var D = null, L = {}, ORDER = [], CH = {}, cur = { type: 'home', id: '' };

  // ---------- 本地进度：只存在浏览器里，不登录 ----------
  var KEY = 'jiegex.learn.v1';
  var S = { seen: {}, done: {}, chdone: {}, last: '' };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) S = Object.assign(S, saved); } catch (e) {}
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  // ---------- 提示条和复制 ----------
  var toastEl = $('#toast'), toastT = null;
  function toast(t) { toastEl.textContent = t; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2400); }
  function copy(text, done) {
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done, function () { toast('复制没成功，长按文字手动复制'); }); return; }
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } finally { document.body.removeChild(ta); } done();
  }

  // ---------- 文字匹配（双字切分 + 命中率），阈值沿用 demo ----------
  var TH = 0.3;
  var STOP = new Set(['怎么', '什么', '一个', '这个', '那个', '是不', '不是', '可以', '我们', '你们', '就是', '的话', '能不', '不能', '有没', '没有', '一下', '如何', '我的', '你的', '为什', '么办', '怎么办']);
  function grams(s) {
    var g = new Set(), low = String(s).toLowerCase();
    (low.match(/[a-z0-9]+/g) || []).forEach(function (w) { if (w !== 'ai' && w.length > 1) g.add(w); });
    (low.match(/[一-龥]+/g) || []).forEach(function (run) {
      if (run.length === 1) { if (!STOP.has(run)) g.add(run); return; }
      for (var i = 0; i < run.length - 1; i++) { var b = run.slice(i, i + 2); if (!STOP.has(b)) g.add(b); }
    });
    return g;
  }
  var strip = function (h) { return String(h || '').replace(/<[^>]+>/g, ' '); };
  function score(q, l) {
    var qg = grams(q); if (!qg.size) return 0;
    var hp = 0, hs = 0;
    qg.forEach(function (x) { if (l._p.has(x)) hp++; else if (l._s.has(x)) hs++; });
    return hp / qg.size * 0.85 + Math.min(hs / qg.size * 0.3, 0.2);
  }
  // 还没上线的章节：问到这些词，告诉他在哪一章、还在写
  var SOON_KW = {
    '3': ['规矩', 'skill', '技能', '记不住', '忘了', '提示词', '指令', '记忆', '每次都要', '新对话', '重复交代'],
    '4': ['验收', '瞎说', '瞎编', '胡说', '编造', '核对', '准确', '事实', '幻觉', '靠谱'],
    'A': ['token', 'api', '密钥', '模型', '智能体', 'agent', '多个ai', '指挥别的', '哪个ai', '哪个好']
  };

  // ---------- 加载课文 ----------
  fetch('lessons.json?v=20261210a').then(function (r) { return r.json(); }).then(function (data) {
    D = data;
    D.chapters.forEach(function (c) { CH[c.id] = c; });
    D.lessons.forEach(function (l) {
      L[l.id] = l;
      l._p = grams([l.title, l.symptom, l.lead].concat(l.asks).join('，'));
      l._s = grams([].concat(l.why, [l.act, strip(l.how)]).join('，'));
    });
    D.chapters.forEach(function (c) { (c.lessons || []).forEach(function (id) { ORDER.push(id); }); });
    renderToc();
    route();
    hello();
  }).catch(function () {
    $('#reader').innerHTML = '<div class="lx-in"><p>课文没加载出来，刷新一下试试。</p></div>';
  });

  // ---------- 路由：#  首页；#ch-1 某一章；#1-3 某一节 ----------
  function route() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (/^ch-/.test(h) && CH[h.slice(3)]) cur = { type: 'ch', id: h.slice(3) };
    else if (L[h]) cur = { type: 'lesson', id: h };
    else cur = { type: 'home', id: '' };
    if (cur.type === 'lesson') {
      S.seen[cur.id] = 1; S.last = cur.id; save();
      track('learn-open', { lesson: cur.id });
    }
    renderReader();
    renderToc();
    renderCtx();
    closeAll();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  // ---------- 左栏目录 ----------
  function renderToc() {
    if (!D) return;
    var h = '<div class="toc-h">杰哥的 AI 小白课</div>';
    h += '<a class="toc-home' + (cur.type === 'home' ? ' on' : '') + '" href="#">课程首页</a>';
    D.chapters.forEach(function (c) {
      if (c.soon) { h += '<div class="toc-ch soon"><span class="toc-chh">' + esc(c.full) + '</span><em>准备中</em></div>'; return; }
      h += '<div class="toc-ch"><a class="toc-chh' + (cur.type === 'ch' && cur.id === c.id ? ' on' : '') + '" href="#ch-' + c.id + '">' + esc(c.full) + (S.chdone[c.id] ? '<i class="ok" title="这一章学会了">✓</i>' : '') + '</a>';
      c.lessons.forEach(function (id) {
        var l = L[id], on = cur.type === 'lesson' && cur.id === id;
        h += '<a class="toc-it' + (on ? ' on' : '') + (S.seen[id] ? ' seen' : '') + (S.done[id] ? ' done' : '') + '" href="#' + id + '"' + (on ? ' aria-current="page"' : '') + '><span class="dot"></span><span class="no">' + l.no + '</span><span class="t">' + esc(l.title) + '</span></a>';
      });
      h += '</div>';
    });
    $('#toc').innerHTML = h;
    var on = $('#toc .toc-it.on');
    if (on && on.scrollIntoView && window.innerWidth > 860) on.scrollIntoView({ block: 'nearest' });
  }

  // ---------- 中间正文 ----------
  function renderReader() {
    var r = $('#reader'), html;
    if (cur.type === 'lesson') html = lessonHTML(L[cur.id]);
    else if (cur.type === 'ch') html = chapterHTML(CH[cur.id]);
    else html = homeHTML();
    r.innerHTML = '<div class="lx-in">' + html + '</div>';
    $('#mTitle').textContent = cur.type === 'lesson' ? L[cur.id].no + ' ' + L[cur.id].title : cur.type === 'ch' ? CH[cur.id].full : '杰哥的 AI 小白课';
    $('#askBarT').textContent = cur.type === 'lesson' ? '这节没看懂？问杰哥' : '不知道从哪学？直接问杰哥';
    document.title = (cur.type === 'lesson' ? L[cur.id].no + ' ' + L[cur.id].title + ' · ' : cur.type === 'ch' ? CH[cur.id].full + ' · ' : '') + '杰哥的 AI 小白课';
  }

  function homeHTML() {
    var n = ORDER.length, last = S.last && L[S.last];
    var h = '<div class="hm">';
    h += '<span class="hm-eyebrow">AI 小白课 · 第一期 ' + n + ' 节</span>';
    h += '<h1 class="hm-h1">AI 用不出结果？<br>跟杰哥一节一节学</h1>';
    h += '<p class="hm-lead">给用 AI 聊过几句、但用不出结果的人。每节 5 分钟，只讲一件事，学完马上拿你手上的活练。豆包、DeepSeek、Kimi、ChatGPT 都能跟着学。</p>';
    h += '<div class="hm-cta"><a class="btn btn-primary" href="#0-1">从第一节开始</a><button class="btn btn-ghost" type="button" data-open-chat>直接问杰哥</button></div>';
    if (last) h += '<a class="hm-last" href="#' + last.id + '">接着上次看：' + last.no + ' ' + esc(last.title) + ' →</a>';
    h += '</div><div class="hm-chs">';
    D.chapters.forEach(function (c) {
      if (c.id === '0') return;
      if (c.soon) { h += '<div class="hm-ch soon"><div class="hm-chn">' + esc(c.full) + '<em>准备中</em></div><p>' + esc(c.goal || '') + '</p></div>'; return; }
      var seen = c.lessons.filter(function (id) { return S.seen[id]; }).length;
      h += '<a class="hm-ch" href="#ch-' + c.id + '"><div class="hm-chn">' + esc(c.full) + (S.chdone[c.id] ? '<i class="ok">✓ 学会了</i>' : '') + '</div><p><b>学会的标准：</b>' + esc(c.standard) + '</p><span class="hm-chm">' + c.lessons.length + ' 节' + (seen ? ' · 看过 ' + seen + ' 节' : '') + '</span></a>';
    });
    h += '</div><p class="hm-fine">不打卡，不发证书，不承诺你能靠 AI 赚钱。看过哪节、做到了哪节，只存在你自己的浏览器里。</p>';
    return h;
  }

  function chapterHTML(c) {
    var h = '<div class="crumb"><a href="#">小白课</a> / ' + esc(c.full) + '</div>';
    h += '<h1 class="ls-title">' + esc(c.full) + '</h1>';
    if (c.soon) return h + '<div class="blk"><p>这一章还在写。' + esc(c.goal || '') + '</p><p>想第一时间看到，关注公众号「杰哥的AI踩坑日记」。</p></div>';
    if (c.standard) h += '<div class="std"><b>学会的标准</b>' + esc(c.standard) + '</div>';
    h += '<div class="ch-list">' + c.lessons.map(function (id) {
      var l = L[id];
      return '<a class="ch-row' + (S.done[id] ? ' done' : '') + '" href="#' + id + '"><span class="no">' + l.no + '</span><span class="t">' + esc(l.title) + (l.brain ? '<em>讲原理</em>' : '') + '</span><span class="st">' + (S.done[id] ? '✓ 做到了' : S.seen[id] ? '看过' : '') + '</span></a>';
    }).join('') + '</div>';
    if (c.check) h += checkHTML(c);
    return h;
  }

  function checkHTML(c) {
    return '<section class="blk check"><h3>' + esc(c.full) + ' · 学会了吗</h3><p class="std-s">学会的标准：' + esc(c.standard) + '</p><ol>' + c.check.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      '<button class="btn ' + (S.chdone[c.id] ? 'btn-ghost' : 'btn-primary') + ' chdone" type="button" data-ch="' + c.id + '">' + (S.chdone[c.id] ? '✓ 这一章学会了（点一下取消）' : '这一章我学会了') + '</button></section>';
  }

  function lessonHTML(l) {
    var c = CH[l.ch], i = ORDER.indexOf(l.id), prev = L[ORDER[i - 1]], next = L[ORDER[i + 1]];
    var h = '<div class="crumb"><a href="#">小白课</a> / ' + (l.ch === '0' ? '开篇' : '<a href="#ch-' + c.id + '">' + esc(c.full) + '</a>') + '</div>';
    h += '<h1 class="ls-title"><span class="ls-no">' + l.no + '</span>' + esc(l.title) + '</h1>';
    h += '<div class="ls-meta"><span>约 5 分钟</span>' + (l.brain ? '<span class="brain">讲原理</span>' : '') + (l.quote ? '<span>有杰哥原话</span>' : '') + '</div>';
    if (l.lead) h += '<p class="ls-lead">' + esc(l.lead) + '</p>';
    if (l.symptom) h += '<section class="blk sym"><h3>你是不是遇到了这个？</h3><p>' + esc(l.symptom) + '</p></section>';
    if (l.quote) h += '<section class="blk quote"><div class="q-head"><span class="seal small">杰<br>哥</span><b>杰哥说</b><small>直播原话</small></div><blockquote>' + esc(l.quote) + '</blockquote></section>';
    if (l.why && l.why.length) h += '<section class="blk why"><h3>为什么</h3>' + l.why.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</section>';
    if (l.analogy) h += '<section class="blk ana"><h3>打个比方</h3><p>' + esc(l.analogy) + '</p></section>';
    if (l.how) h += '<section class="blk how" id="how"><h3>' + (l.id === '0-1' ? '怎么学' : '怎么做') + '</h3>' + l.how + '</section>';
    if (l.tool) h += '<p class="tool">🔧 ' + esc(l.tool) + '</p>';
    if (l.act) h += '<section class="blk act"><h3>马上动手</h3><p>' + esc(l.act) + '</p><button class="btn ' + (S.done[l.id] ? 'btn-ghost' : 'btn-primary') + ' done-btn" type="button" data-done="' + l.id + '">' + (S.done[l.id] ? '✓ 做到了（点一下取消）' : '我做到了') + '</button></section>';
    if (l.asks && l.asks.length) h += '<section class="blk asks"><h3>别人还这么问</h3><div class="chips">' + l.asks.map(function (a) { return '<button type="button" class="chip" data-ask="' + esc(a) + '">' + esc(a) + '</button>'; }).join('') + '</div><p class="asks-tip">点一下，右边帮你找答案。</p></section>';
    if (c && c.check && c.lessons[c.lessons.length - 1] === l.id) h += checkHTML(c);
    h += '<nav class="pager">';
    h += prev ? '<a class="pg prev" href="#' + prev.id + '"><small>上一节</small>' + prev.no + ' ' + esc(prev.title) + '</a>' : '<a class="pg prev" href="#"><small>回到</small>课程首页</a>';
    if (next) h += '<a class="pg next" href="#' + next.id + '"><small>下一节</small>' + next.no + ' ' + esc(next.title) + '</a>';
    else h += '<span class="pg next off"><small>下一章</small>第三章 立规矩 · 还在写，关注公众号「杰哥的AI踩坑日记」</span>';
    h += '</nav>';
    return h;
  }

  // ---------- 右栏：问杰哥 ----------
  var msgs = $('#msgs');
  function add(who, html) {
    var d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = html;
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d;
  }
  function hello() {
    add('bot', '<div class="bubble"><p>用你自己的话问就行，比如「它改完更乱了怎么办」。</p><p>我会告诉你哪一节讲过这件事。课里还没讲的，我记下来，杰哥会补。</p></div>');
  }
  function renderCtx() {
    var l = cur.type === 'lesson' && L[cur.id];
    $('#ctx').innerHTML = l ? '正在看：<b>' + l.no + ' ' + esc(l.title) + '</b>' : '';
    var list = l && l.asks.length ? l.asks.slice(0, 3) : ['AI 写的东西为什么都很水', '它把我满意的地方也改了', '我审美很一般', '它编了我没说过的内容'];
    $('#sugs').innerHTML = list.map(function (a) { return '<button type="button" class="chip" data-ask="' + esc(a) + '">' + esc(a) + '</button>'; }).join('');
  }

  var SMALL = /^(你好|您好|hi|hello|嗨|在吗|在不在|哈喽|谢谢|多谢|thanks?)[!！。.~～]*$/i;
  function ask(q, from) {
    q = String(q || '').trim();
    if (!q || !D) return;
    add('me', '<div class="bubble">' + esc(q) + '</div>');
    $('#q').value = '';
    if (SMALL.test(q)) {
      add('bot', '<div class="bubble"><p>' + (/谢/.test(q) ? '不客气，有卡住的地方随时问。' : '你好。哪里卡住了，用一句话说说，比如「它总是改不到点上」。') + '</p></div>');
      return;
    }
    if (grams(q).size < 2) {
      add('bot', '<div class="bubble"><p>多说几个字吧，比如「它改完更乱了怎么办」。</p></div>');
      return;
    }
    var ranked = ORDER.map(function (id) {
      var l = L[id];
      return { l: l, s: score(q, l) + (cur.type === 'lesson' && cur.id === id ? 0.06 : 0) };
    }).sort(function (a, b) { return b.s - a.s; });
    var top = ranked[0];
    if (top && top.s >= TH) {
      var l = top.l, here = cur.type === 'lesson' && cur.id === l.id;
      var h = '<div class="bubble">';
      h += here ? '<p>就是你正在看的这一节：<b>' + l.no + ' ' + esc(l.title) + '</b>。</p>' : '<p>这个在 <b>' + l.no + ' ' + esc(l.title) + '</b> 讲过。</p>';
      if (l.quote) h += '<p class="b-quote"><b>杰哥说：</b>「' + esc(l.quote) + '」</p>';
      else {
        // 没有原话：挑「为什么」里最后一句正经话（跳过括号里的旁注）
        var w = (l.why || []).filter(function (x) { return !/^[（(]/.test(x); }).pop();
        if (w) h += '<p class="b-why">' + esc(w) + '</p>';
      }
      if (l.act) h += '<p><b>马上动手：</b>' + esc(l.act) + '</p>';
      h += '<div class="b-acts">' + (here ? (l.how ? '<button type="button" class="b-go" data-goto="how">跳到「怎么做」</button>' : '') : '<a class="b-go" href="#' + l.id + '">打开这一节 →</a>');
      var second = ranked[1];
      if (second && second.s >= TH && second.s > top.s - 0.15) h += '<a class="b-also" href="#' + second.l.id + '">也看看：' + second.l.no + ' ' + esc(second.l.title) + '</a>';
      h += '</div></div>';
      add('bot', h);
      track('learn-ask', { from: from, at: cur.id || 'home', hit: l.id });
      return;
    }
    var low = q.toLowerCase(), soon = null;
    Object.keys(SOON_KW).some(function (k) { if (SOON_KW[k].some(function (w) { return low.indexOf(w) !== -1; })) { soon = k; return true; } return false; });
    if (soon) {
      add('bot', '<div class="bubble"><p>这个会在 <b>' + esc(CH[soon].full) + '</b> 里讲，这一章还在写。</p><p>已经记下你问了这个，杰哥会优先补。急的话，点右上角「加微信」直接问杰哥。</p></div>');
      track('learn-ask', { from: from, at: cur.id || 'home', hit: 'soon-' + soon });
      track('learn-gap', { q: q.slice(0, 100), at: cur.id || 'home', soon: soon });
      return;
    }
    add('bot', '<div class="bubble"><p>课里还没讲到这个。已经记下了，杰哥会补。</p><p>急的话，点右上角「加微信」直接问杰哥；或者换个说法再问一次。</p></div>');
    track('learn-ask', { from: from, at: cur.id || 'home', hit: 'none' });
    track('learn-gap', { q: q.slice(0, 100), at: cur.id || 'home' });
  }

  // ---------- 抽屉：手机目录、平板和手机的问答面板 ----------
  function closeAll() { document.body.classList.remove('toc-open', 'chat-open'); }
  function openChat(focus) {
    document.body.classList.remove('toc-open');
    document.body.classList.add('chat-open');
    if (focus) setTimeout(function () { $('#q').focus(); }, 260);
  }
  $('#tocBtn').addEventListener('click', function () { document.body.classList.remove('chat-open'); document.body.classList.toggle('toc-open'); });
  $('#askBar').addEventListener('click', function () { openChat(false); });
  $('#chatClose').addEventListener('click', closeAll);
  $('#scrim').addEventListener('click', closeAll);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  $('#askForm').addEventListener('submit', function (e) { e.preventDefault(); ask($('#q').value, 'input'); });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-ask],[data-done],[data-ch],[data-open-chat],[data-goto],.cp,.copy-wx,#toc a,.b-go,.b-also');
    if (!t) return;
    if (t.matches('[data-ask]')) {
      var inChat = !!t.closest('#chat');
      if (!inChat && window.innerWidth < 1200) openChat(false);
      ask(t.getAttribute('data-ask'), inChat ? 'chip' : 'lesson');
    } else if (t.matches('[data-done]')) {
      var id = t.getAttribute('data-done');
      if (S.done[id]) delete S.done[id]; else { S.done[id] = 1; track('learn-done', { lesson: id }); toast('记下了。下一节接着练。'); }
      save(); renderReader(); renderToc();
    } else if (t.matches('[data-ch]')) {
      var cid = t.getAttribute('data-ch');
      if (S.chdone[cid]) delete S.chdone[cid]; else { S.chdone[cid] = 1; track('learn-done', { chapter: cid }); toast('这一章点亮了 ✓'); }
      save(); renderReader(); renderToc();
    } else if (t.matches('[data-open-chat]')) {
      if (window.innerWidth < 1200) openChat(true); else $('#q').focus();
    } else if (t.matches('[data-goto]')) {
      var el = document.getElementById(t.getAttribute('data-goto'));
      closeAll();
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (t.matches('.cp')) {
      copy(t.getAttribute('data-copy'), function () { toast('已复制，粘给 AI 试试'); });
      track('learn-copy', { at: cur.id || 'home' });
    } else if (t.matches('.copy-wx')) {
      var WX = t.getAttribute('data-wx');
      copy(WX, function () { toast('微信号已复制：' + WX + '，打开微信搜索添加'); });
    } else if (t.matches('.b-go,.b-also,#toc a')) {
      closeAll();
    }
  });
})();
