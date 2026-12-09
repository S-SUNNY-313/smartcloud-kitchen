(function () {
  "use strict";

  const USERS_KEY = "sck_users";
  const SESSION_KEY = "sck_session_email";
  const ORDERS_KEY = "sck_orders";

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      return;
    }
  }

  function ensureSeeded() {
    const users = readJson(USERS_KEY, []);
    const hasDemo = users.some(function (u) {
      return u.email === window.SCKData.DEMO_USER.email;
    });
    if (!hasDemo) {
      users.push(Object.assign({}, window.SCKData.DEMO_USER));
      writeJson(USERS_KEY, users);
    }

    const orders = readJson(ORDERS_KEY, null);
    if (!Array.isArray(orders) || orders.length === 0) {
      writeJson(ORDERS_KEY, window.SCKData.INITIAL_DEMO_ORDERS.slice());
      localStorage.setItem("sck_latest_order_id", window.SCKData.INITIAL_DEMO_ORDERS[0].id);
    }
  }

  function getUsers() {
    ensureSeeded();
    return readJson(USERS_KEY, []);
  }

  function saveUsers(users) {
    writeJson(USERS_KEY, users);
  }

  function getCurrentUser() {
    ensureSeeded();
    const email = localStorage.getItem(SESSION_KEY);
    if (!email) {
      return null;
    }
    const users = getUsers();
    return users.find(function (u) {
      return u.email === email;
    }) || null;
  }

  function login(identifier, password) {
    const cleanId = String(identifier || "").trim().toLowerCase();
    const cleanPass = String(password || "");
    if (!cleanId || !cleanPass) {
      return { ok: false, message: "Vui lòng nhập đầy đủ email hoặc số điện thoại và mật khẩu." };
    }
    const users = getUsers();
    const matched = users.find(function (u) {
      const emailMatch = u.email.toLowerCase() === cleanId;
      const phoneMatch = u.phone.replace(/\s+/g, "") === cleanId.replace(/\s+/g, "");
      return (emailMatch || phoneMatch) && u.password === cleanPass;
    });
    if (!matched) {
      return { ok: false, message: "Thông tin đăng nhập chưa chính xác. Hãy kiểm tra lại hoặc dùng Tài khoản Demo." };
    }
    localStorage.setItem(SESSION_KEY, matched.email);
    return { ok: true, user: matched };
  }

  function loginDemo() {
    ensureSeeded();
    localStorage.setItem(SESSION_KEY, window.SCKData.DEMO_USER.email);
    return { ok: true, user: getCurrentUser() };
  }

  function register(payload) {
    const name = String(payload.name || "").trim();
    const email = String(payload.email || "").trim().toLowerCase();
    const phone = String(payload.phone || "").trim();
    const address = String(payload.address || "").trim();
    const password = String(payload.password || "");

    if (!name || !email || !phone || !password) {
      return { ok: false, message: "Vui lòng điền đầy đủ họ tên, email, số điện thoại và mật khẩu." };
    }
    if (password.length < 4) {
      return { ok: false, message: "Mật khẩu cần tối thiểu 4 ký tự." };
    }

    const users = getUsers();
    const exists = users.some(function (u) {
      return u.email.toLowerCase() === email;
    });
    if (exists) {
      return { ok: false, message: "Email này đã tồn tại trên hệ thống. Vui lòng đăng nhập." };
    }

    const newUser = {
      id: "user-" + Date.now(),
      name: name,
      email: email,
      phone: phone,
      address: address || "Hải Châu, TP. Đà Nẵng",
      tier: "Thành viên Mới",
      points: 100,
      password: password
    };

    users.push(newUser);
    saveUsers(users);
    localStorage.setItem(SESSION_KEY, newUser.email);
    return { ok: true, user: newUser };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function updateProfile(updates) {
    const current = getCurrentUser();
    if (!current) {
      return null;
    }
    const users = getUsers();
    const idx = users.findIndex(function (u) {
      return u.email === current.email;
    });
    if (idx === -1) {
      return null;
    }
    users[idx] = Object.assign({}, users[idx], updates);
    saveUsers(users);
    return users[idx];
  }

  function addPoints(delta) {
    const current = getCurrentUser();
    if (!current) {
      return null;
    }
    const nextPoints = Math.max(0, Number(current.points || 0) + Number(delta || 0));
    const nextTier = nextPoints >= 450 ? "Thành viên Vàng" : nextPoints >= 200 ? "Thành viên Bạc" : "Thành viên Mới";
    return updateProfile({ points: nextPoints, tier: nextTier });
  }

  function requireAuth(redirectPage) {
    const user = getCurrentUser();
    if (!user) {
      const target = redirectPage ? "?next=" + encodeURIComponent(redirectPage) : "";
      window.location.replace("login.html" + target);
      return null;
    }
    return user;
  }

  window.SCKAuth = {
    ensureSeeded: ensureSeeded,
    getCurrentUser: getCurrentUser,
    login: login,
    loginDemo: loginDemo,
    register: register,
    logout: logout,
    updateProfile: updateProfile,
    addPoints: addPoints,
    requireAuth: requireAuth
  };
})();
