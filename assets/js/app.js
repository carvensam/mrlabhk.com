/* MR LAB 化驗所優惠站 — 共用前端邏輯 */
(function () {
  "use strict";

  var FEATURED = window.FEATURED_DATA || [];
  var POPULAR = window.POPULAR_DATA ? [window.POPULAR_DATA] : [];
  var PLANS = window.PLANS_DATA || [];
  var ITEMS = window.ITEMS_DATA || [];
  var ALL = POPULAR.concat(FEATURED, PLANS);
  var GRID_PLANS = FEATURED.concat(PLANS);
  var WA_NUMBER = "85246151993";
  var HEADER_WA = "https://bit.ly/4CwTmHZ";
  var FLOATING_WA_TEXT = "看過網站，我想預約。";
  var MEDICAL_REMINDER = "DR70及其他腫瘤指標不能單獨確診或排除癌症，也不能替代按個人風險安排的醫療評估。";
  var MRLAB_CENTRE = "香港生物醫學核心化驗所";
  var MRLAB_CODES = /^E0[1-5]$/;
  var MRLAB_LOCATIONS = "中環、尖沙咀、佐敦、荃灣";

  var CAT_LABEL = {
    featured: "精選",
    general: "一般／全身",
    abdominal: "腹腔相關",
    women: "女性",
    cancer: "癌症相關"
  };

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function findPlan(id) {
    for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i];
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

  var BOOKING_EMAIL = "labtesthk88@gmail.com";

  function isBookable(p) {
    return p && p.category === "featured" && /^E0[1-5]$/.test(String(p.code || ""));
  }

  function bookingTimeOptions() {
    var out = [];
    for (var m = 9 * 60; m <= 18 * 60; m += 30) {
      out.push(String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"));
    }
    return out;
  }

  function todayValue() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function bookingSection(p) {
    if (!isBookable(p)) return "";
    var times = bookingTimeOptions().map(function (t) {
      return '<option value="' + t + '">' + t + "</option>";
    }).join("");
    return '<h2 id="booking-title">即時預約</h2>' +
      '<div class="booking-box">' +
        '<p class="booking-lead">填寫以下資料提交預約。提交後 <strong>48 小時內</strong>會有專人由「化驗所優惠站」官方 WhatsApp 號碼 <strong>4615 1993</strong> 聯絡你，以 WhatsApp 確認預約，請留意 WhatsApp 跟進訊息。</p>' +
        '<form class="booking-form" id="bookingForm">' +
          '<div class="booking-field"><label for="bkName">姓名 *</label><input id="bkName" name="name" type="text" autocomplete="name" required maxlength="60" placeholder="請輸入姓名"></div>' +
          '<div class="booking-field"><label for="bkPhone">聯絡電話 *</label><input id="bkPhone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="20" pattern="[0-9+\\-\\s]{8,20}" title="請輸入有效的聯絡電話" placeholder="例如 9123 4567"></div>' +
          '<div class="booking-field"><label for="bkPeople">檢查人數 *</label><input id="bkPeople" name="people" type="number" min="1" max="20" step="1" value="1" required inputmode="numeric"></div>' +
          '<div class="booking-field"><label for="bkDate">預約日期 *</label><input id="bkDate" name="date" type="date" required min="' + todayValue() + '"></div>' +
          '<div class="booking-field"><label for="bkTime">預約時間 *</label><select id="bkTime" name="time" required><option value="">請選擇時段</option>' + times + "</select></div>" +
          '<div class="booking-field booking-field--submit"><button class="btn btn--primary btn--block" type="submit" id="bkSubmit">提交預約</button></div>' +
          '<div class="hp-field" aria-hidden="true"><label for="bkHoney">請勿填寫</label><input id="bkHoney" name="_honey" type="text" tabindex="-1" autocomplete="off"></div>' +
        "</form>" +
        '<p class="booking-privacy">資料只用作確認預約及聯絡用途。提交即表示同意我們以 WhatsApp 或電話與你聯絡。</p>' +
        '<div class="booking-status" id="bookingStatus" role="status" aria-live="polite"></div>' +
      "</div>";
  }

  function showBookingSuccess(p, d) {
    if (window.mrlabTrack) window.mrlabTrack("booking_submit", { plan_code: p.code, plan_name: p.name, value: p.priceValue || 0, currency: "HKD" });
    var status = document.getElementById("bookingStatus");
    var form = document.getElementById("bookingForm");
    if (form) form.style.display = "none";
    var msg = "大家好，我已提交【" + p.name + "】（" + p.code + "）預約表格：姓名 " + d.name +
      "，聯絡電話 " + d.phone + "，檢查人數 " + d.people + " 人，預約日期 " + d.date +
      "，預約時間 " + d.time + "。請跟進。";
    var wa = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
    status.className = "booking-status booking-success";
    status.innerHTML = "<strong>預約資料已提交。</strong>" +
      "<p>我們會在 48 小時內，由「化驗所優惠站」官方 WhatsApp 號碼 4615 1993 聯絡你（WhatsApp）確認預約，請留意 WhatsApp 跟進訊息。</p>" +
      '<a class="btn btn--whatsapp btn--small" href="' + wa + '" target="_blank" rel="noopener">' + icon("whatsapp") + " WhatsApp 跟進（4615 1993）</a>";
  }

  function initBookingForm(p) {
    var form = document.getElementById("bookingForm");
    if (!form) return;
    var status = document.getElementById("bookingStatus");
    var btn = document.getElementById("bkSubmit");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (document.getElementById("bkHoney").value) return;
      var name = document.getElementById("bkName").value.trim();
      var phone = document.getElementById("bkPhone").value.trim();
      var people = document.getElementById("bkPeople").value.trim();
      var date = document.getElementById("bkDate").value;
      var time = document.getElementById("bkTime").value;
      if (!name || !phone || !people || !date || !time) {
        status.className = "booking-status booking-error";
        status.textContent = "請填寫所有必填欄位。";
        return;
      }
      var payload = {
        _subject: "即時預約｜" + p.code + " " + p.name,
        _template: "table",
        _captcha: "false",
        "項目全名": p.name,
        "計劃編號": p.code,
        "體檢中心": p.centre,
        "姓名": name,
        "聯絡電話": phone,
        "檢查人數": people,
        "預約日期": date,
        "預約時間": time,
        "提交時間": new Date().toLocaleString("zh-HK", { timeZone: "Asia/Hong_Kong" })
      };
      btn.disabled = true;
      btn.textContent = "提交中…";
      status.className = "booking-status";
      status.textContent = "正在提交預約資料…";
      fetch("https://formsubmit.co/ajax/" + BOOKING_EMAIL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d || {} }; });
      }).then(function (res) {
        var ok = res.ok && String(res.data.success).toLowerCase() !== "false";
        if (!ok) throw new Error(res.data.message || "submit failed");
        showBookingSuccess(p, { name: name, phone: phone, people: people, date: date, time: time });
      }).catch(function () {
        btn.disabled = false;
        btn.textContent = "提交預約";
        var wa = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent("大家好，我想預約【" + p.name + "】（" + p.code + "）。");
        status.className = "booking-status booking-error";
        status.innerHTML = "提交時發生問題，請稍後再試，或直接 " +
          '<a class="text-link" href="' + wa + '" target="_blank" rel="noopener">WhatsApp 4615 1993</a> ／電郵 ' +
          '<a class="text-link" href="mailto:' + BOOKING_EMAIL + '">' + BOOKING_EMAIL + "</a>。";
      });
    });
  }

  function bookingBadge(p) {
    if (isSourceEnquiry(p)) return '<span class="badge badge--enquiry">優惠查詢</span>';
    if (p.authorised === true) return '<span class="badge badge--auth">可經本平台查詢預約</span>';
    return '<span class="badge badge--enquiry">優惠查詢</span>';
  }

  function bookingNote(p) {
    if (isMrLabPlan(p)) return "接受 WhatsApp 預約";
    if (isSourceEnquiry(p)) return "可向" + p.centre + "查詢收費、服務地點及預約安排。";
    if (p.authorised === true) return "此計劃由" + p.centre + "提供，可經本平台 WhatsApp 查詢及預約。";
    if (p.authorised === false) return "【" + p.name + "】此體檢中心無授權本平台代為預約，請直接聯絡該體檢中心自行預約。";
    return "收費、服務地點及預約安排可向體檢中心查詢。";
  }

  function locationSummary(c) {
    return (c.locations.length ? c.locations.length + " 個地點" : "服務地點待查詢") + " · " +
      (c.plans.length ? c.plans.length + " 個計劃" : "暫未提供體檢計劃");
  }

  function priceLabel() {
    return "優惠價";
  }

  function centreImage(name, index) {
    var byName = (window.CENTRE_IMAGE_NAMES || {})[name];
    var src = byName || "assets/images/centre-" + String(index).padStart(2, "0") + ".png";
    return '<img class="centre-img" src="' + esc(src) + '" alt="' + esc(name) + ' 識別圖" loading="lazy">';
  }

  function planImage(p, detail) {
    var poster = isPoster(p);
    var alt = p.name + " 優惠圖";
    if (!detail) {
      var cardImg = '<img class="card-img' + (poster ? " card-img--poster" : "") + '" src="' + esc(p.image) + '" alt="' + esc(alt) + '" loading="lazy">';
      return '<a class="card-link" href="plan-detail.html?id=' + encodeURIComponent(p.id) + '" aria-label="' + esc("查看計劃詳情：" + p.name) + '">' + cardImg + "</a>";
    }
    var cls = poster ? ' class="detail-img--poster"' : "";
    var img = "<img" + cls + ' src="' + esc(p.image) + '" alt="' + esc(alt) + '">';
    return poster ? '<a class="poster-link" href="' + esc(p.image) + '" target="_blank" rel="noopener" aria-label="' + esc("查看優惠圖片：" + p.name) + '">' + img + "</a>" : img;
  }

  function waText(p) {
    if (isSourceEnquiry(p) || p.authorised == null) {
      return "大家好，我想查詢【" + p.name + "】（" + p.code + "，" + p.centre + "）。請問收費、優惠是否仍適用、適用資格、檢查詳情、服務地點、可用時段及預約安排？";
    }
    if (p.authorised === true) {
      return "大家好，我想查詢及預約【" + p.name + "】（" + p.code + "），請提供詳情及可用時段。";
    }
    return "大家好，我想查詢【" + p.name + "】（" + p.code + "）。本人了解該體檢中心無授權本平台代為預約，會直接聯絡該體檢中心自行預約，請提供聯絡方式。";
  }

  function waLink(p) {
    if (p.whatsapp) return p.whatsapp;
    if (p.whatsappText) return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(p.whatsappText);
    return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(waText(p));
  }

  function money(p) {
    return p.price || "n.a.";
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
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
      whatsapp: '<path d="M20 12a8 8 0 0 1-11.7 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M9 9c0 3 2 5 5 5l1.2-1.6 1.8.9c.3.2.4.5.2.8-.6 1.2-2 1.9-3.7 1.6-2.5-.5-4.4-2.6-4.7-5.2-.1-1.4.6-2.7 1.8-3.3.3-.2.6-.1.8.2l.8 1.6z"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (paths[name] || paths.info) + "</svg>";
  }

  function renderHeader() {
    var page = document.body.dataset.page || "";
    var items = [
      ["index", "首頁", "index.html"],
      ["plans", "全部體檢計劃", "plans.html"],
      ["centres", "體檢中心", "centres.html"],
      ["items", "體檢項目解說", "items.html"],
      ["about", "關於我們", "about.html"],
      ["partner", "加入我們", "partner.html"]
    ];
    var nav = items.map(function (x) {
      return '<a href="' + x[2] + '"' + (page === x[0] ? ' class="active"' : "") + ">" + x[1] + "</a>";
    }).join("");
    document.getElementById("site-header").innerHTML =
      '<div class="container header-inner">' +
        '<a class="brand" href="index.html" aria-label="MR Lab 首頁">' +
          '<img src="assets/images/logo-mrlab.png" alt="MR Lab 標誌">' +
          '<span class="brand-text"><strong>MR LAB</strong><span>化驗所優惠站</span></span>' +
        "</a>" +
        '<button class="nav-toggle" id="navToggle" aria-label="開啟導覽">&#9776;</button>' +
        '<nav class="main-nav" id="mainNav">' + nav + "</nav>" +
        '<a class="header-cta btn--whatsapp" aria-label="WhatsApp 查詢" href="' + HEADER_WA + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="header">' + icon("whatsapp") + '<span class="header-cta-label">WhatsApp 查詢</span></a>' +
      "</div>";
    var btn = document.getElementById("navToggle");
    if (btn) btn.addEventListener("click", function () {
      document.getElementById("mainNav").classList.toggle("open");
    });
  }

  function renderFloatingWhatsApp() {
    if (document.getElementById("waFloat")) return;
    var link = document.createElement("a");
    link.id = "waFloat";
    link.className = "wa-float";
    link.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(FLOATING_WA_TEXT);
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", "WhatsApp 查詢及預約");
    link.setAttribute("data-track", "whatsapp");
    link.setAttribute("data-track-source", "floating");
    link.innerHTML = icon("whatsapp") + '<span class="wa-float-label">WhatsApp 預約</span>';
    document.body.appendChild(link);
  }

  function renderFooter() {
    document.getElementById("site-footer").innerHTML =
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div><h4>MR LAB 化驗所優惠站</h4>' +
            '<p class="disclaimer">本站只提供優惠資料，不提供診斷、治療或醫療建議。</p></div>' +
          '<div><h4>網站導覽</h4><ul><li><a href="index.html">首頁</a></li><li><a href="plans.html">全部體檢計劃</a></li><li><a href="centres.html">體檢中心列表</a></li><li><a href="items.html">體檢項目解說</a></li><li><a href="about.html">關於我們</a></li><li><a href="partner.html">加入我們</a></li></ul></div>' +
          '<div><h4>分類</h4><ul><li><a href="plans.html?cat=general">一般／全身</a></li><li><a href="plans.html?cat=abdominal">腹腔相關</a></li><li><a href="plans.html?cat=women">女性</a></li><li><a href="plans.html?cat=cancer">癌症相關</a></li></ul></div>' +
          '<div><h4>聯絡</h4><ul><li>WhatsApp / 電話：4639 4019</li><li>電郵：labtesthk88@gmail.com</li></ul>' +
            '<a class="btn btn--whatsapp btn--small" style="margin-top:10px" href="https://wa.me/' + WA_NUMBER + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="footer">WhatsApp 查詢</a></div>' +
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
      planImage(p, false) +
      '<div class="card-body">' +
        '<div class="card-top"><span class="badge badge--code">' + esc(p.code) + "</span>" +
          '<span class="badge badge--cat">' + esc(CAT_LABEL[p.category] || p.categoryLabel || "體檢計劃") + "</span>" + authBadge + "</div>" +
        '<h3><a href="' + detailUrl + '">' + esc(p.name) + "</a></h3>" +
        '<p class="centre">' + esc(p.centre) + (p.itemCount ? " · " + esc(p.itemCount) : "") + "</p>" +
        '<p class="summary">' + esc(p.highlight || "請查看完整檢查內容") + "</p>" +
        '<div class="price-row"><span class="price-label">' + priceLabel(p) + '</span><span class="price-value">' + esc(money(p)) + "</span></div>" +
        (showWhatsApp(p) ? '<div class="card-actions">' +
          '<a class="btn btn--whatsapp btn--small" href="' + waLink(p) + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="card" data-plan-code="' + esc(p.code) + '" data-plan-name="' + esc(p.name) + '">' + icon("whatsapp") + " WhatsApp 查詢及預約</a>" +
        "</div>" : "") + note +
      "</div></article>";
  }

  function popularBlock(p) {
    var detailUrl = "plan-detail.html?id=" + encodeURIComponent(p.id);
    var groups = [
      ["scan", "全腹腔超聲波檢查", "9 項超聲波檢查"],
      ["shield", "DR70 癌症風險指標", "14 項癌症風險指標"],
      ["lab", "全身超過58項檢查內容", "血液、肝腎、尿液、大便等"]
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
          '<img src="' + esc(p.image) + '" alt="' + esc(p.name + " 優惠圖") + '" loading="lazy">' +
        "</a>" +
      "</div>" +
      '<div class="popular-body">' +
        '<span class="popular-flag">' + icon("star") + " 最受歡迎項目</span>" +
        '<h3><a href="' + detailUrl + '">' + esc(p.name) + "</a></h3>" +
        '<p class="popular-highlight">' + esc(p.highlight) + "</p>" +
        '<dl class="popular-facts">' +
          '<div><dt>體檢中心</dt><dd>' + esc(p.centre) + "</dd></div>" +
          '<div><dt>項目數</dt><dd>' + esc(p.itemCount) + "</dd></div>" +
          '<div class="popular-fact--price"><dt>' + priceLabel(p) + '</dt><dd class="popular-price">' + esc(money(p)) + "</dd></div>" +
        "</dl>" +
        '<h4 class="popular-subhead">適用對象及重點</h4>' +
        '<ul class="popular-audience">' + audience + "</ul>" +
        '<h4 class="popular-subhead">重點檢查內容</h4>' +
        '<div class="popular-groups">' + groups + "</div>" +
        '<div class="popular-actions">' +
          '<a class="btn btn--whatsapp" href="' + waLink(p) + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="popular" data-plan-code="' + esc(p.code) + '" data-plan-name="' + esc(p.name) + '">' + icon("whatsapp") + " WhatsApp 查詢及預約</a>" +
          '<a class="text-link popular-more" href="' + detailUrl + '">查看全部檢查內容 ' + icon("arrow") + "</a>" +
        "</div>" +
        '<p class="note note--enquiry popular-note">' + esc(bookingNote(p)) + "</p>" +
      "</div>" +
    "</article>";
  }

  function initHome() {
    var featured = FEATURED;
    var popularRoot = document.getElementById("popular-grid");
    if (popularRoot && POPULAR.length) popularRoot.innerHTML = popularBlock(POPULAR[0]);
    document.getElementById("featured-grid").innerHTML = featured.map(planCard).join("");

    var dbRoot = document.getElementById("database-preview");
    if (dbRoot) {
      dbRoot.innerHTML = ITEMS.map(function (g, idx) {
        var rows = g.items.map(function (it) {
          return '<li><div class="db-item-head"><strong>' + esc(it.name) + "</strong><span>" + esc(it.en) + "</span></div>" +
            "<p>" + esc(it.desc) + "</p></li>";
        }).join("");
        return '<details class="db-row"' + (idx === 0 ? " open" : "") + ">" +
          '<summary><span class="db-row-title">' + esc(g.name) + '</span><span class="db-row-meta">' + g.items.length + " 項</span><i aria-hidden=\"true\"></i></summary>" +
          '<div class="db-detail"><p class="db-intro">' + esc(g.intro) + '</p><ul class="db-items">' + rows + "</ul></div>" +
        "</details>";
      }).join("");
    }

    var cats = [
      ["general", "一般／全身檢查", "基本指標、三高、肝腎功能、超聲波及心電圖", "lab"],
      ["abdominal", "腹腔相關檢查", "腹部超聲波、CT／MRI、胃腸鏡、肝臟健康", "scan"],
      ["women", "女性體檢計劃", "婦科超聲波、柏氏抹片、HPV 及女性癌症指標", "female"],
      ["cancer", "癌症相關檢查", "癌症指標、低劑量 CT、糞便 DNA 及CTC 篩檢", "shield"]
    ];
    document.getElementById("category-grid").innerHTML = cats.map(function (c) {
      return '<a class="cat-card" href="plans.html?cat=' + c[0] + '">' +
        '<span class="cat-icon">' + icon(c[3]) + "</span><span><h3>" + c[1] + "</h3><span>" + c[2] + "</span></span></a>";
    }).join("");

    var centres = uniqueCentres(true);
    document.getElementById("centre-preview").innerHTML = centres.slice(0, 6).map(function (c, i) {
      return '<article class="card centre-card">' +
        centreImage(c.name, i + 1) +
        '<div class="card-top"><span class="badge badge--code">' + String(i + 1).padStart(2, "0") + "</span>" +
          "</div>" +
        "<h3>" + esc(c.name) + "</h3>" +
        '<p class="meta">' + locationSummary(c) + "</p>" +
        (c.locations.length ? '<ul>' + c.locations.slice(0, 2).map(function (l) {
          return "<li>" + esc(l.name) + '<div class="addr">' + esc(l.address || "地址請向中心查詢") + "</div></li>";
        }).join("") + "</ul>" : '<p class="meta">服務地點及時間請向體檢中心查詢</p>') +
        '<a class="text-link" href="centres.html">查看體檢中心列表 ' + icon("arrow") + "</a></article>";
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
      mrlab.locations = MRLAB_LOCATIONS.split("、").map(function (name) { return { name: name }; });
    }

    var list = Object.keys(map).map(function (k) { return map[k]; });
    function rank(name) {
      if (name.indexOf("香港生物醫學核心化驗所") === 0) return 0;
      if (name.indexOf("醫家健康體檢中心") === 0) return 1;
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
      var list = GRID_PLANS.filter(function (p) {
        if (cat !== "all" && p.category !== cat) return false;
        return matches(p, q);
      });
      var showPopular = !!(popular && popularRoot && (cat === "all" || cat === "featured") && matches(popular, q));
      if (popularRoot) {
        popularRoot.innerHTML = showPopular ? popularBlock(popular) : "";
        popularRoot.hidden = !showPopular;
      }
      var total = list.length + (showPopular ? 1 : 0);
      document.getElementById("resultCount").textContent = "共 " + total + " 個計劃" + (cat === "all" ? "" : "（" + (CAT_LABEL[cat] || cat) + "）");
      document.getElementById("plans-grid").innerHTML = list.length
        ? list.map(planCard).join("")
        : '<div class="empty">搵唔到符合條件嘅計劃，請試吓其他關鍵字或分類。</div>';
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
      root.innerHTML = '<div class="empty">找不到此計劃。請返回 <a class="text-link" href="plans.html">全部體檢計劃</a>。</div>';
      return;
    }
    document.title = p.name + " | MR Lab 化驗所優惠站";
    var audience = (p.audience || []).map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("");
    var exams = (p.examSections || []).map(function (s) {
      return '<div class="exam-group"><h4>' + esc(s.title) + "</h4><ul>" +
        s.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul></div>";
    }).join("");
    var locs = (p.locations || []).map(function (l) {
      return '<div class="location"><h4>' + esc(l.name) + "</h4>" +
        (l.address ? '<p><span class="lbl">地址</span>' + esc(l.address) + "</p>" : "") +
        ((l.hours || []).length ? '<p><span class="lbl">辦公時間</span>' + esc(l.hours.join("；")) + "</p>" : "") +
        (l.phone ? '<p><span class="lbl">電話</span>' + esc(l.phone) + "</p>" : "") +
        (l.note ? '<p><span class="lbl">備註</span>' + esc(l.note) + "</p>" : "") +
        "</div>";
    }).join("");
    var authNote = bookingNote(p);

    root.innerHTML =
      '<div class="page-head"><div class="container"><div class="breadcrumb"><a href="index.html">首頁</a> / <a href="plans.html">全部體檢計劃</a> / ' + esc(p.code) + "</div>" +
        '<span class="badge badge--code">' + esc(p.code) + "</span> " +
        '<span class="badge badge--cat">' + esc(CAT_LABEL[p.category] || p.categoryLabel) + "</span> " +
        bookingBadge(p) +
        "<h1>" + esc(p.name) + "</h1><p>" + esc(p.centre) + (p.itemCount ? " · " + esc(p.itemCount) : "") + " · " + esc(money(p)) + "</p></div></div>" +
      '<div class="container section"><div class="detail-layout"><div class="detail-main">' +
        planImage(p, true) +
        '<div class="detail-content">' +
          (isPoster(p) ? '<p class="poster-view"><a class="text-link" href="' + esc(p.image) + '" target="_blank" rel="noopener">查看優惠圖片（亦可點擊上方圖片）</a></p>' : "") +
          "<h2>基本資料</h2><dl class=\"kv\">" +
            "<dt>計劃名稱</dt><dd>" + esc(p.name) + "</dd>" +
            "<dt>體檢中心</dt><dd>" + esc(p.centre) + "</dd>" +
            "<dt>項目數</dt><dd>" + esc(p.itemCount || "n.a.") + "</dd>" +
            "<dt>" + priceLabel(p) + "</dt><dd>" + esc(money(p)) + "</dd>" +
          "</dl>" +
          "<h2>適用對象及重點</h2><ul>" + audience + "</ul>" +
          "<h2>檢查內容</h2>" + (exams || "<p>n.a.</p>") +
          bookingSection(p) +
          "<h2>服務地點及時間</h2>" + (locs || (isMrLabPlan(p) ? "<p>" + MRLAB_LOCATIONS + "</p>" : showWhatsApp(p) ? "<p>請經 WhatsApp 查詢服務地點及時間</p>" : "<p>服務地點及時間請向體檢中心查詢</p>")) +
          "<h2>查詢說明</h2><p>收費、檢查項目及服務時間可向體檢中心查詢。</p>" +
          "<p><strong>" + esc(authNote) + "</strong></p>" +
          '<div class="medical-reminder"><h2>醫療提醒</h2><p>' + esc(MEDICAL_REMINDER) + "</p></div>" +
        "</div></div>" +
        '<aside class="detail-side">' +
          '<div class="side-card"><span class="price-label">' + priceLabel(p) + '</span><span class="price-value">' + esc(money(p)) + "</span>" +
            (showWhatsApp(p) ? '<label>WhatsApp 查詢及預約</label>' +
              '<a class="btn btn--whatsapp btn--block" href="' + waLink(p) + '" target="_blank" rel="noopener" data-track="whatsapp" data-track-source="detail" data-plan-code="' + esc(p.code) + '" data-plan-name="' + esc(p.name) + '">' + icon("whatsapp") + " WhatsApp 查詢及預約</a>" : "") +
            '<p style="margin-top:12px">' + esc(authNote) + "</p></div>" +
          '<div class="side-card notice-card"><h4>查詢提示</h4><p>' + (showWhatsApp(p) ? "可按 WhatsApp 查詢收費、服務地點及預約安排。" : "收費、服務地點及預約安排可向體檢中心查詢。") + "</p></div>" +
          '<div class="side-card"><h4>快速導覽</h4><p><a class="text-link" href="plans.html">返回全部計劃</a><br><a class="text-link" href="centres.html">體檢中心列表</a><br><a class="text-link" href="about.html">關於我們</a></p></div>' +
        "</aside></div></div>";
    initBookingForm(p);
  }

  function initCentres() {
    var list = uniqueCentres(true);
    document.getElementById("centre-count").textContent = list.length + " 間體檢中心";
    document.getElementById("centres-grid").innerHTML = list.map(function (c, i) {
      var links = c.plans.map(function (p) {
        return '<a href="plan-detail.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.code) + " " + esc(p.name) + "</a>";
      }).join("");
      return '<article class="card centre-card">' +
        centreImage(c.name, i + 1) +
        '<div class="card-top"><span class="badge badge--code">' + String(i + 1).padStart(2, "0") + "</span>" +
          "</div>" +
        "<h3>" + esc(c.name) + "</h3>" +
        '<p class="meta">' + locationSummary(c) + "</p>" +
        (c.locations.length ? "<ul>" + c.locations.map(function (l) {
          return "<li><strong>" + esc(l.name) + "</strong><div class=\"addr\">" + esc(l.address || "地址請向中心查詢") +
            (l.hours && l.hours.length ? " · " + esc(l.hours.join("；")) : "") +
            (l.phone ? " · " + esc(l.phone) : "") + "</div></li>";
        }).join("") + "</ul>" : '<p class="meta">服務地點及時間請向體檢中心查詢</p>') +
        (links ? '<div class="plan-links">' + links + "</div>" : '<p class="meta">暫未提供體檢計劃，服務詳情可向體檢中心查詢。</p>') +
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
      root.innerHTML = html || '<div class="empty">搵唔到符合條件嘅項目，請試吓其他關鍵字或分類。</div>';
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
  });
})();
