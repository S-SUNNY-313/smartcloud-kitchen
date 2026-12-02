(function () {
  "use strict";

  const CART_KEY = "sck_cart";
  const ORDERS_KEY = "sck_orders";
  const LATEST_ORDER_KEY = "sck_latest_order_id";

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

  function getCart() {
    return readJson(CART_KEY, {});
  }

  function saveCart(cart) {
    writeJson(CART_KEY, cart);
  }

  function clearCart() {
    writeJson(CART_KEY, {});
  }

  function updateItem(itemId, delta) {
    const cart = getCart();
    const nextQty = Math.max(0, Number(cart[itemId] || 0) + Number(delta || 0));
    if (nextQty === 0) {
      delete cart[itemId];
    } else {
      cart[itemId] = nextQty;
    }
    saveCart(cart);
    return cart;
  }

  function loadComboPreset() {
    const preset = {
      "com-suon-bi-cha": 1,
      "mi-cay-hai-san": 1,
      "tra-sua-o-long": 2
    };
    saveCart(preset);
    return preset;
  }

  function getMetrics() {
    const cart = getCart();
    const entries = [];
    const brandSet = new Set();
    let totalQty = 0;
    let subtotal = 0;
    let hasHot = false;
    let hasCold = false;

    window.SCKData.MENU_ITEMS.forEach(function (item) {
      const qty = Number(cart[item.id] || 0);
      if (qty > 0) {
        entries.push({ item: item, qty: qty });
        brandSet.add(item.brandId);
        totalQty += qty;
        subtotal += item.price * qty;
        if (item.zone === "hot") {
          hasHot = true;
        } else {
          hasCold = true;
        }
      }
    });

    const brandIds = Array.from(brandSet);
    const brandCount = brandIds.length;
    const traditionalShip = brandCount * window.SCKData.SHIPPING.perBrandTraditional;
    const unifiedShip = entries.length > 0 ? window.SCKData.SHIPPING.unifiedFee : 0;
    const savings = Math.max(0, traditionalShip - unifiedShip);

    return {
      entries: entries,
      brandIds: brandIds,
      brandCount: brandCount,
      totalQty: totalQty,
      subtotal: subtotal,
      traditionalShip: traditionalShip,
      unifiedShip: unifiedShip,
      savings: savings,
      total: subtotal + unifiedShip,
      hasHot: hasHot,
      hasCold: hasCold
    };
  }

  function getOrders() {
    window.SCKAuth.ensureSeeded();
    return readJson(ORDERS_KEY, []);
  }

  function saveOrders(orders) {
    writeJson(ORDERS_KEY, orders);
  }

  function getOrderById(orderId) {
    const orders = getOrders();
    return orders.find(function (o) {
      return o.id === orderId;
    }) || null;
  }

  function getLatestOrder() {
    const orders = getOrders();
    const latestId = localStorage.getItem(LATEST_ORDER_KEY);
    if (latestId) {
      const found = getOrderById(latestId);
      if (found) {
        return found;
      }
    }
    return orders.length > 0 ? orders[0] : null;
  }

  function getOrdersForUser(email) {
    const orders = getOrders();
    if (!email) {
      return orders;
    }
    return orders.filter(function (o) {
      return o.userEmail === email || o.userEmail === "guest";
    });
  }

  function formatNowLabel() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return "Hôm nay, " + hh + ":" + mm;
  }

  function createOrder(details) {
    const metrics = getMetrics();
    if (metrics.entries.length === 0) {
      return null;
    }

    const user = window.SCKAuth.getCurrentUser();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const orderId = "SCK-" + randomNum;

    const newOrder = {
      id: orderId,
      createdAt: formatNowLabel(),
      userEmail: user ? user.email : "guest",
      customerName: user ? user.name : "Khách đặt nhanh",
      address: String((details && details.address) || (user && user.address) || "470 Trần Đại Nghĩa, Ngũ Hành Sơn, Đà Nẵng").trim(),
      note: String((details && details.note) || "").trim(),
      items: metrics.entries.map(function (entry) {
        return {
          id: entry.item.id,
          brandId: entry.item.brandId,
          name: entry.item.name,
          price: entry.item.price,
          qty: entry.qty,
          zone: entry.item.zone
        };
      }),
      brandIds: metrics.brandIds,
      subtotal: metrics.subtotal,
      traditionalShip: metrics.traditionalShip,
      unifiedShip: metrics.unifiedShip,
      savings: metrics.savings,
      total: metrics.total,
      hotSlot: metrics.hasHot ? "H-02" : null,
      coldSlot: metrics.hasCold ? "C-02" : null,
      otp: otp,
      status: "Đang xử lý",
      pickedUp: false,
      pickupSeconds: null
    };

    const orders = getOrders();
    orders.unshift(newOrder);
    saveOrders(orders);
    localStorage.setItem(LATEST_ORDER_KEY, newOrder.id);
    clearCart();

    if (user) {
      const earned = Math.max(10, Math.round(newOrder.total / 2500));
      window.SCKAuth.addPoints(earned);
    }

    return newOrder;
  }

  function markOrderPickedUp(orderId, elapsedSeconds) {
    const orders = getOrders();
    const idx = orders.findIndex(function (o) {
      return o.id === orderId;
    });
    if (idx === -1) {
      return null;
    }
    orders[idx].pickedUp = true;
    orders[idx].status = "Đã giao tài xế";
    orders[idx].pickupSeconds = elapsedSeconds;
    saveOrders(orders);
    return orders[idx];
  }

  function setOrderReadyInLocker(orderId) {
    const orders = getOrders();
    const idx = orders.findIndex(function (o) {
      return o.id === orderId;
    });
    if (idx === -1) {
      return null;
    }
    if (!orders[idx].pickedUp) {
      orders[idx].status = "Sẵn sàng lấy tại tủ IoT";
      saveOrders(orders);
    }
    return orders[idx];
  }

  function refreshOrderOtp(orderId) {
    const orders = getOrders();
    const idx = orders.findIndex(function (o) {
      return o.id === orderId;
    });
    if (idx === -1) {
      return null;
    }
    const nextOtp = String(Math.floor(100000 + Math.random() * 900000));
    orders[idx].otp = nextOtp;
    saveOrders(orders);
    return orders[idx];
  }

  window.SCKCart = {
    getCart: getCart,
    saveCart: saveCart,
    clearCart: clearCart,
    updateItem: updateItem,
    loadComboPreset: loadComboPreset,
    getMetrics: getMetrics,
    getOrders: getOrders,
    getOrderById: getOrderById,
    getLatestOrder: getLatestOrder,
    getOrdersForUser: getOrdersForUser,
    createOrder: createOrder,
    markOrderPickedUp: markOrderPickedUp,
    setOrderReadyInLocker: setOrderReadyInLocker,
    refreshOrderOtp: refreshOrderOtp
  };
})();
