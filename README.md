# MR Lab 化驗所優惠站

靜態網站：<https://www.mrlabhk.com>。現有儲存庫：`carvensam/mrlabhk.com`，使用 GitHub Pages，沒有付款系統；E01–E05 詳情頁設即時預約表格，經 FormSubmit 送出電郵至 labtesthk88@gmail.com。

## 結構

- `index.html`：首頁
- `plans.html`：全部體檢計劃（分類篩選及搜尋）
- `plan-detail.html?id=<plan-id>`：計劃詳情
- `centres.html`：體檢中心列表（共 31 間；首間為香港生物醫學核心化驗所，顯示中環、尖沙咀、佐敦、荃灣及 6 個計劃；02 為醫家健康體檢中心，只列中心、暫未提供計劃）
- `items.html`：體檢項目解說（按分類列出，點擊展開詳細解說）
- `about.html`：關於我們
- `partner.html`：加入我們
- `data/plans.js` / `data/plans.json`：48 個計劃
- `data/featured.js`：5 個精選優惠（E01–E05，各設專屬 WhatsApp 連結）及 1 個最受歡迎項目（P01，超過79項身體檢查，HK$1,980，共 17 組 93 項檢查內容）
- `data/centres.js`：只列於中心列表、暫未提供計劃的中心（醫家健康體檢中心）
- `data/centre-images.js`：中心名稱對應識別圖（避免列表順序變動造成錯配）
- `data/items.js`：8 大類共 102 個體檢項目解說
- `assets/images/`：54 張計劃圖片、logo、中心識別圖及 favicon
- `assets/css/style.css`、`assets/js/app.js`：網站樣式及共用邏輯（含最受歡迎項目、浮動 WhatsApp 按鈕、E01–E05 預約表格）
- `tools/`：資料處理及驗證工具，包括中心識別圖清單 `logo_sources.json` 及重建腳本 `remake_centre_logos.py`

## 本機驗證

```bash
node --check data/featured.js
node --check data/plans.js
node --check data/centres.js
node --check data/centre-images.js
node --check assets/js/app.js
python3 tools/validate_site.py
python3 -m http.server 8123
```

更新資料時須檢查每項計劃引用的實際圖片檔，確保圖片存在且沒有重複。

## 最受歡迎項目

- **P01：MrLab 超過79項身體檢查（全腹腔超聲波＋全身癌指標DR70），HK$1,980。**
- 體檢中心：香港生物醫學核心化驗所；項目數：超過79項；服務地點：中環、尖沙咀、佐敦、荃灣；接受 WhatsApp 預約。
- 首頁「精選體檢計劃」上方及 `plans.html` 最前獨立顯示，並設獨立詳情頁 `plan-detail.html?id=p01`。
- WhatsApp 預設訊息：「我看過網頁，我想預約【超過79項身體檢查（全腹腔超聲波＋全身癌指標DR70）】，最快幾時有位？」

## 精選優惠

- **E01：MrLab 79項身體檢查（全腹腔超聲波＋DR-70 癌症風險血液檢測），HK$1,980。**
- **E02：78項女士核心檢查，HK$1,980。**
- **E03：性健康病毒篩查及全面體檢，HK$1,680。**
- **E04：74項上腹腔身體檢查，HK$2,380。**
- **E05：59項御守耆年重點身體檢查，HK$1,780。**

所有計劃詳情頁最底部均顯示標準醫療提醒：「DR70及其他腫瘤指標不能單獨確診或排除癌症，也不能替代按個人風險安排的醫療評估。」原有各計劃不同的醫療提醒已移除。

## 查詢

對外展示：WhatsApp / 電話：4639 4019；電郵：labtesthk88@gmail.com。

- 主頁右上「WhatsApp 查詢」及首頁主視覺 WhatsApp 按鈕：`https://bit.ly/4CwTmHZ`。
- 全站浮動 WhatsApp 按鈕：`https://wa.me/85246151993?text=` + 預設訊息「看過網站，我想預約。」。
- 最受歡迎項目（P01）WhatsApp 按鈕：`https://wa.me/85246151993?text=` + 上述預設訊息。
- 精選計劃（E01–E05）的卡面及詳情頁 WhatsApp 按鈕使用各自專屬連結：
  - E01：`https://bit.ly/4zZfQz5`
  - E02：`https://bit.ly/4tvOT45`
  - E03：`https://bit.ly/4jmMN3r`
  - E04：`https://bit.ly/48M9UOJ`
  - E05：`https://bit.ly/4fI70yb`
- 其餘計劃卡不顯示 WhatsApp 按鈕，只可點擊圖片或標題進入詳情頁；詳情頁保留直接聯絡體檢中心的提示。「無授權本平台代訂」標籤已全面移除。

## 即時預約表格（E01–E05）

- 位置：E01–E05 詳情頁主欄「檢查內容」之後。
- 欄位：姓名、聯絡電話、檢查人數（預設 1 人）、預約日期、預約時間（09:00–18:00 每 30 分鐘）。
- 送出：以 AJAX POST 至 `https://formsubmit.co/ajax/labtesthk88@gmail.com`，內容包括項目全名、計劃編號、體檢中心及客人資料。
- 首次使用前需在 labtesthk88@gmail.com 收件箱點擊 FormSubmit 啟用連結一次。
- 成功後顯示 48 小時內由「化驗所優惠站」官方 WhatsApp 4615 1993 聯絡的提示及一鍵跟進連結。

## 追蹤設定（GA4／Meta Pixel）

- 追蹤設定集中於 `assets/js/tracking.js` 的 `window.MRLAB_TRACKING`：填入 `ga4Id`（`G-XXXXXXXXXX`）及 `metaPixelId`（15–16 位數字）後，全站 7 個網頁會自動載入 Google Analytics 4 及 Meta Pixel；留空時不會發出任何追蹤請求。
- 事件：`PageView`（基本）、`whatsapp_click`（GA4）／`Contact`（Meta，所有 WhatsApp 按鈕點擊）、`booking_submit`（GA4）／`Lead`（Meta，E01–E05 預約表單成功提交，附計劃價值 HK$ 及貨幣 HKD；不傳送姓名或電話）。
- 各 WhatsApp 按鈕帶有 `data-track-source`（header／footer／floating／card／popular／detail）及計劃代號，方便區分點擊位置。

## 部署

GoDaddy 根網域已改用 GitHub Pages 四個 A 記錄，`www` CNAME 為 `carvensam.github.io`。GitHub Pages DNS 檢查成功，Enforce HTTPS 已開啟，並已驗證 TLS 及 HTTP／根網域重定向至 <https://www.mrlabhk.com/>。

`main` 分支更新會由 GitHub Pages 部署。上線後可執行 `python3 tools/verify_live.py` 檢查網頁、圖片及 HTTPS。
