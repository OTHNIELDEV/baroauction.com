/* 딜 관리 · 산출물 · 출구 전략 — 관심 파이프라인 · 비교 · 검토표 · 고객 의뢰서 · IM · 안내문 · 판정 추적 · 레시피 */
{
const {ic,esc,n,won,code,srcTag,starBtn,cmpBtn,toast,modal,closeModal,item,detailHref,printPreview,download} = UI;
const LS = (k,d) => { try{ const v=localStorage.getItem('baro-mk-'+k); return v?JSON.parse(v):d; }catch(e){ return d; } };
const SS = (k,v) => { try{ localStorage.setItem('baro-mk-'+k, JSON.stringify(v)); }catch(e){} };

/* ── 공통 조각 ── */
const eok = v => { v=Math.round(v/1e4); const e=Math.floor(v/1e4), m=v%1e4; return (e?e+'억':'')+(e&&m?' ':'')+(m?n(m)+'만':''); };
const ring = r => { const c=r<=50?'deep':r<=80?'mid':'shallow', d=2*Math.PI*15, o=d*(1-Math.min(r,100)/100); return `<span class="ring ${c}" title="감정가 대비 최저가 ${r}%" aria-label="감정가 대비 최저가 ${r}%"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle cx="18" cy="18" r="15" class="v" stroke-dasharray="${d}" stroke-dashoffset="${o}"/></svg><b>${Math.round(r)}</b></span>`; };
const dd = d => d==null?'<span class="ddb">일정 미확인</span>':d<0?`<span class="ddb past">D+${-d}</span>`:d===0?'<span class="ddb hot">D-DAY</span>':`<span class="ddb ${d<=3?'hot':d<=14?'soon':'later'}">D-${d}</span>`;
const thumbKind = it => it.src==='court'?(it.dd>20?'로드뷰':'법원 사진'):'사진';
const thumb = (it,sz='') => `<button class="thumb ${sz}" data-rv="${it.id}" title="${thumbKind(it)} 크게 보기" aria-label="${thumbKind(it)} 보기">${ic(it.type.includes('토지')||it.type.includes('농지')||it.type.includes('대지')?'land':it.type.includes('공장')?'factory':it.type.includes('아파트')||it.type.includes('빌라')?'home':'bldg')}<small>${thumbKind(it)}</small></button>`;
const evDots = lv => `<span class="evdots" title="근거 세기 ${lv} — ${D.evidence[lv]?.label||''}">${[1,2,3].map(i=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</span>`;
const lvOf = it => Math.max(0,...it.paths.map(c=>D.pathInfo[c.toLowerCase()]?.level||0));
const payersOf = it => [...new Set(it.paths.map(c=>D.pathInfo[c.toLowerCase()]?.payer).filter(Boolean))].map(p=>D.payers.find(x=>x.id===p)?.label).join(' · ')||'—';
const risksOf = it => [it.paths.includes('R3')&&'공고 위험',it.paths.includes('R2')&&'지분',it.paths.includes('R1')&&'개발제한',it.viol&&'위반건축물 '+it.viol,it.npl&&'NPL 추정'].filter(Boolean);
/* 세후 계산 (취득세 4.6% · 농지 3.4% + 1.2% · 금리 5.8% · 개인 양도세 단순화) */
const calc = (it, o={}) => { const bid=o.bid??it.min, exit=o.exit??(it.mkt||it.ap*0.9), m=o.months??12, ltv=(o.ltv??60)/100, rate=(o.rate??5.8)/100;
  const acq = bid*((it.type.includes('농지')?3.4:4.6)+1.2)/100, loan=bid*ltv, interest=loan*rate*m/12, extra=(o.acqR||0)+(o.evict||0);
  const pre = exit-bid-acq-interest-extra, tr = o.tax==='법인'?0.29:m<12?0.5:m<24?0.4:0.3, tax=Math.max(0,pre)*tr, net=pre-tax, eq=bid-loan+acq+extra;
  const roe = net/eq, irr = (roe>-1)? Math.pow(1+roe,12/m)-1 : -1; return {bid,exit,acq,loan,interest,pre,tax,net,eq,roe,irr}; };
const pct = v => (v*100).toFixed(1)+'%';
const roadview = it => modal('로드뷰 · '+esc(it.no), `<div class="thumb xl" style="width:100%;height:240px">${ic('camera')}<small>${thumbKind(it)} 미리보기 — 목업 이미지</small></div><p class="sub" style="margin-top:10px">가장 가까운 촬영 지점(50m → 300m)을 찾아 보여 줍니다. 촬영 시점이 오래됐을 수 있어 현장과 다를 수 있습니다.</p>${it.src==='court'&&it.dd<=20?'':`<p class="note" style="margin-top:8px">매각기일이 지나 법원이 사진을 내주지 않는 기간입니다 — 다음 기일이 잡히면 사진이 들어옵니다.</p>`}`, `<a class="btn" href="https://map.kakao.com" target="_blank" rel="noopener">${ic('ext')} 카카오맵에서 열기</a><button class="btn p" data-act="close">닫기</button>`);
const consultMulti = (src, ids) => { const k=ids.slice(0,10); return k.length?`<div class="card consult-multi"><div class="card-b hrow" style="flex-wrap:wrap"><span class="mi-ic">${ic('users')}</span><div style="flex:1;min-width:220px"><b>${{watch:'관심 물건',compare:'비교 물건',review:'검토 물건'}[src]} ${k.length}건을 전문가에게 함께 맡기기</b><div class="muted" style="font-size:12.5px">사건 정보 · 출구 경로 · 입찰 상한가가 채워진 채로 접수됩니다 · 한 번에 최대 10건${ids.length>10?` (앞 10건만)`:''}</div></div><a class="btn y" data-go="consult-allinone" data-q="src=${src}&n=${k.length}" href="#consult-allinone">올인원 상담으로 ${ic('arrow')}</a></div></div>`:''; };
const ph = (title, sub, act='', crumb='') => `<div class="ph">${crumb?`<div class="crumb">${crumb}</div>`:''}<div class="hrow" style="align-items:flex-end"><div style="flex:1;min-width:240px"><h1>${title}</h1><p>${sub}</p></div><div class="act hrow">${act}</div></div></div>`;
document.addEventListener('click', e => { const b=e.target.closest('[data-rv]'); if(b){ e.preventDefault(); roadview(item(b.dataset.rv)); } });

/* ── 고객 의뢰서 저장소 ── */
const clients = () => D.clients;
const saveClients = () => SS('clients', D.clients);
D.clients = LS('clients', D.clients);
const client = id => D.clients.find(c=>c.id===id);
const ctags = c => [c.tax, c.irr&&`목표 연 ${c.irr}%`, c.months&&`회수 ${c.months}개월 안`, c.ltv?`대출 ${c.ltv}%`:'대출 없음', c.budget&&`${c.basis==='현금(자기자본)'?'현금':'입찰 예산'} ${(+c.budget).toFixed(1)}억`, c.acq&&`인수 권리 ${(+c.acq).toFixed(2)}억`, c.evict&&`명도 ${(+c.evict).toFixed(2)}억`, c.rmax&&`최저가율 ${c.rmax}% 이하`, c.sido.length?c.sido.join('·'):'전국', c.types.length?c.types.join(' · '):'유형 전체', c.src.map(s=>({court:'경매',onbid:'공매',kdic:'예보'}[s])).join('·')].filter(Boolean);
const SIDO17 = ['서울','부산','대구','인천','광주','대전','울산','세종','경기','강원','충북','충남','전북','전남','경북','경남','제주'];
const TYPES15 = ['아파트','빌라 · 다세대','오피스텔','단독 · 다가구','근린상가','빌딩 · 업무','지식산업센터','공장','물류 · 창고','호텔 · 숙박','골프 · 레저','대지 · 개발용지','토지(농지 · 임야)','특수시설','기타'];
const sidoOf = it => { const a=it.addr; const m={서울특별시:'서울',경기도:'경기',인천광역시:'인천',부산광역시:'부산',대전광역시:'대전',충청북도:'충북',경상남도:'경남',전북특별자치도:'전북',강원특별자치도:'강원'}; const k=Object.keys(m).find(x=>a.startsWith(x)); return k?m[k]:a.startsWith('전남')?'전남':'기타'; };
const typeOf = it => it.type==='농지 · 임야'?'토지(농지 · 임야)':it.type;
const match = (c,it) => { const r=[['지역',!c.sido.length||c.sido.includes(sidoOf(it))],['유형',!c.types.length||c.types.includes(typeOf(it))],['출처',!c.src.length||c.src.includes(it.src)],['최저가율',!c.rmax||it.rate<=c.rmax],['예산',!c.budget||it.min<=c.budget*1e8]]; return {r, ok:r.filter(x=>x[1]).length, m:r.length}; };
const clientForm = (c={}, edit) => { c={name:'',tax:'개인',irr:'',months:'',ltv:'',rate:'',budget:'',basis:'입찰가 상한',acq:'',evict:'',rmax:'',src:[],sido:[],types:[],memo:'',...c};
  const num = (k,l,ph,hint='') => `<label class="fld"><span>${l}${hint?` <small class="muted">${hint}</small>`:''}</span><input class="inp" type="number" step="any" name="${k}" value="${c[k]??''}" placeholder="${ph}"></label>`;
  const chips = (k,list,lab) => `<fieldset class="fld"><legend>${lab}</legend><div class="chips">${list.map(v=>{const val=Array.isArray(v)?v[0]:v,l=Array.isArray(v)?v[1]:v;return `<label class="chip ${c[k].includes(val)?'on':''}"><input type="checkbox" name="${k}" value="${val}" ${c[k].includes(val)?'checked':''} hidden>${l}</label>`;}).join('')}</div></fieldset>`;
  return `<form class="card cform" data-edit="${edit?c.id:''}"><div class="card-b stack">
   <div class="grid2"><label class="fld"><span>의뢰서 이름 <b style="color:var(--danger)">*</b> <small class="muted">실명 · 연락처 대신 알아볼 표지</small></span><input class="inp" name="name" maxlength="40" required value="${esc(c.name)}" placeholder="예: A 법인 · 수도권 토지"></label>
   <div class="fld"><span>세금 지위</span><div class="seg" role="radiogroup">${['개인','법인'].map(t=>`<button type="button" data-seg="tax" data-v="${t}" class="${c.tax===t?'on':''}" aria-pressed="${c.tax===t}">${t}</button>`).join('')}</div><input type="hidden" name="tax" value="${c.tax}"></div></div>
   <div class="grid4">${num('irr','목표 연환산 수익률(%)','예: 15')}${num('months','회수 기간 상한(개월)','예: 18')}${num('ltv','대출 비율 LTV(%)','예: 60','입찰가 기준 · 0~90 · 비우면 대출 없음')}${num('rate','대출 금리(연 %)','비우면 5.8')}</div>
   <div class="grid4">${num('budget','예산(억 원)','예: 5')}<div class="fld"><span>예산 기준 <small class="muted">현금 = 입찰가 − 대출 + 취득 비용 + 인수 · 명도</small></span><div class="seg">${['입찰가 상한','현금(자기자본)'].map(t=>`<button type="button" data-seg="basis" data-v="${t}" class="${c.basis===t?'on':''}">${t}</button>`).join('')}</div><input type="hidden" name="basis" value="${c.basis}"></div>${num('acq','인수 권리 기본값(억 원)','비우면 0','취득원가에 더함')}${num('evict','명도 · 정리 비용(억 원)','예: 0.3','현금 비용')}</div>
   <div class="grid4">${num('rmax','최저가율 상한(%)','예: 70')}</div>
   ${chips('src',[['court','경매'],['onbid','공매'],['kdic','예보']],'출처')}${chips('sido',SIDO17,'지역 <small class="muted">(비우면 전국)</small>')}${chips('types',TYPES15,'유형 <small class="muted">(비우면 전체)</small>')}
   <label class="fld"><span>메모 <small class="muted">500자 · 이 계정에만 보입니다 · IM 으로 넘어가지 않습니다</small></span><textarea class="inp" name="memo" maxlength="500" rows="3">${esc(c.memo)}</textarea></label>
   <div class="hrow"><span class="fmsg muted" role="status"></span><span class="spacer"></span>${edit?`<button type="button" class="btn d" data-cdel="${c.id}">${ic('trash')} 지우기</button><button class="btn p">${ic('check')} 저장</button>`:`<button class="btn p">${ic('check')} 의뢰서 만들기</button>`}</div></div></form>`; };
const bindForm = (el, done) => { el.querySelectorAll('.cform').forEach(f => {
  f.addEventListener('click', e => { const s=e.target.closest('[data-seg]'); if(s){ f.querySelectorAll(`[data-seg="${s.dataset.seg}"]`).forEach(b=>b.classList.toggle('on',b===s)); f.querySelector(`[name="${s.dataset.seg}"]`).value=s.dataset.v; }
    const d=e.target.closest('[data-cdel]'); if(d) modal('의뢰서 지우기','<p>이 의뢰서를 지울까요? 연결된 관심 물건은 연결만 풀립니다.</p>',`<button class="btn" data-act="close">취소</button><button class="btn d" id="cdelOk">지우기</button>`), document.getElementById('cdelOk').onclick=()=>{ D.clients=D.clients.filter(c=>c.id!==d.dataset.cdel); Object.values(S.watch).forEach(w=>{ if(w.client===d.dataset.cdel) delete w.client; }); saveClients(); UI.save(); closeModal(); toast('의뢰서를 지웠습니다'); location.hash='clients'; }; });
  f.addEventListener('change', e => { if(e.target.type==='checkbox') e.target.closest('.chip').classList.toggle('on', e.target.checked); });
  f.addEventListener('submit', e => { e.preventDefault(); const fd=new FormData(f); const o={}; ['name','tax','basis','memo'].forEach(k=>o[k]=fd.get(k)); ['irr','months','ltv','rate','budget','acq','evict','rmax'].forEach(k=>o[k]=fd.get(k)===''?'':+fd.get(k)); ['src','sido','types'].forEach(k=>o[k]=fd.getAll(k));
    if(!o.name.trim()){ f.querySelector('.fmsg').textContent='의뢰서 이름을 적어 주세요'; return; } if(o.ltv!==''&&(o.ltv<0||o.ltv>90)){ f.querySelector('.fmsg').textContent='대출 비율은 0~90 사이로 적어 주세요'; return; }
    const id=f.dataset.edit; if(id){ Object.assign(client(id),o); saveClients(); toast('저장했습니다'); done?.(id); } else { const nid='cl'+(Date.now()%100000); D.clients.push({id:nid,...o}); saveClients(); toast('의뢰서를 만들었습니다'); location.hash='client-'+nid; } }); }); };

/* ══ /watch 관심 물건 ══ */
const ALERT_KINDS = {price_drop:['최저가 하락','down','red'],price_up:['최저가 변경','trend','y'],date:['기일 변경','cal','b'],gone:['목록에서 사라짐','x',''],soon:['기일 임박','clock','y'],match:['의뢰 맞춤 새 물건','users','g'],recipe:['레시피 새 물건','sparkle','g'],search:['저장 조건 새 물건','search','b']};
let alerts = LS('alerts', [
  {id:1,k:'price_drop',it:'c1',t:'8.53억 → 5.97억 · 유찰 · 재공고',w:'오늘 07:20',read:false},
  {id:2,k:'soon',it:'o1',t:'7일 안 · 12. 22.(화) 17:00 입찰 마감',w:'오늘 07:20',read:false},
  {id:3,k:'date',it:'c6',t:'매각기일 12. 21. → 12. 28. · 변경',w:'오늘 07:20',read:false},
  {id:4,k:'gone',it:'c4',t:'매각 · 취하 · 변경일 수 있습니다 — 원문에서 확인',w:'어제 07:20',read:false,gone:true},
  {id:5,k:'match',it:'c7',t:'「강서 빌라 2억대 · 양성화」 조건 모두 충족',w:'오늘 07:20',read:false,nw:true},
  {id:6,k:'recipe',it:'c5',t:'「농지연금 보유형」 조건에 맞음 · 거르기일 뿐 추천이 아닙니다',w:'오늘 07:20',read:true,nw:true},
  {id:7,k:'search',it:'c3',t:'「경기 아파트 3억대」에 맞음 · 거르기일 뿐 추천이 아닙니다',w:'12. 17. 07:20',read:true,nw:true},
  {id:8,k:'price_up',it:'o2',t:'5,100만 → 5,100만 · 회차 재공고(금액 같음)',w:'12. 16. 07:20',read:true}]);
let alertFilter='all', undoIds=null;
const alertsCard = () => { const list=alerts.filter(a=>alertFilter==='all'||!a.read), unread=alerts.filter(a=>!a.read).length;
  return `<div class="card" id="alertsCard"><div class="card-h"><h3>${ic('bell')} 관심 · 의뢰 알림 ${unread?`<span class="tag b">${unread}</span>`:''}</h3><span class="muted" style="font-size:12px">매일 07:20 점검 · 최저가 · 기일 · 임박 · 사라짐 · 의뢰 맞춤 새 물건</span></div>
  <div class="hrow" style="padding:8px 16px;border-bottom:1px solid var(--border-subtle)"><div class="seg">${[['all','전체'],['unread','안 읽은 것만']].map(f=>`<button data-af="${f[0]}" class="${alertFilter===f[0]?'on':''}">${f[1]}</button>`).join('')}</div><span class="spacer"></span>${undoIds?`<span class="muted" style="font-size:12.5px">${undoIds.length}건을 읽음으로 표시했습니다.</span><button class="btn sm" data-aundo>되돌리기</button>`:''}<button class="btn sm" data-aall ${unread?'':'disabled'}>모두 읽음</button><a class="btn sm ghost" href="#account-alerts">알림 설정 ›</a></div>
  ${list.length?list.map(a=>{const it=item(a.it), K=ALERT_KINDS[a.k];return `<div class="arow ${a.read?'read':''}"><span class="aic ${K[2]}">${ic(K[1])}</span><div style="flex:1;min-width:0"><div class="hrow"><span class="tag ${K[2]}">${K[0]}</span>${a.nw?'<span class="tag g">새 물건</span>':''}${a.gone?'<span class="tag">지운 물건</span>':''}<a href="${detailHref(it)}" style="font-weight:700">${it.no}</a></div><div class="sub" style="font-size:13px">${esc(it.addr)}</div><div style="font-size:13px">${a.t}</div><small class="muted">${a.w}</small></div><button class="btn sm ghost" data-aread="${a.id}" aria-pressed="${a.read}">${a.read?'안 읽음으로':'읽음'}</button></div>`;}).join('')
   :`<div class="empty"><b>${alertFilter==='unread'?'읽지 않은 알림이 없습니다.':'아직 알림이 없습니다.'}</b>${alertFilter==='unread'?'「전체」를 누르면 읽은 알림도 보입니다.':'관심 물건 · 의뢰서 · 레시피 · 저장한 조건에 변동이 생기면 매일 07:20 여기에 쌓입니다.'}</div>`}
  <div class="hrow" style="padding:10px 16px"><a href="#account-alerts" style="margin-left:auto;color:var(--primary);font-weight:700;font-size:13px">전체 보기 ›</a></div></div>`; };
const bindAlerts = el => { const box=el.querySelector('#alertsCard'); if(!box) return; box.onclick = e => { const t=e.target;
  const f=t.closest('[data-af]'); if(f){ alertFilter=f.dataset.af; } else if(t.closest('[data-aall]')){ undoIds=alerts.filter(a=>!a.read).map(a=>a.id); alerts.forEach(a=>a.read=true); } else if(t.closest('[data-aundo]')){ alerts.forEach(a=>{ if(undoIds.includes(a.id)) a.read=false; }); undoIds=null; } else { const r=t.closest('[data-aread]'); if(!r) return; const a=alerts.find(x=>x.id==r.dataset.aread); a.read=!a.read; }
  SS('alerts',alerts); box.outerHTML=alertsCard(); bindAlerts(el); }; };

let syncOk = true;
const kcard = (id, idx) => { const it=item(id), w=S.watch[id], st=w.stage, cl=w.client&&client(w.client);
  return `<article class="kcard" draggable="true" data-kid="${id}">
   <div class="hrow" style="flex-wrap:nowrap;align-items:flex-start">${thumb(it)}<div style="min-width:0;flex:1"><div class="hrow" style="gap:6px"><b class="muted num">#${idx}</b>${ring(it.rate)}</div><a href="${detailHref(it)}" class="kt">${esc(it.addr)}</a><div class="muted" style="font-size:11.5px">${it.court} ${it.no}</div></div></div>
   <div class="hrow" style="gap:5px">${srcTag(it)}<b class="num">${eok(it.min)}</b>${dd(it.dd)}${id==='c4'?'<span class="tag red">목록에서 사라짐</span>':''}</div>
   <label class="fld sm"><span class="sr">고객 의뢰서 연결</span><select class="inp sm" data-wcl="${id}">${['<option value="">의뢰서 없음</option>',...clients().map(c=>`<option value="${c.id}" ${w.client===c.id?'selected':''}>${esc(c.name)}</option>`)].join('')}</select></label>
   <details class="kcost"><summary>${w.acq!=null||w.evict!=null?`인수 ${(+(w.acq||0)).toFixed(2)}억 · 명도 ${(+(w.evict||0)).toFixed(2)}억`:'비용: 의뢰서 기본값'}</summary>
     <div class="grid2" style="gap:6px;margin-top:6px"><label class="fld sm"><span>인수 권리(억)</span><input class="inp sm" type="number" step="0.01" data-wacq="${id}" value="${w.acq??''}" placeholder="${cl?cl.acq||0:'의뢰서 값'}"></label><label class="fld sm"><span>명도 · 정리(억)</span><input class="inp sm" type="number" step="0.01" data-wev="${id}" value="${w.evict??''}" placeholder="${cl?cl.evict||0:'의뢰서 값'}"></label></div>
     <div class="hrow" style="margin-top:6px"><small class="kmsg muted"></small><span class="spacer"></span><button class="btn sm ghost" data-wclr="${id}">비우기</button><button class="btn sm" data-wsave="${id}">저장</button></div></details>
   ${w.memo?`<p class="muted" style="font-size:12px;border-left:2px solid var(--border);padding-left:6px">${esc(w.memo)}</p>`:''}
   <div class="hrow kact"><button class="btn sm ghost" data-wmv="${id}" data-d="-1" ${st===0?'disabled':''}>← 앞 단계로</button><button class="btn sm ghost" data-wdel="${id}" aria-label="관심에서 빼기" style="color:var(--danger)">빼기</button><button class="btn sm ghost" data-wmv="${id}" data-d="1" ${st===5?'disabled':''}>다음 단계로 →</button></div></article>`; };
const csvOut = () => { const ids=Object.keys(S.watch); const rows=[['구분','물건','사건 · 관리번호','최저가(원)','최저가율','기일','단계','담은 날']].concat(ids.map(id=>{const it=item(id),w=S.watch[id];return [{court:'경매',onbid:'공매',kdic:'공매(예보)'}[it.src],it.addr,it.no,it.min,it.rate+'%','2026.'+it.date+' '+it.time,D.stages[w.stage],w.at];}));
  download(`APX-관심물건-${UI.today}.csv`, rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n')); };
R.page('watch', {title:'관심 물건', group:'딜 관리', auth:true,
  gate:['관심 물건','물건을 담아 두면 입찰 준비부터 회수까지 단계를 옮기며 따라가고, 가격 · 기일 변동을 매일 아침 알려 드립니다.',[['관심 · 알림','물건을 담아 두면 변동을 매일 아침 알려 드립니다'],['파이프라인 6단계','검토 → 입찰 준비 → 입찰 → 낙찰 · 잔금 → 보상 · 매각 → 회수'],['엑셀(CSV) · 일괄 검토표','담은 물건을 한 번에 받고 한 장 표로 인쇄합니다']]],
  render: () => { const ids=Object.keys(S.watch), c=ids.filter(i=>item(i).src==='court').length;
    return `<div class="wrap page">${ph('관심 물건 · 파이프라인',`관심 물건 ${ids.length} · 경매 ${c} · 공매 ${ids.length-c} <span class="muted">· 최대 50건</span>`,
      `<span class="sync ${syncOk?'ok':'warn'}" role="status" data-sync title="눌러서 저장 상태 전환(목업)">${syncOk?'✓ 계정에 저장됨':'계정 저장소에 닿지 못해 이 기기의 사본을 보이는 중'}</span><button class="btn" data-csv ${ids.length?'':'disabled'}>${ic('upload')} 엑셀(CSV)로 받기</button><a class="btn p" href="#review" ${ids.length>20?'title="앞 20건만 담깁니다"':''}>${ic('rows')} 일괄 검토표${ids.length>20?' (앞 20건)':''}</a>`, '딜 관리 › 관심 · 파이프라인')}
    ${ids.length?`<div class="kanban" role="list">${D.stages.map((s,si)=>{ const col=ids.filter(i=>S.watch[i].stage===si); const nums=col.map(i=>ids.indexOf(i)+1); return `<section class="kcol" data-col="${si}" aria-label="${s}"><h4><span>${s}</span><span class="muted num">${col.length}${col.length?` · #${Math.min(...nums)}–#${Math.max(...nums)}`:''}</span></h4>${col.map(i=>kcard(i, ids.indexOf(i)+1)).join('')||'<p class="muted kempty">비어 있음</p>'}</section>`; }).join('')}</div>
      <p class="muted" style="font-size:12px;margin:6px 0 14px">카드를 끌어 다른 단계로 옮기거나 「다음 단계로 →」를 누르세요. 고객 의뢰서를 고르면 바로 저장되고, 인수 · 명도 비용은 고객 검토 보고서 계산에 쓰입니다.</p>
      ${consultMulti('watch', ids)}`
    :`<div class="card"><div class="empty"><b>아직 담은 물건이 없습니다</b>물건 탐색 목록의 ☆ 나 물건 렌즈의 「관심 담기」로 담으면 여기서 입찰 준비부터 회수까지 단계를 옮기며 따라갈 수 있습니다.<br><a class="btn p" href="#explore" style="margin-top:12px">물건 탐색 열기</a></div></div>`}
    <div style="margin-top:16px">${alertsCard()}</div></div>`; },
  after: el => { bindAlerts(el);
    el.querySelector('[data-csv]')?.addEventListener('click', csvOut);
    el.querySelector('[data-sync]').onclick=()=>{ syncOk=!syncOk; UI.rerender(); };
    el.onchange = e => { const s=e.target.closest('[data-wcl]'); if(s){ S.watch[s.dataset.wcl].client=s.value||undefined; UI.save(); toast(s.value?`「${client(s.value).name}」 의뢰서에 연결했습니다`:'의뢰서 연결을 풀었습니다'); } };
    el.onclick = e => { const t=e.target;
      const mv=t.closest('[data-wmv]'); if(mv){ const w=S.watch[mv.dataset.wmv]; w.stage=Math.max(0,Math.min(5,w.stage+ +mv.dataset.d)); UI.save(); toast(`「${D.stages[w.stage]}」 단계로 옮겼습니다`); UI.rerender(); return; }
      const del=t.closest('[data-wdel]'); if(del){ const id=del.dataset.wdel, old=S.watch[id]; delete S.watch[id]; UI.save(); UI.rerender(); toast('관심에서 뺐습니다'); return; }
      const sv=t.closest('[data-wsave],[data-wclr]'); if(sv){ const id=sv.dataset.wsave||sv.dataset.wclr, card=sv.closest('.kcard'), msg=card.querySelector('.kmsg');
        if(sv.dataset.wclr){ delete S.watch[id].acq; delete S.watch[id].evict; UI.save(); UI.rerender(); toast('의뢰서 기본값으로 되돌렸습니다'); return; }
        const a=card.querySelector('[data-wacq]').value, v=card.querySelector('[data-wev]').value; if([a,v].some(x=>x!==''&&(isNaN(+x)||+x<0))){ msg.textContent='억 원 단위 숫자로 적어 주세요'; msg.style.color='var(--danger)'; return; }
        S.watch[id].acq=a===''?undefined:+a; S.watch[id].evict=v===''?undefined:+v; UI.save(); msg.textContent='저장됨'; msg.style.color='var(--green)'; card.querySelector('summary').textContent=`인수 ${(+a||0).toFixed(2)}억 · 명도 ${(+v||0).toFixed(2)}억`; } };
    let drag=null; el.querySelectorAll('.kcard').forEach(c=>{ c.ondragstart=()=>{ drag=c.dataset.kid; c.classList.add('drag'); }; c.ondragend=()=>c.classList.remove('drag'); });
    el.querySelectorAll('.kcol').forEach(col=>{ col.ondragover=e=>{ e.preventDefault(); col.classList.add('over'); }; col.ondragleave=()=>col.classList.remove('over'); col.ondrop=e=>{ e.preventDefault(); if(drag){ S.watch[drag].stage=+col.dataset.col; UI.save(); toast(`「${D.stages[+col.dataset.col]}」 단계로 옮겼습니다`); UI.rerender(); } }; }); }
});

/* ══ /compare 후보 비교 ══ */
R.page('compare', {title:'물건 비교', group:'딜 관리', auth:true,
  gate:['물건 비교','상세 · 목록의 「비교 담기」로 담은 물건을 같은 가정으로 나란히 봅니다 — 최대 5건.',[['같은 가정으로','목표 수익 · 대출 · 보유 기간을 맞춰 비교합니다'],['출구 경로 · 근거 세기','돈 주는 사람과 근거를 한 줄에'],['전문가에게 함께','비교 물건을 한 번에 상담 의뢰']]],
  render: () => { const list=S.cmp.map(item).filter(Boolean), more=Object.keys(S.watch).filter(i=>!S.cmp.includes(i));
    const cs=list.map(it=>calc(it,{months:12,ltv:60}));
    const best=(f,lo)=>{ const v=list.map(f); const b=lo?Math.min(...v):Math.max(...v); return i=>list.length>1&&v[i]===b?'best':''; };
    const rows=[
      ['사진',it=>thumb(it,'lg')],
      ['출처 · 사건번호',it=>`${srcTag(it)} <b>${it.no}</b><div class="muted" style="font-size:12px">${it.court}</div>`],
      ['소재지',it=>`<a href="${detailHref(it)}">${esc(it.addr)}</a>`],
      ['유형 · 면적',it=>`${it.type}<div class="muted" style="font-size:12px">${it.spec}</div>`],
      ['감정가',it=>won(it.ap)],
      ['최저가',it=>`<b style="color:var(--danger)">${won(it.min)}</b>`,best(it=>it.min,1)],
      ['최저가율',it=>ring(it.rate),best(it=>it.rate,1)],
      ['유찰 횟수',it=>it.fail+'회'],
      ['매각기일',it=>`2026.${it.date} ${it.time} ${dd(it.dd)}`],
      ['출구 경로',it=>it.paths.map(c=>code(c)).join(' ')||'<span class="muted">판정 없음</span>'],
      ['근거 세기',it=>{const l=lvOf(it);return l?evDots(l)+' <small class="muted">'+D.evidence[l].label+'</small>':'—';}],
      ['돈 주는 사람',it=>payersOf(it)],
      ['입찰 상한가 <small>(목표 10%)</small>',it=>`<b style="color:var(--primary-strong)">${won(it.cap)}</b><div class="muted" style="font-size:12px">최저가 ${it.cap>=it.min?'보다 높음':'보다 낮음'} · 감정가의 ${Math.round(it.cap/it.ap*100)}%</div>`,best(it=>it.cap/it.min)],
      ['세후 순이익 · 연환산 <small>(최저가 낙찰 · 12개월 · 대출 60%)</small>',(it,i)=>`<b style="color:${cs[i].net>=0?'var(--green)':'var(--danger)'}">${won(cs[i].net)}</b><div class="muted" style="font-size:12px">연환산 ${pct(cs[i].irr)} · 자기자본 ${won(cs[i].eq)}</div>`,best((it,i)=>cs[list.indexOf(it)].irr)],
      ['위험 표지',it=>risksOf(it).map(r=>`<span class="tag red">${r}</span>`).join(' ')||'<span class="muted">없음</span>']];
    return `<div class="wrap page">${ph('후보 비교',`비교 ${list.length}/5 · 같은 가정(최저가 낙찰 · 보유 12개월 · 대출 60% · 연 5.8%)으로 나란히 봅니다. 가장 유리한 값은 <span class="best-key">파란 칸</span>.`,`<a class="btn" href="#watch">${ic('star')} 관심 물건에서 고르기</a>`,'딜 관리 › 후보 비교')}
    ${!list.length?`<div class="card"><div class="empty"><b>비교하려고 담은 물건이 없습니다</b>물건 상세의 「비교 담기」나 목록의 비교 아이콘으로 담으세요 — 최대 5건.<br><a class="btn p" href="#explore" style="margin-top:12px">물건 탐색 열기</a></div></div>`
    :`${list.length===1?'<p class="note blue" style="margin-bottom:12px">비교하려면 2건 이상 담으세요 — 지금은 1건만 보입니다.</p>':''}
    <div class="card scroll"><table class="t cmpt"><thead><tr><th style="width:150px">항목</th>${list.map(it=>`<th><div class="hrow" style="flex-wrap:nowrap">${srcTag(it)}<b style="font-size:12.5px">${it.no}</b><span class="spacer"></span><a class="btn sm ghost" href="${detailHref(it)}" title="상세 열기">${ic('ext')}</a><button class="btn sm ghost" data-cmp="${it.id}" aria-label="비교에서 빼기" title="비교에서 빼기">${ic('x')}</button></div></th>`).join('')}</tr></thead>
    <tbody>${rows.map(r=>`<tr><th scope="row">${r[0]}</th>${list.map((it,i)=>`<td class="${r[2]?r[2](i):''}">${r[1](it,i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    ${more.length&&list.length<5?`<div class="card" style="margin-top:12px"><div class="card-b hrow"><b style="font-size:13px">관심 물건에서 더 담기</b>${more.map(i=>`<button class="chip" data-cmp="${i}">＋ ${item(i).no}</button>`).join('')}</div></div>`:''}
    <div style="margin-top:12px">${consultMulti('compare', S.cmp)}</div>`}</div>`; }
});

/* ══ /review 일괄 검토표 ══ */
const reviewTable = (ids, print) => `<table class="${print?'':'t'}"><thead><tr><th>#</th>${print?'':'<th>사진</th>'}<th>물건</th><th>출처</th><th class="r">감정가</th><th class="r">최저가</th><th class="r">최저가율</th><th>기일</th><th>단계</th><th>출구 경로</th><th>근거</th><th class="r">입찰 상한가</th><th class="r">세후 연환산</th><th>연결 의뢰서</th><th>위험 표지</th></tr></thead><tbody>
  ${ids.map((id,i)=>{const it=item(id),w=S.watch[id]||{},c=calc(it,{months:12,ltv:60,acqR:(w.acq||0)*1e8,evict:(w.evict||0)*1e8}),cl=w.client&&client(w.client);return `<tr><td>${i+1}</td>${print?'':`<td>${thumb(it)}</td>`}<td><b>${esc(it.addr)}</b><div class="muted" style="font-size:11.5px">${it.court} ${it.no}</div></td><td>${{court:'경매',onbid:'공매',kdic:'예보 공매'}[it.src]}</td><td class="r">${eok(it.ap)}</td><td class="r"><b>${eok(it.min)}</b></td><td class="r">${it.rate}%</td><td>${it.date} ${print?'D-'+it.dd:dd(it.dd)}</td><td>${D.stages[w.stage??0]}</td><td>${it.paths.join(' · ')||'—'}</td><td>${lvOf(it)||'—'}</td><td class="r">${eok(it.cap)}</td><td class="r" style="color:${c.irr>=0?'inherit':'#c63650'}">${pct(c.irr)}</td><td>${cl?esc(cl.name):'—'}</td><td>${risksOf(it).join(' · ')||'—'}</td></tr>`;}).join('')}</tbody></table>`;
R.page('review', {title:'일괄 검토표', group:'딜 관리', auth:true,
  gate:['일괄 검토표','관심 물건을 한 장 표로 모아 비교하고 인쇄합니다 — 앞 20건.',DEFAULT_FEATS()],
  render: () => { const all=Object.keys(S.watch), ids=all.slice(0,20);
    return `<div class="wrap page">${ph('일괄 검토표',`관심 물건 ${ids.length}건 · 한 장 표 · 세후 연환산은 최저가 낙찰 · 12개월 · 대출 60% 가정${all.length>20?' · <b>앞 20건만 담깁니다</b>':''}`,`<a class="btn" href="#watch">← 관심 물건</a><button class="btn p" data-print>${ic('print')} 인쇄 · PDF 저장</button>`,'딜 관리 › 일괄 검토표')}
    ${ids.length?`<div class="card scroll">${reviewTable(ids)}</div><p class="muted" style="font-size:12px;margin:8px 0 12px">입찰 상한가 · 세후 수익은 공공데이터와 가정에 따른 참고 계산입니다. 투자자문 · 투자권유가 아닙니다.</p>${consultMulti('review', ids)}`
    :`<div class="card"><div class="empty"><b>검토표에 담을 관심 물건이 없습니다</b>관심 물건에서 「일괄 검토표」를 누르면 담은 물건이 여기 한 장 표로 모입니다.<br><a class="btn p" href="#watch" style="margin-top:12px">관심 물건으로</a></div></div>`}</div>`; },
  after: el => { el.querySelector('[data-print]').onclick=()=>printPreview('일괄 검토표', `<div class="hrow" style="justify-content:space-between"><h1>일괄 검토표</h1><small>${D.user.email} · ${UI.today} · 바로옥션</small></div><p style="font-size:12px;color:#555;margin:6px 0 12px">A4 가로 · 관심 물건 ${Math.min(20,Object.keys(S.watch).length)}건 · 세후 연환산 = 최저가 낙찰 · 12개월 · 대출 60% · 연 5.8% 가정</p>${reviewTable(Object.keys(S.watch).slice(0,20),true)}<p style="font-size:11px;color:#777;margin-top:12px">공공데이터와 가정에 따른 참고 계산이며 감정평가 · 법률 · 세무 검토를 대신하지 않습니다. 투자자문 · 투자권유를 제공하지 않습니다.</p>`); }
});
function DEFAULT_FEATS(){ return [['관심 · 알림','물건을 담아 두면 변동을 매일 아침 알려 드립니다'],['고객 의뢰 · 검토표','여러 물건을 한 장에 비교하고 인쇄합니다'],['출구 경로 · 판정 추적','판정한 물건이 그 뒤 어떻게 됐는지 이어 봅니다']]; }

/* ══ /clients 고객 의뢰서 ══ */
const EVICT = [['용도 기본',[['apt','아파트',300],['villa','빌라 · 다세대',300],['officetel','오피스텔',300],['house','단독 · 다가구',300],['biz','상가 · 업무 · 숙박 · 특수',500],['ind','공장 · 창고',1000],['land','토지 · 농지 · 임야',0],['etc','기타',300]]],['공고 표시 가산',[['tenant','선순위 · 대항력 임차인',300],['lien','유치권',1000],['extra','제시외 건물',500],['grave','분묘(1기)',300]]],['공매 원문',[['onbid','온비드 원문 임대차 · 점유 있음',300]]]];
let evictTable = LS('evict', {});
const evictEditor = open => `<details class="card evict" ${open?'open':''}><summary class="card-h" style="cursor:pointer"><h3>${ic('trend')} 명도비 기본표 <small class="muted" style="font-weight:400;font-size:12px">고객 검토 보고서의 명도 · 정리 제안 금액 · 비우면 바로옥션 기본 가정</small></h3></summary>
  <form class="card-b stack" id="evictForm">${EVICT.map(g=>`<fieldset><legend style="font-weight:800;font-size:13px;margin-bottom:6px">${g[0]}</legend><div class="grid4">${g[1].map(r=>`<label class="fld"><span>${r[1]} <small class="muted">만원</small></span><input class="inp" type="number" name="${r[0]}" value="${evictTable[r[0]]??''}" placeholder="기본 ${n(r[2])}"></label>`).join('')}</div></fieldset>`).join('')}
  <div class="hrow"><span class="emsg muted" role="status"></span><span class="spacer"></span><button type="button" class="btn ghost" data-ereset>기본으로 되돌리기</button><button class="btn p">${ic('check')} 저장</button></div></form></details>`;
const bindEvict = el => { const f=el.querySelector('#evictForm'); if(!f) return; const msg=f.querySelector('.emsg');
  f.onsubmit=e=>{ e.preventDefault(); const o={}; let bad=false; new FormData(f).forEach((v,k)=>{ if(v===''); else if(isNaN(+v)||+v<0||+v>1000000) bad=true; else o[k]=+v; }); if(bad){ msg.textContent='만 원 단위 숫자(0 ~ 100억)로 적어 주세요'; msg.style.color='var(--danger)'; return; } evictTable=o; SS('evict',o); msg.textContent='저장했습니다 — 다음 보고서 제안부터 씁니다'; msg.style.color='var(--green)'; };
  f.querySelector('[data-ereset]').onclick=()=>{ evictTable={}; SS('evict',{}); f.querySelectorAll('input').forEach(i=>i.value=''); msg.textContent='기본 가정으로 되돌렸습니다'; msg.style.color='var(--green)'; }; };
UI.evictEditor = evictEditor; UI.bindEvict = bindEvict;
const SEED_LOST = ['공매 단계','물건관리번호','건물면적','매각기일','감정가','유찰 횟수','신건 · 유찰','건물 이름','토지면적','지목','출구 경로','보상 단계','시세 대비 가격','시군구','사건번호','위험 표지','도로접면','주택 공시가격','매각 상태','일부 유형','최저가 하한'];
let showNew = false;
R.page('clients', {title:'고객 의뢰서', group:'딜 관리', auth:true,
  gate:['고객 의뢰서','고객 조건을 의뢰서로 저장하면 맞는 새 물건을 매일 07:20 알려 드리고, 고객 검토 보고서를 그 조건으로 다시 계산합니다.',[['조건 → 맞춤 목록','지역 · 유형 · 예산 · 최저가율로 충족 n/m'],['실명 · 연락처 없이','알아볼 표지만 적습니다'],['고객 검토 보고서','의뢰서 조건으로 다시 계산 · 인쇄']]],
  render: () => { const seed=S.q.seed; if(seed||!clients().length) showNew=true;
    return `<div class="wrap page">${ph('고객 의뢰서',`의뢰서 ${clients().length} · 의뢰서 조건에 맞는 새 물건은 매일 07:20 「오늘」과 관심 알림에 올라옵니다.`,`<button class="btn ${showNew?'':'p'}" data-newc>${showNew?'닫기':ic('plus')+' 새 의뢰서'}</button>`,'딜 관리 › 고객 의뢰서')}
    ${seed?`<div class="note blue" style="margin-bottom:12px"><b>저장한 조건에서 지역 · 유형 · 출처 · 예산(최저가 상한) · 최저가율만 옮겼습니다.</b><br>의뢰서에 칸이 없어 옮기지 못한 조건: ${SEED_LOST.slice(0,6).join(', ')} 외 ${SEED_LOST.length-6}개 — 이 조건은 <a href="#account-alerts" style="color:var(--primary);font-weight:700">저장한 조건의 새 물건 알림</a>으로 계속 받습니다.<details style="margin-top:4px"><summary class="muted" style="cursor:pointer;font-size:12.5px">옮기지 못한 조건 ${SEED_LOST.length}개 모두 보기</summary><p class="muted" style="font-size:12.5px">${SEED_LOST.join(' · ')}</p></details></div>`:''}
    ${showNew?`<div style="margin-bottom:16px">${clientForm(seed?{name:decodeURIComponent(seed),sido:['서울'],types:['아파트'],src:['court'],budget:5,rmax:80}:{})}</div>`:''}
    <div class="grid2">${clients().map((c,i)=>{const linked=Object.values(S.watch).filter(w=>w.client===c.id).length;return `<a class="card ccard" href="#client-${c.id}"><div class="card-b"><div class="hrow" style="flex-wrap:nowrap"><b class="muted num">#${i+1}</b><b style="font-size:16px">${esc(c.name)}</b><span class="spacer"></span><span class="tag b" title="연결한 관심 물건">${linked}건</span></div><p class="ctags">${ctags(c).map(t=>`<span>${t}</span>`).join('')}</p><div class="hrow muted" style="font-size:12px">맞춤 물건 ${D.items.filter(it=>match(c,it).ok===5).length}건 · 조건 일부 충족 ${D.items.filter(it=>{const m=match(c,it).ok;return m>=3&&m<5;}).length}건<span class="spacer"></span><span style="color:var(--primary);font-weight:700">열기 ›</span></div></div></a>`;}).join('')}</div>
    <div style="margin-top:16px">${evictEditor(false)}</div>
    <p class="muted" style="font-size:12px;margin-top:10px">의뢰서에는 실명 · 연락처 칸이 없습니다. 데이터는 이 계정에서만 보이고, 로그인 없이 열리는 공유 링크는 만들지 않습니다 — 고객에게는 「인쇄 · PDF 저장」으로 건넵니다.</p></div>`; },
  after: el => { el.querySelector('[data-newc]').onclick=()=>{ showNew=!showNew; UI.rerender(); }; bindForm(el); bindEvict(el); }
});
R.page('clientnew', {title:'새 고객 의뢰서', group:'딜 관리', auth:true, nav:'deal',
  render: () => `<div class="wrap page">${ph('새 고객 의뢰서','실명 · 연락처 대신 알아볼 표지를 이름으로 씁니다. 만들면 의뢰서 상세로 이동합니다.','','딜 관리 › <a href="#clients">고객 의뢰서</a> › 새 의뢰서')}${clientForm({})}</div>`,
  after: el => bindForm(el) });

let editOpen = false;
const reportHtml = c => { const ms=D.items.map(it=>({it,m:match(c,it),k:calc(it,{months:c.months||12,ltv:c.ltv||0,rate:c.rate||5.8,tax:c.tax,acqR:(c.acq||0)*1e8,evict:(c.evict||0)*1e8})})).filter(x=>x.m.ok>=4).sort((a,b)=>b.m.ok-a.m.ok||b.k.irr-a.k.irr);
  return `<div class="hrow" style="justify-content:space-between"><h1>고객 검토 보고서 — ${esc(c.name)}</h1><small>${UI.today} · 바로옥션</small></div><p style="font-size:12px;color:#555;margin:6px 0 12px">고객 조건: ${ctags(c).join(' · ')}</p>
  <table><thead><tr><th>#</th><th>물건</th><th>충족</th><th>최저가</th><th>입찰 상한가</th><th>세후 연환산</th><th>목표 대비</th><th>출구 경로</th></tr></thead><tbody>${ms.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.it.addr)}<br><small>${x.it.court} ${x.it.no}</small></td><td>${x.m.ok}/${x.m.m}</td><td>${eok(x.it.min)}</td><td>${eok(x.it.cap)}</td><td>${pct(x.k.irr)}</td><td>${x.k.irr*100>=(c.irr||0)?'일치':'미달'}</td><td>${x.it.paths.join(' · ')||'—'}</td></tr>`).join('')}</tbody></table>
  <p style="font-size:11px;color:#777;margin-top:12px">검토 노트 · 현장 확인 사항은 컨설턴트가 적습니다. 공공데이터와 가정에 따른 참고 계산이며 투자자문 · 투자권유가 아닙니다. 고객 이름 · 연락처는 싣지 않습니다.</p>`; };
R.page('client', {title:a=>client(a)?client(a).name+' · 고객 의뢰서':'고객 의뢰서', group:'딜 관리', auth:true, param:'cl1', nav:'deal',
  render: id => { const c=client(id); if(!c) return `<div class="wrap page"><div class="card"><div class="empty"><b>의뢰서를 찾지 못했습니다</b>지운 의뢰서일 수 있습니다.<br><a class="btn p" href="#clients" style="margin-top:12px">고객 의뢰서 목록</a></div></div></div>`;
    const linked=Object.keys(S.watch).filter(i=>S.watch[i].client===id);
    const ms=D.items.map(it=>({it,m:match(c,it),k:calc(it,{months:c.months||12,ltv:c.ltv||0,rate:c.rate||5.8,tax:c.tax,acqR:(c.acq||0)*1e8,evict:(c.evict||0)*1e8})})).filter(x=>x.m.ok>=3).sort((a,b)=>b.m.ok-a.m.ok||b.k.irr-a.k.irr);
    return `<div class="wrap page">${ph(esc(c.name),`<span class="ctags">${ctags(c).map(t=>`<span>${t}</span>`).join('')}</span>`,`<button class="btn" data-edit>${editOpen?'닫기':ic('edit')+' 조건 고치기'}</button><button class="btn" data-rprint>${ic('print')} 인쇄 · PDF 저장</button><a class="btn p" href="#imreview-${linked[0]||ms[0]?.it.id||'c1'}" data-client="${id}">${ic('doc')} 고객 검토 보고서</a>`,'딜 관리 › <a href="#clients">고객 의뢰서</a> › 상세')}
    ${editOpen?`<div style="margin-bottom:16px">${clientForm(c,true)}</div>`:''}
    ${c.memo?`<p class="note" style="margin-bottom:12px">${ic('doc')} 메모 — ${esc(c.memo)} <small class="muted">(이 계정에만 보임 · IM 으로 넘어가지 않음)</small></p>`:''}
    <div class="card"><div class="card-h"><h3>연결한 관심 물건 <span class="tag">${linked.length}</span></h3><a class="more" href="#watch">관심 파이프라인 ›</a></div>
      ${linked.length?linked.map(i=>{const it=item(i);return `<div class="hrow mrow2">${thumb(it)}<div style="flex:1;min-width:0"><a href="${detailHref(it)}" style="font-weight:700">${esc(it.addr)}</a><div class="muted" style="font-size:12px">${it.court} ${it.no} · ${D.stages[S.watch[i].stage]}</div></div>${dd(it.dd)}<b class="num">${eok(it.min)}</b>${starBtn(i)}</div>`;}).join(''):'<div class="empty" style="padding:18px">관심 물건 카드에서 이 의뢰서를 고르면 여기 모입니다.</div>'}</div>
    <div class="card" style="margin-top:16px"><div class="card-h"><h3>의뢰 맞춤 물건 <small class="muted" style="font-weight:400;font-size:12px">조건 충족 n/m · 세후 연환산은 의뢰서 조건(보유 ${c.months||12}개월 · 대출 ${c.ltv||0}% · ${c.tax})으로 다시 계산</small></h3></div>
      ${ms.length?`<div class="scroll"><table class="t"><thead><tr><th>충족</th><th>물건</th><th>조건</th><th class="r">최저가</th><th class="r">세후 연환산</th><th>목표 ${c.irr||'—'}% 대비</th><th>관심</th></tr></thead><tbody>${ms.map(x=>`<tr><td><b class="nm ${x.m.ok===x.m.m?'full':''}">${x.m.ok}/${x.m.m}</b></td><td><a href="${detailHref(x.it)}" style="font-weight:700">${esc(x.it.addr)}</a><div class="muted" style="font-size:12px">${srcTag(x.it)} ${x.it.no} ${dd(x.it.dd)}</div></td><td><div class="hrow" style="gap:4px">${x.m.r.map(r=>`<span class="tag ${r[1]?'g':'red'}">${r[0]} ${r[1]?'✓':'✗'}</span>`).join('')}</div></td><td class="r">${eok(x.it.min)}</td><td class="r"><b>${pct(x.k.irr)}</b></td><td>${x.k.irr*100>=(c.irr||0)?'<span class="tag g">일치</span>':'<span class="tag red">미달</span>'}</td><td>${starBtn(x.it.id)}</td></tr>`).join('')}</tbody></table></div>`
      :'<div class="empty">조건을 모두 충족하는 물건이 아직 없습니다 — 새 물건이 들어오면 07:20 알림으로 알려 드립니다</div>'}</div>
    <p class="muted" style="font-size:12px;margin-top:10px">맞춤 = 지역 · 유형 · 출처 · 최저가율 · 예산 5개 조건. 충족 3개 이상만 보입니다. 거르기일 뿐 추천이 아닙니다.</p></div>`; },
  after: (el,id) => { el.querySelector('[data-edit]')?.addEventListener('click',()=>{ editOpen=!editOpen; UI.rerender(); }); bindForm(el,()=>{ editOpen=false; UI.rerender(); });
    el.querySelector('[data-rprint]')?.addEventListener('click',()=>printPreview('고객 검토 보고서', reportHtml(client(id))));
    el.querySelector('[data-client]')?.addEventListener('click',()=>{ imClient=id; }); }
});

/* ══ /im IM 만들기 · 고객 검토 보고서 ══ */
let imClient = '';
R.page('im', {title:'IM 만들기', group:'산출물', auth:true,
  gate:['IM 만들기','관심에 담은 물건의 계산을 바로집 IM 스튜디오로 숫자 그대로 넘기고, 고객 조건으로 다시 계산한 고객 검토 보고서를 만듭니다.',DEFAULT_FEATS()],
  render: () => { const ids=Object.keys(S.watch);
    return `<div class="wrap page">${ph('IM 만들기','관심에 담은 물건 하나를 고르면 고객 조건으로 다시 계산한 「고객 검토 보고서」를 만들거나 투자분석 IM 으로 넘깁니다.','<a class="btn" href="https://barozip.xwise.net" target="_blank" rel="noopener">'+ic('ext')+' IM 스튜디오 열기</a>','산출물 › IM 만들기')}
    ${ids.length?`<div class="card">${ids.map(i=>{const it=item(i), b4=it.paths.includes('B4');return `<div class="hrow mrow2">${thumb(it)}<div style="flex:1;min-width:220px"><a href="${detailHref(it)}" style="font-weight:700">${esc(it.addr)}</a><div class="muted" style="font-size:12px">${srcTag(it)} ${it.court} ${it.no} · ${it.paths.map(c=>code(c)).join(' ')}</div></div>
      <div class="hrow"><a class="btn sm p" href="#imreview-${i}">${ic('doc')} 고객 검토 보고서</a><button class="btn sm" data-im="auction-invest" data-it="${i}">투자분석 IM ↗</button>${b4?`<button class="btn sm" data-im="legalization-diagnosis" data-it="${i}">양성화 기본 진단서 ↗</button>${['A','B','B+'].includes(it.viol)?`<button class="btn sm" data-im="legalization-deck" data-it="${i}">양성화 IM ↗</button>`:''}`:''}</div></div>`;}).join('')}</div>
    <p class="muted" style="font-size:12px;margin-top:8px">양성화 문서는 출구 경로 B4 물건에만 — 예비 등급 A · B 면 진단서와 IM 둘 다, C 면 진단서만 만듭니다.</p>`
    :`<div class="card"><div class="empty"><b>관심에 담은 경매 · 공매 · 예보 물건이 없습니다.</b>물건 탐색에서 물건을 연 뒤 「IM 만들기」를 누르세요.<br><a class="btn p" href="#explore" style="margin-top:12px">물건 탐색 열기</a></div></div>`}</div>`; },
  after: el => el.querySelectorAll('[data-im]').forEach(b=>b.onclick=()=>handoff(item(b.dataset.it), b.dataset.im))
});
const handoff = (it, tpl, extra='') => { const rows=[['사건 · 감정가 · 최저가 · 기일','싣기'],['대장 사실','싣기'],['공고 ↔ 대장 대조','참고로 싣기'],['기준시세',it.ev==='약함'?'참고로 싣기':'싣기'],['입찰 상한가','싣기'],['세후 수익 · 스트레스','싣기'],['권리 순서 · 예상 배당표',it.src==='court'?'참고로 싣기':'빼기'],['지자체 고시',it.paths.some(c=>c.startsWith('A'))?'싣기':'빼기'],['출구 경로','싣기'],['AI 코치 요약',it.src==='court'?'참고로 싣기':'빼기']];
  modal(tpl==='auction-review'?'고객 검토 보고서로 넘기기 · 값 확인':'IM 스튜디오로 넘기기 · 값 확인', `<p class="sub">막지 않습니다. 가린 값은 빼고, 경고 줄을 붙여 넘깁니다.</p>${extra}
   <table class="t" style="margin-top:8px"><thead><tr><th>넘길 줄</th><th>판정</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td><span class="tag ${r[1]==='싣기'?'g':r[1]==='빼기'?'red':'y'}">${r[1]}</span></td></tr>`).join('')}</tbody></table>
   <details style="margin-top:10px"><summary class="muted" style="cursor:pointer">결속 블록 v2 미리보기</summary><pre class="code-pre">apx: { group: "${it.src==='court'?'':it.src+':'}${it.no}", template: "${tpl}", min: ${it.min}, cap: ${it.cap}, paths: [${it.paths.map(c=>'"'+c+'"').join(', ')}] }</pre></details>
   <p class="muted" style="font-size:12.5px;margin-top:10px">바로집 IM 스튜디오(barozip.xwise.net)가 새 탭에서 열리고 입력창이 채워집니다. 처음이면 그 사이트에서 한 번 로그인합니다. 현장 확인 · 상담 내용은 입력창 아래 「컨설턴트 메모」 칸에 적으세요. 고객 이름 · 연락처는 넣지 않습니다. 투자자문 · 투자권유를 제공하지 않습니다.</p>`,
   `<button class="btn" data-act="close">취소</button><a class="btn p" href="https://barozip.xwise.net" target="_blank" rel="noopener" onclick="UI.closeModal();UI.toast('IM 스튜디오가 새 탭에서 열렸습니다 — 입력창이 채워집니다')">이대로 넘기기 ↗</a>`, true); };
UI.handoff = handoff;

R.page('imreview', {title:'고객 검토 보고서', group:'산출물', auth:true, param:'c1', nav:'deliver',
  render: id => { const it=item(id)||item('c1'), w=S.watch[it.id]||{}, cl=imClient&&client(imClient), others=Object.keys(S.watch).filter(i=>i!==it.id);
    const kind = it.type.includes('아파트')?'apt':it.type.includes('빌라')?'villa':it.type.includes('오피스텔')?'officetel':it.type.includes('공장')?'ind':/토지|농지|대지/.test(it.type)?'land':'biz';
    const base = {apt:300,villa:300,officetel:300,ind:1000,land:0,biz:500}[kind], add = (it.paths.includes('R3')?1000:0)+(it.src==='onbid'?300:0), evSug = (evictTable[kind]??base)+add;
    return `<div class="wrap page">${ph('고객 검토 보고서 — 고객 조건으로 다시 계산 · 본진이 서명',`${srcTag(it)} ${it.no} · ${esc(it.addr)}`,`<a class="btn" href="#im">← 다른 물건 고르기</a>`,'산출물 › <a href="#im">IM 만들기</a> › 고객 검토 보고서')}
    <div class="grid2" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:start"><form class="stack" id="rvForm">
     <div class="card"><div class="card-h"><h3>1. 고객 의뢰서</h3></div><div class="card-b stack"><select class="inp" name="client"><option value="">직접 입력</option>${clients().map(c=>`<option value="${c.id}" ${cl&&cl.id===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select><small class="muted">고르면 아래 고객 조건을 채웁니다 · 고친 값은 이 보고서에만</small>
       <p class="note" id="costSrc" style="font-size:12.5px">${w.acq!=null||w.evict!=null?'인수 권리 · 명도비는 이 물건에 따로 적은 값입니다(관심 카드).':'인수 권리 · 명도비는 의뢰서 기본값입니다 — 물건마다 다르면 관심 카드에서 고치세요.'}</p></div></div>
     <div class="card"><div class="card-h"><h3>2. 고객 조건</h3></div><div class="card-b grid3">
       <div class="fld"><span>고객 세금 지위</span><div class="seg">${['개인','법인'].map(t=>`<button type="button" data-tax="${t}" class="${(cl?cl.tax:'개인')===t?'on':''}">${t}</button>`).join('')}</div></div>
       <label class="fld"><span>목표 연 세후 수익률(%)</span><input class="inp" name="irr" type="number" value="${cl?cl.irr||15:15}"></label>
       <label class="fld"><span>회수 기간 상한(개월)</span><input class="inp" name="cap" type="number" value="${cl?cl.months||'':''}" placeholder="비우면 정하지 않음"></label>
       <label class="fld"><span>경락잔금대출 금리(연 %)</span><input class="inp" name="rate" type="number" step="0.1" value="${cl&&cl.rate||5.8}"></label>
       <label class="fld"><span>인수 권리(만원)</span><input class="inp" name="acqR" type="number" value="${Math.round(((w.acq??(cl?cl.acq:0))||0)*1e4)}"></label>
       <label class="fld"><span>명도 · 정리 비용(만원)</span><input class="inp" name="evict" type="number" value="${Math.round(((w.evict??(cl?cl.evict:0))||0)*1e4)}"></label></div></div>
     ${it.src==='court'?`<div class="card"><div class="card-b"><label class="chk"><input type="checkbox" name="coach"> <span><b>AI 검토 코치 노트 요약 싣기</b> <small class="muted">— 보고서 2장 끝 · 5장 확인 표에 싣습니다. 물건 상세의 AI 검토 코치에서 「검토 노트 만들기」를 먼저 누르세요.</small></span></label></div></div>`:''}
     <div class="card"><div class="card-h"><h3>3. 명도 · 정리 제안</h3></div><div class="card-b"><p><b class="num">${n(evSug)}만원</b> — 사유 · 용도와 공고 위험 표시로 고른 APX 기본 가정(현장 확인 필요)</p><ul class="muted" style="font-size:12.5px;margin:6px 0 10px 18px;list-style:disc"><li>용도 기본 ${n(evictTable[kind]??base)}만원${add?` · ${it.paths.includes('R3')?'공고 위험(유치권 등) 가산 1,000만원':''}${it.src==='onbid'?' 온비드 원문 임대차 · 점유 300만원':''}`:''}</li><li>현황조사서 점유자 · 임차인 확인</li><li>명도비 기본표는 고객 의뢰서 화면에서 바꿉니다</li></ul><div class="hrow"><button type="button" class="btn sm" data-evapply="${evSug}">이 보고서에 적용</button><button type="button" class="btn sm ghost" data-evsave="${evSug}">관심 카드에도 저장</button></div></div></div>
     <div class="card"><div class="card-h"><h3>4. 이 물건 가정</h3></div><div class="card-b grid2">
       <label class="fld"><span>입찰가(만원) <small class="muted" id="bidPct"></small></span><input class="inp" name="bid" type="number" value="${Math.round(it.min/1e4)}"></label>
       <div class="fld"><span>기준</span><div class="seg">${[['ap','감정가 × 배율'],['pub','공시지가 합계 × 배율']].map((b,i)=>`<button type="button" data-basis="${b[0]}" class="${i?'':'on'}">${b[1]}</button>`).join('')}</div><input class="inp" name="mult" type="number" step="0.05" value="0.9" aria-label="배율"></div>
       <label class="fld"><span>보유 개월</span><input class="inp" name="months" type="number" value="18"></label>
       <label class="fld"><span>경락잔금대출 비율</span><select class="inp" name="ltv">${[0,30,50,60,70,80].map(v=>`<option ${v===(cl?cl.ltv||0:60)?'selected':''}>${v}</option>`).join('')}</select></label></div></div>
     <div class="card"><div class="card-h"><h3>5. 비교 후보 <small class="muted" style="font-weight:400;font-size:12px">관심 목록에서 최대 4건 · 감정가 × 0.90 · 최저가 +6% 기본 가정</small></h3></div><div class="card-b">${others.length?others.map(i=>`<label class="chk"><input type="checkbox" name="cmp" value="${i}"> <span>${item(i).no} · ${esc(item(i).addr)}</span></label>`).join(''):'<p class="muted">관심에 담은 다른 물건이 없습니다. 탐색 화면에서 ☆ 를 눌러 담으면 여기서 고를 수 있습니다.</p>'}</div></div>
     ${it.ev==='약함'?`<details class="card"><summary class="card-h" style="cursor:pointer"><h3 style="color:var(--t-hold)">${ic('warn')} 근거 경고 2건 확인하고 열기</h3></summary><div class="card-b"><ul style="list-style:disc;margin-left:18px;font-size:13px"><li>기준시세 표본 ${it.deals}건 — 같은 동 유사 거래가 적어 범위가 넓습니다</li><li>공시지가 갱신 2026-01-01 · 6개월 넘음 — 보상 추정은 참고</li></ul><p class="muted" style="font-size:12.5px;margin-top:6px">IM 은 그대로 만들 수 있습니다. 경고 줄이 서명 블록에 함께 실리고, IM 은 경고 줄의 숫자를 결론 근거로 쓰지 않습니다.</p></div></details>`:''}
    </form>
    <aside class="stack" style="position:sticky;top:12px"><div class="card"><div class="card-h"><h3>미리보기</h3></div><div class="card-b" id="rvOut"></div></div>
     <button class="btn p lg" id="rvGo">고객 검토 보고서 열기 ↗</button>
     <p class="muted" style="font-size:12px">바로집 IM 스튜디오(barozip.xwise.net)가 새 탭에서 열리고 입력창이 채워집니다. 처음이면 그 사이트에서 한 번 로그인합니다. 현장 확인 · 상담 내용은 입력창 아래 「컨설턴트 메모」 칸에 적으세요. 고객 이름 · 연락처는 넣지 않습니다. 투자자문 · 투자권유를 제공하지 않습니다.</p></aside></div></div>`; },
  after: (el,id) => { const it=item(id)||item('c1'), f=el.querySelector('#rvForm'); let tax=f.querySelector('[data-tax].on').dataset.tax, basis='ap';
    const run = () => { const v=k=>+f.elements[k].value||0; const months=v('months')||12, mult=v('mult')||0.9, exit=(basis==='ap'?it.ap:it.ap*0.62)*mult;
      const c=calc(it,{bid:v('bid')*1e4,exit,months,ltv:v('ltv'),rate:v('rate')||5.8,tax,acqR:v('acqR')*1e4,evict:v('evict')*1e4}), tgt=v('irr'), capM=v('cap');
      el.querySelector('#bidPct').textContent=`최저가의 ${Math.round(v('bid')*1e4/it.min*100)}%`;
      el.querySelector('#rvOut').innerHTML=`<dl class="kv"><dt>출구 금액</dt><dd>${won(exit)} <small class="muted">${basis==='ap'?'감정가':'공시지가 합계'} × ${mult}</small></dd><dt>필요 자기자본</dt><dd><b>${won(c.eq)}</b></dd><dt>세후 순이익</dt><dd><b style="color:${c.net>=0?'var(--green)':'var(--danger)'}">${won(c.net)}</b></dd><dt>연환산 세후</dt><dd><b class="big" style="font-size:22px">${pct(c.irr)}</b></dd><dt>목표 ${tgt}%</dt><dd>${c.irr*100>=tgt?'<span class="tag g">조건 일치</span>':'<span class="tag red">조건 미달</span>'}</dd></dl>${capM&&months>capM?`<p class="note warn" style="margin-top:10px">보유 ${months}개월이 고객 회수 상한 ${capM}개월을 넘습니다 — 보고서 결론 첫 문장에 실립니다.</p>`:''}`; };
    f.oninput=run; f.onchange=e=>{ if(e.target.name==='client'){ imClient=e.target.value; UI.rerender(); } else if(e.target.name==='cmp'&&f.querySelectorAll('[name=cmp]:checked').length>4){ e.target.checked=false; toast('비교 후보는 4건까지 고릅니다'); } run(); };
    f.onclick=e=>{ const t=e.target.closest('[data-tax],[data-basis],[data-evapply],[data-evsave]'); if(!t) return;
      if(t.dataset.tax){ tax=t.dataset.tax; f.querySelectorAll('[data-tax]').forEach(b=>b.classList.toggle('on',b===t)); }
      if(t.dataset.basis){ basis=t.dataset.basis; f.querySelectorAll('[data-basis]').forEach(b=>b.classList.toggle('on',b===t)); f.elements.mult.value=basis==='ap'?0.9:1.3; }
      if(t.dataset.evapply){ f.elements.evict.value=t.dataset.evapply; toast('이 보고서에 적용했습니다'); }
      if(t.dataset.evsave){ if(S.watch[it.id]){ S.watch[it.id].evict=+t.dataset.evsave/1e4; UI.save(); toast('관심 카드에 저장했습니다'); } else toast('관심에 담은 물건만 관심 카드에 저장할 수 있습니다'); }
      run(); };
    run(); el.querySelector('#rvGo').onclick=()=>handoff(it,'auction-review'); }
});

/* ══ /letter 매수 제안 · 협의 안내문 ══ */
let letterIt = '';
const letterBody = (it, blank) => `<div class="hrow" style="justify-content:space-between"><h1>토지 매수 제안 · 협의 안내문</h1><small>${UI.today}</small></div>
 <p style="margin:14px 0 6px">받는 분: <span class="blank">${blank?'':''}　　　　　　　　　　　　</span> 귀하 <small style="color:#888">(이웃 이름 · 주소는 자동으로 채우지 않습니다)</small></p>
 <table><tbody><tr><th style="width:120px">대상 필지</th><td>${esc(it.addr)}</td></tr><tr><th>지목 · 면적</th><td>${it.spec} <small style="color:#888">(토지대장 기준)</small></td></tr><tr><th>제안 취지</th><td>${it.paths.includes('A4')?'과소 필지(60㎡ 미만) — 귀하 토지와 합치면 건축 · 이용이 쉬워집니다.':it.paths.includes('R2')?'공유 지분 정리 — 공유물분할 소송 대신 협의 매매로 지분을 정리하고자 합니다.':'인접 토지 이용 개선(맹지 해소 · 경계 정리)을 위해 협의를 제안드립니다.'}</td></tr>
 <tr><th>희망 가격</th><td class="blank">　</td></tr><tr><th>회신 방법</th><td class="blank">　<small style="color:#888">(연락처는 보내는 분이 직접 적습니다)</small></td></tr><tr><th>날짜 · 서명</th><td class="blank">　　　년　　월　　일　　　　　　　　　(서명)</td></tr></tbody></table>
 <p style="font-size:11px;color:#777;margin-top:14px">이 안내문은 협의를 위한 빈칸 양식입니다. 투자자문 · 권유가 아닙니다.</p>`;
R.page('letter', {title:'매수 제안 안내문', group:'산출물', auth:true, added:true,
  gate:['매수 제안 안내문','과소 필지 · 지분 공유자 · 이웃 필지 소유자에게 보내는 협의 안내문 빈칸 양식을 만듭니다.',DEFAULT_FEATS()],
  render: () => { const cand=Object.keys(S.watch).concat(['c2']).filter((v,i,a)=>a.indexOf(v)===i).map(item).filter(it=>it.paths.some(c=>['A4','R2','A1','A6','C1'].includes(c))); if(!letterIt) letterIt=cand[0]?.id||'c2'; const it=item(letterIt);
    return `<div class="wrap page">${ph('매수 제안 안내문','협상형 출구(과소 필지 · 지분 · 이웃 필지)에 쓰는 A4 한 장 빈칸 양식입니다. 이웃 이름 · 주소는 넣지 않습니다.',`<button class="btn p" data-lprint>${ic('print')} 인쇄 · PDF 저장</button>`,'산출물 › 매수 제안 안내문')}
    <div class="grid2" style="grid-template-columns:300px minmax(0,1fr);align-items:start"><div class="card"><div class="card-h"><h3>관심 물건에서 고르기</h3></div>${cand.map(c=>`<button class="mrow2 hrow ${c.id===letterIt?'on':''}" data-lit="${c.id}" style="width:100%;text-align:left">${srcTag(c)}<span style="flex:1;min-width:0"><b style="display:block;font-size:13px">${c.no}</b><small class="muted">${esc(c.addr)}</small></span>${c.paths.map(x=>code(x)).join('')}</button>`).join('')}<p class="muted" style="font-size:12px;padding:10px 14px">물건 상세 「협상형 출구」의 이웃 필지 목록에서 「매수 제안 안내문 빈칸 만들기」를 눌러도 여기로 옵니다.</p></div>
    <div class="paper">${letterBody(it)}</div></div></div>`; },
  after: el => { el.querySelectorAll('[data-lit]').forEach(b=>b.onclick=()=>{ letterIt=b.dataset.lit; UI.rerender(); }); el.querySelector('[data-lprint]').onclick=()=>{ toast('이웃 이름 · 주소는 넣지 않습니다'); printPreview('매수 제안 안내문', letterBody(item(letterIt))); }; }
});
UI.setLetter = id => { letterIt=id; };

/* ══ /track 출구 경로 · 판정 추적 ══ */
const TRACK = [
  ['2026-09-02','경기 화성시 송산면 고정리 산 41','2025타경8812','A6',2,184000000,'매각','2억 1,050만 · 114%','2026-11 보상계획 공고',107],
  ['2026-09-05','인천 서구 오류동 1550-9','2025타경41023','A1',3,212000000,'매각','2억 3,900만 · 113%','—',104],
  ['2026-09-11','경기 평택시 고덕동 1201-3','2025타경51877','R2',3,98000000,'유찰','유찰 1회 → 최저가 70%','—',98],
  ['2026-09-18','충남 당진시 송악읍 반촌리 112','2025타경19921','A2',3,76000000,'매각','8,120만 · 107%','2026-12 실시계획 인가',91],
  ['2026-09-20','서울 강서구 화곡동 1043-18','2025타경73310','B4',1,168000000,'취하','취하','—',89],
  ['2026-10-01','경기 남양주시 진접읍 내각리 산 98','2025타경60122','C1',3,88000000,'진행 중','—','—',78],
  ['2026-10-06','대전 유성구 봉명동 588','2025타경29001','B3',2,240000000,'매각','2억 7,700만 · 115%','2026-12 결정 고시',73],
  ['2026-10-14','부산 해운대구 우동 1402','KDIC-2026-0311','R3',1,92000000,'유찰','유찰 2회','—',65],
  ['2026-10-22','경기 양평군 양서면 대심리 220','2025타경11870','A5',3,64000000,'진행 중','—','매도 신청 접수(유역청)',57],
  ['2026-11-03','청주 흥덕구 옥산면 오산리 251','2025타경12100','A2',3,410000000,'매각','4억 6,100만 · 112%','—',45]];
let tf={code:'',payer:'',res:''};
R.page('track', {title:'판정 추적', group:'출구 전략', auth:true,
  gate:['출구 경로 · 판정 추적','판정한 물건이 그 뒤 어떻게 됐는지 이어 봅니다',DEFAULT_FEATS()],
  render: () => { const rows=TRACK.filter(r=>(!tf.code||r[3]===tf.code)&&(!tf.payer||D.pathInfo[r[3].toLowerCase()]?.payer===tf.payer)&&(!tf.res||r[6]===tf.res));
    const cnt=k=>TRACK.filter(r=>r[6]===k).length, ev=TRACK.filter(r=>r[8]!=='—').length;
    return `<div class="wrap page">${ph('출구 경로 · 판정 추적','판정한 물건이 그 뒤 어떻게 됐는지 이어 봅니다 — 매각 · 유찰 · 취하, 그리고 경로 사건(고시 · 보상 공고)이 실제로 일어났는지.','','출구 전략 › 판정 추적')}
    <div class="grid4" style="grid-template-columns:repeat(5,minmax(0,1fr))">${[['판정한 물건',TRACK.length],['매각',cnt('매각')],['유찰',cnt('유찰')],['취하 · 변경',cnt('취하')],['경로 사건 발생',ev]].map(k=>`<div class="kpi"><h5>${k[0]}</h5><b>${k[1]}<small>건</small></b></div>`).join('')}</div>
    <div class="card" style="margin-top:16px"><div class="card-b hrow"><label class="fld sm"><span>출구 경로</span><select class="inp sm" data-tf="code"><option value="">전체</option>${D.paths.map(p=>`<option value="${p.c}" ${tf.code===p.c?'selected':''}>${p.c} ${p.n}</option>`).join('')}</select></label>
      <div class="fld sm"><span>돈 주는 사람</span><div class="seg">${[['','전체'],...D.payers.map(p=>[p.id,p.label])].map(p=>`<button data-tp="${p[0]}" class="${tf.payer===p[0]?'on':''}">${p[1]}</button>`).join('')}</div></div>
      <div class="fld sm"><span>결과</span><div class="seg">${['','매각','유찰','취하','진행 중'].map(r=>`<button data-tr="${r}" class="${tf.res===r?'on':''}">${r||'전체'}</button>`).join('')}</div></div></div>
    <div class="scroll"><table class="t"><thead><tr><th>판정일</th><th>물건 · 사건번호</th><th>그때 경로 · 근거</th><th class="r">그때 최저가</th><th>결과</th><th>그 뒤 사건</th><th class="r">경과</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="num">${r[0]}</td><td><b>${r[1]}</b><div class="muted" style="font-size:12px">${r[2]}</div></td><td>${code(r[3])} ${evDots(r[4])}</td><td class="r">${eok(r[5])}</td><td><span class="tag ${r[6]==='매각'?'g':r[6]==='유찰'?'y':r[6]==='취하'?'red':''}">${r[6]}</span> <small class="muted">${r[7]}</small></td><td>${r[8]==='—'?'<span class="muted">—</span>':'<b style="color:var(--t-comp)">'+r[8]+'</b>'}</td><td class="r num">${r[9]}일</td></tr>`).join('')||'<tr><td colspan="7"><div class="empty">조건에 맞는 판정이 없습니다.</div></td></tr>'}</tbody></table></div></div>
    <div class="card" style="margin-top:16px"><div class="card-h"><h3>경로별 적중 요약 <small class="muted" style="font-weight:400;font-size:12px">경로 사건이 실제로 일어난 비율 · 표본 100 미만이면 결론을 내지 않습니다</small></h3></div><div class="card-b grid3">${D.paths.filter(p=>p.cnt).map(p=>{const s=[312,64,141,0,22,0,0,38,187,58,41,0,96,33,120][D.paths.indexOf(p)];return `<div class="hrow" style="flex-wrap:nowrap;border:1px solid var(--border);border-radius:6px;padding:10px">${code(p.c)}<span style="flex:1"><b>${p.n}</b><br><small class="muted">표본 ${s}건</small></span>${s<100?'<span class="tag">표본 부족</span>':`<b class="num">${[18,0,9][D.paths.indexOf(p)%3]+4}%</b>`}</div>`;}).join('')}</div></div>
    <p class="muted" style="font-size:12px;margin-top:10px">판정은 그 시점의 공고 · 공공데이터로 낸 신호입니다. 적중률은 근거 세기와 다르며, 돈이 될 확률이 아닙니다.</p></div>`; },
  after: el => { el.querySelector('[data-tf]').onchange=e=>{ tf.code=e.target.value; UI.rerender(); }; el.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{ tf.payer=b.dataset.tp; UI.rerender(); }); el.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{ tf.res=b.dataset.tr; UI.rerender(); }); }
});

/* ══ /recipes 전략 레시피 ══ */
let recipeOn = LS('recipes', {'comp-gap':true});
R.page('recipes', {title:'전략 레시피', group:'출구 전략', auth:true,
  gate:['전략 레시피','자주 쓰는 찾는 법 9가지를 조건으로 묶었습니다. 구독하면 새 물건을 알려 드립니다.',DEFAULT_FEATS()],
  render: () => `<div class="wrap page">${ph('전략 레시피 9가지','자주 쓰는 찾는 법을 조건으로 묶었습니다 — 거르기일 뿐 추천이 아닙니다. 「새 물건 알림 받기」를 켜면 맞는 새 물건이 매일 07:20 「오늘」에 올라옵니다.','<a class="btn" href="#why">출구 경로 읽는 법</a>','출구 전략 › 전략 레시피')}
   <div class="grid3">${D.recipes.map(r=>{const q=Object.entries(r.query).map(([k,v])=>k+'='+v).join('&'), on=!!recipeOn[r.id];return `<article class="card recipe ${r.tone}"><div class="card-b stack"><div class="hrow"><span class="tag ${r.tone==='comp'?'g':r.tone==='hold'?'y':r.tone==='risk'?'red':'b'}">${{comp:'보상',dev:'가치',hold:'보유',risk:'협상 · 위험'}[r.tone]}</span>${(r.query.path?[r.query.path.toUpperCase()]:[]).map(c=>code(c)).join('')}<small class="muted" style="margin-left:auto">${q.replace(/&/g,' · ')}</small></div><h3 style="font-size:17px">${r.title}</h3><p class="sub" style="font-size:13.5px">${r.thesis}</p><div><b style="font-size:12.5px">확인 3가지</b><ol class="olist">${r.checks.map(c=>`<li>${c}</li>`).join('')}</ol></div>
     <div class="hrow" style="margin-top:auto"><a class="btn p sm" data-go="explore" data-q="${q}" href="#explore">이 조건으로 물건 보기 ${ic('arrow')}</a><button class="btn sm ${on?'on-bell':'ghost'}" data-rcp="${r.id}" aria-pressed="${on}">${ic('bell')} ${on?'새 물건 알림 켜짐':'새 물건 알림 받기'}</button></div></div></article>`;}).join('')}</div>
   <p class="muted" style="font-size:12px;margin-top:12px">알림 줄에는 「제목」 조건에 맞음 · 거르기일 뿐 추천이 아닙니다 로 표시됩니다. 마이페이지 알림 설정에서 「전략 레시피 새 물건」을 꺼도 구독은 그대로 남습니다.</p></div>`,
  after: el => el.querySelectorAll('[data-rcp]').forEach(b=>b.onclick=()=>{ const id=b.dataset.rcp; recipeOn[id]=!recipeOn[id]; SS('recipes',recipeOn); toast(recipeOn[id]?'새 물건 알림을 켰습니다 — 매일 07:20':'새 물건 알림을 껐습니다'); UI.rerender(); })
});
UI.recipeOn = () => recipeOn; UI.setRecipe = (id,v) => { recipeOn[id]=v; SS('recipes',recipeOn); };
Object.assign(UI, {ring, dd, thumb, evDots, lvOf, payersOf, risksOf, calc, pct, eok, consultMulti, ph, clients, client, ctags, match, alertsCard, bindAlerts, DEFAULT_FEATS});
}
