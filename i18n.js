(function(root){'use strict';
const locales=['ja','en','es','pt-BR','zh-Hans','fr','de','ko','ru','it','zh-Hant','id','tr','vi','th'];
const catalogs=root.SongenCatalogs||{};
function resolve(value){
  if(typeof value!=='string')return null;
  const [base,...subtags]=value.trim().toLowerCase().replaceAll('_','-').split('-');
  if(base==='zh'){
   const extension=subtags.findIndex(tag=>tag.length===1);
   const languageSubtags=extension<0?subtags:subtags.slice(0,extension);
   const script=languageSubtags.find(tag=>tag==='hans'||tag==='hant');
   if(script)return script==='hant'?'zh-Hant':'zh-Hans';
   return languageSubtags.some(tag=>['tw','hk','mo'].includes(tag))?'zh-Hant':'zh-Hans';
  }
  if(base==='pt')return 'pt-BR';
  return locales.includes(base)?base:null;
 }
 function choose(saved,browser=[],singular){
  const preferences=[...browser,singular].filter(value=>typeof value==='string'&&value.trim());
  return resolve(saved)||preferences.map(resolve).find(Boolean)||(preferences.length?'en':'ja');
 }
let stored;try{stored=root.localStorage?.getItem('songen_wo_kakeyouka2_language_v1');}catch{}
let language=choose(stored,root.navigator?.languages||[],root.navigator?.language);const bindings=[];
function t(key,args=[]){return (catalogs[language]?.[key]??catalogs.en?.[key]??catalogs.ja?.[key]??key).replace(/\{v(\d+)\}/g,(_,n)=>String(args[Number(n)]??''));}
function apply(){if(!root.document)return;root.document.documentElement.lang=language;root.document.title=t("s001");for(const b of bindings){if(b.attr)b.node.setAttribute(b.attr,t(b.key));else b.node.nodeValue=b.leading+t(b.key)+b.trailing;}}
function set(value){if(!locales.includes(value))return;language=value;try{root.localStorage?.setItem('songen_wo_kakeyouka2_language_v1',language);}catch{}apply();}
function bind(){if(!root.document)return;const source=new Map(Object.entries(catalogs.ja||{}).map(([k,v])=>[v,k]));const walk=root.document.createTreeWalker(root.document.body,4);let node;while(node=walk.nextNode()){if(node.parentElement?.closest('script,style'))continue;const key=source.get(node.nodeValue.trim());if(key)bindings.push({node,key,leading:node.nodeValue.match(/^\s*/)[0],trailing:node.nodeValue.match(/\s*$/)[0]});}for(const node of root.document.querySelectorAll('[aria-label],[placeholder],[title]'))for(const attr of ['aria-label','placeholder','title']){const key=source.get(node.getAttribute(attr));if(key)bindings.push({node,key,attr});}apply();}
root.SongenI18n={locales,catalogs,t,choose,set,bind,get language(){return language;}};
})(globalThis);
