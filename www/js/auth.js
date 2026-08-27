// auth.js — 注册 / 登录 / 会话(基于 store.js)
(function () {
  const Auth = {
    currentUser() { return Store.getCurrentUser(); },
    isAuthed() { return !!Store.getSession(); },

    register(username, password, displayName) {
      const r = Store.registerUser(username, password, displayName);
      if (!r.ok) return r;
      Store.setSession(username);
      return { ok: true, user: r.user };
    },
    login(username, password) {
      const r = Store.loginUser(username, password);
      if (!r.ok) return r;
      Store.setSession(username);
      return { ok: true, user: r.user };
    },
    logout() { Store.clearSession(); }
  };
  window.Auth = Auth;
})();
