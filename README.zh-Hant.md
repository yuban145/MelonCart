# 瓜車 MelonCart

[简体中文](README.md) · **繁體中文** · [English](README.en.md) · [日本語](README.ja.md)

把蜜瓜、BOOTH、虎之穴和 DLsite 的商品放進同一份購物清單。瀏覽時可將日圓售價換算成其他幣別，選好後就能複製清單給代購，或匯出 CSV 用 Excel 或 WPS 開啟。清單儲存在瀏覽器裡，瓜車不會代為下單。各商店的結帳和運費分開處理。

**[下載 Chrome / Edge 擴充功能](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zip)** · **[下載 Tampermonkey 腳本](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.user.js)** · [版本紀錄與附件](https://github.com/yuban145/MelonCart/releases)

## 商品備註與語言套件

點選「＋ 新增備註」可輸入多行文字，再點「儲存」或按 Ctrl / ⌘ + Enter。點選現有備註可修改，清空後儲存即可刪除，Esc 取消。每件商品及 BOOTH 規格各自儲存。**複製清單、TXT 和 CSV 均包含已儲存的備註**，分享前請先確認內容。

通用版可切換四種語言。擴充功能按需載入 `i18n/` 的本機語言檔，使用者腳本在建置時內嵌翻譯。下方各版本僅包含指定的介面語言，不顯示語言選單。請擇一安裝。更新前請先匯出備份，再沿用原資料夾或原腳本更新。

首次開啟面板顯示前 12 件，捲動至接近底部時每次追加 24 件。合計與匯出使用完整清單。調整數量與備註時只讀寫該筆商品。可用 `node test/bench.cjs` 執行模擬效能測試。

| 單一語言下載 | 擴充功能 | 使用者腳本 |
| --- | --- | --- |
| 简体中文 | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh.user.js) |
| 繁體中文 | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh-Hant.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh-Hant.user.js) |
| English | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.en.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.en.user.js) |
| 日本語 | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.ja.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.ja.user.js) |

## 介面語言

通用版擴充功能和使用者腳本都能在瓜車面板右上角切換「跟隨瀏覽器」、简体中文、繁體中文、English 或日本語。

- **臺灣與香港**的瀏覽器語言設為 `zh-TW` 或 `zh-HK` 時，預設顯示繁體中文。兩地共用繁體中文介面，匯率時間依地區格式顯示。`zh-MO` 和 `zh-Hant` 也使用繁體中文。
- `zh-CN`、`zh-SG` 和 `zh-Hans` 使用簡體中文。未支援的語言顯示英文。
- 手動選擇的語言優先，設定會保存在本機，四個網站共用。若曾選擇其他語言，請改選「跟隨瀏覽器」以恢復自動判斷。

切換語言時，按鈕、提示訊息、複製的清單和 CSV 欄位名稱會同步更新。作品原名、作者、商品數量、幣別和手動匯率都會保留。

## 安裝與更新

兩種版本擇一安裝。擴充功能與腳本的儲存空間各自獨立。切換版本或解除安裝前請先匯出清單，目前尚未提供匯入功能。

- **Chrome / Edge**　解壓縮 `MelonCart.zip`，開啟 `chrome://extensions/` 或 `edge://extensions/`，啟用開發人員模式，選擇載入解壓縮的擴充功能，再選取直接包含 `manifest.json` 的 MelonCart 資料夾。安裝後請保留這個資料夾。更新時請覆蓋整個資料夾的內容，包含 `rates.js` 和 `_locales/`，再到擴充功能管理頁面重新載入並確認權限。
- **Tampermonkey**　安裝 `MelonCart.user.js`。如果瀏覽器直接下載檔案，請到 Tampermonkey 管理面板的「公用程式」從檔案匯入，確認內容後安裝。更新時請覆蓋原腳本，並允許存取兩個匯率服務的網域。

安裝或更新後，請重新整理已開啟的商店分頁。

## 支援網站與使用方式

| 商店 | 支援頁面與注意事項 |
| --- | --- |
| [Melonbooks 蜜瓜](https://www.melonbooks.co.jp/) | 商品列表與詳細頁，沿用舊版的商品編號和清單。 |
| [BOOTH](https://booth.pm/ja/browse/漫画) | 漫畫列表、作品詳細頁和店舖子網域的商品頁。標示起價時，先點「選擇規格」，再從想買的版本下方加入。同價的不同版本可能無法從列表區分，請從詳細頁加入。 |
| [虎之穴](https://ecs.toranoana.jp/tora/ec/) | 商品列表、社團頁的商品卡和詳細頁。商品編號與連結會保留開頭的零。用試算表軟體匯入時，請把商品編號欄設為文字。 |
| [DLsite](https://www.dlsite.com/home/) | 同人區首頁商品卡和作品詳細頁，支援手機版 `home-touch`。採用目前售價，不計入有使用條件的優惠券折扣。 |

以蜜瓜為例，在列表點「＋ 瓜車」，或在商品詳細頁的橙色購買按鈕下方、配送方式上方點「＋ 加入瓜車」。再次點選同一商品會開啟清單。想買多本時，請用面板中的加號調整數量。

點選日圓單價可以修改價格。若無法辨識售價，請點「補上價格」。未填價格的商品會計入件數，但不列入總額。清單保留加入當時的資料，付款前請再次確認售價和庫存。

預設換算成人民幣（CNY），也可切換港幣（HKD）、新臺幣（TWD）或美元（USD）。若代購指定匯率，點「手動」並輸入 **100 日圓**可換算的金額。例如單價 1,320 日圓的書買兩本，合計 2,640 日圓。若每 100 日圓換算 4.50 元人民幣，合計就是 118.80 元人民幣，另計運費和代購費。再次點「手動」並留空確認，即可恢復自動換算。

## 實作方式

兩種版本共用 [cart.js](MelonCart/cart.js)。擴充功能透過 Manifest V3 的 [manifest.json](MelonCart/manifest.json) 設定 `content_scripts`，在符合條件的商店頁面載入後執行。Tampermonkey 讀取同一份檔案開頭的中繼資料。無須自架伺服器或使用打包框架。

### 1. 讀取商品資料

`scan()` 尋找商品容器，蜜瓜的 `product(box)` 會依照容器類型讀取以下欄位。網站改版後若無法辨識商品，可先檢查這些選擇器。

| 欄位 | 列表頁 | 詳細頁 |
| --- | --- | --- |
| 容器 | `.item-meta` | `.item-page .item-header` |
| 商品編號 | 商品連結的 `product_id` | 目前網址的 `product_id` |
| 名稱 | `.product_title` 或 `.item-ttl` | `h1.page-header` |
| 日圓單價 | `.item-price` | `.item-meta3 .price .price--value` |
| 社團與作者 | 社團、廠商和作者連結 | `.author-name` 和表格中的「作家名」列 |
| 封面 | 延遲載入圖片的 `data-src` 或 `src` | `og:image` |

蜜瓜的商品編號只能包含數字。程式會重建 `https://www.melonbooks.co.jp/detail/detail.php?product_id=編號` 以移除追蹤參數。價格文字經過 NFKC 正規化並去除千分位逗號後，再讀取整數。詳細頁會避開優惠券試算區。若首次加入的頁面沒有作者等資料，對應欄位可能留空。

其他網站由 `shopProduct()` 處理。

| 商店 | 選擇器 |
| --- | --- |
| BOOTH | `.item-card`、`.variation-item` |
| 虎之穴 | `.product-list-item-inn`、`.product-detail-cart-block` |
| DLsite | `.c-mediaBlock`、`.c-purchaseSide__main`、`.c-purchaseBox` |

BOOTH 店舖連結統一指向主站商品頁，DLsite 手機版連結轉為桌面版路徑。`MutationObserver` 偵測到新商品容器時，會等候 220 毫秒再掃描，並略過已有按鈕的容器。浮動面板使用 Shadow DOM，以減少商店樣式的影響。

### 2. 避免重複、儲存與分頁同步

蜜瓜沿用數字編號，其他商店會在編號前加上網站識別碼。BOOTH 的多規格商品另加規格 ID，無法取得時則採用規格顯示順序。

`melonCart1` 保留舊版清單及匯率等設定。`change()` 取得目前來源的 Web Lock 後重新讀取狀態，將有異動的商品分別儲存在以 `melonCartRow:` 開頭的鍵值中。讀取時優先採用新紀錄。刪除時寫入空值，避免舊商品再次出現。鎖定範圍限於相同來源，若從不同網站同時修改同一筆商品，以最後寫入的資料為準。

| 版本 | 讀寫 | 同步 |
| --- | --- | --- |
| 擴充功能 | `chrome.storage.local.get/set` | `chrome.storage.onChanged` |
| 使用者腳本 | `GM_getValue / GM_setValue` | 透過 `GM_addValueChangeListener` 監聽 `melonCartUpdate` |

### 3. 匯率取得與換算

`refresh()` 先向 [Coinbase](https://api.coinbase.com/v2/exchange-rates?currency=JPY) 查詢，失敗時改用 [ExchangeRate-API](https://open.er-api.com/v6/latest/JPY) 的每日匯率。每次請求最多等候 8 秒。只有在基準幣別為 JPY，且四個匯率均為有限正數時，才會更新快取。

載入頁面、分頁重新顯示和開啟面板時會檢查快取。分頁顯示時每 5 分鐘再檢查一次。點選「更新」可立即重新查詢。匯率服務的資料更新間隔可能更長。若兩個服務都失敗，面板會顯示提示並保留上一次的匯率。首次查詢失敗時也能手動輸入。

手動匯率優先使用，輸入值會除以 100 轉為每 1 日圓的匯率。每列金額為日圓單價 × 數量 × 匯率。總額先以日圓加總再換算，顯示至小數點後兩位，可能與逐列四捨五入後的加總略有差異。

### 4. 複製與匯出

「複製清單」會透過 Clipboard API 複製作品名稱、規格、商店、數量、社團、作者、金額、連結及合計。若無法使用剪貼簿，會改為下載 TXT 檔。

「匯出 CSV」每款商品或規格佔一列，共 17 欄，依序為商品編號、名稱、社團／出版社、作者、商品連結、日圓單價、數量、日圓小計、幣別、每日圓匯率、換算小計、封面連結、匯率來源、匯率時間、網站、規格和備註。手動匯率沒有線上取得時間。程式會處理雙引號，在可能被試算表判定為公式的內容前加上單引號，再透過 Blob 在本機產生含 BOM 的 UTF-8 檔案。

## 資料與權限

擴充功能需要本機儲存權限、四個商店的頁面存取權限，以及兩個公開匯率服務的主機權限。背景程式 [rates.js](MelonCart/rates.js) 只接受預先定義的服務編號。使用者腳本透過 `GM_xmlhttpRequest` 查詢。匯率請求不會附帶購物清單或登入憑證。封面由商店的圖片服務提供，部分頁面可能會限制跨站圖片。

## 本機建置與測試

開發時可直接載入儲存庫中的 `MelonCart/`。要建立兩種發行檔案，請在已安裝 PowerShell 和 Node.js 的環境下，從儲存庫根目錄執行以下指令。單純打包無須安裝 npm 相依套件。

```powershell
./build.ps1
```

腳本會比對版本號、網站比對規則及 JavaScript 語法，產生 `dist/MelonCart.zip` 和 `dist/MelonCart.user.js`，並顯示 SHA-256 雜湊值。

自動化測試請先執行 `npm ci --ignore-scripts`，再執行 `npm test`。測試以 jsdom 模擬儲存空間和匯率，涵蓋兩種版本的語言判斷、清單相容性、跨站同時加入、規格、重複商品、刪除、合計、複製與 CSV 內容。

### 手動複測

1. 從[蜜瓜同人誌列表](https://www.melonbooks.co.jp/book/list.php?category_id=1)加入一本書，開啟詳細頁後再次點選，確認沒有重複加入。
2. 將數量改為 2、幣別選為 CNY、手動匯率輸入 4.50，確認換算額等於日圓總額 × 0.045。清空手動匯率並重新查詢。
3. 從另一個分頁修改數量，比對原分頁重新整理前後的數量。切換繁體中文後複製清單並匯出 CSV，確認日文書名、連結、金額、繁體欄名及缺價商品。

### 驗證範圍

- **v1.3.0**　在蜜瓜實際商品頁中注入腳本，模擬 `zh-TW` 和 `zh-HK`，確認自動模式下顯示繁體中文。測試使用暫存資料與 390 × 844 的模擬畫面。
- **v1.1.0**　透過 Chrome DevTools 注入腳本及暫存資料，檢查 BOOTH 漫畫列表、[多規格商品](https://booth.pm/ja/items/5711720)、店舖詳細頁、虎之穴社團列表和[商品頁](https://ecs.toranoana.jp/tora/ec/item/040031359021/)、DLsite 首頁和[特價作品](https://www.dlsite.com/home/work/=/product_id/RJ01034407.html)。詳細頁也以 iPhone UA 模擬，尚未涵蓋所有語言、分區和登入狀態。
- **v1.0.0 至 v1.0.1**　驗證蜜瓜的商品辨識、加入、增加數量、刪除、切換幣別、線上匯率和 CSV 內容。加入按鈕放在 `#cart_anchor` 內的 `#oneclick-item-cart` 後方，找不到時改放在最後一個 `.btn-cart` 後方。商品 4020823 的購買按鈕和瓜車按鈕均為 448 × 50 CSS 像素，上下相隔 8 像素。
- 正式安裝後的擴充功能權限與儲存、Tampermonkey 環境、實際跨分頁同步和無法複製時的 TXT 下載，仍需實機確認。

### v1.0.2 畫面寬度與遮擋測試

詳細頁可用寬度不超過 1340 CSS 像素時，會在「加入瓜車」下方顯示「查看瓜車」。購買區出現在畫面中時會暫時收起浮動入口。商店的圓形按鈕靠近時，會縮短對應的按鈕寬度。螢幕高度不足時，可在面板內捲動以查看匯出按鈕。

在 Chrome DevTools 中切換 UA 後，重新載入商品 4020823 並使用暫存資料。下表寬度以 CSS 像素表示。每種畫面捲動至 6 個位置，針對完整顯示於 Cookie 橫幅上方的按鈕，在寬度的 8%、50% 和 92% 處以 `elementFromPoint` 檢查命中對象。

| UA | 畫面大小 | 加入按鈕寬度 | 命中點數 |
| --- | --- | --- | --- |
| Windows Chrome 159 | 1366 × 768 | 448 | 18/18 |
| iPad Safari 17.5 | 768 × 1024 | 736 | 36/36 |
| Android Chrome 131 | 360 × 740 | 328 | 33/33 |
| iPhone Safari 18 | 390 × 844 | 358 | 33/33 |
| iPhone Safari 18 | 320 × 568 | 288 | 18/18 |
| iPhone Safari 18 橫向 | 844 × 390 | 812 | 21/21 |

以上是 Chromium 模擬結果，未涵蓋實機 Safari、行動版擴充功能安裝或所有商品版型。商店本身的浮動按鈕和 Cookie 橫幅仍可能遮住頁面內容。另一次 Windows Chrome 131 UA 測試收到 HTTP 404 回應，未列入表中。
