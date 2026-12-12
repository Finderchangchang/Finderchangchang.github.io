// 中英切换 + 复制微信号
(function () {
  var WX = 'jskjkf007';

  // 英文版：照中文的调子重写，不是逐字翻译
  var EN = {
    'meta.title': 'Jiege · AI Field Notes — A stepping stone for your long road',
    'brand': 'Jiege · AI Field Notes',
    'nav.home': 'Home', 'nav.works': 'Work', 'nav.games': 'Games', 'nav.arena': 'Arena', 'nav.talks': 'Talks', 'nav.help': 'Hire me', 'nav.wx': 'WeChat', 'nav.learn': 'Learn',
    'hl.pill': 'New · AI basics course (in Chinese) →',
    'hero.eyebrow': 'Jiege · AI Field Notes',
    'hero.h1': 'Let me be the step.<br>You go the distance.',
    'hero.lead': 'Thirteen years of code, eight years leading teams. Now AI is my crew, and every detour I took becomes a step for you.',
    'hero.t1': 'Tools', 'hero.t1s': 'Pick the right ones',
    'hero.t2': 'Workflow', 'hero.t2s': 'Set it up right',
    'hero.t3': 'Pitfalls', 'hero.t3s': 'Skip the ones I hit',
    'hero.cta1': 'Talk on WeChat', 'hero.cta2': 'Play a mini game',
    'p.name': 'Jiege', 'p.role': '13 yrs coding · 8 yrs leading projects',
    'p.l1': 'GitHub stars · Jev Chat Assistant', 'p.l2': 'AI field notes', 'p.l3': 'X: @jev_chat',
    's.u1': 'yrs', 's.l1': 'writing code', 's.u2': 'yrs', 's.l2': 'leading projects', 's.l3': 'GitHub stars · Jev', 's.u4': '', 's.l4': 'AI field notes',
    'road.mark': 'The Road So Far',
    'road.h2': 'One step ahead, scouting the road for you',
    'road.p1': 'Thirteen years writing code. Eight years leading projects.',
    'road.p2': 'Then I changed how I work: I set the direction, write the rules and review the results, while a crew of AIs does the writing.',
    'road.p3': 'I hit the pitfalls first, and every one of them goes into my field notes.',
    'road.quote': 'A stepping stone for your long road.',
    'day.title': 'One day\u0027s work', 'day.sub': 'Sep 21, 2026 · Jev Chat Assistant',
    'day.a': 'The idea', 'day.b': 'First commit', 'day.c': 'First post on X',
    'day.note': 'Within three days, five releases: v1.0 → v1.4.',
    'built.mark': 'What I\u0027ve Built', 'built.h2': 'What I\u0027ve built',
    'jev.tag': 'Flagship', 'jev.name': 'Jev Chat Assistant',
    'jev.tagline': 'Read them first. Then reply.',
    'jev.desc': 'A conversation co-pilot on your phone. It reads between the lines, drafts three replies, and fills one in with a tap. Works with QQ, X DMs and Feishu.',
    'jev.stars': 'GitHub stars · four apps combined', 'jev.android': 'Android',
    'jev.asof': 'Star counts as of 2026-10-05.', 'jev.site': 'Website chatjevs.com',
    'brew.tag': 'Second build', 'brew.name': 'BrewReel',
    'brew.tagline': 'Great promo reels, even with low-cost models.',
    'brew.desc': 'One product brief, one command, one vertical promo video.',
    'brew.site': 'Website brewreel.com',
    'gb.tag': 'Talk · 2026.11.29', 'gb.name': 'Grok Bot as Store Manager',
    'gb.tagline': 'Run the store without being there.',
    'gb.desc': 'A 5-minute lightning talk at the Grok Bot conference: I wired a friend\u0027s internet cafe data into Grok Bot, so it sends a daily report and keeps watch on what the owner cares about.',
    'gb.view': 'View the slides', 'gb.pdf': 'Download PDF',
    'wa.tag': 'Mini game · 2026.12', 'wa.name': 'Word Arena',
    'wa.tagline': 'Vocabulary practice, turned into a fight.',
    'wa.desc': 'Answer a word right and your hero strikes; three in a row fires the ultimate. Play two-player on one screen, or solo against the computer and through 50 levels. Runs in the browser, no download, no sign-up.',
    'bd.tag': '3D reconstruction · 2026.12', 'bd.name': 'Baoding, 1894',
    'bd.tagline': 'Back in 1894 Baoding, could you still find your way home?',
    'bd.desc': 'Qing-dynasty Baoding rebuilt in meters with AI: distances taken from a late-Qing 1:5000 map, positions checked against the Baoding prefecture gazetteer. 6,904 houses and 30 places to visit. Fly freely, orbit, or let it tour for you; switch between day, sunset and night, and compare with the original map.',
    'bd.fine': 'Best on a computer; phones work too. Inspired by @tanglele0318\'s 3D Hangzhou walkthrough on X. Historical map: Baoding city map held by the Institute for Research in Humanities, Kyoto University.',
    'bd.play': 'Walk in', 'bd.inspo': 'Inspiration',
    'tf.tag': 'Mini game · 2026.12', 'tf.name': 'Tidefall',
    'tf.tagline': '5v5, three lanes, push the towers. Right in the browser.',
    'tf.desc': 'Pick one of five heroes and push towers with four AI teammates; a match lasts six minutes at most. Every skill is unlocked from the start, no grinding, just fight. Works on phones in landscape too.',
    'tf.fine': 'The web version is you against the computer. To play with friends, download the LAN pack, host a room on one computer and join on the same Wi-Fi, up to 10 players.',
    'tf.play': 'Start a match', 'tf.lan': 'Download LAN pack',
    'wa.play': 'Play now', 'wa.src': 'v1 source', 'wa.zone': 'Arena hub · fan remixes →',
    'ar.tag': 'Word Arena · hub', 'ar.v1': 'Play v1', 'ar.note': 'v1 is open source (a single web page). Take it and make your own version.',
    'ar.mods': 'Fan remixes', 'ar.modsLead': 'People have taken Word Arena and made their own versions. Each link opens the remixer\u0027s own site.',
    'ar.inviteT': 'Made your own version?', 'ar.inviteP': 'Japanese, Korean, exam words, medical terms, anything goes. Send Jiege the link and it goes up here with your name on it.',
    'ar.inviteBtn': 'Copy WeChat ID',
    'ar.legal': 'Remixes belong to their makers. We only link to them. If you\u0027d rather not be listed, message jskjkf007 on WeChat or @jev_chat on X and it comes down.',
    'hg.tag': 'Mini games · growing', 'hg.title': 'Weird little browser games. Tap and play.',
    'hg.sub': 'No download, no sign-up.', 'hg.sub2': 'so far, and counting.',
    'hg.random': 'Surprise me', 'hg.all': 'See all →',
    'gi.h2': 'Jiege\u0027s mini game shelf', 'gi.p': 'I\u0027m Jiege. I share weird little browser games people make on X, keep the good ones here, and made Word Arena myself.',
    'gi.x': 'Follow on X', 'gi.wx': 'WeChat', 'gi.fab': 'Play a random one',
    'tk.h2': 'Talks', 'tk.lead': 'Talks from conferences and live streams, as slides you can flip through or download.',
    'help.mark': 'How I Can Help', 'help.h2': 'What you can hand to me',
    'c.tag': 'Main', 'c.title': 'AI Consulting',
    'c.lead': 'You want to use AI but don\u0027t know where to start, or you\u0027ve hit a pitfall and want a shorter road.',
    'c.k1': 'Tools', 'c.v1': 'Claude Code, Codex, DeepSeek: what to pick and how to combine them',
    'c.k2': 'Workflow', 'c.v2': 'Take one repetitive task off your plate and hand it to AI',
    'c.k3': 'Pitfalls', 'c.v3': 'The ones I\u0027ve hit, you won\u0027t have to',
    'c.form': 'Online 1:1 · or ask during my live streams', 'c.price': 'Pricing: message me', 'c.cta': 'Book on WeChat',
    'o.title': 'Collaboration', 'o.lead': 'Bring AI into your team\u0027s real work, or build open source together.',
    'o.k1': 'Rollout', 'o.v1': 'From plan to production',
    'o.k2': 'Custom', 'o.v2': 'Tools built around your workflow',
    'o.k3': 'Together', 'o.v3': 'Build it and ship it together',
    'o.price': 'Quoted per project', 'o.cta': 'Message me',
    'talk.mark': 'Let\u0027s Talk', 'talk.h2': 'The steps are laid. Come on up.',
    'ct.wx': 'WeChat', 'ct.qr': 'WeChat QR', 'ct.todo': 'coming soon', 'ct.copy': 'Copy',
    'ct.note': 'Please mention why you\u0027re reaching out',
    'ct.mp': 'WeChat Official Account', 'ct.mpnote': 'Pitfall notes · AI work rules · open source you can install',
    'ct.else': 'Elsewhere', 'ct.jev': 'Jev website', 'ct.brew': 'BrewReel website',
    'foot.copy': '© 2026 Jiege · AI Field Notes'
  };
  var TOAST = {
    zh: '微信号已复制：' + WX + '，打开微信搜索添加',
    en: 'WeChat ID copied: ' + WX + '. Search it in WeChat.'
  };

  // 记下页面上的中文原文，切回中文时用
  var ZH = {};
  document.querySelectorAll('[data-i18n]').forEach(function (el) { ZH[el.getAttribute('data-i18n')] = el.textContent; });
  document.querySelectorAll('[data-i18n-html]').forEach(function (el) { ZH[el.getAttribute('data-i18n-html')] = el.innerHTML; });

  var current = 'zh';
  function apply(lang) {
    var dict = lang === 'en' ? EN : ZH;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (dict[k] !== undefined) el.textContent = dict[k];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-html');
      if (dict[k] !== undefined) el.innerHTML = dict[k];
    });
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.body.classList.toggle('is-en', lang === 'en');
    document.getElementById('lang').textContent = lang === 'en' ? '中文' : 'EN';
    current = lang;
    try { localStorage.setItem('lang', lang); } catch (e) {}
  }

  // 语言优先级：网址 ?lang= → 上次选择 → 浏览器语言
  var q = new URLSearchParams(location.search).get('lang');
  var saved = null; try { saved = localStorage.getItem('lang'); } catch (e) {}
  var initial = q || saved || ((navigator.language || 'zh').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en');
  if (initial === 'en') apply('en');
  document.getElementById('lang').addEventListener('click', function () { apply(current === 'en' ? 'zh' : 'en'); });

  // 复制微信号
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
      copy(WX).then(function () { show(TOAST[current]); }, function () { show('WeChat: ' + WX); });
    });
  });

  // 首页 Tab：网址里的 #home / #works / #games / #arena / #talks / #help 决定显示哪一块。
  // 老链接里的 #built、#talk、#g-recommend 这类锚点，会先切到它所在的 Tab 再滚过去。
  var TABS = ['home', 'works', 'games', 'arena', 'talks', 'help'];
  var panels = {};
  TABS.forEach(function (t) { panels[t] = document.getElementById('tab-' + t); });
  if (!panels.home) return;
  var tabLinks = document.querySelectorAll('.site-links a[data-tab]');
  function route() {
    var key = decodeURIComponent(location.hash.replace(/^#/, '')).split(/[&?\/]/)[0];
    var tab = TABS.indexOf(key) !== -1 ? key : null, target = null;
    if (!tab && key) {
      target = document.getElementById(key);
      var p = target && target.closest('.tab-panel');
      if (p) tab = p.id.replace('tab-', ''); else target = null;
    }
    tab = tab || 'home';
    TABS.forEach(function (t) { panels[t].classList.toggle('on', t === tab); });
    tabLinks.forEach(function (a) {
      var on = a.getAttribute('data-tab') === tab;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }
  window.addEventListener('hashchange', route);
  // 已经在这个 Tab 上再点一次：回到顶上
  tabLinks.forEach(function (a) {
    a.addEventListener('click', function () {
      if (a.getAttribute('href') === location.hash) window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  route();
})();
