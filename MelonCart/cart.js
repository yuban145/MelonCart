// ==UserScript==
// @name         瓜车 · MelonCart
// @version      1.1.0
// @namespace    local.meloncart
// @description  本地购物清单、日元换算与 CSV 导出
// @match        https://www.melonbooks.co.jp/*
// @match        https://*.booth.pm/*
// @match        https://ecs.toranoana.jp/*
// @match        https://ec.toranoana.jp/*
// @match        https://www.dlsite.com/*
// @grant        GM_listValues
// @grant        GM_xmlhttpRequest
// @connect      api.coinbase.com
// @connect      open.er-api.com
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @run-at       document-idle
// ==/UserScript==
(async()=>{
'use strict';
if(window.top!==window||document.getElementById('meloncart-local'))return;
const host=document.createElement('div');
host.id='meloncart-local';
document.body.append(host);
const root=host.attachShadow({mode:'closed'});
const gm=typeof GM_getValue==='function', key='melonCart1';
// Web Locks are origin-scoped. Persist changed rows separately so two stores
// adding different books cannot replace each other's carts. Keep v1.0 as a base.
const prefix='melonCartRow:', signal='melonCartUpdate';
async function read(){
 const values=gm?Object.fromEntries(GM_listValues().filter(k=>k===key||k.startsWith(prefix)).map(k=>[k,GM_getValue(k)])):await chrome.storage.local.get(null);
 const snapshot=values[key]||{};
 snapshot.cart??={};
 for(const [k,v] of Object.entries(values)){
 if(!k.startsWith(prefix))continue;
 const id=k.slice(prefix.length);
 if(v)snapshot.cart[id]=v;else delete snapshot.cart[id];
 }
 return snapshot;
}
async function persist(previous,next){
 const updates={};
 for(const id of new Set([...Object.keys(previous.cart),...Object.keys(next.cart)])){
 if(JSON.stringify(previous.cart[id])!==JSON.stringify(next.cart[id]))updates[prefix+id]=next.cart[id]||null;
 }
 const {cart,...settings}=next;
 const {cart:old,...was}=previous;
 if(JSON.stringify(settings)!==JSON.stringify(was)){
 const base=gm?GM_getValue(key,{}):(await chrome.storage.local.get(key))[key]||{};
 updates[key]={...base,...settings};
 }
 if(!Object.keys(updates).length)return;
 if(gm){
 for(const [k,v] of Object.entries(updates))GM_setValue(k,v);
 GM_setValue(signal,crypto.randomUUID());
 }else await chrome.storage.local.set(updates);
}
let state=await read(),busy=false,failed=false;
const items=()=>Object.values(state.cart||{}).sort((a,b)=>b.time-a.time);
const txt=e=>e?.textContent.trim().replace(/\s+/g,' ')||'';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const yen=n=>'¥'+n.toLocaleString('en-US');
const isBooth=/(^|\.)booth\.pm$/.test(location.hostname);
const isTora=/^(ecs|ec)\.toranoana\.jp$/.test(location.hostname);
const isDL=location.hostname==='www.dlsite.com';
const external=isBooth||isTora||isDL;
const selectors=isBooth?'.item-card,.variation-item':isTora?'.product-list-item-inn,.product-detail-cart-block':isDL?'.c-mediaBlock[data-workno],.c-purchaseSide__main,.c-purchaseBox':'.item-meta,.item-page .item-header';
const source=r=>r.site||'Melonbooks';
const url=r=>r.link||'https://www.melonbooks.co.jp/detail/detail.php?product_id='+r.id;
const titleOf=r=>r.title+(r.variant?' 【'+r.variant+'】':'');
function amount(raw){
 const line=(raw||'').normalize('NFKC').replaceAll(',','').trim();
 if(/^(無料|free|免费|免費)$/i.test(line))return 0;
 if(/[~〜～]/.test(line))return null;
 const m=line.match(/¥\s*(\d+)|(\d+)\s*(?:円|JPY)|^(\d+)$/);
 return m?Number(m[1]||m[2]||m[3]):null;
}
function coverUrl(src){
 if(!src)return '';
 try{
 const u=new URL(src,location.href);
 return u.protocol==='https:'&&/(^|\.)(pximg\.net|toranoana\.jp|dlsite\.jp|dlsite\.com)$/.test(u.hostname)?u.href:'';
 }catch{return ''}
}
function shopProduct(box){
 const q=s=>box.querySelector(s),d=s=>document.querySelector(s);
 const og=d('meta[property="og:image"]')?.content;
 let id,sku='',site,link,title,circle,author='',variant='',cover,price,detail,choose=false;
 if(isBooth){
 site='BOOTH';
 detail=box.matches('.variation-item');
 const a=q('a[href*="/items/"]');
 id=(detail?location.pathname:a?.pathname)?.match(/\/items\/(\d+)/)?.[1];
 if(!id)return;
 link='https://booth.pm/ja/items/'+id;
 if(detail){
 const data=q('[data-product-variant]')?.dataset;
 title=txt(d('header.shop__text h2, header h2, h1.item-name'))||data?.productName;
 circle=txt(d('header a[data-product-list*="shop_index"]'))||data?.productBrand||location.hostname.split('.')[0];
 price=amount(txt(q('.variation-price')));
 cover=coverUrl(og);
 if(q('.variation-cart iframe')&&!data&&document.querySelector('.variation-item [data-product-variant]'))return;
 if(box.parentElement.querySelectorAll('.variation-item').length>1){
 const index=[...box.parentElement.querySelectorAll('.variation-item')].indexOf(box)+1;
 variant=txt(q('.variation-name'))||'规格 '+index;
 sku=/^\d+$/.test(data?.productVariant)?data.productVariant:String(index);
 }
 }else{
 title=txt(q('.item-card__title'))||a?.title;
 circle=txt(q('.item-card__shop-name'))||box.dataset.productBrand;
 const line=txt(q('.price'));
 choose=/[~〜～]/.test(line);
 price=amount(line);
 cover=coverUrl(q('[data-original]')?.dataset.original||q('img')?.src);
 }
 }else if(isTora){
 site='虎之穴';
 detail=box.matches('.product-detail-cart-block');
 const a=q('a[href*="/ec/item/"]');
 const u=new URL(detail?location.href:a?.href||location.origin);
 const m=u.pathname.match(/^\/(tora(?:_r)?|joshi(?:_r)?)\/ec\/item\/(\d+)/);
 if(!m||! /^(ec|ecs)\.toranoana\.jp$/.test(u.hostname))return;
 id=m[2];link=u.origin+'/'+m[1]+'/ec/item/'+id+'/';
 const img=q('.product-list-img-inn img');
 title=detail?txt(d('.product-detail-desc-title')):img?.alt||txt(q('.product-list-title'));
 const scope=detail?document:box;
 circle=txt(scope.querySelector('a[href*="/ec/cit/circle/"],a[href*="/ec/cot/circle/"]'));
 author=[...new Set([...scope.querySelectorAll('a[href*="searchActorName="]')].filter(a=>!a.closest('.product-list-item-inn')||!detail).map(txt).filter(Boolean))].join(' / ');
 price=amount(txt(detail?d('.js-price-area'):q('.product-list-price')));
 cover=coverUrl(detail?og:img?.dataset.src||img?.src);
 }else{
 site='DLsite';
 detail=box.matches('.c-purchaseSide__main,.c-purchaseBox');
 const a=q('a[href*="/work/=/product_id/"]');
 const m=(detail?location.pathname:a?.pathname)?.match(/^\/(home|maniax|girls|blpro|comics|books)(?:-touch)?\/work\/=\/product_id\/([A-Z]{2}\d+)\.html/i);
 if(!m)return;
 id=m[2].toUpperCase();link='https://www.dlsite.com/'+m[1]+'/work/=/product_id/'+id+'.html';
 title=detail?txt(d('#work_name')):q('[data-work_name]')?.dataset.work_name||txt(a);
 circle=txt(detail?d('.c-productInfo__makerName,.maker_name a'):q('a[href*="/circle/profile/"],a[href*="/maker/"]'));
 price=amount(txt(q('.c-purchaseBox__priceInfo .price_default .price__price')||q('.price_default .price__price,.price:not(.price_strike) .price__price')));
 cover=coverUrl(detail?og:q('img')?.src);
 }
 if(!title)return;
 return {id:(isBooth?'booth':isTora?'tora':'dl')+':'+id+(sku?':'+sku:''),code:id,site,link,title,circle,author,price,variant,cover,detail,choose};
}

const currency=()=>state.unit||'CNY';
const rate=()=>state.manual?.[currency()]||state.fx?.rates[currency()];
const money=n=>rate()?currency()+' '+(n*rate()).toFixed(2):'待换算';
function product(box){
 const detail=box.matches('.item-header'), link=box.querySelector('a[href*="product_id="]');
 const id=new URL(detail?location.href:link?.href||location.origin).searchParams.get('product_id');
 const title=txt(box.querySelector(detail?'h1.page-header':'.product_title,.item-ttl'))||txt(link);
 if(!/^\d+$/.test(id)||!title)return;
 const line=txt(detail?document.querySelector('.item-meta3 .price .price--value'):box.querySelector('.item-price'));
 const price=Number(line.normalize('NFKC').replaceAll(',','').match(/\d+/)?.[0]||NaN);
 const field=name=>txt([...document.querySelectorAll('tr')].find(r=>txt(r.cells[0])===name)?.cells[1]);
 const circle=txt(box.querySelector('.author-name,a[href*="circle_id="],a[href*="maker_id="]'));
 const author=detail?field('作家名'):[...box.querySelectorAll('a[href*="text_type=author"]')].map(txt).join(', ');
 const img=box.parentElement.querySelector('img.lazyload_product');
 const src=detail?document.querySelector('meta[property="og:image"]')?.content:img?.dataset.src||img?.src;
 const cover=src&&/^(https:)?\/\/melonbooks\.akamaized\.net\//.test(src)?new URL(src,location.href).href:'';
 return {id,title,circle,author,cover,price:Number.isFinite(price)?price:null};
}
root.innerHTML=`<style>
:host{all:initial;position:fixed;right:18px;bottom:26px;z-index:2147483646;font:14px/1.5 "Segoe UI","Microsoft YaHei",sans-serif;color:#163833;--green:#056854}
*{box-sizing:border-box}button,select,input{font:inherit;color:inherit;border:1px solid #d7e5de;border-radius:9px;background:white;padding:7px 10px;cursor:pointer}button:hover{filter:brightness(.94)}button:disabled{opacity:.5;cursor:default}
#toggle,.primary{color:white;background:var(--green);border:0;font-weight:600}
#toggle{float:right;border-radius:30px;padding:13px 19px;box-shadow:0 4px 18px #002b2440;display:flex;align-items:center;gap:9px}
#count{border-radius:20px;padding:1px 8px;background:#d6fa9e;color:#184b34}
section{width:min(408px,94vw);max-height:86vh;display:flex;flex-direction:column;background:white;border-radius:20px;box-shadow:0 12px 54px #132b2840;border:1px solid #dae7e1;overflow:hidden}
[hidden]{display:none!important}header,footer{padding:16px 18px}header{background:#eff8f2}h2{font-size:19px;margin:0}small,#source{font-size:12px;color:#597169}a{color:inherit;text-decoration:none}a:hover{text-decoration:underline}
.row{display:flex;align-items:center;gap:7px}.grow{flex:1;min-width:0;overflow-wrap:anywhere}#fx{margin:12px 0 5px}#fx button,select{padding:5px 7px}main{overflow:auto;overscroll-behavior:contain;padding:0 18px}article{padding:15px 0;border-bottom:1px solid #e3ebe6;align-items:flex-start!important}img{width:58px;max-height:84px;object-fit:contain;border-radius:5px}article button{padding:2px 8px}article .row{margin-top:7px}footer{border-top:1px solid #e3ebe6}#total{font-size:20px;color:var(--green)}#actions{margin-top:14px}#actions button{flex:1}#notice{color:#9d4a14;font-size:12px}p{text-align:center;padding:26px 0}#source a{text-decoration:underline}
section{max-height:min(86dvh,var(--room,86vh));overflow:auto;overscroll-behavior:contain}
header,footer{flex:none}main{min-height:90px}
#fx{flex-wrap:wrap}#quote{min-width:105px}
@media(max-width:500px){:host{right:3vw;bottom:12px}header,footer{padding:10px 12px}main{padding:0 12px}article .row,footer .row{flex-wrap:wrap}article small.grow{min-width:68px}}
@media(max-width:1500px){#toggle{padding:0;width:54px;height:54px;justify-content:center;font-size:0;gap:0}#count{position:absolute;right:-3px;top:-3px;font-size:12px;padding:1px 6px}}
</style>
<button id="toggle"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 8h16l1 13H3zM8 10V6a4 4 0 018 0v4"/></svg>瓜车 <span id="count"></span></button>
<section hidden><header><div class="row"><h2 class="grow">瓜车 <small> / MelonCart</small></h2><button id="close" aria-label="收起">✕</button></div>
<div class="row" id="fx"><select aria-label="换算币种">${['CNY','HKD','TWD','USD'].map(c=>'<option>'+c+'</option>').join('')}</select><b class="grow" id="quote"></b><button id="manual">手动</button><button id="refresh">刷新</button></div><div id="source"></div></header>
<main></main><footer><div id="notice" role="status"></div><div class="row"><b class="grow" id="summary"></b><strong id="total"></strong></div><small>仅计已知商品金额 · 不含运费及代购费</small>
<div class="row" id="actions"><button id="copy">复制清单</button><button id="csv" class="primary">导出 CSV</button></div></footer></section>`;
const $=s=>root.querySelector(s), buttons=new Map();
$('#toggle').setAttribute('aria-label','打开瓜车');
$('#toggle').title='打开瓜车';
// Keep the launcher clear of the store's fixed controls and purchase rows.
let frame=0;
function layout(){
 frame=0;
 const h=document.documentElement.clientHeight, w=document.documentElement.clientWidth;
 const inline=document.querySelector('.meloncart-view');
 const narrow=inline&&w<=1340;
 if(inline)inline.style.display=narrow?'block':'none';
 const rects=selector=>[...document.querySelectorAll(selector)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<h);
 const cookie=rects('#cookie_agree,.p-cookie-popup,.product-detail-fix-btn,.c-purchaseBottomBar').filter(r=>r.top>h/3).sort((a,b)=>a.top-b.top)[0];
 if(narrow){
 const fabs=rects('.general-fab-btn');
 for(const btn of [document.querySelector('.meloncart-detail'),inline]){
 if(!btn)continue;
 const r=btn.getBoundingClientRect();
 const fab=fabs.find(a=>a.top<r.bottom+4&&a.bottom>r.top-4&&a.left>r.left+180);
 btn.style.width=fab?'min(100%, '+Math.floor(fab.left-r.left-8)+'px)':'100%';
 }
 }else if(inline){
 const add=document.querySelector('.meloncart-detail');
 if(add)add.style.width='100%';
 }
 const bottom=Math.max(12,cookie?h-cookie.top+10:0);
 let y=bottom;
 const collapsed=$('section').hidden;
 const inPurchase=narrow&&rects('#cart_anchor,.accordion-group,.item-favorite,.meloncart-view,.variation-item:first-child,.product-detail-cart-block,.c-purchaseBox,.c-purchaseSide__main').length>0;
 host.style.visibility=(collapsed&&inPurchase)||rects('.c-overlay--localeSuggest').length?'hidden':'visible';
 if(collapsed&&!inPurchase){
 const {width,height}=host.getBoundingClientRect();
 const right=w-parseFloat(getComputedStyle(host).right);
 const blocks=rects('.variation-cart,.product-detail-cart-btn,.c-purchaseSide__purchase,.general-fab-btn,#cart_anchor .btn-cart,.available_coupon-area,.quantity-selector,.accordion-group,.item-favorite,.meloncart-add');
 const hits=offset=>blocks.filter(r=>r.left<right+5&&r.right>right-width-5&&r.top<h-offset+6&&r.bottom>h-offset-height-6);
 for(let n=0;n<blocks.length;n++){
 const overlap=hits(y);if(!overlap.length)break;
 const next=h-Math.min(...overlap.map(r=>r.top))+8;
 if(next+height>h-48){if(external&&inline&&hits(y).length)host.style.visibility='hidden';break;}
 y=next;
 }
 }
 host.style.bottom=y+'px';
 host.style.setProperty('--room',Math.max(90,h-bottom-48)+'px');
}
function scheduleLayout(){if(!frame)frame=requestAnimationFrame(layout)}
window.addEventListener('scroll',scheduleLayout,{passive:true});
window.addEventListener('resize',scheduleLayout);
const sizing=new ResizeObserver(scheduleLayout);
sizing.observe(host);
for(const el of document.querySelectorAll('#cookie_agree,.general-fab-btn,#cart_anchor,.p-cookie-popup,.product-detail-fix-btn,.c-purchaseBottomBar,.c-overlay--localeSuggest'))sizing.observe(el);
function render(){
 const rows=items(),n=rows.reduce((s,r)=>s+r.qty,0),sum=rows.reduce((s,r)=>s+r.price*r.qty,0),missing=rows.filter(r=>r.price==null).length;
 $('#count').textContent=n;
 const view=document.querySelector('.meloncart-view');
 if(view)view.textContent='查看瓜车 · '+n+' 件';
 $('select').value=currency();
 $('#quote').textContent=rate()?'100 日元 ≈ '+(100*rate()).toFixed(4):'暂无汇率';
 const fx=state.fx;
 $('#source').innerHTML=state.manual?.[currency()]?'手动汇率 · 点击手动并留空可恢复自动':(busy?'更新中… ':failed?'更新失败 · ':'')+(fx?(failed||Date.now()-fx.at>310000?'缓存 · ':'')+(fx.daily?'<a href="https://www.exchangerate-api.com/" target="_blank" rel="noopener">ExchangeRate-API</a> 日汇率 ':'Coinbase 获取于 ')+new Date(fx.daily||fx.at).toLocaleString('zh-CN'):'可手动输入汇率');
 $('#summary').textContent=n+' 件 · '+yen(sum);
 $('#total').textContent=money(sum);
 $('#notice').textContent=missing?missing+' 款缺价，点击「补价」填写，当前未计入合计。':'';
 $('#copy').disabled=$('#csv').disabled=!n;
 $('main').innerHTML=rows.map(r=>`<article class="row" data-id="${r.id}">${r.cover?'<img loading="lazy" alt="" src="'+esc(r.cover)+'">':''}<div class="grow"><b><a href="${esc(url(r))}" target="_blank" rel="noopener">${esc(titleOf(r))}</a></b><br><small>${esc([source(r),r.circle,r.author].filter(Boolean).join(' / '))}</small>
 <div class="row"><button data-op="price" title="修改日元单价">${r.price==null?'补价':yen(r.price)}</button><small class="grow">${r.price==null?'':money(r.price*r.qty)}</small><button data-op="minus">−</button>${r.qty}<button data-op="plus">+</button></div></div><button data-op="remove" title="移除">×</button></article>`).join('')||'<p>瓜车还是空的<br><small>在商品旁点「＋ 瓜车」即可加入</small></p>';
 for(const [b,p] of buttons){
 if(!b.isConnected){buttons.delete(b);continue}
 const saved=state.cart?.[p.id];
 const detail=b.classList.contains('meloncart-detail');
 const label=p.choose?'选择规格 ↗':(saved?(detail?'✓ 已加入瓜车':'✓ 已加入'):(detail?'＋ 加入瓜车':'＋ 瓜车'))+(rate()&&p.price!=null?' · '+money(saved?saved.price??p.price:p.price):'');
 if(b.textContent!==label)b.textContent=label;
 b.style.background=saved?'#056854':'#edfaf3';b.style.color=saved?'white':'#056854';
 }
}
async function change(fn){
 await navigator.locks.request(key,async()=>{
 const before=await read(),next=structuredClone(before);fn(next);
 await persist(before,next);
 state=await read();render();
 });
}
async function sync(){state=await read();render()}
if(gm)GM_addValueChangeListener(signal,(_,o,v,remote)=>{if(remote)sync()});
else chrome.storage.onChanged.addListener((c,area)=>{if(area==='local'&&Object.keys(c).some(k=>k===key||k.startsWith(prefix)))sync()});
async function fetchRates(u){
 if(!gm)return chrome.runtime.sendMessage({type:'meloncart-rates',provider:u.includes('coinbase.com')?0:1});
 if(typeof GM_xmlhttpRequest==='function'){
 return new Promise(resolve=>{
 const fail=()=>resolve(null);
 GM_xmlhttpRequest({method:'GET',url:u,anonymous:true,timeout:8000,responseType:'json',
 onload:r=>resolve(r.status===200?r.response:null),onerror:fail,ontimeout:fail,onabort:fail});
 });
 }
 const response=await fetch(u,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8000)});
 return response.ok?response.json():null;
}
async function refresh(force=false){
 if(busy||(!force&&Date.now()-(state.fx?.at||0)<300000))return;
 busy=true;render();failed=true;
 for(const u of ['https://api.coinbase.com/v2/exchange-rates?currency=JPY','https://open.er-api.com/v6/latest/JPY']){
 try{
 const d=await fetchRates(u),rates={};if(!d)continue;
 if((d.data?.currency||d.base_code)!=='JPY')continue;
 for(const c of ['CNY','HKD','TWD','USD']){
 const r=Number((d.data||d).rates[c]);if(!(r>0&&Number.isFinite(r)))throw Error();rates[c]=r;
 }
 await change(s=>s.fx={at:Date.now(),daily:d.time_last_update_unix*1000||0,rates});
 failed=false;break;
 }catch{}
 }
 busy=false;render();
}
function openCart(show=true){$('section').hidden=!show;$('#toggle').hidden=show;layout();if(show)refresh()}
$('#toggle').onclick=()=>openCart();$('#close').onclick=()=>openCart(false);
$('#refresh').onclick=()=>refresh(true);
$('select').onchange=e=>{const u=e.target.value;change(s=>s.unit=u)};
$('#manual').onclick=()=>{
 const c=currency(),v=prompt('100 日元等于多少 '+c+'？留空恢复自动换算。',rate()?(100*rate()).toFixed(6):'');
 if(v===null)return;
 if(v.trim()&&!(Number.isFinite(+v)&&+v>0))return alert('请输入大于零的数字');
 change(s=>{s.manual??={};s.manual[c]=Number(v)/100});
};
$('main').onclick=e=>{
 const op=e.target.dataset.op;if(!op)return;
 const id=e.target.closest('article').dataset.id;
 let value;
 if(op==='price'){
 value=prompt('输入日元单价（整数）',state.cart[id].price??'');
 if(value===null)return;
 if(!/^\d{1,9}$/.test(value))return alert('请输入有效的日元整数');
 }
 change(s=>{const r=s.cart[id];if(!r)return;
 if(op==='price')r.price=+value;
 if(op==='plus')r.qty++;
 if(op==='minus'&&r.qty>1)r.qty--;
 if(op==='remove')delete s.cart[id]});
};
function download(content,ext){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',content],{type:ext==='csv'?'text/csv;charset=utf-8':'text/plain;charset=utf-8'}));
 a.download='MelonCart-'+new Date().toISOString().slice(0,10)+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
$('#copy').onclick=async()=>{
 const lines=items().map(r=>[titleOf(r)+' × '+r.qty,[source(r),r.circle,r.author].filter(Boolean).join(' / '),r.price==null?'待补价':yen(r.price*r.qty)+' · '+money(r.price*r.qty),url(r)].filter(Boolean).join('\n')).join('\n\n')+'\n\n已知合计 '+$('#summary').textContent+' · '+$('#total').textContent;
 try{await navigator.clipboard.writeText(lines);$('#copy').textContent='已复制';setTimeout(()=>$('#copy').textContent='复制清单',1800)}catch{download(lines,'txt')}
};
$('#csv').onclick=()=>{
 const quote=v=>'"'+String(v??'').replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')+'"';
 const data=[['商品编号','名称','社团/出版社','作者','商品链接','日元单价','数量','日元小计','币种','每日元汇率','换算小计','封面链接','汇率来源','汇率时间','网站','规格'],
 ...items().map(r=>[r.code||r.id,r.title,r.circle,r.author,url(r),r.price,r.qty,r.price==null?'':r.price*r.qty,currency(),rate(),r.price!=null&&rate()?(r.price*r.qty*rate()).toFixed(2):'',r.cover,state.manual?.[currency()]?'手动':state.fx?.daily?'ExchangeRate-API':state.fx?'Coinbase':'',state.manual?.[currency()]||!state.fx?'':new Date(state.fx.daily||state.fx.at).toISOString(),source(r),r.variant||''])];
 download(data.map(row=>row.map(quote).join(',')).join('\r\n'),'csv');
};
function scan(){
 for(const box of document.querySelectorAll(selectors)){
 const page=!external&&box.matches('.item-header')?box.closest('.item-page'):null;
 if(page?page.querySelector('.meloncart-detail'):box.querySelector('.meloncart-add'))continue;
 const p=external?shopProduct(box):product(box);if(!p)continue;
 const b=document.createElement('button');b.type='button';b.className='meloncart-add';
 b.style.cssText='display:block;position:relative;z-index:3;max-width:100%;cursor:pointer;font:bold 12px/1.4 sans-serif;padding:6px 9px;border-radius:9px;border:1px solid #79b79e;margin:5px 0;height:auto;white-space:normal';
 b.onclick=async e=>{e.preventDefault();e.stopPropagation();
 if(p.choose){window.open(p.link,'_blank','noopener');return}
 if(state.cart?.[p.id])return openCart();
 await change(s=>s.cart[p.id]??={...p,qty:1,time:Date.now()});
 };
 buttons.set(b,p);
 if(external){
 b.style.cssText+=';box-sizing:border-box;line-height:1.45;text-align:center;min-width:0;width:100%;overflow-wrap:anywhere';
 if(p.detail){
 b.classList.add('meloncart-detail');
 b.style.cssText+=';font-size:14px;min-height:44px;margin:8px 0';
 }
 if(isTora&&p.detail){
 const last=[...box.querySelectorAll('.product-detail-cart-btn')].pop();
 if(last)last.after(b);else box.append(b);
 }else if(isBooth&&!p.detail)(box.querySelector('.item-card__wrap')||box).append(b);
 else if(isTora)(box.querySelector('.product-list-desc')||box).append(b);
 else box.append(b);
 if(p.detail&&!document.querySelector('.meloncart-view')){
 const v=document.createElement('button');v.type='button';v.className='meloncart-view';
 v.style.cssText='display:none;width:100%;box-sizing:border-box;min-height:44px;margin:6px 0;border:0;border-radius:6px;background:#056854;color:white;font:bold 14px/1.4 sans-serif;cursor:pointer;text-align:center';
 v.onclick=e=>{e.stopPropagation();openCart()};
 b.after(v);
 scheduleLayout();
 }
 continue;
 }
 if(page){
 const cart=page.querySelector('#cart_anchor');
 const buy=cart?.querySelector('#oneclick-item-cart')||[...(cart?.querySelectorAll('.btn-cart')||[])].pop();
 const delivery=page.querySelector('.delivery-accordion');
 b.classList.add('meloncart-detail');
 b.style.cssText+=';box-sizing:border-box;width:100%;min-height:50px;margin:8px 0 0;border-radius:6px;font-size:15px;text-align:center';
 if(buy)buy.after(b);
 else if(cart&&cart.getClientRects().length)cart.append(b);
 else if(delivery){b.style.margin='8px 0';delivery.before(b)}
 else box.append(b);
 const view=document.createElement('button');
 view.type='button';view.className='meloncart-view';
 view.style.cssText='display:none;width:100%;box-sizing:border-box;min-height:44px;margin:8px 0 0;border:0;border-radius:6px;background:#056854;color:white;font:bold 14px/1.4 sans-serif;cursor:pointer;text-align:center';
 view.onclick=e=>{e.stopPropagation();openCart()};
 b.after(view);
 scheduleLayout();
 continue;
 }
 const anchor=box.querySelector('.item-price');if(anchor)anchor.after(b);else box.append(b);
 }
 render();
}
scan();refresh();
layout();
let timer;
new MutationObserver(ms=>{
 if(external&&ms.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&!n.matches('.meloncart-add,.meloncart-view'))))scheduleLayout();
 if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches(selectors)||n.querySelector(selectors))))){
 clearTimeout(timer);timer=setTimeout(scan,220)}
}).observe(document.body,{childList:true,subtree:true});
setInterval(()=>{if(!document.hidden)refresh()},300000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
