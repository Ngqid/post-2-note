# Post 2 Note

> **Unofficial. Not affiliated with, endorsed by, or sponsored by Meta or Threads.** "Threads" is a trademark of Meta Platforms, Inc.
> **非官方工具，與 Meta／Threads 無任何關係。** 「Threads」為 Meta Platforms, Inc. 之商標。

A Chrome extension (Manifest V3) that saves the Threads post you are viewing — including continuation posts, images and video — as a Markdown note in a local folder you choose (e.g. an Obsidian vault). No third-party packages, no build step, no data leaves your computer (see [PRIVACY.md](PRIVACY.md)).

## Install (developer mode)
1. Download the source (Code → Download ZIP, or a Release zip) and unzip it.
2. Open `chrome://extensions`, turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.

## Use
![Share menu](docs/share-menu.png)

On a Threads post page, click the toolbar icon, or use the added item in the post's share menu. In the small window click **Save** once; it shows progress and closes itself. Change the target folder from the extension's options page.

## Note format
Obsidian-friendly Markdown. Frontmatter: `title, author, username, saved_at, source_url, post_id, tags`. Body is split by `<!-- threads-flow:original -->` and `<!-- threads-flow:continuation -->`; attachments are embedded as `![[附件/<file>]]` and stored in a sub-folder named `附件`.

## Known limitations
- Reads the JSON embedded in Threads web pages (not an official API); a Threads redesign may break it.
- You must click **Save** each time: Chrome does not keep folder-write permission long term.
- Not downloaded: audio, GIFs, quoted posts (the note says so).
- Media is only fetched from `cdninstagram.com` and `fbcdn.net`.

## Responsible use
For **personal backup of posts you are viewing, one at a time**. Do not use it for bulk scraping, redistributing others' content, or anything that violates Threads/Meta terms or authors' rights. You are responsible for how you use it.

## Contributing
Issues and pull requests welcome; keep changes small and dependency-free. Please never include real notes, cookies or personal data in issues or screenshots.

## License
GPL-3.0 — see `LICENSE`.

---

## 繁體中文
**非官方**的 Chrome 擴充功能：把你正在看的 Threads 貼文（含續文、圖片、影片）存成 Markdown 筆記，寫進你選的本機資料夾（例如 Obsidian 筆記庫）。無第三方套件、無建置步驟，資料不離開你的電腦（見 [PRIVACY.md](PRIVACY.md)）。

**安裝：** 下載並解壓縮 → 開 `chrome://extensions` → 開啟「開發人員模式」→「載入未封裝項目」→ 選該資料夾。

![分享選單](docs/share-menu.png)

**使用：** 在貼文頁按工具列圖示，或用分享選單新增的項目；小視窗按一次「儲存」，顯示進度後自動關閉。可在選項頁更換資料夾。

**已知限制：** 靠網頁內嵌 JSON（非官方 API），Threads 改版可能壞掉；每次需按「儲存」（Chrome 限制）；不下載語音、GIF、被引用的貼文；媒體只允許 cdninstagram.com、fbcdn.net。

**使用聲明：** 僅限個人備份、一次一篇；請勿批量爬取或散布他人內容，並自行遵守 Threads／Meta 條款與作者權利。

**授權：** GPL-3.0。
