# MR Lab 化驗所優惠站

靜態網站：<https://www.mrlabhk.com>。現有儲存庫：`carvensam/mrlabhk.com`，使用 GitHub Pages，沒有預約或付款系統。

## 結構

- `index.html`：首頁
- `plans.html`：全部體檢計劃（分類篩選及搜尋）
- `plan-detail.html?id=<plan-id>`：計劃詳情
- `centres.html`：體檢中心列表（共 31 間；首間為香港生物醫學核心化驗所，02 為醫家健康體檢中心，只列中心、暫未提供計劃）
- `items.html`：體檢項目解說（按分類列出，點擊展開詳細解說）
- `about.html`：關於我們
- `partner.html`：加入我們
- `data/plans.js` / `data/plans.json`：48 個計劃
- `data/featured.js`：5 個精選優惠（E01–E05，各設專屬 WhatsApp 連結）
- `data/centres.js`：只列於中心列表、暫未提供計劃的中心（醫家健康體檢中心）
- `data/centre-images.js`：中心名稱對應識別圖（避免列表順序變動造成錯配）
- `data/items.js`：8 大類共 102 個體檢項目解說
- `assets/images/`：53 張計劃圖片、logo、中心識別圖及 favicon
- `assets/css/style.css`、`assets/js/app.js`：網站樣式及共用邏輯（含主頁圖片放大效果）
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

## 精選優惠

- **E01：79項身體檢查，HK$1,980。**
- **E02：78項女士核心檢查，HK$1,980。**
- **E03：性健康病毒篩查及全面體檢，HK$1,680。**
- **E04：74項上腹腔身體檢查，HK$2,380。**
- **E05：59項御守耆年重點身體檢查，HK$1,780。**

DR70 及其他腫瘤指標並非單獨確診或排除癌症的檢查，詳情頁已保留相關提醒。

## 查詢

對外展示：WhatsApp / 電話：4639 4019；電郵：labtesthk88@gmail.com。

- 主頁右上「WhatsApp 查詢」及首頁主視覺 WhatsApp 按鈕：`https://bit.ly/4CwTmHZ`。
- 精選計劃（E01–E05）的卡面及詳情頁 WhatsApp 按鈕使用各自專屬連結：
  - E01：`https://bit.ly/4zZfQz5`
  - E02：`https://bit.ly/4tvOT45`
  - E03：`https://bit.ly/4jmMN3r`
  - E04：`https://bit.ly/48M9UOJ`
  - E05：`https://bit.ly/4fI70yb`
- 其餘計劃不顯示 WhatsApp 標誌或按鈕，改為提示直接聯絡體檢中心。「無授權本平台代訂」標籤已全面移除。

## 部署

GoDaddy 根網域已改用 GitHub Pages 四個 A 記錄，`www` CNAME 為 `carvensam.github.io`。GitHub Pages DNS 檢查成功，Enforce HTTPS 已開啟，並已驗證 TLS 及 HTTP／根網域重定向至 <https://www.mrlabhk.com/>。

`main` 分支更新會由 GitHub Pages 部署。上線後可執行 `python3 tools/verify_live.py` 檢查網頁、圖片及 HTTPS。
