# HANDOFF（開源規劃）

- 目前狀態：已核對專案（約 290 行、無第三方套件、無個資、無對外傳送）；尚未 git init，未建 GitHub 儲存庫。
- 已決定：GPL-3.0／改名避開 Threads／中英雙語 README／先只放 GitHub（見 decisions.md）。
- 已定名 Post 2 Note；待決：圖示以 icon.svg 為準（Stitch 的 PNG 版權較模糊）；icons/ 內中文檔名（Stitch 提示詞、淺色備用）是否移出。
- 進度：已建 README、PRIVACY、.gitignore、CHANGELOG；中文檔名圖示移至 design/。LICENSE 已放入（gnu.org 官方全文）。UI 文字與 manifest 已改 Post 2 Note（待 Owner 在 Chrome 重新載入確認）。已公開推送 https://github.com/Ngqid/post-2-note（GPL-3.0）。已有 docs/share-menu.png（只裁分享選單底排，上半有真實聯絡人不可用）；不做儲存視窗截圖（視窗存完自動關閉）。已發 Release v2.5。待：對外發布（需 Owner 同意）。
- 驗證：無個資掃描 PASS；功能未改、未再測。
- 限制須寫進 README：非官方內嵌 JSON 讀取、每次需點儲存、不下載語音／GIF／引用貼文、媒體網域限 cdninstagram／fbcdn。
