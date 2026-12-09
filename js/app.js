(function () {
  "use strict";

  const LOCK_DURATION_SECONDS = 30;

  function showToast(message, type) {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    const kind = type || "info";
    toast.className = "toast toast-" + kind;

    const icon = kind === "success" ? "✓" : kind === "error" ? "!" : "i";
    toast.innerHTML =
      '<span class="toast-icon">' + icon + "</span>" +
      '<span class="toast-msg"></span>';
    toast.querySelector(".toast-msg").textContent = message;

    container.appendChild(toast);

    setTimeout(function () {
      toast.classList.add("is-hiding");
      setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 260);
    }, 3200);
  }

  function syncHeaderState() {
    const badge = document.getElementById("headerCartBadge");
    if (badge) {
      const metrics = window.SCKCart.getMetrics();
      badge.textContent = String(metrics.totalQty);
      badge.classList.toggle("has-items", metrics.totalQty > 0);
    }

    const authArea = document.getElementById("headerAuthArea");
    if (authArea) {
      const user = window.SCKAuth.getCurrentUser();
      if (user) {
        const parts = user.name.trim().split(/\s+/);
        const initials = (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
        authArea.innerHTML =
          '<a href="account.html" class="user-pill">' +
          '<span class="user-avatar">' + initials + "</span>" +
          '<span class="user-pill-name"></span>' +
          "</a>";
        authArea.querySelector(".user-pill-name").textContent = user.name;
      } else {
        authArea.innerHTML = '<a href="login.html" class="btn-header-login">Đăng nhập</a>';
      }
    }
  }

  function initHeader() {
    syncHeaderState();
    const toggle = document.getElementById("navToggle");
    const navLinks = document.getElementById("navLinks");
    if (toggle && navLinks) {
      toggle.addEventListener("click", function () {
        const isOpen = navLinks.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
    }
  }

  function hashSeed(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function drawFinderPattern(grid, row, col) {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[row + r][col + c] = isBorder || isCenter ? 1 : 0;
      }
    }
    for (let i = -1; i <= 7; i += 1) {
      const coords = [
        [row - 1, col + i],
        [row + 7, col + i],
        [row + i, col - 1],
        [row + i, col + 7]
      ];
      coords.forEach(function (pair) {
        const rr = pair[0];
        const cc = pair[1];
        if (rr >= 0 && rr < grid.length && cc >= 0 && cc < grid.length) {
          grid[rr][cc] = 0;
        }
      });
    }
  }

  function isReservedModule(size, r, c) {
    if ((r <= 7 && c <= 7) || (r <= 7 && c >= size - 8) || (r >= size - 8 && c <= 7)) {
      return true;
    }
    if (r === 6 || c === 6) {
      return true;
    }
    if (r >= size - 9 && r <= size - 5 && c >= size - 9 && c <= size - 5) {
      return true;
    }
    return false;
  }

  function drawQrCode(canvas, payload) {
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    const size = 25;
    const quiet = 2;
    const totalModules = size + quiet * 2;
    const cell = Math.floor(canvas.width / totalModules);
    const offset = Math.floor((canvas.width - cell * totalModules) / 2);

    const grid = Array.from({ length: size }, function () {
      return Array(size).fill(0);
    });

    drawFinderPattern(grid, 0, 0);
    drawFinderPattern(grid, 0, size - 7);
    drawFinderPattern(grid, size - 7, 0);

    for (let i = 8; i < size - 8; i += 1) {
      grid[6][i] = i % 2 === 0 ? 1 : 0;
      grid[i][6] = i % 2 === 0 ? 1 : 0;
    }

    const alignStart = size - 9;
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        const isEdge = r === 0 || r === 4 || c === 0 || c === 4;
        const isDot = r === 2 && c === 2;
        grid[alignStart + r][alignStart + c] = isEdge || isDot ? 1 : 0;
      }
    }

    let seed = hashSeed(payload);
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!isReservedModule(size, r, c)) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          grid[r][c] = (seed >>> 29) & 1;
        }
      }
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#0f172a";
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (grid[r][c] === 1) {
          ctx.fillRect(
            offset + (c + quiet) * cell,
            offset + (r + quiet) * cell,
            cell,
            cell
          );
        }
      }
    }
  }

  function initHomePage() {
    const grid = document.getElementById("homeBrandGrid");
    if (!grid) {
      return;
    }

    grid.innerHTML = "";
    window.SCKData.BRANDS.forEach(function (brand) {
      const card = document.createElement("a");
      card.href = "menu.html?brand=" + encodeURIComponent(brand.id);
      card.className = "brand-card";

      card.innerHTML =
        '<div class="brand-thumb">' +
        '<img src="' + brand.image + '" alt="' + brand.name + '" loading="lazy">' +
        '<span class="brand-zone-tag">' + brand.tempZone + "</span>" +
        "</div>" +
        '<div class="brand-body">' +
        '<div class="brand-meta-row">' +
        '<span class="brand-chip ' + brand.badgeClass + '">' + brand.code + "</span>" +
        '<span class="brand-rating">★ ' + brand.rating + "</span>" +
        "</div>" +
        '<h3 class="brand-name">' + brand.name + "</h3>" +
        '<p class="brand-spec">' + brand.specialty + "</p>" +
        '<div class="brand-foot">' +
        "<span>" + brand.prepTime + "</span>" +
        '<span class="brand-link">Đặt món →</span>' +
        "</div>" +
        "</div>";

      const img = card.querySelector("img");
      window.SCKData.attachImageFallback(img, brand.fallbackImage);
      grid.appendChild(card);
    });
  }

  function initMenuPage() {
    const menuGrid = document.getElementById("menuGrid");
    const brandTabs = document.getElementById("brandFilterTabs");
    const searchInput = document.getElementById("menuSearchInput");
    const quickComboBtn = document.getElementById("quickComboBtn");
    const clearCartBtn = document.getElementById("clearCartBtn");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const addressInput = document.getElementById("deliveryAddressInput");
    const noteInput = document.getElementById("orderNoteInput");

    if (!menuGrid) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const initialBrand = params.get("brand");
    let activeBrand = window.SCKData.BRANDS.some(function (b) {
      return b.id === initialBrand;
    })
      ? initialBrand
      : "all";
    let searchTerm = "";

    const user = window.SCKAuth.getCurrentUser();
    if (user && addressInput && !addressInput.value) {
      addressInput.value = user.address;
    }

    function renderBrandTabs() {
      if (!brandTabs) {
        return;
      }
      brandTabs.innerHTML = "";
      const allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "filter-tab" + (activeBrand === "all" ? " active" : "");
      allBtn.dataset.brand = "all";
      allBtn.textContent = "Tất cả quán (" + window.SCKData.BRANDS.length + ")";
      brandTabs.appendChild(allBtn);

      window.SCKData.BRANDS.forEach(function (brand) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "filter-tab" + (activeBrand === brand.id ? " active" : "");
        btn.dataset.brand = brand.id;
        btn.textContent = brand.name;
        brandTabs.appendChild(btn);
      });
    }

    function renderMenuGrid() {
      const cart = window.SCKCart.getCart();
      const keyword = searchTerm.trim().toLowerCase();

      const filtered = window.SCKData.MENU_ITEMS.filter(function (item) {
        const matchBrand = activeBrand === "all" || item.brandId === activeBrand;
        if (!matchBrand) {
          return false;
        }
        if (!keyword) {
          return true;
        }
        const brand = window.SCKData.getBrandById(item.brandId);
        return (
          item.name.toLowerCase().includes(keyword) ||
          item.desc.toLowerCase().includes(keyword) ||
          brand.name.toLowerCase().includes(keyword)
        );
      });

      menuGrid.innerHTML = "";

      if (filtered.length === 0) {
        menuGrid.innerHTML =
          '<div class="empty-search">' +
          "<strong>Không tìm thấy món phù hợp</strong>" +
          "<p>Hãy thử từ khóa khác hoặc chọn “Tất cả quán”.</p>" +
          "</div>";
        return;
      }

      filtered.forEach(function (item) {
        const brand = window.SCKData.getBrandById(item.brandId);
        const qty = Number(cart[item.id] || 0);
        const card = document.createElement("article");
        card.className = "dish-card" + (qty > 0 ? " in-cart" : "");
        const zoneLabel = item.zone === "hot" ? "Giữ nóng 60°C" : "Ngăn mát 4°C";
        const zoneClass = item.zone === "hot" ? "zone-hot" : "zone-cold";

        card.innerHTML =
          '<div class="dish-img-wrap">' +
          '<img src="' + item.image + '" alt="' + item.name + '" loading="lazy">' +
          '<span class="dish-zone-pill ' + zoneClass + '">' + zoneLabel + "</span>" +
          "</div>" +
          '<div class="dish-content">' +
          '<span class="dish-brand-label ' + brand.badgeClass + '">' + brand.name + "</span>" +
          '<h3 class="dish-title">' + item.name + "</h3>" +
          '<p class="dish-desc">' + item.desc + "</p>" +
          '<div class="dish-bottom">' +
          '<span class="dish-price">' + window.SCKData.formatVnd(item.price) + "</span>" +
          '<div class="qty-controls">' +
          (qty > 0
            ? '<button type="button" class="qty-btn" data-action="dec" data-id="' + item.id + '" aria-label="Giảm số lượng">−</button>' +
              '<span class="qty-count">' + qty + "</span>"
            : "") +
          '<button type="button" class="qty-btn qty-plus" data-action="inc" data-id="' + item.id + '" aria-label="Thêm món vào giỏ">+</button>' +
          "</div>" +
          "</div>" +
          "</div>";

        const img = card.querySelector("img");
        window.SCKData.attachImageFallback(img, item.fallbackImage);
        menuGrid.appendChild(card);
      });
    }

    function renderCartPanel() {
      const metrics = window.SCKCart.getMetrics();
      const brandBadge = document.getElementById("cartBrandCount");
      const cartHint = document.getElementById("cartBundleHint");
      const cartList = document.getElementById("cartGroupedList");
      const subtotalEl = document.getElementById("cartSubtotal");
      const oldShipEl = document.getElementById("cartOldShip");
      const unifiedShipEl = document.getElementById("cartUnifiedShip");
      const savingsBannerEl = document.getElementById("cartSavingsBanner");
      const totalEl = document.getElementById("cartTotal");

      if (brandBadge) {
        brandBadge.textContent = metrics.brandCount + " quán";
        brandBadge.classList.toggle("is-multi", metrics.brandCount >= 2);
      }

      if (cartHint) {
        if (metrics.brandCount >= 2) {
          cartHint.className = "bundle-hint is-active";
          cartHint.innerHTML =
            "Đơn gộp <strong>" + metrics.brandCount + " thương hiệu</strong> — Chỉ tính duy nhất <strong>1 lần phí giao hàng 15.000đ</strong>!";
        } else if (metrics.brandCount === 1) {
          cartHint.className = "bundle-hint";
          cartHint.innerHTML =
            "Thêm món từ <strong>1 quán khác</strong> trong cụm bếp để tiết kiệm thêm phí giao hàng.";
        } else {
          cartHint.className = "bundle-hint";
          cartHint.innerHTML =
            "Chọn món từ 2–4 quán khác nhau để gộp chung 1 giỏ hàng và 1 lần phí ship.";
        }
      }

      if (cartList) {
        if (metrics.entries.length === 0) {
          cartList.innerHTML =
            '<div class="cart-empty-box">' +
            "<p>Giỏ hàng đang trống</p>" +
            "<span>Chọn món ở bên trái hoặc bấm <strong>Combo Gợi Ý 3 Quán</strong>.</span>" +
            "</div>";
        } else {
          cartList.innerHTML = "";
          metrics.brandIds.forEach(function (bid) {
            const brand = window.SCKData.getBrandById(bid);
            const group = document.createElement("div");
            group.className = "cart-brand-group";

            const head = document.createElement("div");
            head.className = "cart-brand-head";
            head.innerHTML =
              '<span class="brand-chip ' + brand.badgeClass + '">' + brand.code + "</span>" +
              "<strong>" + brand.name + "</strong>";
            group.appendChild(head);

            metrics.entries
              .filter(function (entry) {
                return entry.item.brandId === bid;
              })
              .forEach(function (entry) {
                const row = document.createElement("div");
                row.className = "cart-line";
                row.innerHTML =
                  '<span class="cart-line-name">' + entry.item.name + "</span>" +
                  '<div class="cart-line-right">' +
                  '<button type="button" class="mini-qty-btn" data-cart-dec="' + entry.item.id + '">−</button>' +
                  "<span>" + entry.qty + "</span>" +
                  '<button type="button" class="mini-qty-btn" data-cart-inc="' + entry.item.id + '">+</button>' +
                  '<strong class="cart-line-price">' + window.SCKData.formatVnd(entry.item.price * entry.qty) + "</strong>" +
                  "</div>";
                group.appendChild(row);
              });

            cartList.appendChild(group);
          });
        }
      }

      if (subtotalEl) {
        subtotalEl.textContent = window.SCKData.formatVnd(metrics.subtotal);
      }
      if (oldShipEl) {
        oldShipEl.textContent = window.SCKData.formatVnd(metrics.traditionalShip);
      }
      if (unifiedShipEl) {
        unifiedShipEl.textContent = window.SCKData.formatVnd(metrics.unifiedShip);
      }
      if (totalEl) {
        totalEl.textContent = window.SCKData.formatVnd(metrics.total);
      }

      if (savingsBannerEl) {
        if (metrics.savings > 0) {
          savingsBannerEl.className = "savings-callout has-savings";
          savingsBannerEl.textContent =
            "Bạn tiết kiệm được " + window.SCKData.formatVnd(metrics.savings) + " tiền ship khi gộp " + metrics.brandCount + " quán!";
        } else {
          savingsBannerEl.className = "savings-callout";
          savingsBannerEl.textContent =
            "Phí giao hàng đồng giá 15.000đ cho tối đa 4 quán cùng đơn";
        }
      }

      if (checkoutBtn) {
        checkoutBtn.disabled = metrics.entries.length === 0;
      }

      syncHeaderState();
    }

    if (brandTabs) {
      brandTabs.addEventListener("click", function (event) {
        const tab = event.target.closest(".filter-tab");
        if (!tab) {
          return;
        }
        activeBrand = tab.dataset.brand;
        renderBrandTabs();
        renderMenuGrid();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        searchTerm = searchInput.value;
        renderMenuGrid();
      });
    }

    menuGrid.addEventListener("click", function (event) {
      const btn = event.target.closest(".qty-btn");
      if (!btn) {
        return;
      }
      const id = btn.dataset.id;
      const delta = btn.dataset.action === "inc" ? 1 : -1;
      window.SCKCart.updateItem(id, delta);
      renderMenuGrid();
      renderCartPanel();
      if (delta > 0) {
        const item = window.SCKData.getMenuItemById(id);
        if (item) {
          showToast("Đã thêm “" + item.name + "” vào giỏ hàng gộp", "success");
        }
      }
    });

    const cartListEl = document.getElementById("cartGroupedList");
    if (cartListEl) {
      cartListEl.addEventListener("click", function (event) {
        const decBtn = event.target.closest("[data-cart-dec]");
        const incBtn = event.target.closest("[data-cart-inc]");
        if (decBtn) {
          window.SCKCart.updateItem(decBtn.dataset.cartDec, -1);
          renderMenuGrid();
          renderCartPanel();
        } else if (incBtn) {
          window.SCKCart.updateItem(incBtn.dataset.cartInc, 1);
          renderMenuGrid();
          renderCartPanel();
        }
      });
    }

    if (quickComboBtn) {
      quickComboBtn.addEventListener("click", function () {
        window.SCKCart.loadComboPreset();
        renderMenuGrid();
        renderCartPanel();
        showToast("Đã chọn Combo 3 quán (Cơm tấm + Mì cay + Trà sữa) • Tiết kiệm 39.000đ ship!", "success");
      });
    }

    if (clearCartBtn) {
      clearCartBtn.addEventListener("click", function () {
        window.SCKCart.clearCart();
        renderMenuGrid();
        renderCartPanel();
        showToast("Đã xóa toàn bộ món trong giỏ hàng", "info");
      });
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", function () {
        const address = addressInput ? addressInput.value.trim() : "";
        if (!address) {
          showToast("Vui lòng nhập địa chỉ giao hàng trước khi đặt đơn.", "error");
          if (addressInput) {
            addressInput.focus();
          }
          return;
        }
        const order = window.SCKCart.createOrder({
          address: address,
          note: noteInput ? noteInput.value.trim() : ""
        });
        if (!order) {
          return;
        }
        showToast("Đặt đơn #" + order.id + " thành công! Đang chuyển sang Tủ IoT Smart Locker...", "success");
        setTimeout(function () {
          window.location.href = "locker.html?order=" + encodeURIComponent(order.id);
        }, 700);
      });
    }

    renderBrandTabs();
    renderMenuGrid();
    renderCartPanel();
  }

  function initLockerPage() {
    const orderSelect = document.getElementById("lockerOrderSelect");
    const orderCodeEl = document.getElementById("lockerOrderCode");
    const orderMetaEl = document.getElementById("lockerOrderMeta");
    const orderSummaryEl = document.getElementById("lockerItemsSummary");
    const stepperEl = document.getElementById("orderStepper");
    const rackStatusEl = document.getElementById("lockerRackStatus");
    const slotsEl = document.getElementById("lockerSlotsGrid");
    const qrCanvas = document.getElementById("qrCanvas");
    const qrFrame = document.getElementById("qrFrame");
    const otpEl = document.getElementById("lockerOtpCode");
    const countdownValEl = document.getElementById("countdownValue");
    const countdownBarEl = document.getElementById("countdownFill");
    const pickupNoticeEl = document.getElementById("pickupNotice");
    const scanBtn = document.getElementById("scanQrBtn");
    const replayBtn = document.getElementById("replayLockerBtn");

    if (!slotsEl || !qrCanvas) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const requestedOrderId = params.get("order");
    let currentOrder = requestedOrderId
      ? window.SCKCart.getOrderById(requestedOrderId)
      : window.SCKCart.getLatestOrder();

    if (!currentOrder) {
      const orders = window.SCKCart.getOrders();
      currentOrder = orders[0] || null;
    }

    let countdownTimer = null;
    let stageTimers = [];
    let secondsRemaining = LOCK_DURATION_SECONDS;
    let isReady = false;
    let isScanning = false;

    function clearTimers() {
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
      stageTimers.forEach(function (id) {
        clearTimeout(id);
      });
      stageTimers = [];
    }

    function setProgressStage(activeStep) {
      if (!stepperEl) {
        return;
      }
      const steps = stepperEl.querySelectorAll(".step-item");
      steps.forEach(function (stepEl) {
        const n = Number(stepEl.dataset.step);
        stepEl.classList.toggle("done", n < activeStep || activeStep === 5);
        stepEl.classList.toggle("active", n === activeStep && activeStep <= 4);
      });
    }

    function renderSlots(order, unlocked) {
      const slotCards = slotsEl.querySelectorAll(".locker-slot");
      const hotCount = order
        ? order.items.filter(function (i) { return i.zone === "hot"; }).reduce(function (s, i) { return s + i.qty; }, 0)
        : 0;
      const coldCount = order
        ? order.items.filter(function (i) { return i.zone === "cold"; }).reduce(function (s, i) { return s + i.qty; }, 0)
        : 0;

      slotCards.forEach(function (card) {
        const sid = card.dataset.slot;
        const body = card.querySelector(".slot-body");
        const foot = card.querySelector(".slot-foot");
        card.classList.remove("assigned-hot", "assigned-cold", "unlocked");

        if (order && order.hotSlot === sid) {
          card.classList.add(unlocked ? "unlocked" : "assigned-hot");
          body.textContent = "#" + order.id + " • " + hotCount + " món nóng";
          foot.textContent = unlocked ? "Đã mở khóa • Tài xế đã nhận" : "Đang giữ nhiệt 60°C • Chờ QR";
        } else if (order && order.coldSlot === sid) {
          card.classList.add(unlocked ? "unlocked" : "assigned-cold");
          body.textContent = "#" + order.id + " • " + coldCount + " đồ uống";
          foot.textContent = unlocked ? "Đã mở khóa • Tài xế đã nhận" : "Ngăn mát 4°C • Chờ QR";
        } else {
          const isHot = sid.startsWith("H-");
          body.textContent = isHot ? "Ngăn nóng 60°C (Trống)" : "Ngăn mát 4°C (Trống)";
          foot.textContent = "UV-C Khử khuẩn • Sẵn sàng";
        }
      });
    }

    function startCountdown() {
      if (countdownTimer) {
        clearInterval(countdownTimer);
      }
      secondsRemaining = LOCK_DURATION_SECONDS;
      countdownValEl.textContent = LOCK_DURATION_SECONDS + "s";
      countdownValEl.className = "countdown-value";
      countdownBarEl.style.width = "100%";

      countdownTimer = setInterval(function () {
        secondsRemaining -= 1;
        const sec = Math.max(0, secondsRemaining);
        countdownValEl.textContent = sec + "s";
        countdownBarEl.style.width = (sec / LOCK_DURATION_SECONDS) * 100 + "%";

        if (sec <= 10 && sec > 0) {
          countdownValEl.classList.add("urgent");
        }

        if (sec <= 0) {
          clearInterval(countdownTimer);
          countdownTimer = null;
          scanBtn.disabled = false;
          scanBtn.textContent = "Cấp lại mã QR mới (30s)";
          pickupNoticeEl.className = "pickup-notice expired";
          pickupNoticeEl.classList.remove("hidden");
          pickupNoticeEl.textContent =
            "Mã QR hết hiệu lực sau 30 giây. Nhấn nút bên dưới để làm mới mã bảo mật cho tài xế.";
        }
      }, 1000);
    }

    function renderOrderSelect() {
      if (!orderSelect) {
        return;
      }
      const orders = window.SCKCart.getOrders();
      orderSelect.innerHTML = "";
      orders.forEach(function (ord) {
        const opt = document.createElement("option");
        opt.value = ord.id;
        opt.textContent = "#" + ord.id + " (" + ord.brandIds.length + " quán • " + ord.status + ")";
        if (currentOrder && ord.id === currentOrder.id) {
          opt.selected = true;
        }
        orderSelect.appendChild(opt);
      });
    }

    function loadOrderIntoLocker(order, forceSimulateFlow) {
      clearTimers();
      currentOrder = order;
      isScanning = false;
      qrFrame.classList.remove("scanning");

      if (!order) {
        orderCodeEl.textContent = "Chưa có đơn hàng";
        return;
      }

      const slotNames = [order.hotSlot, order.coldSlot].filter(Boolean).join(" & ");
      const brandNames = order.brandIds
        .map(function (bid) { return window.SCKData.getBrandById(bid).name; })
        .join(" + ");

      orderCodeEl.textContent = "Đơn #" + order.id;
      orderMetaEl.textContent = brandNames + " • Giao tới: " + order.address;
      otpEl.textContent = order.otp;

      if (orderSummaryEl) {
        orderSummaryEl.innerHTML = order.items
          .map(function (item) {
            return (
              '<div class="locker-item-pill">' +
              "<span>" + item.qty + "× " + item.name + "</span>" +
              "<strong>" + (item.zone === "hot" ? "60°C" : "4°C") + "</strong>" +
              "</div>"
            );
          })
          .join("");
      }

      drawQrCode(qrCanvas, order.id + "|" + order.otp + "|" + slotNames);

      if (order.pickedUp && !forceSimulateFlow) {
        isReady = true;
        setProgressStage(5);
        renderSlots(order, true);
        rackStatusEl.textContent = "Ngăn " + slotNames + " đã mở khóa & bàn giao";
        countdownValEl.textContent = "Đã lấy (" + (order.pickupSeconds || 12) + "s)";
        countdownValEl.className = "countdown-value success";
        countdownBarEl.style.width = "100%";
        scanBtn.disabled = true;
        scanBtn.textContent = "Đơn đã giao tài xế ✓";
        pickupNoticeEl.className = "pickup-notice";
        pickupNoticeEl.classList.remove("hidden");
        pickupNoticeEl.innerHTML =
          "<strong>Tài xế đã quét QR mở ngăn " + slotNames + " thành công trong " +
          (order.pickupSeconds || 12) + " giây.</strong> Đơn hàng đang trên đường giao tới bạn.";
        return;
      }

      isReady = false;
      pickupNoticeEl.classList.add("hidden");
      renderSlots(order, false);
      setProgressStage(1);
      rackStatusEl.textContent = "Bước 1/4: Hệ thống đã tiếp nhận đơn gộp...";
      scanBtn.disabled = true;
      scanBtn.textContent = "Đang chế biến & nạp tủ IoT...";
      countdownValEl.textContent = "30s";
      countdownValEl.className = "countdown-value";
      countdownBarEl.style.width = "100%";

      stageTimers.push(
        setTimeout(function () {
          setProgressStage(2);
          rackStatusEl.textContent = "Bước 2/4: Các gian bếp đang chế biến đồng bộ...";
        }, 700)
      );

      stageTimers.push(
        setTimeout(function () {
          setProgressStage(3);
          rackStatusEl.textContent = "Bước 3/4: Đã đặt món vào tủ giữ nhiệt " + slotNames + " (60°C / 4°C)...";
        }, 1450)
      );

      stageTimers.push(
        setTimeout(function () {
          isReady = true;
          setProgressStage(4);
          window.SCKCart.setOrderReadyInLocker(order.id);
          renderOrderSelect();
          rackStatusEl.textContent = "Bước 4/4: Sẵn sàng tại ngăn " + slotNames + " • Chờ tài xế quét QR";
          scanBtn.disabled = false;
          scanBtn.textContent = "Mô phỏng Tài xế quét mã QR mở tủ";
          startCountdown();
          showToast("Món đã vào tủ " + slotNames + "! Mời bấm quét QR để mở khóa trong 30 giây.", "info");
        }, 2200)
      );
    }

    scanBtn.addEventListener("click", function () {
      if (!currentOrder || !isReady || isScanning) {
        return;
      }

      if (secondsRemaining <= 0) {
        const updated = window.SCKCart.refreshOrderOtp(currentOrder.id);
        if (updated) {
          currentOrder = updated;
          otpEl.textContent = updated.otp;
          const slotNames = [updated.hotSlot, updated.coldSlot].filter(Boolean).join(" & ");
          drawQrCode(qrCanvas, updated.id + "|" + updated.otp + "|" + slotNames + "|" + Date.now());
          pickupNoticeEl.classList.add("hidden");
          scanBtn.textContent = "Mô phỏng Tài xế quét mã QR mở tủ";
          startCountdown();
          showToast("Đã cấp mã QR mới hiệu lực 30 giây!", "info");
        }
        return;
      }

      isScanning = true;
      qrFrame.classList.add("scanning");
      scanBtn.disabled = true;
      scanBtn.textContent = "Đang quét QR & mở chốt điện từ...";

      const elapsed = Math.max(1, LOCK_DURATION_SECONDS - secondsRemaining);

      stageTimers.push(
        setTimeout(function () {
          isScanning = false;
          qrFrame.classList.remove("scanning");
          if (countdownTimer) {
            clearInterval(countdownTimer);
            countdownTimer = null;
          }

          const updated = window.SCKCart.markOrderPickedUp(currentOrder.id, elapsed);
          if (updated) {
            currentOrder = updated;
          }
          setProgressStage(5);
          renderSlots(currentOrder, true);
          renderOrderSelect();

          const slotNames = [currentOrder.hotSlot, currentOrder.coldSlot].filter(Boolean).join(" & ");
          rackStatusEl.textContent = "Ngăn " + slotNames + " đã mở khóa thành công!";
          countdownValEl.textContent = "Hoàn tất (" + elapsed + "s)";
          countdownValEl.className = "countdown-value success";
          scanBtn.textContent = "Tủ IoT đã mở khóa ✓";

          pickupNoticeEl.className = "pickup-notice";
          pickupNoticeEl.classList.remove("hidden");
          pickupNoticeEl.innerHTML =
            "<strong>Mở ngăn " + slotNames + " thành công chỉ trong " + elapsed + " giây!</strong> " +
            "Đèn UV-C tự động kích hoạt khử khuẩn khoang tủ sau khi tài xế đóng cửa.";

          showToast("Tài xế đã mở tủ " + slotNames + " và nhận hàng trong " + elapsed + " giây!", "success");
        }, 800)
      );
    });

    if (orderSelect) {
      orderSelect.addEventListener("change", function () {
        const chosen = window.SCKCart.getOrderById(orderSelect.value);
        if (chosen) {
          loadOrderIntoLocker(chosen, false);
        }
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        if (!currentOrder) {
          return;
        }
        currentOrder.pickedUp = false;
        loadOrderIntoLocker(currentOrder, true);
      });
    }

    renderOrderSelect();
    loadOrderIntoLocker(currentOrder, false);
  }

  function initPartnerPage() {
    const kdsBoard = document.getElementById("kdsOrdersBoard");
    const kdsFilterBtns = document.getElementById("kdsFilterBtns");
    const kdsSimulateBtn = document.getElementById("kdsSimulateBtn");
    const partnerForm = document.getElementById("partnerConsultForm");
    const planSelect = document.getElementById("partnerPlanSelect");
    const partnerSuccessBox = document.getElementById("partnerSuccessBox");

    if (kdsBoard) {
      let kdsOrders = window.SCKData.INITIAL_KDS_ORDERS.map(function (o) {
        return Object.assign({}, o);
      });
      let activeFilter = "all";
      let sampleIdx = 0;

      function updateKdsCounters() {
        const totalEl = document.getElementById("kdsCountAll");
        const pendingEl = document.getElementById("kdsCountPending");
        const cookingEl = document.getElementById("kdsCountCooking");
        const readyEl = document.getElementById("kdsCountReady");

        if (totalEl) { totalEl.textContent = String(kdsOrders.length); }
        if (pendingEl) {
          pendingEl.textContent = String(kdsOrders.filter(function (o) { return o.status === "pending"; }).length);
        }
        if (cookingEl) {
          cookingEl.textContent = String(kdsOrders.filter(function (o) { return o.status === "cooking"; }).length);
        }
        if (readyEl) {
          readyEl.textContent = String(kdsOrders.filter(function (o) { return o.status === "ready"; }).length);
        }
      }

      function renderKdsBoard() {
        updateKdsCounters();
        const visible = kdsOrders.filter(function (o) {
          return activeFilter === "all" || o.status === activeFilter;
        });

        kdsBoard.innerHTML = "";
        if (visible.length === 0) {
          kdsBoard.innerHTML = '<div class="kds-empty">Không có đơn hàng nào ở trạng thái này.</div>';
          return;
        }

        visible.forEach(function (ticket) {
          const card = document.createElement("article");
          card.className = "kds-ticket status-" + ticket.status;

          const statusLabel =
            ticket.status === "pending"
              ? "Chờ tiếp nhận"
              : ticket.status === "cooking"
              ? "Đang nấu"
              : "Hoàn tất • Đã vào tủ";

          let actionHtml = "";
          if (ticket.status === "pending") {
            actionHtml =
              '<button type="button" class="kds-btn kds-btn-cook" data-kds-id="' + ticket.id + '" data-next="cooking">Nhận &amp; Đang nấu</button>';
          } else if (ticket.status === "cooking") {
            actionHtml =
              '<button type="button" class="kds-btn kds-btn-ready" data-kds-id="' + ticket.id + '" data-next="ready">Hoàn tất &amp; Nạp tủ</button>';
          } else {
            actionHtml =
              '<button type="button" class="kds-btn kds-btn-done" disabled>Đã nạp tủ ' + ticket.slotTarget + " ✓</button>";
          }

          card.innerHTML =
            '<div class="kds-ticket-head">' +
            '<span class="plat-badge ' + ticket.platformClass + '">' + ticket.platform + "</span>" +
            '<span class="kds-ticket-id">#' + ticket.id + "</span>" +
            "</div>" +
            '<div class="kds-ticket-kitchen">' + ticket.kitchen + "</div>" +
            '<p class="kds-ticket-items">' + ticket.items + "</p>" +
            '<div class="kds-ticket-meta">' +
            "<span>" + ticket.eta + "</span>" +
            '<span class="kds-status-tag">' + statusLabel + "</span>" +
            "</div>" +
            '<div class="kds-ticket-actions">' + actionHtml + "</div>";

          kdsBoard.appendChild(card);
        });
      }

      kdsBoard.addEventListener("click", function (event) {
        const btn = event.target.closest("[data-kds-id]");
        if (!btn) {
          return;
        }
        const id = btn.dataset.kdsId;
        const nextStatus = btn.dataset.next;
        const found = kdsOrders.find(function (o) {
          return o.id === id;
        });
        if (!found) {
          return;
        }
        found.status = nextStatus;
        if (nextStatus === "ready") {
          found.eta = "Đã nạp vào ngăn " + found.slotTarget;
          showToast("Đơn #" + found.id + " đã hoàn tất và gửi mã QR cho tài xế!", "success");
        } else {
          found.eta = "Bếp đang chế biến ưu tiên";
          showToast("Đơn #" + found.id + " đã chuyển sang trạng thái Đang nấu.", "info");
        }
        renderKdsBoard();
      });

      if (kdsFilterBtns) {
        kdsFilterBtns.addEventListener("click", function (event) {
          const btn = event.target.closest("[data-kds-filter]");
          if (!btn) {
            return;
          }
          activeFilter = btn.dataset.kdsFilter;
          kdsFilterBtns.querySelectorAll("[data-kds-filter]").forEach(function (b) {
            b.classList.toggle("active", b === btn);
          });
          renderKdsBoard();
        });
      }

      if (kdsSimulateBtn) {
        kdsSimulateBtn.addEventListener("click", function () {
          const tpl = window.SCKData.KDS_SAMPLE_POOL[sampleIdx % window.SCKData.KDS_SAMPLE_POOL.length];
          sampleIdx += 1;
          const prefix =
            tpl.platform === "ShopeeFood"
              ? "SPF"
              : tpl.platform === "GrabFood"
              ? "GRB"
              : tpl.platform === "BeFood"
              ? "BEF"
              : "WEB";
          const newTicket = Object.assign({}, tpl, {
            id: prefix + "-" + Math.floor(1000 + Math.random() * 9000),
            status: "pending"
          });
          kdsOrders.unshift(newTicket);
          renderKdsBoard();
          showToast("Đơn mới #" + newTicket.id + " từ " + newTicket.platform + " vừa đồng bộ về AI KDS!", "info");
        });
      }

      renderKdsBoard();
    }

    const planPickBtns = document.querySelectorAll("[data-select-plan]");
    planPickBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (planSelect) {
          planSelect.value = btn.dataset.selectPlan;
        }
        if (partnerForm) {
          partnerForm.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        showToast("Đã chọn gói “" + btn.dataset.selectPlan + "”. Mời điền thông tin liên hệ.", "info");
      });
    });

    if (partnerForm) {
      partnerForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const brandName = document.getElementById("partnerBrandInput").value.trim();
        const contactName = document.getElementById("partnerOwnerInput").value.trim();
        const phone = document.getElementById("partnerPhoneInput").value.trim();
        const plan = planSelect ? planSelect.value : "";

        if (!brandName || !contactName || !phone) {
          showToast("Vui lòng nhập đầy đủ Tên quán, Người liên hệ và Số điện thoại.", "error");
          return;
        }

        try {
          const existing = JSON.parse(localStorage.getItem("sck_partner_leads") || "[]");
          existing.unshift({
            brandName: brandName,
            contactName: contactName,
            phone: phone,
            plan: plan,
            createdAt: new Date().toLocaleString("vi-VN")
          });
          localStorage.setItem("sck_partner_leads", JSON.stringify(existing));
        } catch (err) {
          return;
        }

        if (partnerSuccessBox) {
          partnerSuccessBox.classList.remove("hidden");
          partnerSuccessBox.innerHTML =
            "<strong>Đăng ký thành công cho “" + brandName + "”!</strong> " +
            "Chuyên viên SmartCloud Kitchen Đà Nẵng sẽ liên hệ qua số <strong>" + phone + "</strong> trong 30 phút để hẹn lịch tham quan " + plan + ".";
        }
        partnerForm.reset();
        showToast("Đã gửi yêu cầu tư vấn thuê bếp thành công!", "success");
      });
    }
  }

  function initLoginPage() {
    const tabBtns = document.querySelectorAll("[data-auth-tab]");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const demoBtn = document.getElementById("demoLoginBtn");

    if (!loginForm || !registerForm) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const nextTarget = params.get("next") || "account.html";

    function switchTab(tabName) {
      tabBtns.forEach(function (btn) {
        btn.classList.toggle("active", btn.dataset.authTab === tabName);
      });
      loginForm.classList.toggle("hidden", tabName !== "login");
      registerForm.classList.toggle("hidden", tabName !== "register");
    }

    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.dataset.authTab);
      });
    });

    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const identifier = document.getElementById("loginIdentifier").value;
      const password = document.getElementById("loginPassword").value;
      const result = window.SCKAuth.login(identifier, password);
      if (!result.ok) {
        showToast(result.message, "error");
        return;
      }
      showToast("Chào mừng " + result.user.name + " quay trở lại!", "success");
      setTimeout(function () {
        window.location.href = nextTarget;
      }, 550);
    });

    registerForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const result = window.SCKAuth.register({
        name: document.getElementById("regName").value,
        email: document.getElementById("regEmail").value,
        phone: document.getElementById("regPhone").value,
        address: document.getElementById("regAddress").value,
        password: document.getElementById("regPassword").value
      });
      if (!result.ok) {
        showToast(result.message, "error");
        return;
      }
      showToast("Đăng ký thành công! Tặng bạn 100 điểm thành viên mới.", "success");
      setTimeout(function () {
        window.location.href = nextTarget;
      }, 650);
    });

    if (demoBtn) {
      demoBtn.addEventListener("click", function () {
        const res = window.SCKAuth.loginDemo();
        showToast("Đã đăng nhập nhanh tài khoản Demo: " + res.user.name, "success");
        setTimeout(function () {
          window.location.href = nextTarget;
        }, 450);
      });
    }
  }

  function initAccountPage() {
    const user = window.SCKAuth.requireAuth("account.html");
    if (!user) {
      return;
    }

    const nameEl = document.getElementById("accUserName");
    const emailEl = document.getElementById("accUserEmail");
    const phoneEl = document.getElementById("accUserPhone");
    const tierEl = document.getElementById("accUserTier");
    const pointsEl = document.getElementById("accUserPoints");
    const addressInput = document.getElementById("accAddressInput");
    const phoneInput = document.getElementById("accPhoneInput");
    const profileForm = document.getElementById("accProfileForm");
    const logoutBtn = document.getElementById("logoutBtn");
    const ordersBody = document.getElementById("accountOrdersBody");
    const totalOrdersEl = document.getElementById("accTotalOrders");
    const totalSavedEl = document.getElementById("accTotalShipSaved");

    if (nameEl) { nameEl.textContent = user.name; }
    if (emailEl) { emailEl.textContent = user.email; }
    if (phoneEl) { phoneEl.textContent = user.phone; }
    if (tierEl) { tierEl.textContent = user.tier; }
    if (pointsEl) { pointsEl.textContent = user.points + " điểm"; }
    if (addressInput) { addressInput.value = user.address; }
    if (phoneInput) { phoneInput.value = user.phone; }

    if (profileForm) {
      profileForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const updated = window.SCKAuth.updateProfile({
          address: addressInput.value.trim(),
          phone: phoneInput.value.trim()
        });
        if (updated) {
          if (phoneEl) { phoneEl.textContent = updated.phone; }
          showToast("Đã cập nhật thông tin giao hàng thành công!", "success");
        }
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        window.SCKAuth.logout();
        showToast("Bạn đã đăng xuất khỏi hệ thống.", "info");
        setTimeout(function () {
          window.location.href = "login.html";
        }, 450);
      });
    }

    const orders = window.SCKCart.getOrdersForUser(user.email);
    if (totalOrdersEl) {
      totalOrdersEl.textContent = String(orders.length);
    }
    if (totalSavedEl) {
      const savedSum = orders.reduce(function (sum, ord) {
        return sum + Number(ord.savings || 0);
      }, 0);
      totalSavedEl.textContent = window.SCKData.formatVnd(savedSum);
    }

    if (ordersBody) {
      if (orders.length === 0) {
        ordersBody.innerHTML =
          '<tr><td colspan="6" class="empty-table-cell">Chưa có đơn hàng nào. Hãy đặt món ngay tại trang Đặt món!</td></tr>';
        return;
      }

      ordersBody.innerHTML = "";
      orders.forEach(function (ord) {
        const slots = [ord.hotSlot, ord.coldSlot].filter(Boolean).join(" & ");
        const brandsLabel = ord.brandIds
          .map(function (bid) { return window.SCKData.getBrandById(bid).name; })
          .join(", ");
        const statusClass = ord.pickedUp ? "status-pill-done" : "status-pill-active";

        const tr = document.createElement("tr");
        tr.innerHTML =
          "<td><strong>#" + ord.id + '</strong><div class="table-sub">' + ord.createdAt + "</div></td>" +
          "<td><div>" + brandsLabel + '</div><div class="table-sub">' + ord.items.length + " loại món</div></td>" +
          "<td><strong>" + window.SCKData.formatVnd(ord.total) + '</strong><div class="table-sub text-emerald">Tiết kiệm ' + window.SCKData.formatVnd(ord.savings) + " ship</div></td>" +
          '<td><span class="locker-code-pill">' + slots + "</span> • OTP: <strong>" + ord.otp + "</strong></td>" +
          '<td><span class="status-pill ' + statusClass + '">' + ord.status + "</span></td>" +
          '<td><a href="locker.html?order=' + encodeURIComponent(ord.id) + '" class="table-action-link">Xem Tủ IoT →</a></td>';

        ordersBody.appendChild(tr);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    window.SCKAuth.ensureSeeded();
    initHeader();

    const page = document.body.dataset.page;
    if (page === "home") {
      initHomePage();
    } else if (page === "menu") {
      initMenuPage();
    } else if (page === "locker") {
      initLockerPage();
    } else if (page === "partner") {
      initPartnerPage();
    } else if (page === "login") {
      initLoginPage();
    } else if (page === "account") {
      initAccountPage();
    }
  });

  window.SCKApp = {
    showToast: showToast,
    syncHeaderState: syncHeaderState
  };
})();
