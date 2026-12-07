(()=>{
 'use strict';
 const dictionaries=window.GCPTranslations||{},supported=['pt','en','fr'],locales={pt:'pt-PT',en:'en-GB',fr:'fr-FR'},key='gcp-site-language-v1';
 const normal=s=>String(s).replace(/\s+/g,' ').trim();
 let manual=false,lang='pt';
 try{const saved=localStorage.getItem(key);if(supported.includes(saved)){lang=saved;manual=true;}}catch{}
 if(!manual){const preferences=navigator.languages?.length?navigator.languages:[navigator.language||'pt'];for(const preference of preferences){const short=String(preference).toLowerCase().split(/[-_]/)[0];if(supported.includes(short)){lang=short;break;}}}
 const selectTranslation=pair=>pair[lang==='en'?0:1];
 const patterns=[
 [/^Verifica os campos: (.+)$/,m=>{const fields={team:['team name','nom de l’équipe'],responsible:['team contact','responsable'],email:['email','e-mail'],phone:['phone number','téléphone'],swimmers:['number of swimmers','nombre de nageurs'],slot:['session','créneau'],accept:['acceptance of rules','acceptation du règlement']};return ['Check the fields: '+m[1].split(', ').map(x=>fields[x]?.[0]||x).join(', '),'Vérifie les champs : '+m[1].split(', ').map(x=>fields[x]?.[1]||x).join(', ')];}],
 [/^Nadador (\d+)$/,m=>[`Swimmer ${m[1]}`,`Nageur ${m[1]}`]],
 [/^(\d+) fichas de nadadores · todos os campos são obrigatórios$/,m=>[`${m[1]} swimmer forms · all fields are required`,`${m[1]} fiches de nageurs · tous les champs sont obligatoires`]],
 [/^Vagas públicas: (\d+) · sujeito a confirmação$/,m=>[`Public places: ${m[1]} · subject to confirmation`,`Places publiques : ${m[1]} · sous réserve de confirmation`]],
 [/^Pedido ([a-f0-9-]+) recebido com os dados dos nadadores\. Guarda esta referência e aguarda confirmação da receção\.$/i,m=>[`Request ${m[1]} received with the swimmers’ details. Keep this reference and wait for reception to confirm.`,`Demande ${m[1]} reçue avec les informations des nageurs. Conserve cette référence et attends la confirmation de l’accueil.`]],
 [/^Indica o nome completo do nadador (\d+)\.$/,m=>[`Enter swimmer ${m[1]}’s full name.`,`Indique le nom complet du nageur ${m[1]}.`]],
 [/^Indica uma idade válida, em anos completos no dia 28\/11\/2026, para o nadador (\d+)\.$/,m=>[`Enter a valid age in completed years on 28/11/2026 for swimmer ${m[1]}.`,`Indique un âge valide en années révolues au 28/11/2026 pour le nageur ${m[1]}.`]],
 [/^Indica masculino ou feminino para o nadador (\d+)\.$/,m=>[`Select male or female for swimmer ${m[1]}.`,`Sélectionne masculin ou féminin pour le nageur ${m[1]}.`]],
 [/^Classificação (geral|de (.+?)) · distância decrescente; desempate por menos nadadores efetivos\. Empate completo = posição partilhada\.$/,m=>[`${m[1]==='geral'?'Overall ranking':'Ranking for '+m[2]} · distance descending; ties broken by fewer swimmers who actually swam. Equal results share a place.`,`${m[1]==='geral'?'Classement général':'Classement de '+m[2]} · distance décroissante ; départage par le moins de nageurs effectifs. Égalité complète = position partagée.`]],
 [/^Dados recebidos às (.+?) · atualização automática a cada 5 segundos\.$/,m=>[`Data received at ${m[1]} · automatic refresh every 5 seconds.`,`Données reçues à ${m[1]} · actualisation automatique toutes les 5 secondes.`]],
 [/^(Mostrar|Ocultar) nadadores de (.+)$/,m=>[`${m[1]==='Mostrar'?'Show':'Hide'} swimmers for ${m[2]}`,`${m[1]==='Mostrar'?'Afficher':'Masquer'} les nageurs de ${m[2]}`]],
 [/^Pista (\d+)$/,m=>[`Lane ${m[1]}`,`Ligne d’eau ${m[1]}`]],
 [/^Série (\d+)$/,m=>[`Session ${m[1]}`,`Série ${m[1]}`]],
 [/^Turno (\d+)$/,m=>[`Session ${m[1]}`,`Créneau ${m[1]}`]],
 [/^(Na água|Última entrada): (.+) · (\d+) m nesta entrada$/,m=>[`${m[1]==='Na água'?'Swimming now':'Last entry'}: ${m[2]} · ${m[3]} m this entry`,`${m[1]==='Na água'?'Dans l’eau':'Dernier passage'} : ${m[2]} · ${m[3]} m lors de ce passage`]],
 [/^Juntos angariámos (.+) kg de alimentos\.$/,m=>[`Together we collected ${m[1]} kg of food.`,`Ensemble, nous avons collecté ${m[1]} kg de denrées.`]],
 [/^(\d+)\.º$/,m=>{const n=Number(m[1]),suffix=n%100>=11&&n%100<=13?'th':({1:'st',2:'nd',3:'rd'})[n%10]||'th';return [`${n}${suffix}`,`${n}${n===1?'er':'e'}`];}]
 ];
 function t(value,depth=0){
  const source=String(value),s=normal(source);if(lang==='pt'||!s)return source;
  let translated;const entry=dictionaries[s];if(entry)translated=selectTranslation(entry);
  else for(const [re,convert] of patterns){const match=s.match(re);if(match){translated=selectTranslation(convert(match));break;}}
  if(translated===undefined&&depth===0&&s.includes(' · ')){const parts=s.split(' · ');const out=parts.map(p=>t(p,1));if(out.some((v,i)=>v!==parts[i]))translated=out.join(' · ');}
  if(translated===undefined)return source;
  return (source.match(/^\s*/)?.[0]||'')+translated+(source.match(/\s*$/)?.[0]||'');
 }
 const textState=new WeakMap(),attributeState=new WeakMap();
 const ignored=n=>n.parentElement?.closest('script,style,textarea,[data-i18n-ignore],[data-i18n-ignore-text],.language-bar');
 function translateText(node){
  if(ignored(node)||!node.nodeValue.trim())return;
  const previous=textState.get(node);const original=previous&&node.nodeValue===previous.written?previous.original:node.nodeValue;
  const translated=t(original);textState.set(node,{original,written:translated});if(node.nodeValue!==translated)node.nodeValue=translated;
 }
 const attributes=['title','aria-label','placeholder','alt'];
 function translateAttributes(node){
  if(node.closest('[data-i18n-ignore],.language-bar'))return;
  let states=attributeState.get(node);if(!states){states={};attributeState.set(node,states);}
  for(const attr of attributes){const value=node.getAttribute(attr);if(value===null)continue;const previous=states[attr],original=previous&&value===previous.written?previous.original:value,translated=t(original);states[attr]={original,written:translated};if(value!==translated)node.setAttribute(attr,translated);}
 }
 function translateTree(root){
  if(root.nodeType===Node.TEXT_NODE){translateText(root);return;}
  if(root.nodeType!==Node.ELEMENT_NODE&&root.nodeType!==Node.DOCUMENT_NODE)return;
  if(root.nodeType===Node.ELEMENT_NODE){if(root.closest('script,style,[data-i18n-ignore],.language-bar'))return;translateAttributes(root);}
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode())){if(node.nodeType===Node.TEXT_NODE)translateText(node);else translateAttributes(node);}
 }
 function updateMeta(){
  for(const node of document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"],meta[property="og:title"],meta[name="twitter:title"]')){
   const saved=node.dataset.originalContent||(node.dataset.originalContent=node.content);node.content=t(saved);
  }
  const locale=document.querySelector('meta[property="og:locale"]');if(locale)locale.content=({pt:'pt_PT',en:'en_GB',fr:'fr_FR'})[lang];
 }
 function setLanguage(next,persist=true){
  if(!supported.includes(next))return;lang=next;document.documentElement.lang=locales[lang];
  if(persist){try{localStorage.setItem(key,lang);}catch{}}
  for(const button of document.querySelectorAll('.language-bar [data-language]'))button.setAttribute('aria-pressed',String(button.dataset.language===lang));
  translateTree(document.documentElement);updateMeta();
  for(const field of document.querySelectorAll('input,select,textarea'))if(field.dataset.i18nValidity){field.setCustomValidity('');delete field.dataset.i18nValidity;}
  document.dispatchEvent(new CustomEvent('language-change',{detail:{language:lang}}));
 }
 window.GCPI18n={t,setLanguage,get language(){return lang;},get locale(){return locales[lang];},confirm:message=>window.confirm(t(message)),prompt:message=>window.prompt(t(message))};
 // Vector flags stay sharp and do not depend on emoji support or extra requests.
 function flag(code){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 30 20');svg.setAttribute('width','27');svg.setAttribute('height','18');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  const shape=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))n.setAttribute(key,String(value));svg.append(n);};
  if(code==='fr'){shape('rect',{width:10,height:20,fill:'#002395'});shape('rect',{x:10,width:10,height:20,fill:'#fff'});shape('rect',{x:20,width:10,height:20,fill:'#ed2939'});}
  if(code==='en'){
   shape('rect',{width:30,height:20,fill:'#012169'});shape('path',{d:'M0 0L30 20M30 0L0 20',stroke:'#fff','stroke-width':4});shape('path',{d:'M0 0L30 20M30 0L0 20',stroke:'#c8102e','stroke-width':1.5});shape('path',{d:'M15 0V20M0 10H30',stroke:'#fff','stroke-width':7});shape('path',{d:'M15 0V20M0 10H30',stroke:'#c8102e','stroke-width':4});
  }
  if(code==='pt'){
   shape('rect',{width:12,height:20,fill:'#006600'});shape('rect',{x:12,width:18,height:20,fill:'#f00'});shape('circle',{cx:12,cy:10,r:5,fill:'none',stroke:'#ffdf00','stroke-width':1});shape('ellipse',{cx:12,cy:10,rx:4.6,ry:1.8,fill:'none',stroke:'#ffdf00','stroke-width':.6});shape('path',{d:'M9 6H15V11Q15 14 12 15Q9 14 9 11Z',fill:'#fff',stroke:'#c8102e','stroke-width':1});for(const [x,y]of [[12,8],[10.8,10],[13.2,10],[12,12]])shape('rect',{x:x-.45,y:y-.6,width:.9,height:1.2,fill:'#003399'});
  }
  return svg;
 }
 const bar=document.createElement('div');bar.className='language-bar';bar.setAttribute('role','group');bar.setAttribute('aria-label','Idioma / Language / Langue');
 for(const [value,name]of [['pt','Português'],['en','English'],['fr','Français']]){const button=document.createElement('button');button.type='button';button.dataset.language=value;button.setAttribute('aria-label',name);button.title=name;button.setAttribute('aria-pressed',String(value===lang));button.append(flag(value));button.onclick=()=>setLanguage(value);bar.append(button);}
 let club=document.querySelector('.club-bar>div');
 if(!club){const strip=document.createElement('div');strip.className='club-bar';club=document.createElement('div');const official=document.createElement('a');official.href='https://gcp.pt/';official.target='_blank';official.rel='noopener';official.textContent='SITE OFICIAL GCP ↗';club.append(official);strip.append(club);const header=document.querySelector('header');if(header)header.before(strip);else document.body.prepend(strip);}
 club.append(bar);
 setLanguage(lang,false);
 const observer=new MutationObserver(records=>{for(const record of records){if(record.type==='characterData')translateText(record.target);else if(record.type==='attributes')translateAttributes(record.target);else for(const node of record.addedNodes)translateTree(node);}});
 observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
 document.addEventListener('invalid',e=>{
  const field=e.target;if(!field.matches('input,select,textarea')||field.closest('[data-i18n-ignore]'))return;
  if(field.validity.customError&&field.dataset.i18nValidity)field.setCustomValidity('');
  const v=field.validity;let message=v.valueMissing?'Preenche este campo.':v.typeMismatch&&field.type==='email'?'Indica um endereço de email válido.':v.rangeUnderflow?'O valor é inferior ao mínimo permitido.':v.rangeOverflow?'O valor é superior ao máximo permitido.':v.stepMismatch||v.badInput?'Indica um número válido.':v.tooShort?'O texto é demasiado curto.':v.tooLong?'O texto é demasiado longo.':'';
  if(message){field.dataset.i18nValidity='true';field.setCustomValidity(t(message));}
 },true);
 const clearValidity=e=>{if(e.target.dataset?.i18nValidity){e.target.setCustomValidity('');delete e.target.dataset.i18nValidity;}};document.addEventListener('input',clearValidity,true);document.addEventListener('change',clearValidity,true);
 window.addEventListener('storage',e=>{if(e.key===key&&supported.includes(e.newValue))setLanguage(e.newValue,false);});
})();
