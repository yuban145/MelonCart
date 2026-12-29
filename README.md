# 瓜车 MelonCart

**简体中文** · [繁體中文](README.zh-Hant.md) · [English](README.en.md) · [日本語](README.ja.md)

把蜜瓜、BOOTH、虎之穴和 DLsite 的商品放进同一份本地清单。按日元标价估算预算，选好后可以复制给代购，或导出到 Excel / WPS。瓜车独立于官方购物车，不代为下单。

**[下载 Chrome / Edge 扩展](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zip)** · **[下载油猴脚本](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.user.js)** · [版本记录与附件](https://github.com/yuban145/MelonCart/releases)

## 商品备注与语言包

在清单中点「＋ 添加备注」，输入多行文字后点「保存」或按 Ctrl / ⌘ + Enter。点已有备注可修改，清空再保存即可删除，Esc 取消。每个商品和 BOOTH 规格分别保存。**复制清单、TXT 和 CSV 都包含已保存的备注**，分享前请检查内容。

通用版可切换四种语言。扩展按需加载 `i18n/` 中的本地语言文件，油猴脚本在构建时内嵌翻译。下方单语言版只含指定的界面翻译，隐藏语言菜单。请选择一种安装。升级请沿用原扩展目录或原脚本，并先导出备份。

面板首次打开显示前 12 件，接近底部时每次追加 24 件。合计和导出始终使用完整清单。改数量和备注只读取并写回对应商品。可用 `node test/bench.cjs` 运行模拟基准测试。

| 单语言下载 | 扩展 | 油猴脚本 |
| --- | --- | --- |
| 简体中文 | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh.user.js) |
| 繁體中文 | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh-Hant.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.zh-Hant.user.js) |
| English | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.en.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.en.user.js) |
| 日本語 | [ZIP](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.ja.zip) | [.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.ja.user.js) |

## 界面语言

通用版扩展和油猴脚本都可以在瓜车面板右上角选择「跟随浏览器」、简体中文、繁體中文、English 或日本語。默认跟随浏览器，`zh-TW`、`zh-HK`、`zh-MO` 和 `zh-Hant` 使用繁体中文，`zh-CN`、`zh-SG` 和 `zh-Hans` 使用简体中文。未支持的语言使用英语，手动选择优先。选择会保存在本地并在四站共用。复制清单、CSV 表头和提示同步切换，商品原名和币种保持不变。更新扩展时请保留完整的 `_locales/` 目录。

## 支持范围

| 网站 | 入口与选购方式 |
| --- | --- |
| [Melonbooks 蜜瓜](https://www.melonbooks.co.jp/) | 列表与详情页，沿用原有商品编号和清单 |
| [BOOTH](https://booth.pm/ja/browse/漫画) | 漫画列表、作品详情、店铺子域名详情。标有起价的卡片先点「选择规格」，然后在对应版本下方加购 |
| [虎之穴](https://ecs.toranoana.jp/tora/ec/) | 商品列表、社团页商品卡、详情页。编号和链接保留前导零。用表格软件导入时请把商品编号列指定为文本 |
| [DLsite](https://www.dlsite.com/home/) | 同人区首页商品卡与作品详情，支持手机端 home-touch。取当前售价，不把限条件优惠券算入预算 |

更新时请覆盖整个扩展目录（包括新文件 `rates.js`），重新加载并确认新增网站权限。油猴用户请在原脚本上更新并授权两个汇率域名。更新后刷新各个已打开的商店标签页。网站、规格会随清单一同复制或导出，实际付款和运费分店处理。

### 跨站实现与验证

- `shopProduct()` 识别 BOOTH 的 `.item-card` 和 `.variation-item`、虎之穴的 `.product-list-item-inn` 和 `.product-detail-cart-block`、DLsite 的 `.c-mediaBlock`、`.c-purchaseSide__main` 和 `.c-purchaseBox`。用各站商品路径生成链接，BOOTH 店铺商品统一指向主站商品页，DLsite 手机链接归一到桌面路径。
- 蜜瓜沿用数字编号。新站用站点前缀加编号，BOOTH 多规格还附加规格 ID，页面缺少 ID 时使用规格顺序。单价相同且未标起价的 BOOTH 列表卡可能没有版本信息，需要指定版本时请从详情加入。库存与价格只记录加入时的数据，缺价请手动填写。
- 真实页面测试使用 Chrome DevTools 注入和临时存储，检查了 BOOTH 漫画列表、[多规格商品](https://booth.pm/ja/items/5711720)、店铺详情、虎之穴社团列表和[商品页](https://ecs.toranoana.jp/tora/ec/item/040031359021/)、DLsite 首页和[折扣作品](https://www.dlsite.com/home/work/=/product_id/RJ01034407.html)。详情还用 390 × 844 的 iPhone UA 模拟。未覆盖所有语言、分区、登录状态或原生移动浏览器。
- 可在代码仓库运行 `npm ci --ignore-scripts` 后执行 `npm test`。测试使用 jsdom 和模拟存储、汇率，覆盖两个发行版本的旧清单读取、不同站点同时添加、同一作品分规格、去重、删除、合计和 CSV 内容。正式安装权限和真实多标签同步尚未实测。

## 安装与使用

两种方式任选一种。扩展和脚本使用独立存储，切换前请导出清单。

- **Chrome / Edge**　解压上方的 `MelonCart.zip`。打开 `chrome://extensions/` 或 `edge://extensions/`，开启开发者模式，点击「加载已解压的扩展程序」，选择直接包含 `manifest.json` 的 MelonCart 文件夹。安装后请保留该目录。更新时覆盖原目录并在扩展管理页重新加载。
- **Tampermonkey**　下载 [MelonCart.user.js](https://github.com/yuban145/MelonCart/releases/latest/download/MelonCart.user.js)。如果浏览器直接保存了文件，在 Tampermonkey 管理面板的「实用工具」中从文件导入，核对后安装。

以蜜瓜为例，刷新页面，在列表页点击「＋ 瓜车」，或在详情页橙色购买按钮下方、配送方法上方点击「＋ 加入瓜车」。同一商品再次点击会打开清单，需要多本时用右下角面板中的加号。点日元单价可改价，点「补价」可填写未识别的价格。缺价商品计入件数，金额暂不计入合计。

默认换算成人民币，也可选择港币、新台币、美元。代购指定汇率时，点「手动」输入 **100 日元**对应的金额。再次点「手动」并留空确认，即可恢复自动汇率。

例如一本 1,320 日元的书买两本，手动输入 4.50，合计为 2,640 日元，折合 118.80 元。金额不含运费、代购费等额外支出。价格按加入时记录，库存和后续调价需自行核对。

## 实现方法

扩展和油猴脚本共用 [cart.js](MelonCart/cart.js)。[manifest.json](MelonCart/manifest.json) 通过 Manifest V3 的 `content_scripts` 在上述四个网站的匹配页面空闲时运行脚本。油猴读取同一文件开头的元数据。整个流程不依赖自建后端或打包框架。

### 1. 以蜜瓜为例，从已有页面读取商品

`scan()` 查找商品容器，`product(box)` 根据容器类型提取信息。页面改版导致识别失效时，可以先对照这张表检查选择器。

| 字段 | 列表页 | 详情页 |
| --- | --- | --- |
| 容器 | `.item-meta` | `.item-page .item-header` |
| 商品编号 | 商品链接的 `product_id` | 当前网址的 `product_id` |
| 名称 | `.product_title` 或 `.item-ttl` | `h1.page-header` |
| 日元单价 | `.item-price` | `.item-meta3 .price .price--value` |
| 社团与作者 | 社团、厂商及作者链接 | `.author-name` 和「作家名」表格行 |
| 封面 | 懒加载图片的 `data-src` 或 `src` | `og:image` |

商品编号必须为数字。脚本用它拼出 `https://www.melonbooks.co.jp/detail/detail.php?product_id=编号`，去掉来源跟踪参数。价格文本经 NFKC 规范化、移除千位逗号后提取整数。详情页选择标价区域，避开优惠券试算区。列表和详情可提供的字段不同，首次加入时未读到的作者等信息可能留空。

`MutationObserver` 监听新增商品容器，等待 220 毫秒后重新扫描，跳过已经带按钮的容器。悬浮面板放在 Shadow DOM 中，减少网站样式对面板的影响。

### 2. 去重、持久化和多标签页同步

`melonCart1` 保留旧版清单和汇率设置。`change()` 在当前来源的 Web Lock 内重新读取状态，使用 `melonCartRow:` 加站点商品键单独保存每个发生变动的商品，读取时覆盖旧记录。删除时写入空值以免旧条目再次出现。扩展监听存储变动，油猴用 `melonCartUpdate` 作为更新通知。同源锁不能串行化不同域名的操作，跨站同时改同一行时以最后写入为准。

| 环境 | 读写接口 | 同步接口 |
| --- | --- | --- |
| 扩展 | `chrome.storage.local.get/set` | `chrome.storage.onChanged` |
| 油猴 | `GM_getValue / GM_setValue` | `GM_addValueChangeListener` |

### 3. 汇率获取与换算

`refresh()` 首先请求 [Coinbase](https://api.coinbase.com/v2/exchange-rates?currency=JPY)，失败时尝试 [ExchangeRate-API](https://open.er-api.com/v6/latest/JPY) 的日汇率。单次请求超时为 8 秒。脚本检查基准币种为 JPY，四种汇率均为有限正数后才替换缓存。

页面加载、重新可见和打开面板时会检查缓存。可见页面每 5 分钟再检查一次，点「刷新」可跳过缓存时限。这个周期代表请求频率，数据源可能按更长周期更新。两处请求都失败时保留旧值并提示，首次获取失败时可手动填写。

- 内部汇率为每 1 日元对应的目标币金额，手动输入值除以 100 后优先使用。
- 单行金额为日元单价 × 数量 × 汇率。合计先汇总日元再换算，显示两位小数，可能与各行四舍五入后的和相差一分。

### 4. 复制和导出

「复制清单」使用 Clipboard API 写入名称、数量、社团、作者、金额、链接和合计。若剪贴板不可用，降级为下载 TXT。

「导出 CSV」每款商品一行，共 17 列，包含商品编号、名称、社团/出版社、作者、商品链接、日元单价、数量、日元小计、币种、每日元汇率、换算小计、封面链接、汇率来源、时间、网站、规格和备注。手动汇率没有在线时间戳。脚本对双引号做转义，对可能作为表格公式解析的前缀加单引号，写入 UTF-8 BOM，通过 Blob 在本地下载文件。

## 数据与权限

扩展申请 storage、四个商店的页面访问权限以及两处公开汇率接口的主机权限。扩展后台 [rates.js](MelonCart/rates.js) 只接受预设接口编号。油猴使用 GM_xmlhttpRequest。汇率查询不携带购物清单或登录凭据。封面来自对应网站的图片服务，某些页面可能限制跨站图片。卸载前请先导出，暂不支持导入。

## 本地构建与验证

直接加载仓库中的 `MelonCart/` 即可开发。发布时使用 PowerShell 和 Node.js，在仓库根目录执行以下命令，无需安装 npm 依赖。

```powershell
./build.ps1
```

脚本比对两处版本号、检查 JS 语法，将扩展目录压缩到 `dist/MelonCart.zip`，并将代码和翻译合并为 `dist/MelonCart.user.js`，最后打印 SHA-256。

**手动复测步骤**

1. 在[同人志列表](https://www.melonbooks.co.jp/book/list.php?category_id=1)加入一款商品，打开其详情页，确认相同编号不会重复添加。
2. 把数量改为 2，选择 CNY，手动输入 4.50，检查换算结果等于日元合计 × 0.045。留空恢复自动后刷新汇率。
3. 另开标签页修改数量，检查原标签页和刷新后的数量。复制清单，导出 CSV，核对日文标题、链接、金额和缺价行。

**v1.0.1 详情页布局**　优先将按钮插在 `#cart_anchor` 内的 `#oneclick-item-cart` 后面，缺少该按钮时使用最后一个 `.btn-cart`。已在商品 4020823 的真实页面注入测试，购买按钮和瓜车按钮均为 448 × 50 像素，垂直间距 8 像素。加购后显示「已加入瓜车」。

**v1.0.0 验证范围**　已通过 Chrome DevTools 在真实列表和详情页注入脚本，检查商品识别、加购、增加数量、删除、切换币种、在线汇率及 CSV 内容。跨页测试使用临时存储。正式安装后的扩展存储、油猴环境、跨标签并发和剪贴板回退仍需实测。

### v1.0.2 视口与遮挡测试

详情页可用宽度不超过 1340 CSS 像素时，在「加入瓜车」下增加「查看瓜车」。购买区进入视口后暂时收起悬浮入口，离开后恢复。原站圆形按钮靠近时缩短对应行。面板打开时浮在网页上方，受 Cookie 横幅和视口高度限制，短屏请在面板内滚动查看导出按钮。

在 Chrome DevTools 里为商品 4020823 切换 UA 后重新加载，使用临时存储注入脚本。以下为截图时的 CSS 像素测量。每种视口还滚动到 6 个位置，对完整位于 Cookie 横幅上方的瓜车操作按钮，用 elementFromPoint 检查其宽度 8%、50%、92% 处的命中对象。

| UA | 视口 | 加入按钮宽度 | 命中点 |
| --- | --- | --- | --- |
| Windows Chrome 159 | 1366 × 768 | 448 | 18/18 |
| iPad Safari 17.5 | 768 × 1024 | 736 | 36/36 |
| Android Chrome 131 | 360 × 740 | 328 | 33/33 |
| iPhone Safari 18 | 390 × 844 | 358 | 33/33 |
| iPhone Safari 18 | 320 × 568 | 288 | 18/18 |
| iPhone Safari 18 横屏 | 844 × 390 | 812 | 21/21 |

这些结果来自 Chromium 模拟，未覆盖真实 Safari、移动浏览器扩展安装或所有商品模板。网站自带的 Cookie 横幅和浮动按钮仍可能挡住页面内容。另试 Windows Chrome 131 UA 时网站返回 404，未纳入成功样本。
