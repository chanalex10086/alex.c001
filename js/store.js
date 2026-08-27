// store.js — localStorage 持久层(用户/回答/评论/连续天数)
// 注意:本应用为纯前端演示,数据存于浏览器 localStorage,无后端。
// 密码以简单哈希存储——仅作演示,不可用于真实安全场景。

(function () {
  const KEY = {
    users: 'zhesi_users',
    session: 'zhesi_session',
    answers: 'zhesi_answers',
    comments: 'zhesi_comments',
    streak: 'zhesi_streak'
  };

  function read(k, fallback) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }
  function write(k, val) {
    localStorage.setItem(k, JSON.stringify(val));
  }

  // 简单字符串哈希(演示用,非加密)
  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) + h) + str.charCodeAt(i);
      h = h & 0xffffffff;
    }
    return 'h' + (h >>> 0).toString(16);
  }

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  const Store = {
    KEY, hash, todayStr,

    // ---------- 用户 ----------
    getUsers() { return read(KEY.users, {}); },
    registerUser(username, password, displayName) {
      const users = this.getUsers();
      if (users[username]) return { ok: false, error: '该用户名已存在' };
      if (username.length < 2) return { ok: false, error: '用户名至少 2 字符' };
      if (password.length < 4) return { ok: false, error: '密码至少 4 字符' };
      users[username] = {
        username,
        displayName: (displayName || username).trim().slice(0, 20),
        pass: hash(password),
        createdAt: Date.now()
      };
      write(KEY.users, users);
      return { ok: true, user: users[username] };
    },
    loginUser(username, password) {
      const users = this.getUsers();
      const u = users[username];
      if (!u || u.pass !== hash(password)) return { ok: false, error: '用户名或密码错误' };
      return { ok: true, user: u };
    },

    // ---------- 会话 ----------
    setSession(username) { write(KEY.session, username); },
    clearSession() { localStorage.removeItem(KEY.session); },
    getSession() { return read(KEY.session, null); },
    getCurrentUser() {
      const name = this.getSession();
      if (!name) return null;
      return this.getUsers()[name] || null;
    },

    // ---------- 回答 ----------
    getAnswers() { return read(KEY.answers, []); },
    getAnswersByQuestion(qid) {
      return this.getAnswers().filter(a => a.qid === qid)
        .sort((a, b) => b.createdAt - a.createdAt);
    },
    getAnswersByUser(username) {
      return this.getAnswers().filter(a => a.username === username)
        .sort((a, b) => b.createdAt - a.createdAt);
    },
    getAnswer(id) { return this.getAnswers().find(a => a.id === id) || null; },
    addAnswer({ qid, username, displayName, body, lensId, tradition }) {
      const bodyTrim = (body || '').trim();
      if (bodyTrim.length < 2) return { ok: false, error: '回答至少 2 字' };
      if (bodyTrim.length > 2000) return { ok: false, error: '回答不超过 2000 字' };
      const a = {
        id: 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        qid, username, displayName, body: bodyTrim,
        lensId: lensId || 'own', tradition,
        createdAt: Date.now(),
        likes: []
      };
      const all = this.getAnswers();
      all.push(a);
      write(KEY.answers, all);
      this.bumpStreak(username);
      return { ok: true, answer: a };
    },
    deleteAnswer(id, username) {
      const a = this.getAnswer(id);
      if (!a || a.username !== username) return { ok: false };
      write(KEY.answers, this.getAnswers().filter(x => x.id !== id));
      const c = read(KEY.comments, {});
      delete c[id];
      write(KEY.comments, c);
      return { ok: true };
    },
    toggleLike(id, username) {
      const all = this.getAnswers();
      const a = all.find(x => x.id === id);
      if (!a) return { ok: false };
      const i = a.likes.indexOf(username);
      if (i >= 0) a.likes.splice(i, 1); else a.likes.push(username);
      write(KEY.answers, all);
      return { ok: true, liked: i < 0, count: a.likes.length };
    },

    // ---------- 评论 ----------
    getComments(answerId) { return read(KEY.comments, {})[answerId] || []; },
    addComment(answerId, { username, displayName, body }) {
      const bodyTrim = (body || '').trim();
      if (bodyTrim.length < 1) return { ok: false, error: '评论不能为空' };
      if (bodyTrim.length > 500) return { ok: false, error: '评论不超过 500 字' };
      const c = read(KEY.comments, {});
      c[answerId] = c[answerId] || [];
      c[answerId].push({
        id: 'c' + Date.now().toString(36),
        username, displayName, body: bodyTrim,
        createdAt: Date.now()
      });
      write(KEY.comments, c);
      return { ok: true };
    },
    deleteComment(answerId, commentId, username) {
      const c = read(KEY.comments, {});
      if (!c[answerId]) return { ok: false };
      const before = c[answerId].length;
      c[answerId] = c[answerId].filter(x => !(x.id === commentId && x.username === username));
      write(KEY.comments, c);
      return { ok: c[answerId].length < before };
    },

    // ---------- 连续天数 ----------
    getStreak(username) {
      const s = read(KEY.streak, {});
      return s[username] || { count: 0, lastDate: null };
    },
    bumpStreak(username) {
      const s = read(KEY.streak, {});
      const today = todayStr();
      const cur = s[username] || { count: 0, lastDate: null };
      if (cur.lastDate === today) {
        // 今日已答过,不增
      } else {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        if (cur.lastDate === yesterday) cur.count += 1;
        else cur.count = 1;
        cur.lastDate = today;
      }
      s[username] = cur;
      write(KEY.streak, s);
      return cur;
    },

    // ---------- 种子数据:首次运行注入示范回答与评论 ----------
    seedIfEmpty() {
      // 演示账号 sophia / 1234
      const users = this.getUsers();
      if (!users.sophia) {
        users.sophia = {
          username: 'sophia', displayName: '索菲娅',
          pass: hash('1234'), createdAt: Date.now() - 86400000 * 30
        };
        write(KEY.users, users);
      }
      if (this.getAnswers().length > 0) return;
      const now = Date.now();
      const seed = [
        { id: 'seed1', qid: 'w01', username: '__sophia', displayName: '索菲娅', body: '审视的不是宏大的选择,而是早上对着镜子那一秒的迟疑——我在演"自己",还是在做"自己"?', lensId: 'existential', tradition: 'W', createdAt: now - 86400000 * 3, likes: ['__li'] },
        { id: 'seed2', qid: 'w01', username: '__li', displayName: '李·听', body: '能控制的:我的回应。不能控制的:他人的评价。于是今日的怒气,落了一半。', lensId: 'stoic', tradition: 'W', createdAt: now - 86400000 * 2, likes: ['__sophia', '__chen'] },
        { id: 'seed3', qid: 'e03', username: '__chen', displayName: '陈·静', body: '己所不欲,勿施于人。今天把加班的焦虑转给了孩子——这一施,正是我所不愿承受之重。', lensId: 'confucian', tradition: 'E', createdAt: now - 86400000, likes: ['__sophia'] }
      ];
      write(KEY.answers, seed);
      write(KEY.comments, {
        seed1: [{ id: 'sc1', username: '__chen', displayName: '陈·静', body: '"演自己"这个说法太准了。但或许,演得久了,也就成了真。', createdAt: now - 86400000 * 2 + 3600000 }],
        seed2: [{ id: 'sc2', username: '__sophia', displayName: '索菲娅', body: '落了一半的怒气,已是哲思的回响。', createdAt: now - 86400000 + 7200000 }]
      });
      // 示范用户的连续天数(仅展示用,不计入真实账号)
      write(KEY.streak, {
        __sophia: { count: 7, lastDate: todayStr() },
        __li: { count: 3, lastDate: new Date(Date.now() - 86400000).toISOString().slice(0, 10) }
      });
    }
  };

  Store.seedIfEmpty();
  window.Store = Store;
})();
