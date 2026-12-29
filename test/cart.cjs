const {JSDOM}=require('jsdom'),fs=require('node:fs'),assert=require('node:assert/strict');
const {bundle}=require('../tools/userscript.cjs');
const code=fs.readFileSync('MelonCart/cart.js','utf8');
const wait=()=>new Promise(r=>setTimeout(r,35));
const run=async(gm)=>{
 const db={melonCart1:{cart:{'123':{id:'123',title:'旧清单',qty:1,price:1100,time:1}}}};
 const pages=[],listeners=[];
 let csv,copy,promptText;
 const loaded=[];
 async function visit(url,body,language='zh-CN',fixed){
 const {window:w}=new JSDOM('<body>'+body+'</body>',{url,runScripts:'outside-only',pretendToBeVisual:true});
 pages.push(w);
 let root;
 const attach=w.Element.prototype.attachShadow;
 w.Element.prototype.attachShadow=function(o){root=attach.call(this,o);return root};
 Object.defineProperty(w.navigator,'language',{value:language,configurable:true});
 w.navigator.clipboard={writeText:async s=>{copy=s}};
 w.prompt=msg=>{promptText=msg;return null};
 w.fetch=async path=>{loaded.push(path);return {ok:true,json:async()=>JSON.parse(fs.readFileSync('MelonCart/'+path))}};
 w.ResizeObserver=class {observe(){}};
 w.requestAnimationFrame=()=>1;w.structuredClone=structuredClone;
 w.navigator.locks={request:(k,f)=>f()};
 w.Blob=Blob;
 w.URL.createObjectURL=blob=>{csv=blob;return 'blob:test'};
 w.HTMLAnchorElement.prototype.click=()=>{};
 w.setTimeout=(f,ms)=>{if(ms<1000)setTimeout(f,ms)};
 const fx={base_code:'JPY',rates:{CNY:.04,HKD:.05,TWD:.2,USD:.006}};
 if(gm)Object.assign(w,{
 GM_listValues:()=>Object.keys(db),GM_getValue:(k,v)=>structuredClone(db[k]??v),
 GM_setValue:(k,v)=>{db[k]=structuredClone(v);for(const [name,fn] of listeners)if(k===name)fn(k,null,v,true)},
 GM_addValueChangeListener:(k,fn)=>listeners.push([k,fn]),GM_xmlhttpRequest:q=>q.onload({status:200,response:fx})});
 else w.chrome={storage:{local:{get:async k=>structuredClone(k?{[k]:db[k]}:db),set:async v=>{Object.assign(db,structuredClone(v));for(const l of listeners)l(Object.fromEntries(Object.entries(v).map(([k,newValue])=>[k,{newValue}])),'local')}},onChanged:{addListener:f=>listeners.push(f)}},runtime:{getURL:path=>path,sendMessage:async()=>fx}};
 await w.eval(fixed?bundle(code,fixed):gm?bundle(code):code);await wait();
 assert.equal(root.querySelectorAll('article').length,0);
 root.querySelector('#toggle').click();
 return {w,root,buttons:[...w.document.querySelectorAll('.meloncart-add')]};
 }
 try{
 const booth=await visit('https://booth.pm/ja/items/123','<header><h2>長い本の名前</h2></header><ul>'+[1000,2000].map((n,i)=>'<li class="variation-item"><div class="variation-name">紙'+i+'</div><div class="variation-price">'+n+' JPY</div><b data-product-variant="'+(i+1)+'" data-product-name="短..."></b></li>').join('')+'</ul>');
 const tora=await visit('https://ecs.toranoana.jp/tora/ec/item/000123/','<h1 class="product-detail-desc-title">虎</h1><li class="js-price-area">1,650 円（税込）</li><div class="product-detail-cart-block"><a class="product-detail-cart-btn"></a></div>');
 const dl=await visit('https://www.dlsite.com/home-touch/work/=/product_id/RJ123.html','<h1 id="work_name">DL</h1><div class="c-purchaseBox"><b class="price_strike">1200</b><b class="price_default"><span class="price__price">600</span></b></div>');
 assert.deepEqual(loaded,gm?[]:['i18n/zh.json','i18n/zh.json','i18n/zh.json']);
 booth.buttons[0].click();tora.buttons[0].click();dl.buttons[0].click();await wait();
 booth.buttons[1].click();await wait();booth.buttons[1].click();await wait();
 assert.equal(tora.root.querySelector('#summary').textContent,'5 件 · ¥6,350');
 assert.equal(dl.root.querySelector('#total').textContent,'CNY 254.00');
 tora.root.querySelector('#csv').click();
 const s=await csv.text();
 assert.equal(s.split('\r\n').length,6);
 for(const part of ['000123/','booth.pm/ja/items/123','紙1','紙0','RJ123.html','product_id=123','長い本の名前','虎之穴'])assert.ok(s.includes(part),part);
 dl.root.querySelector('[data-id="123"] [data-op=remove]').click();await wait();
 assert.equal(booth.root.querySelector('#summary').textContent,'4 件 · ¥5,250');
 const first='[data-id="booth:123:1"]';
 const second='[data-id="booth:123:2"]';
 const edit=(page,op)=>page.root.querySelector(first+' [data-op="'+op+'"]').click();
 const memo='=1+1, "特典"\n送给小明 <b>gift</b>';
 edit(booth,'note');
 booth.root.querySelector('textarea').value=memo;
 edit(booth,'saveNote');await wait();
 assert.ok(dl.root.querySelector(first+' .note').textContent.includes(memo));
 assert.ok(!dl.root.querySelector(second+' .note').textContent.includes(memo));
 assert.equal(dl.root.querySelectorAll(first+' .note b').length,1);
 edit(booth,'note');booth.root.querySelector('textarea').value='discard';
 edit(booth,'cancel');assert.ok(booth.root.querySelector(first+' .note').textContent.includes(memo));
 const select=booth.root.querySelector('#language');
 for(const [lang,summary,header,shop,added,subtotal,manual] of [
 ['en','4 items','Item ID','Toranoana','Added to MelonCart','Subtotal','100 JPY'],
 ['ja','4 点','商品番号','とらのあな','メロンカートに追加済み','小計','100 円'],
 ['zh-Hant','4 件','商品編號','虎之穴','已加入瓜車','已知金額合計','100 日圓'],
 ['zh','4 件','商品编号','虎之穴','已加入瓜车','已知合计','100 日元']]){
 select.value=lang; select.dispatchEvent(new booth.w.Event('change'));await wait();
 assert.equal(tora.root.querySelector('#summary').textContent,summary+' · ¥5,250');
 assert.equal(tora.root.querySelector('#total').textContent,'CNY 210.00');
 assert.ok(dl.buttons[0].textContent.includes(added));
 dl.root.querySelector('#copy').click();await wait();
 assert.ok(copy.includes(subtotal)&&copy.includes(shop)&&copy.includes('長い本の名前'));
 dl.root.querySelector('#manual').click();assert.ok(promptText.includes(manual));
 tora.root.querySelector('#csv').click();
 const out=await csv.text();
 assert.ok(out.startsWith('"'+header+'"')&&out.includes(shop));
 assert.equal(out.split('\r\n')[0].split(',').length,17);
 assert.ok(copy.includes(memo));
 assert.ok(out.includes(`"'=1+1, ""特典""\n送给小明 <b>gift</b>"`));
 const reload=await visit('https://www.melonbooks.co.jp/','','zh-HK');
 assert.ok(reload.root.querySelector(first+' .note').textContent.includes(memo));
 assert.equal(reload.root.querySelector('#language').value,lang);
 }
 edit(booth,'note');booth.root.querySelector('textarea').value='';
 edit(booth,'saveNote');await wait();
 assert.ok(!dl.root.querySelector(first+' .note').textContent.includes(memo));
 select.value='auto';select.dispatchEvent(new booth.w.Event('change'));await wait();
 for(const [browser,label] of [['ja-JP','CSV 出力'],['zh-TW','匯出 CSV'],['zh-HK','匯出 CSV'],['zh-Hant','匯出 CSV'],['zh-Hant-HK','匯出 CSV'],['zh-MO','匯出 CSV'],['zh-Hans','导出 CSV'],['zh-CN','导出 CSV'],['zh-SG','导出 CSV'],['fr-FR','Export CSV']]){
 Object.defineProperty(booth.w.navigator,'language',{value:browser,configurable:true});
 booth.w.dispatchEvent(new booth.w.Event('languagechange'));await wait();
 assert.equal(booth.root.querySelector('#csv').textContent,label);
 }
 for(const tag of ['zh-TW','zh-HK']){
 const {root,buttons}=await visit('https://www.melonbooks.co.jp/','<div class="item-meta"><a href="/detail/detail.php?product_id='+(tag==='zh-TW'?890:891)+'"><span class="product_title">本</span></a></div>',tag);
 assert.equal(root.host.lang,tag);
 assert.equal(root.querySelector('#language').value,'auto');
 assert.equal(root.querySelector('h2').textContent,'瓜車');
 assert.equal(root.querySelector('#copy').textContent,'複製清單');
 assert.equal(buttons[0].textContent,'＋ 瓜車');
 buttons[0].click();await wait();
 assert.ok(root.querySelector('#notice').textContent.includes('補上價格'));
 root.querySelector('#csv').click();
 assert.ok((await csv.text()).includes('商品連結'));
 }
 // Only the visible batch is built, but all rows must be exported.
 for(let i=0;i<60;i++)db['melonCartRow:bulk'+i]={id:'bulk'+i,time:i,price:10,qty:1,title:'Bulk #'+i};
 const big=await visit('https://booth.pm/ja/','');
 const main=big.root.querySelector('main');
 const rowCount=Object.keys(db).filter(k=>k.startsWith('melonCartRow:')&&db[k]).length;
 assert.equal(main.querySelectorAll('article').length,12);
 big.root.querySelector('#csv').click();
 assert.equal((await csv.text()).split('\r\n').length,rowCount+1);
 for(let i=0;i<4;i++)main.dispatchEvent(new big.w.Event('scroll'));
 assert.equal(main.querySelectorAll('article').length,rowCount);
 const untouched=main.children[1];
 const row=main.firstElementChild;
 row.querySelector('.note').click();
 row.querySelector('textarea').value='draft';
 row.querySelector('[data-op=plus]').click();await wait();
 assert.equal(main.firstElementChild.querySelector('textarea').value,'draft');
 assert.equal(main.children[1],untouched);
 assert.equal(main.children.length,rowCount);
 for(const lang of ['zh','zh-Hant','en','ja']){
 const fixed=await visit('https://booth.pm/ja/','','fr-FR',lang);
 assert.ok(fixed.root.querySelector('#language').hidden);
 assert.equal(fixed.root.querySelector('#csv').textContent,JSON.parse(fs.readFileSync('MelonCart/i18n/'+lang+'.json')).csv);
 }
 console.log('zh/zh-Hant/en/ja, browser fallback, cart state, copy and CSV PASS');
 console.log(gm?'userscript':'extension','PASS');
 }finally{pages.forEach(w=>w.close())}
};
run(false).then(()=>run(true)).catch(e=>{console.error(e);process.exitCode=1});
