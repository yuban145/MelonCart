# 瓜车 MelonCart

[简体中文](README.md) · [繁體中文](README.zh-Hant.md) · **English** · [日本語](README.ja.md)

Save items from Melonbooks, BOOTH, Toranoana and DLsite in one local list. Estimate your budget in a second currency, copy the list for a proxy buyer or export it to Excel or WPS. Each store handles its own checkout and shipping. MelonCart never places orders.

**[Chrome / Edge extension](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zip)** · **[Tampermonkey script](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.user.js)** · [Releases](https://github.com/yuban145/MelonCart/releases)

## Item notes and language packs

Choose **+ Add note** under an item. Enter one or more lines and select **Save** or press Ctrl / ⌘ + Enter. Select a saved note to edit it. Clear it and save to delete it, or press Esc to cancel. Each BOOTH variant has its own note. **Copied lists, TXT files and CSV exports include saved notes.** Review them before sharing.

The standard extension loads translations from local `i18n/` files on demand. The standard userscript bundles all four languages at build time. The single-language editions below include only one UI translation and hide the language menu. Install one edition. Export a backup before updating the existing extension folder or script in place.

The panel renders 12 rows initially and loads 24 more near the bottom. Totals and exports include all items. Quantity and note edits read and write only the affected item. Run `node test/bench.cjs` for a simulated benchmark.

| Single-language downloads | Extension | Userscript |
| --- | --- | --- |
| 简体中文 | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh.user.js) |
| 繁體中文 | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh-Hant.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh-Hant.user.js) |
| English | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.en.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.en.user.js) |
| 日本語 | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.ja.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.ja.user.js) |

## Language

In the multilingual edition, use the menu at the top right of the cart to choose **Browser default**, 简体中文, 繁體中文, English or 日本語. Both editions follow the browser by default and fall back to English. In automatic mode, `zh-TW`, `zh-HK`, `zh-MO` and `zh-Hant` use Traditional Chinese. `zh-CN`, `zh-SG` and `zh-Hans` use Simplified Chinese. A manual selection takes priority. Your choice is saved locally across all four stores. Prompts, copied lists and CSV headers follow the selected language. Product titles and the selected currency stay unchanged. Keep the entire `_locales/` directory when updating the extension.

## Installation and updates

Choose one edition. The extension and userscript store their lists separately. Export a copy before switching editions or uninstalling. There is currently no import feature.

- **Chrome / Edge** — Extract `MelonCart.zip`. Open `chrome://extensions/` or `edge://extensions/`, turn on Developer mode, select **Load unpacked** and choose the folder containing `manifest.json`. Keep this folder in place. To update, replace its contents, including `rates.js`, reload the extension and review any new site permissions.
- **Tampermonkey** — Install `MelonCart.user.js`. If your browser saves the file, open the Tampermonkey dashboard, go to **Utilities** and import the file. Review and install it. Update the existing script in place and allow requests to the two exchange rate providers.

Refresh any store tabs that were already open.

## Shopping across stores

| Store | Supported pages and tips |
| --- | --- |
| [Melonbooks](https://www.melonbooks.co.jp/) | Listings and product pages. Existing Melonbooks IDs and saved items carry over. |
| [BOOTH](https://booth.pm/ja/browse/漫画) | Manga listings, item pages and shop subdomains. For a starting price, click **Choose variant**, then add the version you want. Even when all variants cost the same, use the detail page to specify one. |
| [Toranoana](https://ecs.toranoana.jp/tora/ec/) | Listings, circle pages and product pages. IDs and links retain leading zeros. Import the ID column as text in spreadsheet software. |
| [DLsite](https://www.dlsite.com/home/) | Product cards on the doujin homepage and work pages, including mobile `home-touch`. The price reflects the current sale, excluding conditional coupons. |

On Melonbooks, click **＋ Cart** on a card or **＋ Add to MelonCart** below the orange purchase button and above the shipping options. Click the same item again to open your list. Use **+** to increase the quantity. Click a yen price to edit it or **Set price** to fill in a missing price. Unpriced items count toward the quantity but contribute nothing to the total. Check availability and current prices before paying.

The default currency is CNY. HKD, TWD and USD are also available. If your proxy buyer quotes a rate, click **Manual** and enter the amount in your currency for **100 JPY**. For example, two books at ¥1,320 each cost ¥2,640, or CNY 118.80 at 4.50 per ¥100. Shipping and proxy fees are extra. To restore automatic rates, click **Manual** again and confirm an empty field.

## How it works

Both editions use [cart.js](MelonCart/cart.js). The Manifest V3 [manifest](MelonCart/manifest.json) loads it as a content script at document idle on matching store pages. Tampermonkey reads the metadata at the top of the same file. No custom server or bundler is required.

### Product detection

`scan()` finds product containers. On Melonbooks, `product(box)` reads the following fields. If the store changes its layout, check these selectors first.

| Field | Listing | Product page |
| --- | --- | --- |
| Container | `.item-meta` | `.item-page .item-header` |
| ID | `product_id` in the item link | `product_id` in the page URL |
| Title | `.product_title` or `.item-ttl` | `h1.page-header` |
| Unit price | `.item-price` | `.item-meta3 .price .price--value` |
| Circle and author | Circle, publisher and author links | `.author-name` and the 作家名 table row |
| Cover | Lazy image `data-src` or `src` | `og:image` |

Melonbooks IDs must be numeric. Rebuilding the URL as `https://www.melonbooks.co.jp/detail/detail.php?product_id=ID` removes tracking parameters. Prices are normalized with NFKC and parsed as integers after removing thousands separators. The detail selector skips coupon estimates. Metadata missing from the page where you first added the item may remain blank.

`shopProduct()` uses the following containers on the other stores.

| Store | Selectors |
| --- | --- |
| BOOTH | `.item-card`, `.variation-item` |
| Toranoana | `.product-list-item-inn`, `.product-detail-cart-block` |
| DLsite | `.c-mediaBlock`, `.c-purchaseSide__main`, `.c-purchaseBox` |

BOOTH shop links point to the main BOOTH item page. Mobile DLsite links use the desktop path. A `MutationObserver` schedules a rescan 220 ms after new containers appear. Cards that already have buttons are skipped. Shadow DOM keeps the panel styles separate from the store.

### Storage and synchronization

Melonbooks retains numeric keys. Other stores use a store prefix and item ID. BOOTH adds a variant ID when needed, falling back to the variant position if the ID is unavailable.

`melonCart1` holds legacy items and currency settings. Inside an origin-specific Web Lock, `change()` rereads the current state and saves changed items individually under `melonCartRow:` plus the item key. New values override legacy records. A null value prevents deleted items from reappearing. Locks are scoped to an origin, so simultaneous edits to the same row from different stores follow the last write.

| Edition | Storage | Updates |
| --- | --- | --- |
| Extension | `chrome.storage.local.get/set` | `chrome.storage.onChanged` |
| Userscript | `GM_getValue / GM_setValue` | `GM_addValueChangeListener` on `melonCartUpdate` |

### Exchange rates

`refresh()` tries [Coinbase](https://api.coinbase.com/v2/exchange-rates?currency=JPY) first and falls back to daily rates from [ExchangeRate-API](https://open.er-api.com/v6/latest/JPY). Each request times out after eight seconds. The cache changes only when the base is JPY and all four rates are finite and positive.

The script checks the cache on page load, when the tab becomes visible, when you open the panel and every five minutes while visible. **Refresh** bypasses the cache age check. Providers may update less frequently. If both fail, the panel flags the cached rate. You can enter a manual rate even without a cached value.

A manual rate takes priority and is divided by 100 for calculations. Each line uses unit price × quantity × rate. The total is converted from the yen sum and rounded to two decimals, so it may differ slightly from the sum of rounded lines.

### Copy and export

**Copy list** copies titles, variants, stores, quantities, circles, authors, amounts, links and totals. If the Clipboard API is unavailable, the script downloads a TXT file.

**Export CSV** writes one row per item or variant. The 17 columns are item ID, title, circle/publisher, author, product link, JPY unit price, quantity, JPY subtotal, currency, rate per yen, converted subtotal, cover link, rate provider, timestamp, store, variant and note. Manual rates have no provider timestamp. The script escapes double quotes, prefixes potential formula cells with an apostrophe and downloads a UTF-8 CSV with a BOM via a local Blob.

## Privacy and permissions

The extension requests storage, access to matching pages on the four stores and host permissions for the two rate providers. The [background worker](MelonCart/rates.js) accepts only predefined provider IDs. The userscript uses `GM_xmlhttpRequest`. Rate requests omit your list and login credentials. Store image servers supply covers, which some pages may block.

## Build and test

Load `MelonCart/` directly for development. To package both editions, run the following from the repository root with PowerShell and Node.js. Packaging requires no npm dependencies.

```powershell
./build.ps1
```

The script checks version numbers, site patterns and JavaScript syntax, builds `dist/MelonCart.zip`, bundles the source and translations into `dist/MelonCart.user.js` and prints SHA-256 hashes.

For the automated tests, run `npm ci --ignore-scripts` followed by `npm test`. The jsdom tests mock storage and exchange rates in both editions. They cover legacy items, concurrent additions from different stores, variants, duplicates, removal, totals and CSV output.

### Manual checks

1. Add a book from the [Melonbooks listing](https://www.melonbooks.co.jp/book/list.php?category_id=1) and open its detail page. Verify that adding it again creates no duplicate.
2. Set quantity to 2 and the manual CNY rate to 4.50. Verify the yen total × 0.045. Clear the manual rate and refresh.
3. Edit the quantity in another tab. Check the first tab before and after reloading. Copy the list and export CSV. Verify Japanese titles, links, amounts and unpriced rows.

### What was tested

- **v1.1.0** — Chrome DevTools injection with temporary storage covered the BOOTH manga list, a [multi-variant item](https://booth.pm/ja/items/5711720), a shop page, a Toranoana circle list and [item](https://ecs.toranoana.jp/tora/ec/item/040031359021/), the DLsite homepage and a [discounted work](https://www.dlsite.com/home/work/=/product_id/RJ01034407.html). Detail pages were also checked with an iPhone user agent at 390 × 844. Coverage varies by locale, section and login state.
- **v1.0.0–1.0.1** — Injected tests covered Melonbooks extraction, adding, increasing quantities, removal, currency switching, online rates and CSV contents. The add button goes after `#oneclick-item-cart` inside `#cart_anchor`, falling back to the last `.btn-cart`. On item 4020823, both buttons measured 448 × 50 CSS pixels with an 8 px gap. The label changed to **已加入瓜车** (Added).
- Installed extension permissions and storage, actual Tampermonkey behavior, live cross-tab synchronization and the clipboard fallback still need end-to-end verification.

### v1.0.2 layout checks

On detail pages up to 1340 CSS pixels wide, **View cart** appears below the add button. The floating launcher hides while the purchase area is visible. Buttons narrow near the store’s floating controls. Scroll inside the panel on short screens to reach the export actions.

Item 4020823 was reloaded with each user agent in Chrome DevTools using temporary storage. Widths are in CSS pixels. At six scroll positions per viewport, `elementFromPoint` checked 8%, 50% and 92% of the width of each eligible button fully above the cookie banner.

| User agent | Viewport | Add button width | Hits |
| --- | --- | --- | --- |
| Windows Chrome 159 | 1366 × 768 | 448 | 18/18 |
| iPad Safari 17.5 | 768 × 1024 | 736 | 36/36 |
| Android Chrome 131 | 360 × 740 | 328 | 33/33 |
| iPhone Safari 18 | 390 × 844 | 358 | 33/33 |
| iPhone Safari 18 | 320 × 568 | 288 | 18/18 |
| iPhone Safari 18 landscape | 844 × 390 | 812 | 21/21 |

These are Chromium simulations. Native Safari, mobile extension installation and other product templates may behave differently. Store overlays can still cover page content. A separate Windows Chrome 131 user agent returned HTTP 404 and was excluded.
