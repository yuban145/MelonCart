const fs=require('node:fs');
const languages=['zh','zh-Hant','en','ja'];
const dictionaries=Object.fromEntries(languages.map(lang=>[lang,JSON.parse(fs.readFileSync('MelonCart/i18n/'+lang+'.json','utf8'))]));
const keys=Object.keys(dictionaries.en).sort();
for(const [lang,d] of Object.entries(dictionaries)){
 if(Object.keys(d).sort().join()!==keys.join()||keys.some(k=>!d[k])||d.columns.split('|').length!==17)throw Error('Invalid translation: '+lang);
}
function bundle(code,lang){
 const translations=lang?{[lang]:dictionaries[lang]}:dictionaries;
 if(!code.includes('/* bundle-i18n */null'))throw Error('Missing userscript build marker');
 return code.replace('/* bundle-i18n */null',()=>JSON.stringify(translations));
}
module.exports={bundle};
if(require.main===module){
 const code=fs.readFileSync('MelonCart/cart.js','utf8');
 fs.mkdirSync('dist',{recursive:true});
 for(const lang of [null,...languages]){
 const file='dist/MelonCart'+(lang?'.'+lang:'')+'.user.js';
 const source=bundle(code,lang);
 new Function(source);
 fs.writeFileSync(file,source);
 }
}
