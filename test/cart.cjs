const {JSDOM}=require('jsdom'),fs=require('node:fs'),assert=require('node:assert/strict');
const code=fs.readFileSync('MelonCart/cart.js','utf8');
const wait=()=>new Promise(r=>setTimeout(r,35));
const run=async(gm)=>{
 const db={melonCart1:{cart:{'123':{id:'123',title:'旧清单',qty:1,price:1100,time:1}}}};
 const pages=[],listeners=[];
 let csv;
 async function visit(url,body){
 const {window:w}=new JSDOM('<body>'+body+'</body>',{url,runScripts:'outside-only',pretendToBeVisual:true});
 pages.push(w);
 let root;
 const attach=w.Element.prototype.attachShadow;
 w.Element.prototype.attachShadow=function(o){root=attach.call(this,o);return root};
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
 else w.chrome={storage:{local:{get:async k=>structuredClone(k?{[k]:db[k]}:db),set:async v=>{Object.assign(db,structuredClone(v));for(const l of listeners)l(v,'local')}},onChanged:{addListener:f=>listeners.push(f)}},runtime:{sendMessage:async()=>fx}};
 await w.eval(code);await wait();
 return {root,buttons:[...w.document.querySelectorAll('.meloncart-add')]};
 }
 try{
 const booth=await visit('https://booth.pm/ja/items/123','<header><h2>長い本の名前</h2></header><ul>'+[1000,2000].map((n,i)=>'<li class="variation-item"><div class="variation-name">紙'+i+'</div><div class="variation-price">'+n+' JPY</div><b data-product-variant="'+(i+1)+'" data-product-name="短..."></b></li>').join('')+'</ul>');
 const tora=await visit('https://ecs.toranoana.jp/tora/ec/item/000123/','<h1 class="product-detail-desc-title">虎</h1><li class="js-price-area">1,650 円（税込）</li><div class="product-detail-cart-block"><a class="product-detail-cart-btn"></a></div>');
 const dl=await visit('https://www.dlsite.com/home-touch/work/=/product_id/RJ123.html','<h1 id="work_name">DL</h1><div class="c-purchaseBox"><b class="price_strike">1200</b><b class="price_default"><span class="price__price">600</span></b></div>');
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
 console.log(gm?'userscript':'extension','PASS');
 }finally{pages.forEach(w=>w.close())}
};
run(false).then(()=>run(true)).catch(e=>{console.error(e);process.exitCode=1});
