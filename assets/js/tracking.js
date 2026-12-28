/* mrlabhk.com — Google Analytics 4 及 Meta Pixel 追蹤設定
 * 填入以下兩個 ID 後，重新載入即會自動載入追蹤碼：
 *   ga4Id:       GA4 Measurement ID，格式 "G-XXXXXXXXXX"
 *   metaPixelId: Meta Pixel ID，15–16 位數字
 * 留空則不會向 Google／Meta 發出任何請求。
 */
window.MRLAB_TRACKING = {
  ga4Id: "G-DY7YZGMYTC",
  metaPixelId: "1171976785679545"
};
(function () {
  "use strict";
  var cfg = window.MRLAB_TRACKING || {};
  var ga = String(cfg.ga4Id || "").trim();
  var px = String(cfg.metaPixelId || "").trim();
  var hasGa = /^G-[A-Z0-9]+$/i.test(ga);
  var hasPx = /^[0-9]{15,16}$/.test(px);

  if (hasGa) {
    var gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga);
    document.head.appendChild(gaScript);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ga, { anonymize_ip: true });
  }

  if (hasPx) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", px);
    window.fbq("track", "PageView");
  }

  window.mrlabTrack = function (name, params) {
    var n = String(name || "");
    if (!n) return;
    var p = params || {};
    if (hasGa && window.gtag) window.gtag("event", n, p);
    if (hasPx && window.fbq) {
      if (n === "whatsapp_click") {
        window.fbq("track", "Contact", {
          content_name: p.plan_name || "WhatsApp 查詢",
          content_category: p.source || "link"
        });
      } else if (n === "booking_submit") {
        var lead = {
          content_name: p.plan_name || "預約提交",
          content_category: "booking_form"
        };
        if (p.value) {
          lead.value = p.value;
          lead.currency = p.currency || "HKD";
        }
        window.fbq("track", "Lead", lead);
      } else {
        window.fbq("trackCustom", n, p);
      }
    }
  };

  function waParams(a) {
    return {
      plan_code: a.getAttribute("data-plan-code") || "",
      plan_name: a.getAttribute("data-plan-name") || "",
      source: a.getAttribute("data-track-source") || "link"
    };
  }

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("wa.me/") === -1 && href.indexOf("api.whatsapp.com/") === -1 && href.indexOf("bit.ly/") === -1) return;
    window.mrlabTrack("whatsapp_click", waParams(a));
  }, true);
})();
