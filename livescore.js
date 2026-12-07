const apiPrefix=location.pathname.startsWith('/ensaio/')?'/ensaio':'';

Object.assign(window.GCPTranslations||{}, {
 'Estimativa':['Estimate','Estimation'],
 'Estimativa: distância da equipa repartida pelos atletas confirmados; não corresponde a uma medição individual. Os restantes valores são os registados.':['Estimate: team distance divided among confirmed participants; it is not an individual measurement. Other values are recorded distances.','Estimation : distance de l’équipe répartie entre les participants confirmés ; il ne s’agit pas d’une mesure individuelle. Les autres valeurs sont celles enregistrées.'],
 'Registos individuais originais; consulta o separador Nadadores para distâncias estimadas.':['Original individual records; see the Swimmers tab for estimated distances.','Enregistrements individuels d’origine ; consultez l’onglet Nageurs pour les distances estimées.']
});
const $=s=>document.querySelector(s),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
let data=null,inflight=false,lastSuccess=0,serverAtSync=0,perfAtSync=0,disconnected=false;const expandedTeams=new Set();
const status={planned:'Por iniciar',running:'Em curso',closed:'Terminado · provisório',validated:'Validado'};
const format=n=>new Intl.NumberFormat('pt-PT').format(n);
const slotLabel=slot=>data?.rehearsal?`Série ${slot==='14–15'?1:2}`:slot+'h';
function ranked(rows){const a=[...rows].sort((x,y)=>y.meters-x.meters||x.participants-y.participants||x.team.localeCompare(y.team,'pt'));let previous=null;return a.map((r,i)=>{const rank=previous&&r.meters===previous.meters&&r.participants===previous.participants?previous.rank:i+1;const next={...r,rank};previous=next;return next;});}
function render(){if(!data)return;renderSwimmers();$('#total-meters').textContent=format(data.scores.reduce((sum,r)=>sum+r.meters,0))+' m';$('#total-teams').textContent=data.scores.length;$('#overall-status').textContent=data.allValidated?'Final · validada':'Provisória';$('#live-rounds').replaceChildren();for(const r of data.rounds){const box=el('article');box.className='live-round '+r.phase;box.append(el('b',slotLabel(r.slot)),el('span',status[r.phase]));if(r.phase==='running'){const time=el('time');time.dataset.round=r.slot;box.append(time);}$('#live-rounds').append(box);}
 const filter=$('#score-filter').value,rows=ranked(data.scores.filter(r=>!filter||r.slot===filter));const tbody=$('#score-body');
 const visible=new Set(rows.map(r=>r.slot+':'+r.lane));for(const node of [...tbody.children])if(!visible.has(node.dataset.teamKey))node.remove();
 let cursor=tbody.firstChild;const place=node=>{if(node===cursor)cursor=cursor.nextSibling;else tbody.insertBefore(node,cursor);};
 for(const r of rows){const key=r.slot+':'+r.lane;let tr=[...tbody.children].find(n=>n.dataset.teamKey===key&&!n.classList.contains('swimmer-details'));
  let detail=[...tbody.children].find(n=>n.dataset.teamKey===key&&n.classList.contains('swimmer-details'));
  if(!tr){tr=el('tr');tr.dataset.teamKey=key;for(const cls of ['position','team','slot','distance','participants','score-result']){const td=el('td');td.className=cls;if(['team','athlete'].includes(cls))td.setAttribute('data-i18n-ignore','');tr.append(td);}const button=el('button');button.type='button';button.className='team-toggle';button.setAttribute('data-i18n-ignore-text','');button.setAttribute('aria-controls','swimmers-'+r.lane+'-'+r.slot.replace(/[^0-9]/g,''));tr.querySelector('.team').append(button);
   detail=el('tr');detail.dataset.teamKey=key;detail.className='swimmer-details';detail.id=button.getAttribute('aria-controls');const cell=el('td');cell.colSpan=6;cell.append(el('p'),el('ul'));detail.append(cell);
  }
  tr.className=({1:'podium-gold',2:'podium-silver',3:'podium-bronze'})[r.rank]||'';
  tr.querySelector('.position').textContent=r.rank+'.º';tr.querySelector('.slot').textContent=`${slotLabel(r.slot)} · Pista ${r.lane}`;tr.querySelector('.distance').textContent=format(r.meters)+' m';tr.querySelector('.participants').textContent=r.participants;
  const result=tr.querySelector('.score-result');result.replaceChildren();const badge=el('span',r.phase==='validated'?'Validado':'Provisório');badge.className='score-badge '+(r.phase==='validated'?'validated':'');result.append(badge);
  const toggle=tr.querySelector('button');toggle.textContent=r.team+(expandedTeams.has(key)?' ▴':' ▾');toggle.setAttribute('aria-expanded',String(expandedTeams.has(key)));toggle.setAttribute('aria-label',(expandedTeams.has(key)?'Ocultar':'Mostrar')+' nadadores de '+r.team);
  toggle.onclick=()=>{if(expandedTeams.has(key))expandedTeams.delete(key);else expandedTeams.add(key);render();};tr.onclick=e=>{if(!e.target.closest('button'))toggle.click();};
  detail.hidden=!expandedTeams.has(key);detail.querySelector('p').textContent=r.phase==='validated'?'Registos individuais originais; consulta o separador Nadadores para distâncias estimadas.':'Distâncias individuais provisórias · blocos completos de 50 m';const swimmers=detail.querySelector('ul');swimmers.replaceChildren();
  for(const swimmer of r.swimmers||[]){const li=el('li'),name=el('span',swimmer.name),meters=el('strong',format(swimmer.meters)+' m'+(swimmer.estimated?' · estimado':''));name.setAttribute('data-i18n-ignore','');li.append(name,meters);if(swimmer.swimming){const current=el('span','Na água');current.className='swimming-badge';current.dataset.swimmingSlot=r.slot;li.append(current);}swimmers.append(li);}
  place(tr);place(detail);
 }
 $('#score-empty').hidden=rows.length>0;$('#score-empty').textContent=data.scores.length?'Ainda sem resultados para este turno.':'A prova ainda não começou. A classificação aparece quando a organização iniciar um turno.';$('#score-caption').textContent=(filter?'Classificação de '+slotLabel(filter):'Classificação geral')+' · distância decrescente; desempate por menos nadadores efetivos. Empate completo = posição partilhada.';
 const upcoming=data.upcoming.filter(r=>!filter||r.slot===filter);$('#upcoming-section').hidden=!upcoming.length;$('#upcoming-teams').replaceChildren();for(const r of upcoming){const d=el('div');d.className='upcoming-card';const teamName=el('b',r.team);teamName.setAttribute('data-i18n-ignore','');d.append(teamName,el('span',`${slotLabel(r.slot)} · ${r.lane?'Pista '+r.lane:'Pista por atribuir'}`));$('#upcoming-teams').append(d);}$('#last-updated').textContent='Resultados guardados da edição de 2026.';tick();}
function tick(){if(data){$('#connection').textContent='Resultados finais';}}
async function refresh(){if(inflight)return;inflight=true;try{const started=performance.now();const response=await fetch('./resultados.json');if(!response.ok)throw Error();data=await response.json();perfAtSync=performance.now();serverAtSync=data.serverTime+(perfAtSync-started)/2;lastSuccess=Date.now();disconnected=false;$('#live-error').hidden=true;render();}catch{disconnected=true;$('#connection').classList.remove('is-live');$('#connection').textContent='Ligação interrompida';$('#connection').classList.add('stale');$('#live-error').textContent=data?'Sem atualização do servidor. Os últimos resultados permanecem visíveis e podem estar desatualizados.':'Não foi possível obter os resultados. Tenta atualizar novamente dentro de alguns instantes.';$('#live-error').hidden=false;}finally{inflight=false;}}
$('#score-filter').onchange=render;$('#live-refresh').onclick=refresh;refresh();


function renderSwimmers(){
 let note=$('#swimmer-estimate-note');if(!note){note=el('p','Estimativa: distância da equipa repartida pelos atletas confirmados; não corresponde a uma medição individual. Os restantes valores são os registados.');note.id='swimmer-estimate-note';$('#swimmer-panel').prepend(note);}
 const body=$('#swimmer-body');body.replaceChildren();
 for(const r of data.swimmerRanking||[]){
  const tr=el('tr');tr.className=({1:'podium-gold',2:'podium-silver',3:'podium-bronze'})[r.rank]||'';
  for(const [cls,value] of [['position',r.rank+'.º'],['athlete',r.name],['team',r.team],['slot',`${slotLabel(r.slot)} · Pista ${r.lane}`],['distance',format(r.meters)+' m'+(r.estimated?' · estimado':'')]]){const td=el('td',value);td.className=cls;if(['team','athlete'].includes(cls))td.setAttribute('data-i18n-ignore','');tr.append(td);}
  const td=el('td'),badge=el('span',r.estimated?'Estimativa':r.phase==='validated'?'Validado':'Provisório');badge.className='score-badge '+(!r.estimated&&r.phase==='validated'?'validated':'');td.append(badge);tr.append(td);body.append(tr);
 }
 $('#swimmer-empty').hidden=Boolean(data.swimmerRanking?.length);
}
function selectRanking(swimmers){$('.score-rules').hidden=swimmers;$('#team-panel').hidden=swimmers;$('#swimmer-panel').hidden=!swimmers;$('#ranking-teams').setAttribute('aria-pressed',String(!swimmers));$('#ranking-swimmers').setAttribute('aria-pressed',String(swimmers));}
$('#ranking-teams').onclick=()=>selectRanking(false);$('#ranking-swimmers').onclick=()=>selectRanking(true);
