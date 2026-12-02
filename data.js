(function () {
  "use strict";

  function makeFoodFallbackSvg(title, badge, bgStart, bgEnd, iconType) {
    let art = "";
    if (iconType === "cup") {
      art =
        "<rect x='176' y='54' width='48' height='74' rx='10' fill='rgba(255,255,255,0.92)'/>" +
        "<rect x='171' y='48' width='58' height='12' rx='6' fill='#ffffff'/>" +
        "<rect x='197' y='24' width='7' height='26' rx='3' fill='#fbbf24'/>" +
        "<circle cx='200' cy='92' r='13' fill='" + bgStart + "' opacity='0.35'/>";
    } else if (iconType === "bowl") {
      art =
        "<ellipse cx='200' cy='76' rx='54' ry='16' fill='rgba(255,255,255,0.28)'/>" +
        "<path d='M146 76 C146 116 170 132 200 132 C230 132 254 116 254 76 Z' fill='rgba(255,255,255,0.92)'/>" +
        "<circle cx='184' cy='72' r='9' fill='#fb923c'/>" +
        "<circle cx='208' cy='70' r='10' fill='#ef4444'/>" +
        "<circle cx='219' cy='78' r='7' fill='#22c55e'/>";
    } else {
      art =
        "<circle cx='200' cy='86' r='48' fill='rgba(255,255,255,0.92)'/>" +
        "<circle cx='200' cy='86' r='36' fill='" + bgStart + "' opacity='0.18'/>" +
        "<circle cx='188' cy='82' r='12' fill='#f97316'/>" +
        "<circle cx='212' cy='88' r='10' fill='#eab308'/>" +
        "<circle cx='202' cy='72' r='8' fill='#22c55e'/>";
    }

    const svg =
      "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240'>" +
      "<defs>" +
      "<linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0%' stop-color='" + bgStart + "'/>" +
      "<stop offset='100%' stop-color='" + bgEnd + "'/>" +
      "</linearGradient>" +
      "</defs>" +
      "<rect width='400' height='240' fill='url(#g)'/>" +
      "<circle cx='350' cy='38' r='55' fill='rgba(255,255,255,0.08)'/>" +
      "<circle cx='50' cy='210' r='64' fill='rgba(255,255,255,0.08)'/>" +
      art +
      "<rect x='24' y='168' width='352' height='50' rx='12' fill='rgba(15,23,42,0.52)'/>" +
      "<text x='38' y='190' fill='#fed7aa' font-family='Segoe UI, sans-serif' font-size='12' font-weight='700'>" + badge + "</text>" +
      "<text x='38' y='209' fill='#ffffff' font-family='Segoe UI, sans-serif' font-size='16' font-weight='800'>" + title + "</text>" +
      "</svg>";

    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  const SHIPPING = {
    perBrandTraditional: 18000,
    unifiedFee: 15000
  };

  const BRANDS = [
    {
      id: "b01",
      code: "Khoang B-01",
      name: "Cơm Tấm Sài Gòn",
      specialty: "Cơm sườn nướng • Bì chả truyền thống",
      rating: "4.9",
      prepTime: "12–15 phút",
      tempZone: "Giữ nóng 60°C",
      badgeClass: "brand-chip-orange",
      image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=720&q=80",
      fallbackImage: makeFoodFallbackSvg("Cơm Tấm Sài Gòn", "KHOANG B-01 • GIỮ NÓNG 60°C", "#ea580c", "#9a3412", "plate")
    },
    {
      id: "b04",
      code: "Khoang B-04",
      name: "Mì Cay Seoul 7 Cấp",
      specialty: "Mì cay hải sản • Tokbokki phô mai",
      rating: "4.8",
      prepTime: "10–14 phút",
      tempZone: "Giữ nóng 60°C",
      badgeClass: "brand-chip-red",
      image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=720&q=80",
      fallbackImage: makeFoodFallbackSvg("Mì Cay Seoul 7 Cấp", "KHOANG B-04 • GIỮ NÓNG 60°C", "#dc2626", "#7f1d1d", "bowl")
    },
    {
      id: "b06",
      code: "Khoang B-06",
      name: "Gà Rán Giòn Xốt Cay",
      specialty: "Gà giòn xốt Hàn • Khoai lắc phô mai",
      rating: "4.9",
      prepTime: "12–16 phút",
      tempZone: "Giữ nóng 60°C",
      badgeClass: "brand-chip-amber",
      image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=720&q=80",
      fallbackImage: makeFoodFallbackSvg("Gà Rán Giòn Xốt Cay", "KHOANG B-06 • GIỮ NÓNG 60°C", "#d97706", "#78350f", "plate")
    },
    {
      id: "b09",
      code: "Khoang B-09",
      name: "Trà Sữa & Trà Mây",
      specialty: "Trà sữa Ô Long • Trà đào cam sả",
      rating: "4.9",
      prepTime: "5–8 phút",
      tempZone: "Ngăn mát 4°C",
      badgeClass: "brand-chip-blue",
      image: "https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=720&q=80",
      fallbackImage: makeFoodFallbackSvg("Trà Sữa & Trà Mây", "KHOANG B-09 • NGĂN MÁT 4°C", "#1d4ed8", "#0f172a", "cup")
    }
  ];

  const MENU_ITEMS = [
    {
      id: "com-suon-bi-cha",
      brandId: "b01",
      name: "Cơm Tấm Sườn Bì Chả",
      desc: "Sườn cốt lết nướng mật ong, bì thính, chả trứng hấp & mỡ hành",
      price: 45000,
      zone: "hot",
      image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Cơm Tấm Sườn Bì Chả", "CƠM TẤM SÀI GÒN • 60°C", "#ea580c", "#7c2d12", "plate")
    },
    {
      id: "com-ga-xoi-mo",
      brandId: "b01",
      name: "Cơm Đùi Gà Xối Mỡ",
      desc: "Đùi gà góc tư da giòn rụm, cơm chiên tỏi & canh rong biển nóng",
      price: 49000,
      zone: "hot",
      image: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Cơm Đùi Gà Xối Mỡ", "CƠM TẤM SÀI GÒN • 60°C", "#f97316", "#9a3412", "plate")
    },
    {
      id: "com-thit-kho-trung",
      brandId: "b01",
      name: "Cơm Thịt Kho Trứng Cút",
      desc: "Thịt ba chỉ kho nước dừa, trứng cút & cải chua giải ngấy",
      price: 42000,
      zone: "hot",
      image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Cơm Thịt Kho Trứng", "CƠM TẤM SÀI GÒN • 60°C", "#c2410c", "#7c2d12", "plate")
    },
    {
      id: "mi-cay-hai-san",
      brandId: "b04",
      name: "Mì Cay Hải Sản Cấp 2",
      desc: "Tôm sú, mực tươi, bò Mỹ, xúc xích & nấm kim châm chuẩn vị Hàn",
      price: 55000,
      zone: "hot",
      image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Mì Cay Hải Sản Cấp 2", "MÌ CAY SEOUL • 60°C", "#dc2626", "#7f1d1d", "bowl")
    },
    {
      id: "tokbokki-pho-mai",
      brandId: "b04",
      name: "Tokbokki Phô Mai Kéo Sợi",
      desc: "Bánh gạo Hàn Quốc dẻo mịn xốt cay ngọt phủ mozzarella béo ngậy",
      price: 39000,
      zone: "hot",
      image: "https://images.unsplash.com/photo-1635363638580-c2809d049eee?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Tokbokki Phô Mai", "MÌ CAY SEOUL • 60°C", "#e11d48", "#881337", "bowl")
    },
    {
      id: "kimbap-bo-nuong",
      brandId: "b04",
      name: "Kimbap Cuộn Bò Nướng",
      desc: "Cơm dẻo cuộn rong biển, bò bulgogi, trứng chiên & củ cải vàng",
      price: 36000,
      zone: "hot",
      image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Kimbap Bò Nướng", "MÌ CAY SEOUL • 60°C", "#b91c1c", "#450a0a", "plate")
    },
    {
      id: "ga-ran-sot-cay",
      brandId: "b06",
      name: "Gà Rán Xốt Cay Ngọt (6 miếng)",
      desc: "Cánh và đùi gà giòn tan phủ xốt gochujang mật ong & mè rang",
      price: 58000,
      zone: "hot",
      image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Gà Rán Xốt Cay Ngọt", "GÀ RÁN GIÒN • 60°C", "#d97706", "#78350f", "plate")
    },
    {
      id: "ga-gion-pho-mai",
      brandId: "b06",
      name: "Gà Giòn Phô Mai Tuyết",
      desc: "Thịt ức gà phi lê chiên xù lắc bột phô mai cheddar thơm lừng",
      price: 54000,
      zone: "hot",
      image: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Gà Giòn Phô Mai Tuyết", "GÀ RÁN GIÒN • 60°C", "#f59e0b", "#92400e", "plate")
    },
    {
      id: "khoai-tay-lac",
      brandId: "b06",
      name: "Khoai Tây Lắc Phô Mai",
      desc: "Khoai tây Bỉ cọng lớn chiên giòn đóng hộp thoáng khí giữ giòn",
      price: 28000,
      zone: "hot",
      image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Khoai Tây Lắc Phô Mai", "GÀ RÁN GIÒN • 60°C", "#ca8a04", "#713f12", "plate")
    },
    {
      id: "tra-sua-o-long",
      brandId: "b09",
      name: "Trà Sữa Ô Long Kem Cheese",
      desc: "Size L • Ô Long rang đậm vị, trân châu trắng & kem muối biển",
      price: 34000,
      zone: "cold",
      image: "https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Trà Sữa Ô Long", "TRÀ SỮA MÂY • 4°C", "#1d4ed8", "#1e293b", "cup")
    },
    {
      id: "tra-dao-cam-sa",
      brandId: "b09",
      name: "Trà Đào Cam Sả Đá Mát",
      desc: "Size L • Trà đen ủ lạnh, đào ngâm giòn sần sật & cam vàng tươi",
      price: 29000,
      zone: "cold",
      image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Trà Đào Cam Sả", "TRÀ SỮA MÂY • 4°C", "#0284c7", "#0f172a", "cup")
    },
    {
      id: "matcha-latte-kem",
      brandId: "b09",
      name: "Matcha Latte Kem Tươi",
      desc: "Size M • Bột trà xanh Uji Nhật Bản hòa quyện sữa tươi thanh mát",
      price: 36000,
      zone: "cold",
      image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=640&q=80",
      fallbackImage: makeFoodFallbackSvg("Matcha Latte Kem Tươi", "TRÀ SỮA MÂY • 4°C", "#059669", "#064e3b", "cup")
    }
  ];

  const DEMO_USER = {
    id: "demo-user-01",
    name: "Nguyễn Minh Anh",
    email: "demo@smartcloudkitchen.vn",
    phone: "0905 868 420",
    address: "470 Trần Đại Nghĩa, Ngũ Hành Sơn, Đà Nẵng",
    tier: "Thành viên Vàng",
    points: 480,
    password: "demo123"
  };

  const INITIAL_DEMO_ORDERS = [
    {
      id: "SCK-7291",
      createdAt: "Hôm nay, 11:42",
      userEmail: "demo@smartcloudkitchen.vn",
      customerName: "Nguyễn Minh Anh",
      address: "470 Trần Đại Nghĩa, Ngũ Hành Sơn, Đà Nẵng",
      note: "Giao cổng chính Làng Đại học",
      items: [
        { id: "com-suon-bi-cha", brandId: "b01", name: "Cơm Tấm Sườn Bì Chả", price: 45000, qty: 1, zone: "hot" },
        { id: "mi-cay-hai-san", brandId: "b04", name: "Mì Cay Hải Sản Cấp 2", price: 55000, qty: 1, zone: "hot" },
        { id: "tra-sua-o-long", brandId: "b09", name: "Trà Sữa Ô Long Kem Cheese", price: 34000, qty: 2, zone: "cold" }
      ],
      brandIds: ["b01", "b04", "b09"],
      subtotal: 168000,
      traditionalShip: 54000,
      unifiedShip: 15000,
      savings: 39000,
      total: 183000,
      hotSlot: "H-02",
      coldSlot: "C-02",
      otp: "519402",
      status: "Đã giao tài xế",
      pickedUp: true,
      pickupSeconds: 11
    },
    {
      id: "SCK-7184",
      createdAt: "Hôm qua, 18:15",
      userEmail: "demo@smartcloudkitchen.vn",
      customerName: "Nguyễn Minh Anh",
      address: "470 Trần Đại Nghĩa, Ngũ Hành Sơn, Đà Nẵng",
      note: "Ít đá trà đào",
      items: [
        { id: "ga-ran-sot-cay", brandId: "b06", name: "Gà Rán Xốt Cay Ngọt (6 miếng)", price: 58000, qty: 1, zone: "hot" },
        { id: "tra-dao-cam-sa", brandId: "b09", name: "Trà Đào Cam Sả Đá Mát", price: 29000, qty: 1, zone: "cold" }
      ],
      brandIds: ["b06", "b09"],
      subtotal: 87000,
      traditionalShip: 36000,
      unifiedShip: 15000,
      savings: 21000,
      total: 102000,
      hotSlot: "H-01",
      coldSlot: "C-01",
      otp: "384920",
      status: "Đã giao tài xế",
      pickedUp: true,
      pickupSeconds: 9
    }
  ];

  const INITIAL_KDS_ORDERS = [
    {
      id: "SPF-9042",
      platform: "ShopeeFood",
      platformClass: "plat-shopee",
      kitchen: "B-01 • Cơm Tấm",
      items: "2x Cơm Tấm Sườn Bì Chả, 1x Canh rong biển",
      eta: "Tài xế đến sau 4 phút",
      slotTarget: "H-01",
      status: "cooking"
    },
    {
      id: "GRB-4418",
      platform: "GrabFood",
      platformClass: "plat-grab",
      kitchen: "B-04 • Mì Cay Seoul",
      items: "1x Mì Cay Hải Sản Cấp 2, 1x Tokbokki Phô Mai",
      eta: "Tài xế đến sau 7 phút",
      slotTarget: "H-02",
      status: "pending"
    },
    {
      id: "WEB-7315",
      platform: "SmartCloud Web",
      platformClass: "plat-web",
      kitchen: "Đơn gộp B-01 + B-09",
      items: "1x Cơm Đùi Gà Xối Mỡ + 2x Trà Sữa Ô Long",
      eta: "Đang chờ nạp tủ IoT",
      slotTarget: "H-03 & C-01",
      status: "cooking"
    },
    {
      id: "BEF-2810",
      platform: "BeFood",
      platformClass: "plat-be",
      kitchen: "B-06 • Gà Rán Giòn",
      items: "1x Gà Rán Xốt Cay 6 Miếng, 1x Khoai Tây Lắc",
      eta: "Vừa nhận đơn",
      slotTarget: "H-02",
      status: "pending"
    },
    {
      id: "SPF-9039",
      platform: "ShopeeFood",
      platformClass: "plat-shopee",
      kitchen: "B-09 • Trà Sữa Mây",
      items: "3x Trà Đào Cam Sả, 1x Matcha Latte",
      eta: "Đã đặt vào ngăn C-02",
      slotTarget: "C-02",
      status: "ready"
    }
  ];

  const KDS_SAMPLE_POOL = [
    {
      platform: "GrabFood",
      platformClass: "plat-grab",
      kitchen: "B-01 • Cơm Tấm",
      items: "1x Cơm Thịt Kho Trứng, 1x Cơm Sườn Bì Chả",
      eta: "Tài xế đến sau 6 phút",
      slotTarget: "H-01"
    },
    {
      platform: "SmartCloud Web",
      platformClass: "plat-web",
      kitchen: "Đơn gộp B-04 + B-06 + B-09",
      items: "1x Mì Cay Cấp 2 + 1x Gà Phô Mai + 2x Trà Sữa",
      eta: "Đơn gộp ưu tiên • 5 phút",
      slotTarget: "H-02 & C-03"
    },
    {
      platform: "BeFood",
      platformClass: "plat-be",
      kitchen: "B-04 • Mì Cay Seoul",
      items: "2x Tokbokki Phô Mai Kéo Sợi, 1x Kimbap Bò",
      eta: "Vừa đồng bộ API",
      slotTarget: "H-03"
    },
    {
      platform: "ShopeeFood",
      platformClass: "plat-shopee",
      kitchen: "B-06 • Gà Rán Giòn",
      items: "2x Gà Giòn Phô Mai Tuyết, 2x Khoai Tây Lắc",
      eta: "Tài xế đến sau 8 phút",
      slotTarget: "H-01"
    }
  ];

  function formatVnd(amount) {
    return Number(amount || 0).toLocaleString("vi-VN") + "đ";
  }

  function getBrandById(brandId) {
    return BRANDS.find(function (b) {
      return b.id === brandId;
    }) || BRANDS[0];
  }

  function getMenuItemById(itemId) {
    return MENU_ITEMS.find(function (item) {
      return item.id === itemId;
    }) || null;
  }

  function attachImageFallback(imgEl, fallbackSrc) {
    if (!imgEl || !fallbackSrc) {
      return;
    }
    imgEl.addEventListener("error", function onErr() {
      if (imgEl.src !== fallbackSrc) {
        imgEl.src = fallbackSrc;
      }
      imgEl.removeEventListener("error", onErr);
    });
  }

  window.SCKData = {
    SHIPPING: SHIPPING,
    BRANDS: BRANDS,
    MENU_ITEMS: MENU_ITEMS,
    DEMO_USER: DEMO_USER,
    INITIAL_DEMO_ORDERS: INITIAL_DEMO_ORDERS,
    INITIAL_KDS_ORDERS: INITIAL_KDS_ORDERS,
    KDS_SAMPLE_POOL: KDS_SAMPLE_POOL,
    formatVnd: formatVnd,
    getBrandById: getBrandById,
    getMenuItemById: getMenuItemById,
    attachImageFallback: attachImageFallback
  };
})();
