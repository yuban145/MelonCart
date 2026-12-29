// Run from repository root after npm ci. Optional argument: baseline cart.js path.
const {JSDOM}=require('jsdom'),fs=require('node:fs'),{performance}=require('node:perf_hooks');
const files=[...process.argv.slice(2),'MelonCart/cart.js'];
const scripts=files.map(f=>fs.readFileSync(f,'utf8'));
const cards=Array.from({length:300},(_,i)=>'<div class="item-meta"><a href="/detail/detail.php?product_id='+(1000+i)+'"><b class="product_title">Book '+i+'</b></a><div class="item-price">¥1,000</div></div>').join('');
async function test(script){
 const {window:w}=new JSDOM('<body>'+cards+'</body>',{url:'https://www.melonbooks.co.jp/',runScripts:'outside-only'});
 const store={melonCart1:{cart:{},language:'en',fx:{at:Date.now(),rates:{CNY:.04}}}};
 for(let i=1;i<=100;i++)store['melonCartRow:'+i]={id:String(i),time:i,qty:1,title:'Book '+i,price:1000};
 let root,read=0;
 const attach=w.Element.prototype.attachShadow;
 w.Element.prototype.attachShadow=function(o){return root=attach.call(this,o)};
 w.ResizeObserver=class{observe(){}};
 w.requestAnimationFrame=()=>1;
 w.structuredClone=structuredClone;
 w.navigator.locks={request:(k,fn)=>fn()};
 w.chrome={runtime:{getURL:s=>s},storage:{local:{get:async k=>{read++;return structuredClone(k?{[k]:store[k]}:store)},set:async v=>Object.assign(store,structuredClone(v))},onChanged:{addListener(){}}}};
 w.fetch=async file=>({ok:true,json:async()=>JSON.parse(fs.readFileSync('MelonCart/'+file))});
 const start=performance.now();
 await w.eval(script);
 const init=performance.now()-start;
 const open=performance.now();
 root.querySelector('#toggle').click();
 const opened=performance.now()-open;
 const edits=[];
 for(let i=0;i<5;i++){
 const before=performance.now();
 root.querySelector('[data-op="plus"]').click();
 await new Promise(setImmediate);
 edits.push(performance.now()-before);
 }
 if(!root.querySelector('#summary').textContent.startsWith('105 ')||w.document.querySelectorAll('.meloncart-add').length!==300)throw Error('Incorrect result');
 w.close();
 return [init,opened,edits.sort((a,b)=>a-b)[2],read];
}
(async()=>{
 const samples=files.map(()=>[]);
 for(const script of scripts)await test(script);
 for(let i=0;i<6;i++){
 const order=files.map((_,idx)=>idx);
 for(const idx of i%2?order.reverse():order)samples[idx].push(await test(scripts[idx]));
 }
 function median(arr){arr.sort((a,b)=>a-b);return +((arr[2]+arr[3])/2).toFixed(2)}
 console.log('Median: init ms, first open ms, single quantity edit ms, storage reads for entire run');
 files.forEach((file,i)=>console.log(file,samples[i][0].map((_,j)=>median(samples[i].map(r=>r[j])))));
})();
