// app.js — 路由 + 每日一问 + 作答 + 评论 + 社区
(function () {
  const app = document.getElementById('app');
  const nav = document.getElementById('nav');

  // ---------- 工具 ----------
  function escape(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }
  function timeAgo(ts) {
    const d = Math.floor((Date.now() - ts) / 1000);
    if (d < 60) return '刚刚';
    if (d < 3600) return Math.floor(d / 60) + ' 分钟前';
    if (d < 86400) return Math.floor(d / 3600) + ' 小时前';
    if (d < 86400 * 7) return Math.floor(d / 86400) + ' 天前';
    return new Date(ts).toLocaleDateString('zh-CN');
  }
  function lensInfo(id) {
    return PHILOSOPHY.lenses.find(l => l.id === id) || PHILOSOPHY.lenses[PHILOSOPHY.lenses.length - 1];
  }
  function traditionLabel(t) { return t === 'W' ? '西方' : t === 'E' ? '东方' : '综合'; }
  function traditionClass(t) { return t === 'W' ? 'west' : t === 'E' ? 'east' : 'mix'; }

  // ---------- 导航 ----------
  function renderNav() {
    const u = Auth.currentUser();
    const links = [
      { href: '#/today', label: '今日之问' },
      { href: '#/community', label: '思辨场' }
    ];
    let html = '';
    for (const l of links) html += `<a href="${l.href}" class="nav-link">${l.label}</a>`;
    if (u) {
      html += `<a href="#/mine" class="nav-link">我的回答</a>`;
      html += `<span class="nav-user"><span class="avatar">${escape((u.displayName||u.username).slice(0,1))}</span>${escape(u.displayName || u.username)}</span>`;
      html += `<button class="btn-ghost" data-act="logout">登出</button>`;
    } else {
      html += `<a href="#/login" class="nav-link">登录</a>`;
      html += `<a href="#/register" class="btn-primary nav-cta">注册</a>`;
    }
    nav.innerHTML = html;
  }

  // ---------- 视图:今日之问 ----------
  function viewToday() {
    const q = PHILOSOPHY.getToday();
    const u = Auth.currentUser();
    const answers = Store.getAnswersByQuestion(q.id).filter(a => a.username !== '__sophia' && a.username !== '__li' && a.username !== '__chen' || true).slice(0, 20);

    let html = `
      <section class="hero">
        <div class="hero-date">${new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</div>
        <div class="hero-tradition ${traditionClass(q.tradition)}">${traditionLabel(q.tradition)} · ${escape(q.school)}</div>
        <h1 class="hero-q">「${escape(q.q)}」</h1>
        <div class="hero-philosopher">—— ${escape(q.philosopher)}</div>
        <p class="hero-hint">${escape(q.hint)}</p>
      </section>`;

    if (!u) {
      html += `
      <section class="cta-card">
        <p>哲思需有"我"。登录后即可作答,加入思辨。</p>
        <a href="#/login" class="btn-primary">登录作答</a>
        <a href="#/register" class="btn-ghost">注册账号</a>
      </section>`;
    } else {
      html += renderAnswerForm(q);
    }

    html += `<section class="block"><h2 class="block-title">今日思辨 · ${answers.length}</h2>`;
    if (answers.length === 0) html += `<p class="empty">尚无回答。成为今日第一位思辨者。</p>`;
    else html += answers.map(renderAnswerCard).join('');
    html += `</section>`;

    app.innerHTML = html;
  }

  function renderAnswerForm(q) {
    const u = Auth.currentUser();
    const already = Store.getAnswersByQuestion(q.id).find(a => a.username === u.username);
    const lenses = PHILOSOPHY.lenses;
    let lensOpts = lenses.map(l =>
      `<label class="lens-opt"><input type="radio" name="lens" value="${l.id}" ${l.id === 'own' ? 'checked' : ''}><span class="lens-tag ${traditionClass(l.tradition)}">${escape(l.label)}</span></label>`
    ).join('');
    let html = `
      <section class="answer-form" id="answerFormWrap">
        <div class="form-row">
          <label class="form-label">以何种思想之镜作答?</label>
          <div class="lens-row">${lensOpts}</div>
        </div>
        <textarea id="answerBody" class="answer-textarea" rows="6" maxlength="2000" placeholder="写下你的思辨……(2–2000 字)"></textarea>
        <div class="form-foot">
          <span class="char-count"><span id="charNow">0</span> / 2000</span>
          <button class="btn-primary" data-act="submit-answer" data-qid="${q.id}">提交作答</button>
        </div>
        <div id="answerMsg" class="form-msg"></div>
      </section>`;
    if (already) {
      html = `<div class="hint-banner">你今日已作答,可再写一则新的思辨,或前往<a href="#/mine">我的回答</a>查看。</div>` + html;
    }
    return html;
  }

  // ---------- 单条回答卡片(含评论) ----------
  function renderAnswerCard(a) {
    const lens = lensInfo(a.lensId);
    const me = Auth.currentUser();
    const liked = me && a.likes.includes(me.username);
    const comments = Store.getComments(a.id);
    let cmts = comments.map(c => `
      <div class="comment">
        <span class="c-author">${escape(c.displayName)}</span>
        <span class="c-body">${escape(c.body)}</span>
        ${me && c.username === me.username ? `<button class="btn-text danger" data-act="del-comment" data-aid="${a.id}" data-cid="${c.id}">删除</button>` : ''}
        <span class="c-time">${timeAgo(c.createdAt)}</span>
      </div>`).join('');
    let html = `
      <article class="answer-card" id="ac-${a.id}">
        <div class="ac-head">
          <span class="avatar">${escape((a.displayName || a.username).slice(0, 1))}</span>
          <span class="ac-author">${escape(a.displayName || a.username)}</span>
          <span class="lens-tag ${traditionClass(lens.tradition)}">${escape(lens.label)}</span>
          ${me && a.username === me.username ? `<button class="btn-text danger" data-act="del-answer" data-aid="${a.id}">删除</button>` : ''}
          <span class="ac-time">${timeAgo(a.createdAt)}</span>
        </div>
        <p class="ac-body">${escape(a.body)}</p>
        <div class="ac-foot">
          <button class="btn-text ${liked ? 'liked' : ''}" data-act="like" data-aid="${a.id}">♥ ${a.likes.length}</button>
          <button class="btn-text" data-act="toggle-comment" data-aid="${a.id}">评论 ${comments.length}</button>
        </div>
        <div class="comment-wrap" id="cw-${a.id}" hidden>
          <div class="comment-list">${cmts || '<p class="empty sm">尚无评论</p>'}</div>
          ${me ? `
          <div class="comment-form">
            <input type="text" class="comment-input" id="ci-${a.id}" maxlength="500" placeholder="加入思辨……">
            <button class="btn-primary sm" data-act="add-comment" data-aid="${a.id}">发送</button>
          </div>` : `<p class="empty sm"><a href="#/login">登录</a>后可评论</p>`}
        </div>
      </article>`;
    return html;
  }

  // ---------- 视图:思辨场(全部回答) ----------
  function viewCommunity() {
    const all = Store.getAnswers().slice().sort((a, b) => b.createdAt - a.createdAt).slice(0, 60);
    const tags = PHILOSOPHY.questions;
    let html = `<section class="block">
      <h1 class="page-title">思辨场</h1>
      <p class="page-sub">汇集众人之思。点击回答下方"评论"加入讨论。</p>`;
    // 语种/学派筛选
    const traditions = [
      { t: 'all', label: '全部' },
      { t: 'W', label: '西方' },
      { t: 'E', label: '东方' }
    ];
    html += `<div class="filter-row">`;
    traditions.forEach(t => html += `<button class="chip ${t.t === 'all' ? 'active' : ''}" data-act="filter" data-tradition="${t.t}">${t.label}</button>`);
    html += `</div><div id="answerList">`;
    if (all.length === 0) html += `<p class="empty">思辨场尚空。从<a href="#/today">今日之问</a>开始。</p>`;
    else html += all.map(renderAnswerCard).join('');
    html += `</div></section>`;
    app.innerHTML = html;
  }

  // ---------- 视图:我的回答 ----------
  function viewMine() {
    const u = Auth.currentUser();
    if (!u) { location.hash = '#/login'; return; }
    const mine = Store.getAnswersByUser(u.username);
    const streak = Store.getStreak(u.username);
    let html = `
      <section class="block">
        <h1 class="page-title">${escape(u.displayName || u.username)} 的思辨</h1>
        <div class="stats">
          <div class="stat"><div class="stat-num">${mine.length}</div><div class="stat-label">作答</div></div>
          <div class="stat"><div class="stat-num">${streak.count}</div><div class="stat-label">连续天数</div></div>
          <div class="stat"><div class="stat-num">${mine.reduce((s, a) => s + a.likes.length, 0)}</div><div class="stat-label">获赞</div></div>
        </div>
        <h2 class="block-title">我的回答</h2>`;
    if (mine.length === 0) html += `<p class="empty">你尚未作答。前往<a href="#/today">今日之问</a>写下第一则思辨。</p>`;
    else html += mine.map(renderAnswerCard).join('');
    html += `</section>`;
    app.innerHTML = html;
  }

  // ---------- 视图:登录 ----------
  function viewLogin(msg) {
    app.innerHTML = `
      <section class="auth-card">
        <h1 class="page-title">登录</h1>
        ${msg ? `<div class="form-msg error">${escape(msg)}</div>` : ''}
        <form id="loginForm" class="form">
          <label class="field"><span>用户名</span><input name="username" required autocomplete="username"></label>
          <label class="field"><span>密码</span><input name="password" type="password" required autocomplete="current-password"></label>
          <button class="btn-primary" type="submit">登录</button>
          <p class="form-foot-link">还没有账号?<a href="#/register">注册</a></p>
          <p class="demo-account">演示账号:sophia / 1234</p>
        </form>
      </section>`;
  }
  function viewRegister(msg) {
    app.innerHTML = `
      <section class="auth-card">
        <h1 class="page-title">注册</h1>
        ${msg ? `<div class="form-msg error">${escape(msg)}</div>` : ''}
        <form id="registerForm" class="form">
          <label class="field"><span>用户名</span><input name="username" required minlength="2" autocomplete="username"></label>
          <label class="field"><span>昵称(可选)</span><input name="displayName" maxlength="20"></label>
          <label class="field"><span>密码</span><input name="password" type="password" required minlength="4" autocomplete="new-password"></label>
          <button class="btn-primary" type="submit">注册并登录</button>
          <p class="form-foot-link">已有账号?<a href="#/login">登录</a></p>
        </form>
      </section>`;
  }

  // ---------- 路由 ----------
  function router() {
    const hash = location.hash.replace(/^#/, '') || '/today';
    const [path, param] = hash.split('/').filter(Boolean); // e.g. ['answer','w01']
    renderNav();
    switch (path) {
      case 'today': viewToday(); break;
      case 'community': viewCommunity(); break;
      case 'mine': viewMine(); break;
      case 'login': viewLogin(); break;
      case 'register': viewRegister(); break;
      default: viewToday();
    }
    window.scrollTo(0, 0);
  }

  // ---------- 事件 ----------
  app.addEventListener('submit', (e) => {
    const form = e.target;
    if (form.id === 'loginForm') {
      e.preventDefault();
      const d = new FormData(form);
      const r = Auth.login((d.get('username') || '').trim(), d.get('password') || '');
      if (!r.ok) return viewLogin(r.error);
      location.hash = '#/today';
    } else if (form.id === 'registerForm') {
      e.preventDefault();
      const d = new FormData(form);
      const r = Auth.register(
        (d.get('username') || '').trim(),
        d.get('password') || '',
        (d.get('displayName') || '').trim()
      );
      if (!r.ok) return viewRegister(r.error);
      location.hash = '#/today';
    }
  });

  app.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const aid = btn.dataset.aid;
    const me = Auth.currentUser();

    if (act === 'logout') { Auth.logout(); location.hash = '#/today'; return; }

    if (act === 'submit-answer') {
      const qid = btn.dataset.qid;
      const body = document.getElementById('answerBody');
      const lensEl = document.querySelector('input[name="lens"]:checked');
      const q = PHILOSOPHY.questions.find(x => x.id === qid);
      if (!me) { location.hash = '#/login'; return; }
      const r = Store.addAnswer({
        qid, username: me.username, displayName: me.displayName,
        body: body.value, lensId: lensEl ? lensEl.value : 'own', tradition: q.tradition
      });
      const msg = document.getElementById('answerMsg');
      if (!r.ok) { if (msg) { msg.textContent = r.error; msg.className = 'form-msg error'; } return; }
      body.value = '';
      const cn = document.getElementById('charNow'); if (cn) cn.textContent = '0';
      if (msg) { msg.textContent = '已记下你的思辨。'; msg.className = 'form-msg ok'; }
      // 局部刷新今日思辨列表
      const list = document.querySelector('.block .answer-card');
      const section = document.querySelector('.block');
      const answers = Store.getAnswersByQuestion(qid);
      // 重建今日思辨区(简单起见整页重渲)
      setTimeout(() => viewToday(), 350);
      return;
    }

    if (act === 'like') {
      if (!me) { location.hash = '#/login'; return; }
      Store.toggleLike(aid, me.username);
      rerenderCurrent();
      return;
    }
    if (act === 'del-answer') {
      if (!me) return;
      if (!confirm('删除这则回答?评论也会一并删除。')) return;
      Store.deleteAnswer(aid, me.username);
      rerenderCurrent();
      return;
    }
    if (act === 'toggle-comment') {
      const cw = document.getElementById('cw-' + aid);
      if (cw) cw.hidden = !cw.hidden;
      return;
    }
    if (act === 'add-comment') {
      const input = document.getElementById('ci-' + aid);
      if (!me) { location.hash = '#/login'; return; }
      const r = Store.addComment(aid, { username: me.username, displayName: me.displayName, body: input.value });
      if (!r.ok) { alert(r.error); return; }
      input.value = '';
      rerenderCurrent();
      // 保持评论区展开
      setTimeout(() => { const cw = document.getElementById('cw-' + aid); if (cw) cw.hidden = false; }, 0);
      return;
    }
    if (act === 'del-comment') {
      const cid = btn.dataset.cid;
      if (!me) return;
      Store.deleteComment(aid, cid, me.username);
      rerenderCurrent();
      setTimeout(() => { const cw = document.getElementById('cw-' + aid); if (cw) cw.hidden = false; }, 0);
      return;
    }
    if (act === 'filter') {
      const t = btn.dataset.tradition;
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const all = Store.getAnswers().slice().sort((a, b) => b.createdAt - a.createdAt);
      const filtered = t === 'all' ? all : all.filter(a => {
        const q = PHILOSOPHY.questions.find(x => x.id === a.qid);
        return q && q.tradition === t;
      });
      const list = document.getElementById('answerList');
      list.innerHTML = filtered.length ? filtered.map(renderAnswerCard).join('') : '<p class="empty">该传统下尚无回答。</p>';
      return;
    }
  });

  // 字符计数
  app.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'answerBody') {
      const cn = document.getElementById('charNow');
      if (cn) cn.textContent = String(e.target.value.length);
    }
    if (e.target && e.target.id && e.target.id.indexOf('ci-') === 0) {
      // 回车提交评论
    }
  });
  // 评论框回车发送
  app.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target && e.target.id && e.target.id.indexOf('ci-') === 0) {
      e.preventDefault();
      const aid = e.target.id.slice(3);
      const sendBtn = document.querySelector(`[data-act="add-comment"][data-aid="${aid}"]`);
      if (sendBtn) sendBtn.click();
    }
  });

  function rerenderCurrent() {
    const path = (location.hash.replace(/^#/, '') || '/today').split('/')[1] || 'today';
    switch (path) {
      case 'today': viewToday(); break;
      case 'community': viewCommunity(); break;
      case 'mine': viewMine(); break;
      default: viewToday();
    }
  }

  window.addEventListener('hashchange', router);
  router();
})();
