/* MR LAB 化驗所優惠站 — 共用前端邏輯 (2026) */
(function () {
  "use strict";

  var FEATURED = window.FEATURED_DATA || [];
  var POPULAR = window.POPULAR_DATA ? [window.POPULAR_DATA] : [];
  var PLANS = window.PLANS_DATA || [];
  var ITEMS = window.ITEMS_DATA || [];
  var ALL = POPULAR.concat(FEATURED, PLANS);
  var GRID_PLANS = FEATURED.concat(PLANS);

  var WA_NUMBER = "85246151993";
  var PHONE_DISPLAY = "4615 1993";
  var BOOKING_EMAIL = "labtesthk88@gmail.com";
  var HEADER_WA_TEXT = "你好，我在 MR Lab 化驗所優惠站看到體檢計劃，想查詢最新優惠及預約時段。";
  var FLOATING_WA_TEXT = "看過網站，我想預約。";
  var MEDICAL_REMINDER = "DR70及其他腫瘤指標不能單獨確診或排除癌症，也不能替代按個人風險安排的醫療評估。";
  var MRLAB_CENTRE = "香港生物醫學核心化驗所";
  var YIJIA_CENTRE = "醫家健康體檢中心";
  var MRLAB_CODES = /^E0[1-5]$/;
  var MRLAB_LOCATIONS = "中環、尖沙咀、佐敦、荃灣";

  var MRLAB_LOCATION_LIST = [
    {
      name: "尖沙咀",
      address: "九龍尖沙咀加拿分道18號恒生尖沙咀大廈704室",
      hours: ["星期一至星期日及公眾假期 09:00–17:30", "午膳時間 13:00–14:00", "聖誕及農曆新年休息"],
      phone: PHONE_DISPLAY
    },
    {
      name: "佐敦",
      address: "九龍佐敦彌敦道301-309號嘉賓商業大廈9樓911室",
      hours: ["星期一至星期日及公眾假期 09:00–17:30", "午膳時間 13:00–14:00", "聖誕及農曆新年休息"],
      phone: PHONE_DISPLAY
    },
    {
      name: "中環",
      address: "香港中環德輔道中21-23號歐陸貿易中心17樓1701室",
      hours: ["星期一至星期日及公眾假期 09:00–17:30", "午膳時間 13:00–14:00", "聖誕及農曆新年休息"],
      phone: PHONE_DISPLAY
    },
    {
      name: "荃灣",
      address: "新界荃灣青山公路荃灣段264-298號南豐中心12樓1211室",
      hours: ["星期一至星期日及公眾假期 09:00–17:30", "午膳時間 13:00–14:00", "聖誕及農曆新年休息"],
      phone: PHONE_DISPLAY
    }
  ];

  var CAT_LABEL = {
    featured: "精選優惠",
    general: "一般／全身",
    abdominal: "腹腔相關",
    women: "女性",
    cancer: "癌症相關"
  };

  var CAT_TOP_CODES = {
    general: ["P01", "E01", "E02"],
    abdominal: ["P01", "E01"],
    women: ["E02"],
    cancer: ["P01", "E01", "E02"]
  };

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function buildWaUrl(text) {
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text || FLOATING_WA_TEXT);
  }

  function findPlan(id) {
    for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i];
    return null;
  }

  function findPlanByCode(code) {
    for (var i = 0; i < ALL.length; i++) if (ALL[i].code === code) return ALL[i];
    return null;
  }

  function isSourceEnquiry(p) {
    return p.bookingMode === "source-enquiry";
  }

  function isPoster(p) {
    return p.imageKind === "poster";
  }

  function showWhatsApp(p) {
    return p.category === "featured";
  }

  function isPopular(p) {
    return !!(p && p.popular);
  }

  function isMrLabPlan(p) {
    return !!p && p.centre === MRLAB_CENTRE && (isPopular(p) || MRLAB_CODES.test(String(p.code || "")));
  }

  function isBookable(p) {
    return p && p.category === "featured" && /^E0[1-5]$/.test(String(p.code || ""));
  }

  function cardCoverSrc(p) {
    return p.coverImage || p.image;
  }

  function bookingTimeOptions() {
    var out = [];
    for (var m = 9 * 60; m <= 17 * 60 + 30; m += 30) {
      if (m >= 13 * 60 && m < 14 * 60) continue; // 午膳時段 13:00–14:00
      out.push(String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"));
    }
    return out;
  }

  function todayValue() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function icon(name) {
    var paths = {
      search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      shield: '<path d="M12 3l8 3v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
      heart: '<path d="M12 20s-7-4.6-7-9.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5C19 15.4 12 20 12 20z"/><path d="M4 12h4l2-3 3 6 2-3h5"/>',
      scan: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
      female: '<circle cx="12" cy="8" r="5"/><path d="M12 13v8M8 17h8"/>',
      lab: '<path d="M9 3h6M10 3v7L5 20h14l-5-10V3"/><path d="M7 16h10"/>',
      check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
      star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8L12 3z"/>',
      pin: '<path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      zoom: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
      whatsapp: '<path d="M20 12a8 8 0 0 1-11.7 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M9 9c0 3 2 5 5 5l1.2-1.6 1.8.9c.3.2.4.5.2.8-.6 1.2-2 1.9-3.7 1.6-2.5-.5-4.4-2.6-4.7-5.2-.1-1.4.6-2.7 1.8-3.3.3-.2.6-.1.8.2l.8 1.6z"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || paths.info) + "</svg>";
  }

  function featuresHtml(p, compact) {
    var list = p && p.features;
    if (!list || !list.length) return "";
    return '<div class="feature-card' + (compact ? " feature-card--compact" : "") + '">' +
      '<h4 class="feature-card-title">' + icon("shield") + " 計劃特色</h4>" +
      '<ul class="feature-list">' +
      list.map(function (f) { return "<li>" + icon("check") + "<span>" + esc(f) + "</span></li>"; }).join("") +
      "</ul></div>";
  }

  function bookingSection(p) {
    if (!isBookable(p)) return "";
    var times = bookingTimeOptions().map(function (t) {
      return '<option value="' + t + '">' + t + "</option>";
    }).join("");
    var locOpts = (p.locations && p.locations.length ? p.locations.map(function (l) { return l.name; }) : ["尖沙咀", "佐敦", "中環", "荃灣"])
      .map(function (name) {
        return '<option value="' + esc(name) + '">' + esc(name) + "</option>";
      }).join("") + '<option value="未定／由專人建議">未定／由專人建議</option>';

    return '<h2 id="booking-title">即時預約</h2>' +
      '<div class="booking-box">' +
        '<p class="booking-lead">填妥資料後按「立即透過 WhatsApp 預約」，系統會即時為您開啟填妥資料的 WhatsApp 對話（官方號碼 <strong>' + PHONE_DISPLAY + '</strong>），專人於辦公時間內儘快回覆確認。</p>' +
        '<form class="booking-form" id="bookingForm">' +
          '<div class="booking-field"><label for="bkName">姓名 *</label><input id="bkName" name="name" type="text" autocomplete="name" required maxlength="60" placeholder="請輸入姓名"></div>' +
          '<div class="booking-field"><label for="bkPhone">聯絡電話 *</label><input id="bkPhone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="20" pattern="[0-9+\\-\\s]{8,20}" title="請輸入有效的聯絡電話" placeholder="例如 9123 4567"></div>' +
          '<div class="booking-field"><label for="bkLocation">檢查地點 *</label><select id="bkLocation" name="location" required><option value="">請選擇地點</option>' + locOpts + "</select></div>" +
          '<div class="booking-field"><label for="bkPeople">檢查人數 *</label><input id="bkPeople" name="people" type="number" min="1" max="20" step="1" value="1" required inputmode="numeric"></div>' +
          '<div class="booking-field"><label for="bkDate">期望日期 *</label><input id="bkDate" name="date" type="date" required min="' + todayValue() + '"></div>' +
          '<div class="booking-field"><label for="bkTime">期望時段 *</label><select id="bkTime" name="time" required><option value="">請選擇時段</option>' + times + "</select></div>" +
          '<div class="booking-field booking-field--full">' +
            '<button class="btn btn--whatsapp btn--lg btn--block" type="submit" id="bkSubmit">' + icon("whatsapp") + " 立即透過 WhatsApp 預約</button>" +
          "</div>" +
          '<div class="hp-field" aria-hidden="true"><label for="bkHoney">請勿填寫</label><input id="bkHoney" name="_honey" type="text" tabindex="-1" autocomplete="off"></div>' +
        "</form>" +
        '<p class="booking-privacy">資料只用作預約確認及聯絡用途。提交後系統同時會在背景嘗試備份通知我們，絕不延誤 WhatsApp 預約。</p>' +
        '<div class="booking-status" id="bookingStatus" role="status" aria-live="polite"></div>' +
      "</div>";
  }

  function sendBackgroundBackup(p, d) {
    try {
      if (typeof AbortController === "undefined" || typeof fetch === "undefined") return;
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 4000);
      fetch("https://formsubmit.co/ajax/" + BOOKING_EMAIL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          _subject: "即時預約｜" + p.code + " " + p.name,
          _template: "table",
          _captcha: "false",
          "項目全名": p.name,
          "計劃編號": p.code,
          "體檢中心": p.centre,
          "姓名": d.name,
          "聯絡電話": d.phone,
          "檢查地點": d.location,
          "檢查人數": d.people,
          "期望日期": d.date,
          "期望時段": d.time,
          "提交時間": new Date().toLocaleString("zh-HK", { timeZone: "Asia/Hong_Kong" })
        })
      }).then(function () { clearTimeout(timer); }).catch(function () { clearTimeout(timer); });
    } catch (err) {
      // silent non-blocking backup
    }
  }

  function initBookingForm(p) {
    var form = document.getElementById("bookingForm");
    if (!form) return;
    var status = document.getElementById("bookingStatus");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (document.getElementById("bkHoney").value) return;

      var d = {
        name: document.getElementById("bkName").value.trim(),
        phone: document.getElementById("bkPhone").value.trim(),
        location: document.getElementById("bkLocation").value,
        people: document.getElementById("bkPeople").value.trim(),
        date: document.getElementById("bkDate").value,
        time: document.getElementById("bkTime").value
      };
      if (!d.name || !d.phone || !d.location || !d.people || !d.date || !d.time) {
        status.className = "booking-status booking-error";
        status.textContent = "請填妥所有必填欄位（包括檢查地點）。";
        return;
      }

      if (window.mrlabTrack) {
        window.mrlabTrack("booking_submit", {
          plan_code: p.code,
          plan_name: p.name,
          value: p.priceValue || 0,
          currency: "HKD"
        });
      }

      var msg = "你好，我想預約【" + p.name + "】（" + p.code + "）\n" +
        "・姓名：" + d.name + "\n" +
        "・聯絡電話：" + d.phone + "\n" +
        "・檢查地點：" + d.location + "\n" +
        "・檢查人數：" + d.people + " 人\n" +
        "・期望日期：" + d.date + "\n" +
        "・期望時段：" + d.time + "\n" +
        "請問最快何時有位？";
      var wa = buildWaUrl(msg);

      // Non-blocking background backup (never hangs UX)
      sendBackgroundBackup(p, d);

      // Show instant confirmation panel
      status.className = "booking-status booking-success";
      status.innerHTML = "<strong>預約資料已準備妥當</strong>" +
        "<p>請點擊下方按鈕發送 WhatsApp 訊息至官方號碼 <strong>" + PHONE_DISPLAY + "</strong>，專人將於辦公時間內儘快回覆確認。</p>" +
        '<div class="booking-success-actions">' +
          '<a class="btn btn--whatsapp" href="' + wa + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="booking_confirm" data-plan-code="' + esc(p.code) + '" data-plan-name="' + esc(p.name) + '">' + icon("whatsapp") + " 立即開啟 WhatsApp 發送預約</a>" +
        "</div>";

      // Attempt to open WhatsApp automatically
      try {
        window.open(wa, "_blank", "noopener");
      } catch (err) {
        // user can click the green button above
      }
    });
  }

  function bookingBadge(p) {
    if (isPopular(p)) return '<span class="badge badge--partner">最受歡迎旗艦</span>';
    if (p.category === "featured") return '<span class="badge badge--auth">接受 WhatsApp 預約</span>';
    return '<span class="badge badge--enquiry">計劃資料</span>';
  }

  function bookingNote(p) {
    if (isMrLabPlan(p)) return "接受 WhatsApp 預約（官方號碼：" + PHONE_DISPLAY + "）";
    if (isSourceEnquiry(p)) return "收費、服務地點及預約安排可向" + p.centre + "查詢。";
    if (p.authorised === true) return "此計劃由" + p.centre + "提供，可透過本平台 WhatsApp 查詢及預約。";
    if (p.authorised === false) return "【" + p.name + "】此體檢中心無授權本平台代為預約，請直接聯絡該體檢中心自行預約。";
    return "收費、服務地點及預約安排可向體檢中心查詢。";
  }

  function locationSummary(c) {
    if (c.name === YIJIA_CENTRE) return "4 個核心地點 · 星期一至日及公眾假期營業";
    return (c.locations.length ? c.locations.length + " 個地點" : "服務地點待查詢") + " · " +
      (c.plans.length ? c.plans.length + " 個計劃" : "可向中心查詢詳情");
  }

  function priceLabel() {
    return "優惠價";
  }

  function centreImage(name, index) {
    var byName = (window.CENTRE_IMAGE_NAMES || {})[name];
    var src = byName || "assets/images/centre-" + String(index).padStart(2, "0") + ".png";
    return '<img class="centre-img" src="' + esc(src) + '" alt="' + esc(name) + ' 標誌" loading="lazy">';
  }

  function planImage(p) {
    var src = cardCoverSrc(p);
    var poster = isPoster(p);
    var alt = p.name + " 優惠圖";
    return '<a class="card-link" href="plan-detail.html?id=' + encodeURIComponent(p.id) + '" aria-label="' + esc("查看計劃詳情：" + p.name) + '">' +
      '<img class="card-img' + (poster ? " card-img--poster" : "") + '" src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy"></a>';
  }

  function waText(p) {
    if (p.whatsappText) return p.whatsappText;
    if (isSourceEnquiry(p) || p.authorised == null) {
      return "你好，我想查詢【" + p.name + "】（" + p.code + "，" + p.centre + "）。請問收費、檢查詳情、服務地點、可用時段及預約安排？";
    }
    if (p.authorised === true) {
      return "你好，我想查詢及預約【" + p.name + "】（" + p.code + "），請提供詳情及可用時段。";
    }
    return "你好，我想查詢【" + p.name + "】（" + p.code + "），請提供體檢中心聯絡方式。";
  }

  function waLink(p) {
    return buildWaUrl(waText(p));
  }

  function money(p) {
    return p.price || "n.a.";
  }

  var lbState = { scale: 1, x: 0, y: 0, min: 1, max: 4 };

  function updateLightboxTransform() {
    var img = document.getElementById("lightboxImg");
    var stage = document.getElementById("lightboxStage");
    var label = document.getElementById("lbZoomLabel");
    var outBtn = document.getElementById("lbZoomOut");
    var inBtn = document.getElementById("lbZoomIn");
    if (!img) return;
    if (lbState.scale <= 1.001) {
      lbState.scale = 1;
      lbState.x = 0;
      lbState.y = 0;
    }
    img.style.transform = "translate(" + lbState.x + "px, " + lbState.y + "px) scale(" + lbState.scale + ")";
    if (label) label.textContent = Math.round(lbState.scale * 100) + "%";
    if (stage) stage.classList.toggle("is-zoomed", lbState.scale > 1);
    if (outBtn) outBtn.disabled = lbState.scale <= lbState.min;
    if (inBtn) inBtn.disabled = lbState.scale >= lbState.max;
  }

  function setLightboxScale(nextScale) {
    lbState.scale = Math.max(lbState.min, Math.min(lbState.max, Math.round(nextScale * 100) / 100));
    updateLightboxTransform();
  }

  function resetLightboxZoom() {
    lbState.scale = 1;
    lbState.x = 0;
    lbState.y = 0;
    updateLightboxTransform();
  }

  function ensureLightbox() {
    var lb = document.getElementById("posterLightbox");
    if (lb) return lb;
    lb = document.createElement("div");
    lb.id = "posterLightbox";
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "原裝單張預覽");
    lb.innerHTML = '<div class="lightbox-inner">' +
      '<div class="lightbox-toolbar">' +
        '<div class="lightbox-controls">' +
          '<button type="button" class="lightbox-btn" id="lbZoomOut" aria-label="縮小圖片">－</button>' +
          '<span class="lightbox-zoom-label" id="lbZoomLabel">100%</span>' +
          '<button type="button" class="lightbox-btn" id="lbZoomIn" aria-label="放大圖片">＋</button>' +
          '<button type="button" class="lightbox-btn" id="lbReset" aria-label="重設大小">重設</button>' +
        "</div>" +
        '<span class="lightbox-hint">滾輪或雙指縮放・放大後可拖曳移動</span>' +
        '<button type="button" class="lightbox-close" id="lightboxClose" aria-label="關閉預覽">&times;</button>' +
      "</div>" +
      '<div class="lightbox-stage" id="lightboxStage">' +
        '<img id="lightboxImg" alt="原裝單張放大圖" draggable="false">' +
      "</div>" +
      "</div>";
    document.body.appendChild(lb);

    function close() {
      lb.classList.remove("open");
      document.body.style.overflow = "";
    }
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.getElementById("lightboxClose").addEventListener("click", close);
    document.getElementById("lbZoomIn").addEventListener("click", function () { setLightboxScale(lbState.scale + 0.5); });
    document.getElementById("lbZoomOut").addEventListener("click", function () { setLightboxScale(lbState.scale - 0.5); });
    document.getElementById("lbReset").addEventListener("click", resetLightboxZoom);
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "+" || e.key === "=") setLightboxScale(lbState.scale + 0.5);
      else if (e.key === "-") setLightboxScale(lbState.scale - 0.5);
      else if (e.key === "0") resetLightboxZoom();
    });

    var stage = document.getElementById("lightboxStage");
    stage.addEventListener("wheel", function (e) {
      e.preventDefault();
      var delta = e.deltaY < 0 ? 0.25 : -0.25;
      setLightboxScale(lbState.scale + delta);
    }, { passive: false });

    stage.addEventListener("dblclick", function () {
      if (lbState.scale > 1.1) resetLightboxZoom();
      else setLightboxScale(2);
    });

    // Pointer drag (mouse & single-finger touch)
    var dragging = false;
    var startX = 0, startY = 0, origX = 0, origY = 0;
    var activePointers = {};
    var pinchStartDist = 0, pinchStartScale = 1;

    function pointerDist() {
      var keys = Object.keys(activePointers);
      if (keys.length < 2) return 0;
      var a = activePointers[keys[0]];
      var b = activePointers[keys[1]];
      return Math.hypot(a.x - b.x, a.y - b.y);
    }

    stage.addEventListener("pointerdown", function (e) {
      stage.setPointerCapture(e.pointerId);
      activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(activePointers).length === 2) {
        dragging = false;
        pinchStartDist = pointerDist();
        pinchStartScale = lbState.scale;
      } else if (lbState.scale > 1) {
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        origX = lbState.x;
        origY = lbState.y;
        stage.classList.add("is-dragging");
      }
    });

    stage.addEventListener("pointermove", function (e) {
      if (!activePointers[e.pointerId]) return;
      activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(activePointers).length === 2 && pinchStartDist > 0) {
        var dist = pointerDist();
        setLightboxScale(pinchStartScale * (dist / pinchStartDist));
      } else if (dragging && lbState.scale > 1) {
        lbState.x = origX + (e.clientX - startX);
        lbState.y = origY + (e.clientY - startY);
        updateLightboxTransform();
      }
    });

    function endPointer(e) {
      delete activePointers[e.pointerId];
      if (Object.keys(activePointers).length < 2) pinchStartDist = 0;
      if (Object.keys(activePointers).length === 0) {
        dragging = false;
        stage.classList.remove("is-dragging");
      }
    }
    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);

    return lb;
  }

  function openLightbox(src, alt) {
    var lb = ensureLightbox();
    var img = document.getElementById("lightboxImg");
    img.src = src;
    img.alt = alt || "原裝單張放大圖";
    resetLightboxZoom();
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function renderHeader() {
    var page = document.body.dataset.page || "";
    var navPage = page === "home" ? "index" : page;
    var isPartner = page === "partner";
    var items = [
      ["index", "首頁", "index.html"],
      ["plans", "體檢計劃", "plans.html"],
      ["guide", "體檢攻略", "guide.html"],
      ["centres", "體檢中心", "centres.html"],
      ["items", "項目解說", "items.html"],
      ["about", "關於我們", "about.html"],
      ["partner", "加入我們", "partner.html"]
    ];
    var nav = items.map(function (x) {
      return '<a href="' + x[2] + '"' + (navPage === x[0] ? ' class="active"' : "") + ">" + x[1] + "</a>";
    }).join("");
    document.getElementById("site-header").innerHTML =
      '<div class="container header-inner">' +
        '<a class="brand" href="index.html" aria-label="MR Lab 首頁">' +
          '<img src="assets/images/logo-mrlab.png" alt="MR Lab 標誌">' +
          '<span class="brand-text"><strong>MR LAB</strong><span>化驗所優惠站</span></span>' +
        "</a>" +
        '<nav class="main-nav" id="mainNav" aria-label="主導覽">' + nav + "</nav>" +
        '<div class="header-actions-mobile">' +
          (isPartner ? "" : '<a class="header-cta" aria-label="WhatsApp 查詢" href="' + buildWaUrl(HEADER_WA_TEXT) + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="header">' + icon("whatsapp") + '<span class="header-cta-label">WhatsApp 查詢</span></a>') +
          '<button class="nav-toggle" id="navToggle" type="button" aria-label="開啟選單" aria-expanded="false">&#9776;</button>' +
        "</div>" +
      "</div>";
    var btn = document.getElementById("navToggle");
    var navEl = document.getElementById("mainNav");
    if (btn && navEl) {
      btn.addEventListener("click", function () {
        var open = navEl.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
  }

  function renderFloatingWhatsApp() {
    if (document.body.dataset.page === "partner") return;
    if (!document.getElementById("waFloat")) {
      var link = document.createElement("a");
      link.id = "waFloat";
      link.className = "wa-float";
      link.href = buildWaUrl(FLOATING_WA_TEXT);
      link.target = "_blank";
      link.rel = "noopener";
      link.setAttribute("aria-label", "WhatsApp 查詢及預約");
      link.setAttribute("data-track", "whatsapp");
      link.setAttribute("data-track-source", "floating");
      link.innerHTML = icon("whatsapp") + '<span class="wa-float-label">WhatsApp 預約</span>';
      document.body.appendChild(link);
    }

    if (!document.getElementById("mobileStickyBar")) {
      var bar = document.createElement("div");
      bar.id = "mobileStickyBar";
      bar.className = "mobile-sticky-bar";
      var isDetail = document.body.dataset.page === "detail";
      bar.innerHTML = (isDetail
        ? '<a class="btn btn--outline" href="#booking-title">填表預約</a>'
        : '<a class="btn btn--outline" href="plan-detail.html?id=p01">熱門旗艦 P01</a>') +
        '<a class="btn btn--whatsapp" href="' + buildWaUrl(FLOATING_WA_TEXT) + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="mobile_bar">' + icon("whatsapp") + " WhatsApp 預約</a>";
      document.body.appendChild(bar);
    }
  }

  function renderFooter() {
    var isPartner = document.body.dataset.page === "partner";
    document.getElementById("site-footer").innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div><h4>MR LAB 化驗所優惠站</h4>' +
            '<p class="disclaimer">為香港市民搜羅清晰透明的體檢優惠資訊，涵蓋計劃內容、體檢中心及服務地點。本站只提供資訊查閱，不提供診斷、治療或醫療建議。</p></div>' +
          '<div><h4>網站導覽</h4><ul><li><a href="index.html">首頁</a></li><li><a href="plans.html">全部體檢計劃</a></li><li><a href="guide.html">香港體檢比較攻略</a></li><li><a href="voucher-guide.html">醫療券體檢攻略</a></li><li><a href="centres.html">體檢中心列表</a></li><li><a href="items.html">體檢項目解說</a></li><li><a href="about.html">關於我們</a></li><li><a href="partner.html">加入我們</a></li></ul></div>' +
          '<div><h4>熱門分類</h4><ul><li><a href="plans.html?cat=featured">精選優惠</a></li><li><a href="plans.html?cat=general">一般／全身</a></li><li><a href="plans.html?cat=abdominal">腹腔相關</a></li><li><a href="plans.html?cat=women">女性檢查</a></li><li><a href="plans.html?cat=cancer">癌症相關</a></li></ul></div>' +
          (isPartner
            ? '<div><h4>商戶合作申請</h4><ul><li>請於本頁填寫商戶合作申請表，我們將盡快聯絡跟進。</li><li>辦公時間：09:00–17:30（星期一至日及公眾假期）</li></ul></div>'
            : '<div><h4>快速查詢及預約</h4><ul><li>官方 WhatsApp / 電話：</li><li class="footer-phone">' + PHONE_DISPLAY + '</li><li>辦公時間：09:00–17:30（星期一至日及公眾假期）</li></ul>' +
              '<a class="btn btn--whatsapp btn--small" style="margin-top:10px" href="' + buildWaUrl(FLOATING_WA_TEXT) + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="footer">' + icon("whatsapp") + " WhatsApp 查詢</a></div>") +
        "</div>" +
        '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' MR Lab 化驗所優惠站. All rights reserved.</span>' +
          '<span>本站只提供優惠資訊，不提供診斷、治療或醫療建議。</span></div>' +
      "</div>";
  }

  function planCard(p) {
    var authBadge = bookingBadge(p);
    var detailUrl = "plan-detail.html?id=" + encodeURIComponent(p.id);
    var note = isMrLabPlan(p) ? '<p class="note note--enquiry">' + esc(bookingNote(p)) + "</p>" : "";
    return '<article class="card">' +
      planImage(p) +
      '<div class="card-body">' +
        '<div class="card-top"><span class="badge badge--code">' + esc(p.code) + "</span>" +
          '<span class="badge badge--cat">' + esc(CAT_LABEL[p.category] || p.categoryLabel || "體檢計劃") + "</span>" + authBadge + "</div>" +
        '<h3><a href="' + detailUrl + '">' + esc(p.name) + "</a></h3>" +
        '<p class="centre">' + esc(p.centre) + (p.itemCount ? " · " + esc(p.itemCount) : "") + "</p>" +
        '<p class="summary">' + esc(p.highlight || "請點擊查看完整檢查內容") + "</p>" +
        '<div class="price-row"><span class="price-label">' + priceLabel(p) + '</span><span class="price-value">' + esc(money(p)) + "</span></div>" +
        (showWhatsApp(p) ? '<div class="card-actions">' +
          '<a class="btn btn--whatsapp btn--small" href="' + waLink(p) + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="card" data-plan-code="' + esc(p.code) + '" data-plan-name="' + esc(p.name) + '">' + icon("whatsapp") + " WhatsApp 查詢及預約</a>" +
          '<a class="btn btn--outline btn--small" href="' + detailUrl + '">查看檢查詳情</a>' +
        "</div>" : '<div class="card-actions"><a class="btn btn--outline btn--small" href="' + detailUrl + '">查看檢查詳情</a></div>') + note +
      "</div></article>";
  }

  function popularBlock(p) {
    var detailUrl = "plan-detail.html?id=" + encodeURIComponent(p.id);
    var groups = [
      ["scan", "全腹腔超聲波檢查", "涵蓋肝膽胰脾腎及膀胱"],
      ["shield", "DR70 癌症風險指標", "14 項癌症風險血液指標"],
      ["lab", "全身超過58項指標", "血液、肝腎、尿液及大便"]
    ].map(function (g) {
      return '<div class="popular-group"><span class="popular-group-icon">' + icon(g[0]) + "</span>" +
        "<span><strong>" + g[1] + "</strong><small>" + g[2] + "</small></span></div>";
    }).join("");
    var audience = (p.audience || []).map(function (a) {
      return "<li>" + icon("check") + "<span>" + esc(a) + "</span></li>";
    }).join("");
    return '<article class="popular-card">' +
      '<div class="popular-media">' +
        '<a class="popular-link" href="' + detailUrl + '" aria-label="' + esc("查看計劃詳情：" + p.name) + '">' +
          '<img src="' + esc(cardCoverSrc(p)) + '" alt="' + esc(p.name + " 封面圖") + '">' +
        "</a>" +
        '<div class="popular-media-foot"><span>' + esc(p.centre) + '</span><strong>中環・尖沙咀・佐敦・荃灣</strong></div>' +
      "</div>" +
      '<div class="popular-body">' +
        '<span class="popular-flag">' + icon("star") + " 最多人選擇・旗艦推介</span>" +
        '<h3><a href="' + detailUrl + '">' + esc(p.name) + "</a></h3>" +
        '<p class="popular-highlight">' + esc(p.highlight) + "</p>" +
        '<dl class="popular-facts">' +
          '<div><dt>體檢中心</dt><dd>' + esc(p.centre) + "</dd></div>" +
          '<div><dt>項目數</dt><dd>' + esc(p.itemCount) + "</dd></div>" +
          '<div class="popular-fact--price"><dt>' + priceLabel(p) + '</dt><dd class="popular-price">' + esc(money(p)) + "</dd></div>" +
        "</dl>" +
        '<h4 class="popular-subhead">適用對象及重點</h4>' +
        '<ul class="popular-audience">' + audience + "</ul>" +
        featuresHtml(p, true) +
        '<h4 class="popular-subhead">重點檢查內容</h4>' +
        '<div class="popular-groups">' + groups + "</div>" +
        '<div class="popular-actions">' +
          '<a class="btn btn--whatsapp btn--lg" href="' + waLink(p) + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="popular" data-plan-code="' + esc(p.code) + '" data-plan-name="' + esc(p.name) + '">' + icon("whatsapp") + " WhatsApp 查詢及預約</a>" +
          '<a class="btn btn--outline" href="' + detailUrl + '">查看全部檢查內容</a>' +
        "</div>" +
        '<p class="popular-note">' + esc(bookingNote(p)) + "</p>" +
      "</div>" +
    "</article>";
  }

  function renderPartnerSpotlight() {
    var root = document.getElementById("partner-spotlight");
    if (!root) return;
    var yijia = (window.EXTRA_CENTRES || []).filter(function (c) { return c.name === YIJIA_CENTRE; })[0];
    var locs = yijia && yijia.locations ? yijia.locations : [];
    var branchesHtml = locs.map(function (l) {
      return '<div class="partner-branch"><strong>' + esc(l.name) + "</strong>" + esc(l.address) + "</div>";
    }).join("");
    root.innerHTML = '<article class="partner-spotlight">' +
      '<div class="partner-photo">' +
        '<img src="assets/images/clinic-lounge.jpg" alt="醫家健康體檢中心舒適現代的診所接待環境" loading="lazy">' +
        '<span class="partner-photo-badge">' + icon("shield") + " 精選官方合作體檢中心</span>" +
      "</div>" +
      '<div class="partner-copy">' +
        '<img class="partner-logo" src="assets/images/centre-02.png" alt="醫家健康體檢中心標誌" loading="lazy">' +
        "<h3>醫家健康體檢中心</h3>" +
        "<p>設於港九新界 4 大核心商業區，環境整潔舒適、私隱度高。全由香港醫護團隊以廣東話親切接待，星期一至星期日及公眾假期照常服務，方便上班族及家庭安排。</p>" +
        '<div class="partner-branches">' + branchesHtml + "</div>" +
        '<div class="partner-meta">' +
          "<span>" + icon("clock") + " 09:00–17:30（午膳 13:00–14:00）</span>" +
          "<span>" + icon("pin") + " 港鐵沿線步行可達</span>" +
        "</div>" +
        '<div class="partner-actions">' +
          '<a class="btn btn--whatsapp" href="' + buildWaUrl("你好，我想查詢醫家健康體檢中心的服務及預約時段。") + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="partner_spotlight">' + icon("whatsapp") + " WhatsApp 查詢及預約</a>" +
          '<a class="btn btn--outline" href="centres.html">查看全部體檢中心</a>' +
        "</div>" +
      "</div>" +
    "</article>";
  }

  function initHome() {
    var popularRoot = document.getElementById("popular-grid");
    if (popularRoot && POPULAR.length) popularRoot.innerHTML = popularBlock(POPULAR[0]);
    document.getElementById("featured-grid").innerHTML = FEATURED.map(planCard).join("");
    renderPartnerSpotlight();

    var dbRoot = document.getElementById("database-preview");
    if (dbRoot) {
      dbRoot.innerHTML = ITEMS.map(function (g, idx) {
        var rows = g.items.map(function (it) {
          return '<li><div class="db-item-head"><strong>' + esc(it.name) + "</strong><span>" + esc(it.en) + "</span></div>" +
            "<p>" + esc(it.desc) + "</p></li>";
        }).join("");
        return '<details class="db-row"' + (idx === 0 ? " open" : "") + ">" +
          '<summary><span class="db-row-title">' + esc(g.name) + '</span><span class="db-row-meta">' + g.items.length + ' 項</span><i aria-hidden="true"></i></summary>' +
          '<div class="db-detail"><p class="db-intro">' + esc(g.intro) + '</p><ul class="db-items">' + rows + "</ul></div>" +
        "</details>";
      }).join("");
    }

    var cats = [
      ["general", "一般／全身檢查", "基本指標、三高、肝腎功能、超聲波及心電圖", "lab"],
      ["abdominal", "腹腔相關檢查", "腹部超聲波、CT／MRI、胃腸鏡、肝臟健康", "scan"],
      ["women", "女性體檢計劃", "婦科超聲波、柏氏抹片、HPV 及女性癌症指標", "female"],
      ["cancer", "癌症相關檢查", "癌症指標、低劑量 CT、糞便 DNA 及 CTC 篩檢", "shield"]
    ];
    document.getElementById("category-grid").innerHTML = cats.map(function (c) {
      return '<a class="cat-card" href="plans.html?cat=' + c[0] + '">' +
        '<span class="cat-icon">' + icon(c[3]) + "</span><span><h3>" + c[1] + "</h3><span>" + c[2] + "</span></span></a>";
    }).join("");

    var centres = uniqueCentres(true);
    document.getElementById("centre-preview").innerHTML = centres.slice(0, 6).map(function (c, i) {
      var badge = c.name === YIJIA_CENTRE ? '<span class="badge badge--partner">精選合作中心</span>' : "";
      return '<article class="card centre-card">' +
        centreImage(c.name, i + 1) +
        '<div class="card-top"><span class="badge badge--code">' + String(i + 1).padStart(2, "0") + "</span>" + badge + "</div>" +
        "<h3>" + esc(c.name) + "</h3>" +
        '<p class="meta">' + locationSummary(c) + "</p>" +
        (c.locations.length ? "<ul>" + c.locations.slice(0, 2).map(function (l) {
          return "<li><strong>" + esc(l.name) + '</strong><div class="addr">' + esc(l.address || "地址請向中心查詢") + "</div></li>";
        }).join("") + "</ul>" : '<p class="meta">服務地點及時間請向體檢中心查詢</p>') +
        '<div class="centre-actions"><a class="text-link" href="centres.html">查看詳情 ' + icon("arrow") + "</a></div></article>";
    }).join("");
  }

  function uniqueCentres(includeExtras) {
    var map = {};

    function ensure(name) {
      if (!map[name]) {
        map[name] = { name: name, plans: [], locations: [], index: Object.keys(map).length, _seen: {} };
      }
      return map[name];
    }

    function addLocations(centre, locations) {
      (locations || []).forEach(function (l) {
        var key = (l.name || "") + "|" + (l.address || "");
        if (!centre._seen[key]) {
          centre._seen[key] = true;
          centre.locations.push(l);
        }
      });
    }

    ALL.forEach(function (p) {
      var centre = ensure(p.centre);
      centre.plans.push(p);
      addLocations(centre, p.locations);
    });

    if (includeExtras) {
      (window.EXTRA_CENTRES || []).forEach(function (c) {
        var centre = ensure(c.name);
        addLocations(centre, c.locations);
      });
    }

    var mrlab = map[MRLAB_CENTRE];
    if (mrlab && !mrlab.locations.length) {
      mrlab.locations = MRLAB_LOCATION_LIST;
    }

    var list = Object.keys(map).map(function (k) { return map[k]; });
    function rank(name) {
      if (name.indexOf(MRLAB_CENTRE) === 0) return 0;
      if (name.indexOf(YIJIA_CENTRE) === 0) return 1;
      return 2;
    }
    list.sort(function (a, b) {
      return rank(a.name) - rank(b.name) || a.index - b.index;
    });
    return list;
  }

  function getParam(name) {
    var m = new RegExp("[?&]" + name + "=([^&#]*)").exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : "";
  }

  function initPlans() {
    var chips = document.querySelectorAll(".chip[data-cat]");
    var search = document.getElementById("planSearch");
    var popularRoot = document.getElementById("popular-plan");
    var popular = POPULAR[0] || null;
    var cat = getParam("cat") || "all";

    function matches(p, q) {
      if (!q) return true;
      var hay = [p.name, p.centre, p.code, p.highlight, (p.locations || []).map(function (l) { return l.name; }).join(" ")].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    }

    function apply() {
      var q = (search.value || "").trim().toLowerCase();
      chips.forEach(function (c) { c.classList.toggle("active", c.dataset.cat === cat); });
      var list, showPopular;
      if (CAT_TOP_CODES[cat]) {
        var tops = CAT_TOP_CODES[cat].map(findPlanByCode).filter(function (p) {
          return p && matches(p, q);
        });
        list = tops.concat(GRID_PLANS.filter(function (p) {
          return p.category === cat && matches(p, q);
        }));
        showPopular = false;
      } else {
        list = GRID_PLANS.filter(function (p) {
          if (cat !== "all" && p.category !== cat) return false;
          return matches(p, q);
        });
        showPopular = !!(popular && popularRoot && (cat === "all" || cat === "featured") && matches(popular, q));
      }
      if (popularRoot) {
        popularRoot.innerHTML = showPopular ? popularBlock(popular) : "";
        popularRoot.hidden = !showPopular;
      }
      var total = list.length + (showPopular ? 1 : 0);
      document.getElementById("resultCount").textContent = "共 " + total + " 個計劃" + (cat === "all" ? "" : "（" + (CAT_LABEL[cat] || cat) + "）");
      document.getElementById("plans-grid").innerHTML = list.length
        ? list.map(planCard).join("")
        : '<div class="empty">找不到符合條件的體檢計劃，請嘗試其他關鍵字或分類。</div>';
    }

    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        cat = c.dataset.cat;
        var url = cat === "all" ? "plans.html" : "plans.html?cat=" + cat;
        history.replaceState(null, "", url);
        apply();
      });
    });
    search.addEventListener("input", apply);
    apply();
  }

  function initDetail() {
    var id = getParam("id");
    var p = findPlan(id);
    var root = document.getElementById("detail-root");
    if (!p) {
      root.innerHTML = '<div class="container section"><div class="empty">找不到此計劃，請返回 <a class="text-link" href="plans.html">全部體檢計劃</a>。</div></div>';
      return;
    }
    document.title = p.name + " | MR Lab 化驗所優惠站";

    // Dynamic SEO & JSON-LD schema for GEO / AI Search visibility
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", p.name + "（" + money(p) + "，" + p.centre + "）。" + (p.highlight || "清晰列明檢查項目、適用對象及分店資訊。"));
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", "https://www.mrlabhk.com/plan-detail.html?id=" + encodeURIComponent(p.id));
    var oldSchema = document.getElementById("planJsonLd");
    if (oldSchema) oldSchema.remove();
    var schemaEl = document.createElement("script");
    schemaEl.id = "planJsonLd";
    schemaEl.type = "application/ld+json";
    schemaEl.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "MedicalTestPanel",
      "name": p.name,
      "description": p.highlight || p.name,
      "url": "https://www.mrlabhk.com/plan-detail.html?id=" + encodeURIComponent(p.id),
      "image": "https://www.mrlabhk.com/" + p.image,
      "offers": {
        "@type": "Offer",
        "price": String(p.priceValue || ""),
        "priceCurrency": "HKD",
        "availability": "https://schema.org/InStock",
        "url": "https://www.mrlabhk.com/plan-detail.html?id=" + encodeURIComponent(p.id)
      },
      "provider": {
        "@type": "MedicalOrganization",
        "name": p.centre
      }
    });
    document.head.appendChild(schemaEl);

    var audience = (p.audience || []).map(function (a) {
      return "<li>" + icon("check") + "<span>" + esc(a) + "</span></li>";
    }).join("");

    var exams = (p.examSections || []).map(function (s, idx) {
      return '<details class="exam-accordion"' + (idx < 2 ? " open" : "") + ">" +
        '<summary><span>' + esc(s.title) + '</span><span class="exam-accordion-meta">' + s.items.length + ' 項</span><span class="exam-accordion-plus" aria-hidden="true">+</span></summary>' +
        "<ul>" + s.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
      "</details>";
    }).join("");

    var locList = (p.locations && p.locations.length) ? p.locations : (isMrLabPlan(p) ? MRLAB_LOCATION_LIST : []);
    var locs = locList.map(function (l) {
      return '<div class="location"><h4>' + esc(l.name) + "</h4>" +
        (l.address ? '<p><span class="lbl">地址</span>' + esc(l.address) + "</p>" : "") +
        ((l.hours || []).length ? '<p><span class="lbl">辦公時間</span>' + esc(l.hours.join("；")) + "</p>" : "") +
        (l.phone ? '<p><span class="lbl">電話</span>' + esc(l.phone) + "</p>" : "") +
        (l.note ? '<p><span class="lbl">備註</span>' + esc(l.note) + "</p>" : "") +
        "</div>";
    }).join("");
    var authNote = bookingNote(p);

    var quickBar = '<div class="detail-quick-bar">' +
      '<div class="detail-quick-top"><div><span class="price-label">' + priceLabel(p) + '</span><div class="detail-quick-price">' + esc(money(p)) + "</div></div>" +
      '<span class="badge badge--cat">' + esc(p.itemCount || "體檢計劃") + "</span></div>" +
      (showWhatsApp(p)
        ? '<div class="detail-quick-actions">' +
            '<a class="btn btn--whatsapp btn--small" href="' + waLink(p) + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="detail_quick" data-plan-code="' + esc(p.code) + '" data-plan-name="' + esc(p.name) + '">' + icon("whatsapp") + " WhatsApp 預約</a>" +
            (isBookable(p) ? '<a class="btn btn--outline btn--small" href="#booking-title">填寫預約表</a>' : '<a class="btn btn--outline btn--small" href="#exam-title">查看項目</a>') +
          "</div>"
        : '<a class="btn btn--outline btn--small btn--block" href="#exam-title">查看檢查內容</a>') +
    "</div>";

    var posterBar = '<div class="poster-view"><span>點擊上方圖片或右側按鈕，即可使用放大工具細閱圖片內容：</span>' +
        '<button type="button" class="poster-btn" id="openPosterBtn">' + icon("zoom") + " 放大查看圖片</button></div>";

    var examSectionHtml = '<h2 id="exam-title">檢查內容</h2>' +
      (exams
        ? '<div class="accordion-controls"><button type="button" class="accordion-toggle-btn" id="expandAllBtn">全部展開</button><button type="button" class="accordion-toggle-btn" id="collapseAllBtn">全部收合</button></div>' + exams
        : "<p>請向體檢中心查詢詳細項目。</p>");

    root.innerHTML =
      '<div class="page-head"><div class="container"><div class="breadcrumb"><a href="index.html">首頁</a> / <a href="plans.html">全部體檢計劃</a> / ' + esc(p.code) + "</div>" +
        '<div class="detail-head-badges"><span class="badge badge--code">' + esc(p.code) + "</span>" +
        '<span class="badge badge--cat">' + esc(CAT_LABEL[p.category] || p.categoryLabel) + "</span>" +
        bookingBadge(p) + "</div>" +
        "<h1>" + esc(p.name) + "</h1><p>" + esc(p.centre) + (p.itemCount ? " · " + esc(p.itemCount) : "") + " · " + esc(money(p)) + "</p></div></div>" +
      '<div class="container section section--tight">' + quickBar + '<div class="detail-layout"><div class="detail-main">' +
        '<img class="detail-cover-img' + (isPoster(p) ? " detail-cover-img--poster" : "") + '" id="detailCoverImg" src="' + esc(cardCoverSrc(p)) + '" alt="' + esc(p.name) + '">' +
        '<div class="detail-content">' +
          posterBar +
          "<h2>基本資料</h2><dl class=\"kv\">" +
            "<dt>計劃名稱</dt><dd>" + esc(p.name) + "</dd>" +
            "<dt>體檢中心</dt><dd>" + esc(p.centre) + "</dd>" +
            "<dt>項目數</dt><dd>" + esc(p.itemCount || "n.a.") + "</dd>" +
            "<dt>" + priceLabel(p) + "</dt><dd><strong>" + esc(money(p)) + "</strong></dd>" +
          "</dl>" +
          "<h2>適用對象及重點</h2><ul class=\"audience-list\">" + audience + "</ul>" +
          (p.features && p.features.length ? "<h2>計劃特色</h2>" + featuresHtml(p, false) : "") +
          examSectionHtml +
          bookingSection(p) +
          "<h2>服務地點及時間</h2>" + (locs || (showWhatsApp(p) ? "<p>" + MRLAB_LOCATIONS + "（請經 WhatsApp 查詢詳細地址及時間）</p>" : "<p>服務地點及時間請向體檢中心查詢</p>")) +
          "<h2>查詢說明</h2><p>收費、檢查項目及服務時間可於預約時確認。</p>" +
          "<p><strong>" + esc(authNote) + "</strong></p>" +
          '<div class="medical-reminder"><h2>醫療提醒</h2><p>' + esc(MEDICAL_REMINDER) + "</p></div>" +
        "</div></div>" +
        '<aside class="detail-side">' +
          '<div class="side-card"><span class="price-label">' + priceLabel(p) + '</span><span class="price-value">' + esc(money(p)) + "</span>" +
            (showWhatsApp(p)
              ? '<label>快速 WhatsApp 查詢及預約</label>' +
                '<a class="btn btn--whatsapp btn--block" href="' + waLink(p) + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="detail" data-plan-code="' + esc(p.code) + '" data-plan-name="' + esc(p.name) + '">' + icon("whatsapp") + " WhatsApp 查詢及預約</a>" +
                (isBookable(p) ? '<a class="btn btn--outline btn--small btn--block" style="margin-top:8px" href="#booking-title">或填寫即時預約表格</a>' : "")
              : "") +
            '<p style="margin-top:12px">' + esc(authNote) + "</p></div>" +
          '<div class="side-card notice-card"><h4>官方聯絡提示</h4><p>' + (showWhatsApp(p) ? "官方 WhatsApp 號碼：" + PHONE_DISPLAY + "，專人於辦公時間內儘快回覆。" : "收費、服務地點及預約安排可向體檢中心查詢。") + "</p></div>" +
          '<div class="side-card"><h4>快速導覽</h4><div class="side-links"><a class="text-link" href="plans.html">返回全部計劃 ' + icon("arrow") + '</a><a class="text-link" href="centres.html">體檢中心列表 ' + icon("arrow") + '</a><a class="text-link" href="about.html">關於我們 ' + icon("arrow") + "</a></div></div>" +
        "</aside></div></div>";

    var posterBtn = document.getElementById("openPosterBtn");
    if (posterBtn) {
      posterBtn.addEventListener("click", function () {
        openLightbox(p.image, p.name + " 原裝單張");
      });
    }
    var detailCover = document.getElementById("detailCoverImg");
    if (detailCover) {
      detailCover.style.cursor = "zoom-in";
      detailCover.addEventListener("click", function () {
        openLightbox(p.image, p.name + " 原裝單張");
      });
    }
    var expandBtn = document.getElementById("expandAllBtn");
    var collapseBtn = document.getElementById("collapseAllBtn");
    if (expandBtn) expandBtn.addEventListener("click", function () {
      root.querySelectorAll(".exam-accordion").forEach(function (d) { d.open = true; });
    });
    if (collapseBtn) collapseBtn.addEventListener("click", function () {
      root.querySelectorAll(".exam-accordion").forEach(function (d) { d.open = false; });
    });

    initBookingForm(p);
  }

  function initCentres() {
    var list = uniqueCentres(true);
    document.getElementById("centre-count").textContent = "共 " + list.length + " 間體檢中心";
    document.getElementById("centres-grid").innerHTML = list.map(function (c, i) {
      var isYijia = c.name === YIJIA_CENTRE;
      var badge = isYijia ? '<span class="badge badge--partner">精選合作中心</span>' : (c.name === MRLAB_CENTRE ? '<span class="badge badge--auth">主打計劃執行中心</span>' : "");
      var links = c.plans.map(function (p) {
        return '<a href="plan-detail.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.code) + " " + esc(p.name) + "</a>";
      }).join("");
      var action = isYijia
        ? '<div class="centre-actions"><a class="btn btn--whatsapp btn--small" href="' + buildWaUrl("你好，我想查詢醫家健康體檢中心的服務及預約時段。") + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="centres_yijia">' + icon("whatsapp") + " WhatsApp 查詢及預約</a></div>"
        : (links ? '<div class="plan-links">' + links + "</div>" : '<p class="meta">服務詳情可向體檢中心查詢。</p>');

      return '<article class="card centre-card">' +
        centreImage(c.name, i + 1) +
        '<div class="card-top"><span class="badge badge--code">' + String(i + 1).padStart(2, "0") + "</span>" + badge + "</div>" +
        "<h3>" + esc(c.name) + "</h3>" +
        '<p class="meta">' + locationSummary(c) + "</p>" +
        (c.locations.length ? "<ul>" + c.locations.map(function (l) {
          return "<li><strong>" + esc(l.name) + '</strong><div class="addr">' + esc(l.address || "地址請向中心查詢") +
            (l.hours && l.hours.length ? " · " + esc(l.hours.join("；")) : "") +
            (l.phone ? " · 電話：" + esc(l.phone) : "") + "</div></li>";
        }).join("") + "</ul>" : '<p class="meta">服務地點及時間請向體檢中心查詢</p>') +
        action +
        "</article>";
    }).join("");
  }

  function initItems() {
    var root = document.getElementById("items-root");
    var chips = document.getElementById("item-chips");
    var search = document.getElementById("itemSearch");
    var active = "all";

    chips.innerHTML = '<button class="chip active" data-item-cat="all">全部 ' + ITEMS.reduce(function (n, g) { return n + g.items.length; }, 0) + " 項</button>" +
      ITEMS.map(function (g) {
        return '<button class="chip" data-item-cat="' + esc(g.id) + '">' + esc(g.name) + " " + g.items.length + "</button>";
      }).join("");

    function apply() {
      var q = (search.value || "").trim().toLowerCase();
      chips.querySelectorAll(".chip").forEach(function (c) { c.classList.toggle("active", c.dataset.itemCat === active); });
      var total = 0;
      var html = ITEMS.map(function (g) {
        if (active !== "all" && active !== g.id) return "";
        var rows = g.items.filter(function (it) {
          if (!q) return true;
          return (it.name + " " + it.en + " " + it.desc).toLowerCase().indexOf(q) !== -1;
        }).map(function (it) {
          total++;
          return '<details class="item-row"><summary><span class="item-name">' + esc(it.name) +
            '</span><span class="item-en">' + esc(it.en) + '</span><span class="item-plus" aria-hidden="true">＋</span></summary>' +
            '<div class="item-desc">' + esc(it.desc) + "</div></details>";
        }).join("");
        if (!rows) return "";
        return '<section class="item-group"><div class="item-group-head"><span class="cat-icon">' + icon(g.icon) +
          '</span><div><h2>' + esc(g.name) + '</h2><p>' + esc(g.intro) + "</p></div></div>" +
          '<div class="item-list">' + rows + "</div></section>";
      }).join("");
      document.getElementById("item-count").textContent = "共 " + total + " 個項目" + (q || active !== "all" ? "符合目前篩選" : "");
      root.innerHTML = html || '<div class="empty">找不到符合條件的項目，請嘗試其他關鍵字或分類。</div>';
    }

    chips.addEventListener("click", function (e) {
      var btn = e.target.closest(".chip[data-item-cat]");
      if (!btn) return;
      active = btn.dataset.itemCat;
      apply();
    });
    search.addEventListener("input", apply);
    apply();
  }

  function initPartnerForm() {
    var form = document.getElementById("partnerForm");
    if (!form) return;
    var status = document.getElementById("partnerStatus");
    var btn = document.getElementById("ptSubmit");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (document.getElementById("ptHoney").value) return;
      var merchantName = document.getElementById("ptMerchant").value.trim();
      var merchantAddress = document.getElementById("ptAddress").value.trim();
      var merchantPhone = document.getElementById("ptPhone").value.trim();
      var contactName = document.getElementById("ptContact").value.trim();
      var merchantEmail = document.getElementById("ptEmail").value.trim();
      if (!merchantName || !merchantAddress || !merchantPhone || !contactName || !merchantEmail) {
        status.className = "booking-status booking-error";
        status.textContent = "請填妥所有必填欄位。";
        return;
      }

      btn.disabled = true;
      btn.textContent = "提交中…";
      status.className = "booking-status";
      status.textContent = "正在傳送合作申請資料…";

      var payload = {
        _subject: "商戶合作申請｜" + merchantName,
        _template: "table",
        _captcha: "false",
        "商戶名": merchantName,
        "地址": merchantAddress,
        "聯絡電話": merchantPhone,
        "聯絡人名": contactName,
        "Email Address": merchantEmail,
        "提交時間": new Date().toLocaleString("zh-HK", { timeZone: "Asia/Hong_Kong" })
      };

      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;

      fetch("https://formsubmit.co/ajax/" + BOOKING_EMAIL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify(payload)
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d || {} }; });
      }).then(function (res) {
        var ok = res.ok && String(res.data.success).toLowerCase() !== "false";
        if (!ok) throw new Error(res.data.message || "submit failed");
        form.style.display = "none";
        status.className = "booking-status booking-success";
        status.innerHTML = "<strong>已收到貴商戶的合作申請</strong>" +
          "<p>感謝 <strong>" + esc(contactName) + "</strong>（" + esc(merchantName) + "）提交資料，我們將盡快透過電郵（" + esc(merchantEmail) + "）或電話（" + esc(merchantPhone) + "）聯絡跟進。</p>";
      }).catch(function () {
        if (timer) clearTimeout(timer);
        btn.disabled = false;
        btn.textContent = "提交商戶合作申請";
        status.className = "booking-status booking-error";
        status.textContent = "提交時暫時未能完成，請稍後再試一次，或確認所有資料格式正確。";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderHeader();
    renderFooter();
    renderFloatingWhatsApp();
    var page = document.body.dataset.page;
    if (page === "home") initHome();
    else if (page === "plans") initPlans();
    else if (page === "detail") initDetail();
    else if (page === "centres") initCentres();
    else if (page === "items") initItems();
    else if (page === "partner") initPartnerForm();
  });
})();
