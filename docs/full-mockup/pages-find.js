/* 발굴 — 물건 탐색 · 종합검색 · 빠진 물건 · 빠른 검색 · 급매 신호 · 분양 공급 · 지도 */
{
const {ic,esc,n,won,code,srcTag,starBtn,cmpBtn,itable,toast,modal,closeModal,item,detailHref,pathOf,gcls,ring,dd,thumb,evDots,eok} = UI;
const o4 = D.items.find(i=>i.id==='o4'); if (o4 && !o4.org) o4.org = 'seizure';
const TK={}, TL={}; D.typeGroups.forEach(g=>g.t.forEach(t=>{ TK[t[1]]=t[0]; TL[t[0]]=t[1]; }));
const SIDO17 = ['서울','경기','인천','부산','대구','광주','대전','울산','세종','강원','충북','충남','전북','전남','경북','경남','제주'];
const SIDO_K = {충북:'충청북도|충북',충남:'충청남도|충남',전남:'전라남도|전남',경북:'경상북도|경북',경남:'경상남도|경남',전북:'전북|전라북도'};
const inSido = (it,s) => !s || s==='전국' || (SIDO_K[s]||s).split('|').some(k=>it.addr.includes(k));
const isLand = it => /대지|농지|임야/.test(it.type);
const COMP = ['A6','A1','A2','A3','A5'];
const STAGES = ['제한 없음','1. 계획 결정 이상','2. 실시계획 인가 이상','3. 보상계획 공고 이상','4. 사업인정 고시 이상','5. 수용재결 이상'];
const ORGS = [['trust','신탁공매',2565,11721,'부동산신탁사가 담보신탁 물건을 공매'],['finance','금융기관 매각',260,1619,'은행 · 저축은행 · 상호금융 · 보험사의 불용 · 유입 부동산'],['public','공공기관 자산',156,335,'공기업 · 공단 · 지방공사 · 행정기관의 유휴 자산'],['hug','HUG 환급사업장',30,7,'주택도시보증공사가 분양보증 사고 뒤 처분'],['bankrupt','파산재단',41,35,'파산 금융회사 · 파산관재인 자산'],['seizure','압류재산',1756,0,'국세 · 지방세 체납으로 압류한 재산(캠코 대행)'],['state','국유재산',394,450,'나라 땅 · 건물(캠코 위탁)'],['local','공유재산',404,224,'지자체 · 교육청 재산'],['school','학교 · 복지법인',102,45,'사립 학교법인 · 사회복지법인 · 공익재단 — 기본재산 처분에 관할청 허가가 필요할 수 있다'],['other','그 밖',9,41,'기관 이름으로 가르지 못한 공매']];
const PCNT = {court:Object.fromEntries(D.paths.map(p=>[p.c,p.cnt])), onbid:{A6:0,A1:3,A2:15,A3:0,A5:22,C1:2,C2:1}, kdic:{}};
const kv = s => { const q={}; (s||'').split('&').filter(Boolean).forEach(x=>{ const [k,v]=x.split('='); q[k]=decodeURIComponent(v||''); }); return q; };
const qs = o => Object.entries(o).filter(([k,v])=>v!==''&&v!=null).map(([k,v])=>k+'='+v).join('&');
const crumbs = (...a) => `<div class="crumb">${a.map(x=>Array.isArray(x)?`<a href="#${x[0]}">${x[1]}</a>`:`<span>${x}</span>`).join('<span>›</span>')}</div>`;
const tray = () => S.cmp.length ? `<div class="tray noprint" role="region" aria-label="비교 트레이"><b>비교 후보 <span class="num">${S.cmp.length}</span>/5</b><div class="chips">${S.cmp.map(id=>{ const it=item(id); return it?`<button class="chip" data-cmp="${id}" title="비교에서 빼기">${it.no} ✕</button>`:''; }).join('')}</div><span class="spacer"></span><a class="btn p sm" href="#compare">나란히 비교 ${ic('arrow')}</a><button class="btn sm" data-trayclear>비우기</button></div>` : '';
const trayClear = t => { if (t.closest('[data-trayclear]')) { S.cmp=[]; UI.save(); UI.rerender(); toast('비교 후보를 비웠습니다'); return true; } return false; };

/* ════════════ 물건 탐색 /explore ════════════ */
const ED = {src:'court', view:'table'};
let E = {...ED}, eTile = null, eFold = {};
const eMatch = (f,it) => {
  if (f.src && it.src!==f.src) return false;
  if (it.src==='onbid' && f.phase==='contract' && it.fail<4) return false;
  if (f.org && it.org!==f.org) return false;
  if (f.npl && (f.npl==='any' ? !it.npl : it.npl!==f.npl)) return false;
  if (f.sido && !inSido(it,f.sido)) return false;
  if (f.type && TK[it.type]!==f.type) return false;
  if (f.path) { if (f.path==='comp' ? !it.paths.some(c=>COMP.includes(c)) : !it.paths.includes(f.path.toUpperCase())) return false; }
  if (f.kind==='land' && !isLand(it)) return false;
  if (f.kind==='building' && isLand(it)) return false;
  if (f.soon && it.dd>+f.soon) return false;
  if (f.fail && it.fail<+f.fail) return false;
  if (f.rmax && +f.rmax<100 && it.rate>+f.rmax) return false;
  if (f.stage && +f.stage>0 && !it.paths.some(c=>(+f.stage>=3?['A6']:['A6','A2','A1']).includes(c))) return false;
  if (f.day && it.date!==f.day.slice(5).replace('-','.')) return false;
  if (f.case && it.no!==f.case) return false;
  if (f.kw && !(it.no+it.addr+it.type+it.court).includes(f.kw)) return false;
  return true;
};
const eSort = s => ({rate:(a,b)=>a.rate-b.rate, price_asc:(a,b)=>a.min-b.min, price_desc:(a,b)=>b.min-a.min})[s] || ((a,b)=>a.dd-b.dd);
const srcDesc = () => E.src==='onbid' ? (E.phase==='contract' ? '온비드 「수의계약가능」 물건 — 유찰된 뒤 다음 회차 공고 없이 입찰 없이 살 수 있는 물건입니다. 가격은 마지막 회차 최저가 · 마감일은 마지막 유찰 일자입니다.' : '온비드 공매 물건 — 입찰 마감 전인 물건마다 가장 가까운 입찰 회차 한 줄입니다.')
  : E.src==='kdic' ? '예금보험공사 파산금융회사(파산재단) 공매 매물 — 하루 한 번 받습니다.'
  : E.npl ? '경매 물건 가운데 법원 사건 자료(채권자 · 승계 · 청구금액)로 NPL 채권이 넘어간 것으로 보이는 물건입니다 — 같은 사건의 목적물은 함께 보입니다.'
  : '법원경매정보 진행 물건 — 같은 사건 · 물건번호의 필지는 한 줄로 묶었습니다.';
const onbidState = it => E.phase==='contract' ? '수의계약가능' : it.dd<=7 ? '입찰진행중' : '입찰준비중';
const when = it => it.src==='kdic' ? `${it.date} 공매 ${dd(it.dd)}` : it.src==='onbid' ? `${it.date} ${it.time} 마감 ${dd(E.phase==='contract'?-2:it.dd)}` : `${it.date} ${it.time} ${dd(it.dd)}`;
const pathCell = it => it.src==='kdic' ? '<span class="muted">보강 전</span>' : it.paths.length ? `<div class="hrow" style="gap:4px">${it.paths.slice(0,2).map(c=>code(c)).join('')}${it.paths.length+it.more>2?`<span class="tag">+${it.paths.length+it.more-2}</span>`:''}</div>` : '<span class="muted">신호 없음</span>';
const caseCell = it => `<a href="${detailHref(it)}" class="num" style="color:var(--primary-strong);font-weight:800">${it.no}</a>
  ${it.src==='onbid'?`<div class="hrow" style="gap:4px"><span class="tag ${E.phase==='contract'?'y':'b'}">${onbidState(it)}</span><span class="muted" style="font-size:12px">온비드 · ${it.fail+1}회차</span></div>`
   : it.src==='kdic'?`<div class="hrow" style="gap:4px"><span class="tag">매각 진행</span><span class="muted" style="font-size:12px">${it.court}</span></div>`
   : `<div class="hrow" style="gap:4px">${it.sub?`<span class="tag">${it.sub}</span>`:''}<span class="muted" style="font-size:12px">${it.court}</span></div>`}`;
const exTable = list => `<div class="scroll"><table class="t"><caption class="sr">물건 탐색 결과</caption><thead><tr><th>순번</th><th>구분</th><th>사건번호 · 물건</th><th>소재지 · 용도</th><th class="r">감정가 · 최저가</th><th class="r">최저가율<br>유찰</th><th>${E.src==='court'?'매각기일':E.src==='kdic'?'공매일':'입찰 마감'}</th><th>출구 경로</th><th>관심<br>비교</th></tr></thead><tbody>
  ${list.map((it,i)=>`<tr><td class="num">${i+1}</td><td>${srcTag(it)}</td><td><div class="hrow" style="gap:8px;flex-wrap:nowrap;align-items:flex-start">${thumb(it,'sm')}<div>${caseCell(it)}</div></div></td>
  <td style="min-width:220px"><a href="${detailHref(it)}">${it.addr}</a><div class="muted" style="font-size:12px">${it.type} · ${it.spec}</div></td>
  <td class="r won">감정가 ${n(it.ap)}원<br><b style="color:var(--danger)">최저가 ${n(it.min)}원</b></td>
  <td class="r"><b class="num">${it.rate.toFixed(1)}%</b><br><span class="muted">${it.fail?'유찰 '+it.fail+'회':'신건'}</span></td>
  <td class="num" style="white-space:nowrap">${when(it)}</td><td>${pathCell(it)}</td><td><div class="hrow" style="gap:2px;flex-wrap:nowrap">${starBtn(it.id)}${cmpBtn(it.id)}</div></td></tr>`).join('')}</tbody></table></div>`;
const exCards = list => `<div class="grid3 xcards">${list.map((it,i)=>`<article class="icard xcard" aria-label="${esc(it.addr)} 열기"><div class="xthumb">${thumb(it,'xl')}</div>
  <div class="top">${srcTag(it)}${dd(E.phase==='contract'&&it.src==='onbid'?-2:it.dd)}<span class="acts" style="position:static;margin-left:auto">${starBtn(it.id)}${cmpBtn(it.id)}</span></div>
  <a class="addr ellip" href="${detailHref(it)}" title="${esc(it.addr)}"><span class="num muted">${i+1}</span> ${it.addr}</a>
  <div class="spec">${it.no} · ${it.spec}</div>
  <div class="prices"><div><span>감정가</span><b>${eok(it.ap)}</b></div><div><span>최저가</span><b style="color:var(--danger)">${eok(it.min)}</b></div></div>
  <div class="hrow" style="gap:4px">${it.paths.length?pathCell(it):`<span class="tag">최저가율 ${it.rate.toFixed(1)}%</span>`}</div></article>`).join('')}</div>`;

const tileGroups = () => { const cnt = PCNT[E.src]||{}; return D.groups.map(g=>{
  const ps = D.paths.filter(p=>p.g===g.k), have = ps.filter(p=>cnt[p.c]).length, risk = g.k==='risk', open = !eFold[g.k];
  const panel = eTile && ps.find(p=>p.c===eTile) ? tilePanel(pathOf(eTile), cnt[eTile]||0) : '';
  return `<section class="xg ${risk?'risk':''}"><button type="button" class="xg-h" data-xg="${g.k}" aria-expanded="${open}"><span class="${g.cls}-t">●</span><b>${g.name}</b><span class="muted">${g.line}</span><span class="xg-m">${risk?'돈이 아니라 할인의 원인':'돈 · '+g.desc}</span><span class="spacer"></span>
    ${open?'':`<span class="xg-mini">${ps.filter(p=>cnt[p.c]).map(p=>`${p.c} ${cnt[p.c]}`).join(' · ')||'이 쪽에 물건 없음'}</span>`}<span class="muted num">물건 있는 경로 ${have} / ${ps.length}</span>${ic('chev','i chev')}</button>
    ${open?`<div class="xtiles">${ps.map(p=>{ const lv=D.pathInfo[p.c.toLowerCase()]?.level||1, c=cnt[p.c]||0; return `<button type="button" class="xtile ${c?'':'zero'} ${eTile===p.c?'on':''}" data-tile="${p.c}" aria-expanded="${eTile===p.c}">${code(p.c)}<b>${p.n}</b><span class="num">${c}</span>${evDots(lv)}<small>${p.d}</small></button>`; }).join('')}</div>${panel}`:''}</section>`; }).join('') };
const tilePanel = (p,c) => { const pi = D.pathInfo[p.c.toLowerCase()]||{}, pay = D.payers.find(x=>x.id===pi.payer)||{}, g=D.groups.find(x=>x.k===p.g), on = (E.path||'').toUpperCase()===p.c;
  return `<div class="xpanel" role="region" aria-label="${p.c} 설명"><div class="hrow"><b>${p.c} · ${g.name} · ${g.line}</b><span class="tag">${p.n}</span><span class="tag b num">이 쪽 안 ${c}건</span><span class="spacer"></span><button class="ic-btn" data-tile="${p.c}" aria-label="설명 닫기">${ic('x')}</button></div>
  <p>${esc(pi.plain||p.d)}</p>
  <ol class="flow3"><li><small>① 싸게 나온 이유</small>${esc(pi.cheap||'—')}</li><li><small>② 이 일이 생기면</small>${esc(pi.event||'—')}</li><li><small>③ 돈이 들어온다</small>${esc(pi.exit||p.d)}</li></ol>
  <dl class="kv kv-l"><dt>누가 주나</dt><dd>${pay.label||''} · ${pay.money||''}</dd><dt>시간</dt><dd>${esc(pi.time||'—')}</dd><dt>먼저 볼 것</dt><dd>${esc(pi.check||'—')}</dd><dt>근거 세기</dt><dd>${evDots(pi.level||1)} ${D.evidence[pi.level||1]?.label||''}</dd></dl>
  <p class="muted" style="font-size:12px">공공데이터 · 고시 · 공고 글자로 거른 신호이며, 그 일이 실제로 생긴다는 뜻이 아닙니다. 거르기일 뿐 추천이 아닙니다.</p>
  <div class="hrow">${on?`<button class="btn" data-ex="path=">이 경로 거르기 풀기</button>`:c?`<button class="btn p" data-ex="path=${p.c.toLowerCase()}">이 경로로 거르기 · ${c}건</button>`:'<button class="btn" disabled>이 쪽에 물건 없음</button>'}</div></div>`; };
const pathHelp = () => modal('출구 경로 읽는 법', `<p>출구 경로는 <b>누가 이 물건을 다시 사 주나</b>로 나눈 15개 코드입니다. 돈 주는 사람에 따라 다섯 계열로 묶었습니다.</p>
  <div class="stack" style="gap:8px;margin-top:12px">${D.payers.map(p=>`<div class="hrow" style="gap:8px;align-items:flex-start"><span class="tag" style="min-width:42px;justify-content:center">${p.label}</span><div><b>${p.title}</b><div class="muted" style="font-size:12.5px">${p.sub} · 돈: ${p.money}</div></div></div>`).join('')}</div>
  <h4 style="margin:16px 0 6px">근거 세기</h4>${[3,2,1].map(l=>`<div class="hrow" style="gap:8px;align-items:flex-start;margin-bottom:6px">${evDots(l)}<div><b>${D.evidence[l].label}</b><div class="muted" style="font-size:12.5px">${D.evidence[l].desc}</div></div></div>`).join('')}
  <p class="note" style="margin-top:12px">근거 세기는 신호가 있다는 근거의 단단함이며, 돈이 될 확률이 아닙니다.</p>`, `<button class="btn p" data-act="close">닫기</button>`);

const exSide = () => { const on=(k,v)=>E[k]===v?'on':''; const gs=E.src==='onbid'?'공매':'경매';
  return `<details class="sdet" open><summary class="btn">${ic('menu')} 발굴 메뉴</summary><nav class="snav" aria-label="발굴 메뉴"><h3>발굴</h3>
  <button data-ex="src=court" class="${E.src==='court'&&!E.npl?'on':''}">${ic('gavel')} 경매 물건 <small class="num">${n(D.counts.court)}</small></button>
  <button data-ex="src=onbid" class="${E.src==='onbid'&&!E.org&&!E.phase?'on':''}">${ic('flag')} 공매 물건 <small class="num">${n(D.counts.onbid)}</small></button>
  <button data-ex="src=onbid&org=trust" class="${on('org','trust')}">${ic('flag')} 신탁공매 <small class="num">${n(D.counts.trust)}</small></button>
  <button data-ex="src=onbid&phase=contract" class="${on('phase','contract')}">${ic('flag')} 수의계약 공매 <small class="num">${n(D.counts.contract)}</small></button>
  <button data-ex="src=kdic" class="${on('src','kdic')}">${ic('shield')} 예보 매물 <small class="num">${n(D.counts.kdic)}</small></button>
  <button data-ex="src=court&npl=any" class="${E.npl?'on':''}">${ic('gavel')} NPL 물건 <span class="pill n">수집 중</span></button>
  <a href="#violations">${ic('warn')} 위반건축물 <small class="num">${n(D.counts.viol)}</small></a>
  <div class="vgrade" aria-label="양성화 등급별 건수">${[['A','가능',1488,'A 적격 예상 — 공공데이터 조건 충족 · 대지 · 도로 · 세대는 현장 확인'],['P','B+',1795,'B+ 서류 · 현장만 — 근린생활시설 — 2023년 말 이전 주택 사용 증빙 · 주거 비율 · 소방과 현장 확인만 남음'],['B','조건부',5194,'도시계획시설 겹침 · 조례 구간 · 정비구역 · 체납 등 다른 조건이 남음'],['C','보류',7865,'대장 · 면적 · 완공일 중 확인 못 한 것'],['D','불가',5590,'용도 밖 · 면적 초과 · 개발제한구역 · 시설 부지'],['M','비공개',16406,'주소 비공개 — 공고가 번지를 가렸거나 원문에 번지가 없어 건물을 특정할 수 없음 — 판정 불가']].map(g=>`<a data-go="violations" data-q="grade=${g[0]}" href="#violations" title="${g[3]}" class="vg-${g[0]}">${g[1]} <em class="num">${n(g[2])}</em></a>`).join('')}</div>
  ${D.typeGroups.map(g=>`<h5>${g.n} · ${gs}</h5>${g.t.map(t=>`<button data-ex="type=${t[0]}" class="${on('type',t[0])}">${t[1]} <small class="num">${n(E.src==='onbid'?t[3]:t[2])}</small></button>`).join('')}`).join('')}
  <h5>기일 · 보기</h5><button data-ex="soon=7" class="${on('soon','7')}">${ic('cal')} 7일 안 매각 <small class="num">${n(D.counts.soon7)}</small></button><button data-ex="fail=3" class="${on('fail','3')}">${ic('down')} 3회 이상 유찰 <small class="num">${n(D.counts.fail3)}</small></button><a href="#map">${ic('map')} 지도</a><a href="#recipes">${ic('sparkle')} 전략 레시피</a></nav></details>`; };

const exForm = (cntAll) => { const c=(k,v,l,t)=>`<button type="button" class="chip ${(E[k]||'')===v?'on':''}" data-ex="${k}=${v}"${t?` title="${esc(t)}"`:''}>${l}</button>`;
  const sorts = E.src==='court'?[['sale','매각기일 빠른 순'],['rate','최저가율 낮은 순(이 쪽 안에서)'],['price_asc','최저가 낮은 순'],['price_desc','최저가 높은 순']]:E.src==='kdic'?[['sale','공매일 빠른 순'],['price_asc','최저가 낮은 순'],['price_desc','최저가 높은 순']]:[['deadline',E.phase==='contract'?'최근 유찰 순':'입찰 마감 빠른 순'],['price_asc','최저가 낮은 순'],['price_desc','최저가 높은 순']];
  const ap = E.path ? pathOf(E.path.toUpperCase()) : null;
  return `<form class="xform" aria-label="조건" id="exForm"><table class="ftab"><tbody>
  <tr><th>구분</th><td><div class="chips">${c('src','court','경매 <em>'+n(D.counts.court)+'</em>')}${c('src','onbid','공매 <em>'+n(D.counts.onbid)+'</em>')}${c('src','kdic','예보 공매 <em>'+n(D.counts.kdic)+'</em>')}
    ${E.day?`<button type="button" class="chip on" data-ex="day=" aria-label="매각기일 조건 풀기">매각기일 ${E.day} ✕</button>`:''}${E.case?`<button type="button" class="chip on" data-ex="case=" aria-label="사건번호 조건 풀기">사건번호 ${E.case} ✕</button>`:''}</div></td></tr>
  ${E.src==='court'?`<tr><th>NPL 판별</th><td><div class="chips">${c('npl','','전체 경매')}${c('npl','any','NPL 추정 전체 <em>0</em>')}${c('npl','confirmed','NPL 확정 <em>0</em>')}${c('npl','likely','NPL 유력 <em>0</em>')}${c('npl','reserve','NPL 예비군 <em>0</em>')}</div></td></tr>`:''}
  ${E.src==='onbid'?`<tr><th>단계</th><td><div class="chips">${c('phase','','진행 중(마감 전) <em>'+n(D.counts.onbid)+'</em>')}${c('phase','contract','수의계약 가능 <em>'+n(D.counts.contract)+'</em>')}</div></td></tr>
  <tr><th>처분기관</th><td><div class="chips">${c('org','','전체')}${ORGS.map(o=>(E.phase==='contract'&&!o[3])?'':c('org',o[0],`${o[1]} <em>${n(E.phase==='contract'?o[3]:o[2])}</em>`,o[4])).join('')}</div></td></tr>`:''}
  <tr><th>지역</th><td><select class="inp sm" data-ef="sido" aria-label="지역"><option value="">전국</option>${SIDO17.map(s=>`<option ${E.sido===s?'selected':''}>${s}</option>`).join('')}</select></td></tr>
  <tr><th>유형</th><td><select class="inp sm" data-ef="type" aria-label="유형"><option value="">전체</option>${D.typeGroups.map(g=>g.t.map(t=>`<option value="${t[0]}" ${E.type===t[0]?'selected':''}>${t[1]}</option>`).join('')).join('')}</select></td></tr>
  <tr><th>출구 경로</th><td><div class="hrow"><div class="seg" aria-label="경로 범위"><button type="button" class="${E.path?'':'on'}" data-ex="path=">전체 경로</button><button type="button" class="${E.path==='comp'?'on':''}" data-ex="path=comp" title="보상 계열 전체(A2 · A3 · A6 · B1 · C2 신호)">A0 보상 계열 모두 <span class="num">26</span></button></div>
    ${ap?`<button type="button" class="chip on" data-ex="path=" aria-label="${ap.c} 거르기 풀기">적용 중 · ${ap.c} ${ap.n} ${(PCNT[E.src]||{})[ap.c]||0}건 ✕</button>`:''}<span class="spacer"></span><button type="button" class="btn ghost sm" data-pathhelp>${ic('info')} 출구 경로 읽는 법</button></div>
    <div class="xgs">${tileGroups()}</div>
    <p class="muted xlegend">근거 세기 ${evDots(3)} 공적 자료 ${evDots(2)} 고시 제목 ${evDots(1)} 공고 글자 · 건수는 이 쪽 안의 물건 수(B4 는 전국) · 칸을 누르면 그 경로가 왜 돈이 되는지 바로 아래에 펼쳐집니다.</p></td></tr>
  ${E.src==='court'?`<tr><th>구분</th><td><select class="inp sm" data-ef="kind" aria-label="토지 · 건물"><option value="">토지 · 건물 전체</option><option value="land" ${E.kind==='land'?'selected':''}>토지</option><option value="building" ${E.kind==='building'?'selected':''}>건물</option></select></td></tr>
  <tr><th>매각기일</th><td><select class="inp sm" data-ef="soon" aria-label="매각기일"><option value="">전체 일정</option><option value="7" ${E.soon==='7'?'selected':''}>7일 안</option><option value="30" ${E.soon==='30'?'selected':''}>30일 안</option></select></td></tr>
  <tr><th>유찰</th><td><select class="inp sm" data-ef="fail" aria-label="유찰"><option value="">제한 없음</option>${[1,2,3,5].map(v=>`<option value="${v}" ${E.fail==String(v)?'selected':''}>${v}회 이상</option>`).join('')}</select></td></tr>`:''}
  <tr><th><span title="도시계획시설 · 개발행위 제한 = 계획 결정 · 지자체 고시(땅레이더)의 실시계획 인가 · 보상계획 · 사업인정 — 고시는 제목 일치만">사업 단계 ${ic('info')}</span></th><td><select class="inp sm" data-ef="stage" aria-label="사업 단계">${STAGES.map((s,i)=>`<option value="${i||''}" ${(E.stage||'')==String(i||'')?'selected':''}>${s}</option>`).join('')}</select></td></tr>
  <tr><th>이 쪽 안에서</th><td><label class="xrange"><span id="rmaxL">${(+E.rmax||100)>=100?'최저가율 상한 제한 없음':'최저가율 상한 '+E.rmax+'% 이하'}</span><input type="range" min="20" max="100" step="5" value="${E.rmax||100}" data-ef="rmax" aria-label="최저가율 상한"><span class="muted num">20%</span><span class="muted num" style="text-align:right">100%</span></label></td></tr>
  <tr><th>정렬</th><td><select class="inp sm" data-ef="sort" aria-label="정렬">${sorts.map(s=>`<option value="${s[0]}" ${(E.sort||sorts[0][0])===s[0]?'selected':''}>${s[1]}</option>`).join('')}</select></td></tr>
  </tbody></table><div class="hrow" style="margin-top:10px"><button class="btn p" type="submit">${ic('search')} 검색</button><button class="btn" type="button" data-ex="reset">초기화</button><span class="muted" style="font-size:12px">조건을 바꾸면 바로 다시 거릅니다 · 숨은 조건 day · case · seq · view 는 다른 화면에서 넘어올 때 붙습니다</span></div></form>`; };

R.page('explore', {title:'물건 탐색', group:'발굴', nav:'discover',
  render(){
    if (Object.keys(S.q).length) { E = {...ED, view:E.view, ...S.q}; if (E.npl||E.day||E.case) E.src='court'; if (E.org||E.phase) E.src='onbid'; if(!E.src) E.src='court'; eTile=null; }
    const list = D.items.filter(it=>eMatch(E,it)).sort(eSort(E.sort));
    const base = D.items.filter(it=>it.src===E.src).length || 1;
    const all = E.case ? 6 : E.day ? 3484 : Math.round((E.src==='court'?(E.npl?0:D.counts.court):E.src==='kdic'?D.counts.kdic:E.phase==='contract'?D.counts.contract:D.counts.onbid) * list.length / base);
    const avg = list.length ? (list.reduce((s,i)=>s+i.rate,0)/list.length).toFixed(1)+'%' : '—';
    const applied = [E.sido&&'지역 '+E.sido, E.type&&TL[E.type], E.path&&(E.path==='comp'?'경로 A0 보상 계열':'경로 '+E.path.toUpperCase()+' '+(pathOf(E.path.toUpperCase())?.n||'')), E.kind&&({land:'토지',building:'건물'}[E.kind]), E.soon&&E.soon+'일 안 매각', E.fail&&'유찰 '+E.fail+'회 이상', E.stage&&STAGES[E.stage], E.rmax&&+E.rmax<100&&'최저가율 '+E.rmax+'% 이하', E.org&&ORGS.find(o=>o[0]===E.org)?.[1], E.kw&&'「'+E.kw+'」'].filter(Boolean);
    return `<div class="wrap page"><div class="side-l">${exSide()}<div style="min-width:0">
    ${crumbs(['today','오늘'],'발굴','물건 탐색')}<h1 style="font-size:26px">물건 탐색</h1><p class="sub" style="margin:6px 0 14px">${srcDesc()}</p>
    ${E.npl?`<div class="note blue" role="status">NPL 판별 수집 중 — 채권자 확인 0건 / 100건. 아래 숫자는 아직 표본이 적은 중간 집계입니다.</div>
      <div class="grid4" style="margin:10px 0" aria-label="NPL 판별 단계별 건수">${[['confirmed','NPL 확정','60점 이상 · 유동화회사 · F&I · 승계'],['likely','NPL 유력','35점 이상 · 대부법인 등'],['reserve','NPL 예비군','15점 이상 · 금융기관 채권 · 유찰 누적']].map(s=>`<button class="kpi" data-ex="npl=${s[0]}" style="text-align:left"><h5>${s[1]}</h5><b>0<small>건</small></b><p>${s[2]}</p></button>`).join('')}<div class="kpi"><h5>판별 대기</h5><b>${n(D.counts.court)}<small>건</small></b><p>채권자 확인 전 · 2회 이상 유찰부터</p></div></div>
      <p class="note warn">법원 사건 자료(채권자 · 승계 · 청구금액)로 본 추정입니다 — 등기부등본 · 사건 기록으로 확인하세요. 바로옥션은 채권 매입 · 매수 주선을 하지 않습니다. 개인은 대부업 등록 없이 NPL 채권을 살 수 없습니다(대부업법).</p>`:''}
    ${exForm()}
    ${E.src==='onbid'?`<p class="note" style="margin-top:14px">공매 물건도 물건명의 지번으로 필지를 붙여 출구 경로를 판정합니다(매일 밤 보강 · 입찰 마감 빠른 순). 아직 보강 전인 물건은 어느 경로에도 들지 않습니다. 여러 필지 물건은 첫 지번 기준입니다.${E.phase==='contract'?'<br>수의계약은 온비드에서 공고 기관에 신청해 계약합니다 — 신청 가능 기간 · 조건은 물건마다 다르니 온비드 원문에서 확인하세요. 「마감 D+n」은 마지막 유찰 뒤 지난 날수입니다.':''}</p>`:''}
    ${E.src==='kdic'?`<p class="note" style="margin-top:14px">예보 매물은 아직 필지 보강 · 출구 경로 판정 전입니다(경로를 고르면 비어 보입니다). 물건을 열면 감정가 · 최저공매가 · 입찰 결과와 세후 시뮬레이터를 볼 수 있습니다.</p>`:''}
    <div class="xres-h"><h2>보이는 물건 <span class="num">${list.length}</span>건 <small class="muted num">${list.length?'(1~'+list.length+'번)':''}</small></h2><span class="muted num">조건 전체 ${n(all)}${E.src==='court'?' 목적물':''} · 평균 최저가율 ${avg}${list.length?' · 일괄 '+list.filter(i=>i.sub).length:''}</span>
      <div class="chips">${applied.map(a=>`<span class="tag b">${a}</span>`).join('')}</div><span class="spacer"></span>
      <div class="seg" aria-label="보기"><button class="${E.view==='card'?'':'on'}" data-ex="view=table">${ic('rows')} 표</button><button class="${E.view==='card'?'on':''}" data-ex="view=card">${ic('grid')} 카드</button></div></div>
    ${list.length ? (E.view==='card'?exCards(list):exTable(list)) : `<div class="empty"><b>조건에 맞는 물건이 없습니다.</b><span>지역 · 유형 · 기일 조건을 넓혀 보세요.</span><button class="btn p" data-ex="reset">조건 풀기</button></div>`}
    <nav class="pager" aria-label="쪽"><button class="btn sm" disabled>‹ 이전 쪽</button><b class="num">1</b><button class="btn sm" data-next>다음 쪽 ›</button></nav>
    <p class="muted" style="font-size:12px">출구 경로 · 최저가율 상한은 이 쪽 안에서만 거릅니다 — 다음 쪽이나 다른 지역에 있을 수 있습니다. 비교에 담으면 아래 트레이에 모입니다(최대 5개).</p>
    </div></div>${tray()}</div>`;
  },
  after(el){
    if (innerWidth<860) { const d=el.querySelector('.sdet'); if(d) d.open=false; }
    el.onclick = e => { const t=e.target;
      if (trayClear(t)) return;
      if (t.closest('[data-pathhelp]')) { pathHelp(); return; }
      if (t.closest('[data-next]')) { toast('목업 — 다음 쪽은 순번을 이어서 보여 줍니다(seq=1,94)'); return; }
      const g=t.closest('[data-xg]'); if (g) { eFold[g.dataset.xg]=!eFold[g.dataset.xg]; UI.rerender(); return; }
      const tl=t.closest('[data-tile]'); if (tl) { eTile = eTile===tl.dataset.tile?null:tl.dataset.tile; UI.rerender(); return; }
      const x=t.closest('[data-ex]'); if (x) { e.preventDefault(); const v=x.dataset.ex;
        if (v==='reset') { E={...ED, view:E.view, src:E.src}; eTile=null; UI.rerender(); toast('조건을 처음으로 되돌렸습니다'); return; }
        const q=kv(v); if ('src' in q && q.src!==E.src) E={...ED, view:E.view}; Object.assign(E,q); if(q.src==='court'&&!('npl' in q)) delete E.npl; if(q.src&&!('org' in q)) delete E.org; if(q.src&&!('phase' in q)) delete E.phase;
        if ('path' in q) eTile=null; UI.rerender(); } };
    el.onchange = e => { const f=e.target.dataset.ef; if (f) { E[f]=e.target.value; UI.rerender(); } };
    el.oninput = e => { if (e.target.dataset.ef==='rmax') { const v=+e.target.value; el.querySelector('#rmaxL').textContent = v>=100?'최저가율 상한 제한 없음':'최저가율 상한 '+v+'% 이하'; } };
    el.onsubmit = e => { e.preventDefault(); UI.rerender(); toast('조건을 적용했습니다'); };
  }
});

/* ════════════ 종합검색 /search ════════════ */
const FLAGS = [['lien','유치권','R3'],['surface_right','법정지상권','R3'],['grave','분묘기지권','R3'],['share','지분매각','R2 협상 출구'],['land_only','토지만 매각','R3'],['no_land_right','대지권 미등기','R3'],['senior_tenant','선순위 · 대항력','R3'],['assume_lease','인수 임차권','R3'],['assume_jeonse','선순위 전세권','R3'],['assume_provisional','선순위 가등기','R3'],['assume_injunction','선순위 가처분','R3'],['separate_reg','토지 별도등기','R3'],['notice_reg','예고등기','R3'],['building_only','건물만 매각','R3'],['co_owner_priority','공유자 우선매수','R2 협상 출구'],['resale','재매각','보증금 확인'],['hug_waiver','HUG 대항력 포기 확약','인수 부담 확인'],['unlisted_building','제시외 건물','B4 양성화'],['farm_cert','농지취득자격증명','C1 연금'],['gb','개발제한구역','R1']];
const IFLAG = {c1:['lien','unlisted_building'],c2:['share','co_owner_priority'],c5:['farm_cert','grave'],c7:['unlisted_building','senior_tenant'],c8:['share'],c9:['lien','separate_reg'],c4:['senior_tenant'],c6:['land_only']};
const XCNT = {court:{A6:1927,A1:572,A2:522,A3:14,A5:62,B1:4,B2:1,B4:616,B3:601,C1:2467,C2:45,A4:12,R2:1062}, onbid:{A1:806,A2:1353,A3:9,A5:179,B1:2,B2:19,B4:0,B3:0,C1:704,C2:42,A4:87,R2:43}};
const XG = [['comp','보상','나라 · 지자체가 사 준다',['A6','A1','A2','A3','A5'],'보상금 · 매수 대금'],['dev','가치','값이 오른 뒤 시장에 판다',['B1','B2','B4','B3'],'다음 매수자 · 대출이 가능해진 가치'],['hold','보유','팔지 않고 매달 받는다',['C1','C2'],'농지연금 · 지자체 임대료'],['neg','협상','한 사람과 거래한다',['A4','R2'],'이웃 · 다른 공유자 · 분할 매각']];
const MONEY = [[3e7,'3000만'],[5e7,'5000만'],[1e8,'1억'],[2e8,'2억'],[3e8,'3억'],[5e8,'5억'],[7e8,'7억'],[1e9,'10억'],[1.5e9,'15억'],[2e9,'20억'],[3e9,'30억'],[5e9,'50억'],[1e10,'100억']];
const JIMOK = ['대','전','답','임야','과수원','잡종지','공장용지','창고용지','도로','구거','하천','유지','목장용지','주차장','묘지'];
const SRECIPE = [['수용 보상 차익','type=land,farmland&exit=A1&stage=2','도시계획시설 · 보상 고시가 걸린 토지를 공시지가 합계 1.2배 안쪽 최저가로 — 보상금(감정평가)과의 차이를 노린다.'],['보상 고시가 뜬 동네','type=land,farmland&exit=A6','같은 동 · 리에 지자체 보상 · 사업 고시가 뜬 토지'],['유찰 3회 이상 · 최저가율 50% 이하','rmax=50&failMin=3','깊게 내려온 물건'],['위반건축물 양성화','exit=B4','특별조치법으로 정상화할 수 있는 건물'],['환경청 매수 후보','type=land,farmland&exit=A5','유역환경청 매수 대상 토지'],['정비사업 편입','exit=B1','현금청산 · 입주권 출구'],['농지연금 보유형','type=land,farmland&exit=C1','팔지 않고 매달 받는 농지'],['과소 필지 인접 매수','rmax=60&type=land,farmland&exit=A4','인접 소유자에게 파는 작은 필지'],['공매 마감 임박 · 할인','src=onbid&rmax=70','공매 마감이 가까운 할인 물건']];
const SD = () => ({src:'court',phase:'',xscope:'',xmode:'any',exit:[],stage:'',gap:'',fmode:'any',flag:[],sido:[],from:'',to:'',apMin:'',apMax:'',mbMin:'',mbMax:'',rmax:'',failMin:'',failMax:'',status:'',sale:'',cy:'',cn:'',mno:'',bname:'',landMin:'',landMax:'',road:'',hp:'',bldgMin:'',bldgMax:'',type:[],jimok:[],kw:'',sort:''});
let SQ = SD(), sOpen = {1:true,2:false,3:false}, sFold=false, sSave=null, sName='', sDone=false;
const ARR = ['exit','flag','sido','type','jimok'];
const fromQ = q => { const s=SD(); Object.entries(q).forEach(([k,v])=>{ if(k==='path'){ if(v==='comp') s.exit=[...COMP]; else s.exit=[v.toUpperCase()]; } else if(k==='pmax'){ s.mbMax=String(+v*1e8); } else if(ARR.includes(k)) s[k]=String(v).split(',').filter(Boolean).map(x=>k==='exit'?x.toUpperCase():x); else if(k in s) s[k]=v; }); return s; };
const sMatch = (q,it) => {
  if (it.src!==(q.src||'court')) return false;
  if (q.src==='onbid' && q.phase==='contract' && it.fail<4) return false;
  const P=it.paths;
  if (q.xscope==='any' && !P.length) return false;
  if (q.xscope==='overlap' && P.length<2) return false;
  if (q.exit.length) { const h=q.exit.map(c=>P.includes(c)); if (q.xmode==='all'?!h.every(Boolean):!h.some(Boolean)) return false; }
  if (q.flag.length) { const F=IFLAG[it.id]||[], h=q.flag.map(f=>F.includes(f)); if (q.fmode==='exclude'?h.some(Boolean):q.fmode==='all'?!h.every(Boolean):!h.some(Boolean)) return false; }
  if (q.sido.length && !q.sido.some(s=>inSido(it,s))) return false;
  if (q.type.length && !q.type.includes(TK[it.type])) return false;
  if (q.rmax && it.rate>+q.rmax) return false;
  if (q.failMin && it.fail<+q.failMin) return false;
  if (q.failMax && it.fail>+q.failMax) return false;
  if (q.status==='new' && it.fail) return false;
  if (q.status==='failed' && !it.fail) return false;
  if (q.apMin && it.ap<+q.apMin) return false; if (q.apMax && it.ap>+q.apMax) return false;
  if (q.mbMin && it.min<+q.mbMin) return false; if (q.mbMax && it.min>+q.mbMax) return false;
  if (q.stage && !P.some(c=>['A6','A2','A1'].includes(c))) return false;
  if (q.cy && !it.no.startsWith(q.cy)) return false;
  if (q.cn && !it.no.includes(q.cn)) return false;
  if (q.mno && !it.no.includes(q.mno)) return false;
  if (q.bname && !it.addr.includes(q.bname)) return false;
  if (q.kw && !(it.no+it.addr+it.type+it.court).includes(q.kw)) return false;
  return true;
};
const sCount = q => { const all=D.items.filter(i=>i.src===q.src).length||1, m=D.items.filter(i=>sMatch(q,i)).length; return Math.round((q.src==='onbid'?5023:12054)*m/all); };
const sConds = q => { const o=[]; if(q.exit.length) o.push('출구 '+q.exit.join(' · ')); if(q.xscope) o.push(q.xscope==='overlap'?'겹친 경로':'경로 있는 물건'); if(q.stage) o.push('보상 단계'); if(q.flag.length) o.push(`위험 표지 ${q.flag.length}개 ${q.fmode==='exclude'?'제외':q.fmode==='all'?'모두':'하나라도'}`); if(q.sido.length) o.push(q.sido.join(' · ')); if(q.type.length) o.push(q.type.length>2?'일부 유형':q.type.map(t=>TL[t]).join(' · ')); if(q.rmax) o.push('최저가율 '+q.rmax+'% 이하'); if(q.failMin||q.failMax) o.push('유찰 횟수'); if(q.status) o.push('신건 · 유찰'); if(q.apMin||q.apMax) o.push('감정가'); if(q.mbMin) o.push('최저가 하한'); if(q.mbMax) o.push('최저가 '+eok(+q.mbMax)+' 이하'); if(q.cn||q.cy) o.push('사건번호'); if(q.mno) o.push('물건관리번호'); if(q.bname) o.push('건물 이름'); if(q.from||q.to) o.push('매각기일'); if(q.landMin||q.landMax) o.push('토지면적'); if(q.bldgMin||q.bldgMax) o.push('건물면적'); if(q.jimok.length) o.push('지목'); if(q.road) o.push('도로접면'); if(q.hp) o.push('주택 공시가격'); if(q.sale) o.push('매각 상태'); if(q.kw) o.push('「'+q.kw+'」'); if(q.src==='onbid') o.unshift(q.phase==='contract'?'공매 · 수의계약':'공매'); return o; };
const radio = (name,val,opts) => `<div class="chips">${opts.map(o=>`<label class="chip ${val===o[0]?'on':''}"><input type="radio" name="${name}" value="${o[0]}" ${val===o[0]?'checked':''} class="sr">${o[1]}</label>`).join('')}</div>`;
const cbox = (name,arr,v,l,t) => `<label class="cbx ${arr.includes(v)?'on':''}"${t?` title="${esc(t)}"`:''}><input type="checkbox" name="${name}" value="${v}" ${arr.includes(v)?'checked':''}> ${l}</label>`;
const msel = (name,val,ph) => `<select class="inp sm" name="${name}" aria-label="${ph}"><option value="">${ph}</option>${MONEY.map(m=>`<option value="${m[0]}" ${+val===m[0]?'selected':''}>${m[1]}</option>`).join('')}</select>`;
const sTabs = cur => `<nav class="tabs" aria-label="원천"><a href="#search" data-go="search" data-q="src=court" class="${cur==='court'?'on':''}">경매</a><a href="#search" data-go="search" data-q="src=onbid" class="${cur==='onbid'?'on':''}">공매</a><a href="#search-gone" class="${cur==='gone'?'on':''}">빠진 물건</a></nav>`;
const sForm = () => { const q=SQ, ob=q.src==='onbid', xc=XCNT[ob?'onbid':'court'], cnt=sCount(q);
  return `<form id="sForm" aria-label="검색 조건" class="sform ${sFold?'fold':''}">
  <details class="sdx" data-sec="1" ${sOpen[1]&&!sFold?'open':''}><summary><i class="num">1</i><b>EXIT FIRST</b><span>출구부터 고르세요 — 누가 이 물건을 다시 사 주나</span>${q.exit.length?`<span class="tag b">${q.exit.length}개 고름</span>`:''}</summary><div class="sdx-b">
    <div class="fld"><span>출구 경로 범위</span>${radio('xscope',q.xscope,[['','상관없음'],['any','경로 있는 물건만'],['overlap','겹친 경로(2개 이상)']])}</div>
    <div class="grid4 xgrp">${XG.map(g=>`<fieldset><legend><span class="c-${g[0]}-t">●</span> ${g[1]} <small class="muted">${g[2]}</small></legend>${g[3].filter(c=>!(ob&&c==='A6')).map(c=>cbox('exit',q.exit,c,`${code(c)} ${pathOf(c).n} <em class="num">${n(xc[c]||0)}</em>`,pathOf(c).d)).join('')}<p class="muted" style="font-size:11.5px">돈: ${g[4]}</p></fieldset>`).join('')}</div>
    <div class="hrow" style="gap:16px;align-items:flex-end">${ob?`<p class="note" style="flex:1">공매는 지자체 보상 · 사업 고시를 대조하지 않습니다(공매 화면과 같은 규칙) — A6 · 보상 단계는 경매 탭에서 고릅니다.</p>`:`<label class="fld"><span>보상 사업 단계</span><select class="inp sm" name="stage">${STAGES.map((s,i)=>`<option value="${i||''}" ${(q.stage||'')==String(i||'')?'selected':''}>${s}</option>`).join('')}</select></label>`}
      <label class="fld"><span>A1 보상 차익 기준(최저가 ÷ 공시지가 합계)</span><span class="hrow" style="gap:4px"><input class="inp sm" name="gap" inputmode="numeric" placeholder="120" value="${q.gap}" style="width:90px"> % 이하</span></label>
      <div class="fld"><span>경로 결합</span>${radio('xmode',q.xmode,[['any','하나라도'],['all','모두']])}</div></div>
    <p class="livec" id="liveC" aria-live="polite">지금 조건에 맞는 물건 <b class="num">${n(cnt)}</b>건 · 경로 있음 ${n(ob?2615:7291)} · 겹친 경로 ${n(ob?601:3151)} · 판정 전 ${n(ob?50:8457)}</p></div></details>
  <details class="sdx risk" data-sec="2" ${sOpen[2]&&!sFold?'open':''}><summary><i class="num">2</i><b>위험 — 싸게 나온 이유</b><span>풀면 할인이 이익 · 못 풀면 손실 — 공고 낱말 표시이며 판정이 아닙니다.</span>${q.flag.length?`<span class="tag red">${q.flag.length}개</span>`:''}<em class="more">펼치기 ▾</em></summary><div class="sdx-b">
    ${ob?`<p class="note">공매 목록에는 공고 낱말 위험 표지가 없습니다 — 물건을 열면 온비드 물건상세의 지분 · 유치권 · 대항력 표시를 봅니다. 물건명의 「지분」은 R2 협상 출구로 거릅니다.</p>`
    :`<div class="fld"><span>위험 표지 방식</span>${radio('fmode',q.fmode,[['any','포함'],['all','모두 포함(AND)'],['exclude','제외']])}</div>
    <div class="cbxs">${FLAGS.map(f=>cbox('flag',q.flag,f[0],`${f[1]} <small class="muted">→ ${f[2]}</small>`)).join('')}<label class="cbx dis" title="수집 보강 뒤"><input type="checkbox" disabled> 경매종류(임의 · 강제 · 형식적경매) <small class="muted">수집 보강 뒤</small></label></div>`}</div></details>
  <details class="sdx" data-sec="3" ${sOpen[3]&&!sFold?'open':''}><summary><i class="num">3</i><b>물건 조건 — 어디서 · 얼마에 · 무엇을</b><span>${ob?'지역 · 마감일 · 가격 · 유찰 · 물건관리번호 · 유형 · 면적':'지역 · 기일 · 가격 · 유찰 · 사건번호 · 유형 · 지목'}</span><em class="more">펼치기 ▾</em></summary><div class="sdx-b">
    <div class="fld"><span>지역(시도)</span><div class="cbxs">${SIDO17.map(s=>cbox('sido',q.sido,s,s)).join('')}</div></div>
    <div class="grid4">
      <label class="fld"><span>${ob?'입찰 마감 부터':'매각기일 부터'}</span><input class="inp sm" type="date" name="from" value="${q.from}"></label><label class="fld"><span>까지</span><input class="inp sm" type="date" name="to" value="${q.to}"></label>
      <div class="fld"><span>감정가</span><div class="hrow" style="gap:4px;flex-wrap:nowrap">${msel('apMin',q.apMin,'최소')}~${msel('apMax',q.apMax,'최대')}</div></div>
      <div class="fld"><span>최저가</span><div class="hrow" style="gap:4px;flex-wrap:nowrap">${msel('mbMin',q.mbMin,'최소')}~${msel('mbMax',q.mbMax,'최대')}</div></div>
      <label class="fld"><span>최저가율(감정가 대비)</span><span class="hrow" style="gap:4px;flex-wrap:nowrap"><input class="inp sm" name="rmax" inputmode="numeric" placeholder="70" value="${q.rmax}"> % 이하</span></label>
      <div class="fld"><span>유찰수</span><div class="hrow" style="gap:4px;flex-wrap:nowrap"><input class="inp sm" name="failMin" inputmode="numeric" placeholder="최소" value="${q.failMin}">~<input class="inp sm" name="failMax" inputmode="numeric" placeholder="최대" value="${q.failMax}"></div></div>
      ${ob?`<label class="fld"><span>물건관리번호</span><input class="inp sm" name="mno" placeholder="2026-10787-004" value="${esc(q.mno)}"></label>`:`<div class="fld"><span>사건번호</span><div class="hrow" style="gap:4px;flex-wrap:nowrap"><input class="inp sm" name="cy" placeholder="2025" value="${esc(q.cy)}" style="width:70px"> 타경 <input class="inp sm" name="cn" placeholder="번호" value="${esc(q.cn)}"></div></div>`}
      <label class="fld"><span>${ob?'물건명 · 주소':'건물명'}</span><input class="inp sm" name="bname" placeholder="${ob?'동 · 단지 · 건물 이름':'단지 · 건물 이름'}" value="${esc(q.bname)}"></label>
      <div class="fld"><span>토지면적(평)</span><div class="hrow" style="gap:4px;flex-wrap:nowrap"><input class="inp sm" name="landMin" inputmode="numeric" value="${q.landMin}">~<input class="inp sm" name="landMax" inputmode="numeric" value="${q.landMax}"></div></div>
      <div class="fld"><span>건물면적(평) <small class="muted">법원 목록 면적 · 집합건물은 전용</small></span><div class="hrow" style="gap:4px;flex-wrap:nowrap"><input class="inp sm" name="bldgMin" inputmode="numeric" value="${q.bldgMin}">~<input class="inp sm" name="bldgMax" inputmode="numeric" value="${q.bldgMax}"></div></div></div>
    <div class="grid2" style="margin-top:12px"><div class="fld"><span>상태</span>${radio('status',q.status,[['','전체'],['new','신건'],['failed','유찰']])}</div>
      ${ob?'':`<div class="fld"><span>매각 상태 · 목록 기준</span>${radio('sale',q.sale,[['','전체'],['changed','매각기일 변경']])}</div>
      <div class="fld"><span>도로접면 · 토지특성 <small class="tag y">채우는 중</small></span>${radio('road',q.road,[['','전체'],['blind','맹지'],['narrow','맹지 · 차 못 다니는 세로']])}</div>
      <div class="fld"><span>주택 공시가격 · 건물 모든 호 기준 <small class="tag y">채우는 중</small></span>${radio('hp',q.hp,[['','전체'],['1','1억 이하'],['2','2억 이하'],['3','3억 이하']])}</div>`}</div>
    <div class="fld" style="margin-top:12px"><span>유형</span><div class="grid4">${D.typeGroups.map(g=>`<div><small class="muted" style="font-weight:700">${g.n}</small><div class="cbxs">${g.t.map(t=>cbox('type',q.type,t[0],t[1])).join('')}</div></div>`).join('')}</div></div>
    <div class="fld" style="margin-top:12px"><span>지목 세부</span><div class="cbxs">${JIMOK.map(j=>cbox('jimok',q.jimok,j,j)).join('')}</div></div></div></details>
  <div class="sbar"><button type="button" class="btn" data-sact="reset">조건 초기화</button><button type="button" class="btn" data-sact="fold">${sFold?'조건 펼치기':'조건 접기'}</button><span class="spacer"></span><button class="btn p lg" type="submit" id="sGo">${ic('search')} 검색 · <span class="num">${n(cnt)}</span>건</button></div></form>`; };
const saveBox = conds => { if (!conds.length) return '';
  if (!sSave) return `<div class="savebox"><button class="btn" data-sact="saveopen">${ic('bell')} 이 조건 저장 · 새 물건 알림</button>${sDone?`<span class="msg" data-tone="ok">「${esc(sName)}」 저장했습니다 — 이 조건에 맞는 새 물건이 올라오면 매일 07:20 알림으로 알려 드립니다. <a href="#account-alerts" class="lnk">저장한 조건 보기 ›</a></span>`:''}</div>`;
  return `<form class="savebox open" id="saveF"><label class="fld" style="flex:1;min-width:220px"><span>조건 이름 <small class="muted">40자 · 알림에 이 이름이 보입니다</small></span><input class="inp" name="nm" maxlength="40" required value="${esc(sName||('출구 '+(SQ.exit[0]?pathOf(SQ.exit[0]).n:conds[0])).slice(0,40))}"></label>
    <div class="hrow" style="align-self:flex-end"><button type="button" class="btn" data-sact="savecancel">취소</button><button class="btn p">${ic('check')} 저장</button></div>
    ${sSave==='login'?`<p class="msg" data-tone="err" style="flex-basis:100%">로그인한 회원만 조건을 저장할 수 있습니다. <a href="#login" class="lnk">로그인 ›</a></p>`:sSave==='join'?`<p class="msg" data-tone="err" style="flex-basis:100%">바로옥션 가입을 마치면 저장할 수 있습니다.</p>`:sSave==='limit'?`<p class="msg" data-tone="err" style="flex-basis:100%">저장하지 못했습니다. 저장한 조건이 20개입니다 — 마이페이지에서 하나를 지우고 다시 저장하세요.</p>`:''}
    <p class="muted" style="font-size:12px;flex-basis:100%">저장하면 새 물건 알림이 켜집니다. 마이페이지 「알림 설정」에서 끄거나 지울 수 있습니다. 거르기 결과일 뿐 추천이 아닙니다.${SQ.from||SQ.to?' 매각기일 기간은 저장하지 않습니다 — 날짜가 지나면 맞는 물건이 없어지기 때문입니다. 알림은 새로 올라온 물건마다 옵니다.':''} 회원당 20개까지 저장할 수 있고, 조건마다 새 건물을 최대 10건씩 알립니다.</p></form>`; };
const facets = ob => { const L=(lab,q,c,cls='')=>`<button class="fct ${cls}" data-sf="${q}">${lab} <em class="num">${n(c)}</em></button>`;
  const rows = ob ? [['상태',L('신건','status=new',2168)+L('유찰 1회','failMin=1&failMax=1',229)+L('유찰 2회','failMin=2&failMax=2',359)+L('유찰 3회+','failMin=3',2267)],
    ['출구 경로',L('보상','exit=A1,A2,A3,A5',2255)+L('가치','exit=B1,B2,B4,B3',21)+L('보유','exit=C1,C2',745)+L('협상','exit=A4,R2',130)+L('겹친 경로','xscope=overlap',601,'ov')+[['A2',1353],['A1',806],['C1',704],['A5',179],['A4',87],['R1',55],['R2',43],['C2',42],['B2',19],['A3',9],['B1',2]].map(x=>L(x[0],'exit='+x[0],x[1],'cd')).join('')],
    ['지역',[['서울',459],['경기',1011],['인천',463],['부산',298]].map(x=>L(x[0],'sido='+x[0],x[1])).join('')]]
   : [['상태',L('신건','status=new',3213)+L('유찰 1회','failMin=1&failMax=1',2986)+L('유찰 2회','failMin=2&failMax=2',2282)+L('유찰 3회+','failMin=3',3573)+L('매각기일 변경','sale=changed',1)],
    ['출구 경로',L('보상','exit=A6,A1,A2,A3,A5',2852)+L('가치','exit=B1,B2,B4,B3',1195)+L('보유','exit=C1,C2',2508)+L('협상','exit=A4,R2',1072)+L('겹친 경로','xscope=overlap',3151,'ov')+[['R3',3418],['C1',2467],['A6',1927],['R2',1062],['B4',616],['B3',601],['A1',572],['A2',522],['A5',62],['C2',45],['R1',22],['A3',14],['A4',12],['B1',4],['B2',1]].map(x=>L(x[0],'exit='+x[0],x[1],'cd')).join('')],
    ['보상 단계',[[1,'계획 결정',402],[2,'실시계획 인가',554],[3,'보상계획 공고',1242],[4,'사업인정 고시',131],[5,'수용재결',0]].map(x=>L(x[0]+' '+x[1],'stage='+x[0],x[2])).join('')],
    ['유형',[['farmland',2805],['retail',2181],['villa',1764],['apt',1750],['land',1104],['etc',1100],['house',860],['officetel',532],['kic',243],['industrial',179],['special',115],['lodging',112],['office',44],['warehouse',38],['leisure',14]].map(x=>L(TL[x[0]],'type='+x[0],x[1])).join('')],
    ['지역',[['서울',706],['경기',3870],['인천',36],['부산',40],['대구',308],['광주',432],['대전',253],['울산',153],['세종',155],['강원',696],['충북',610],['충남',751],['전북',987],['전남',681],['경북',618],['경남',1045],['제주',427]].map(x=>L(x[0],'sido='+x[0],x[1])).join('')]];
  return `<div class="facets">${rows.map(r=>`<div><b>${r[0]}</b><div>${r[1]}</div></div>`).join('')}</div>`; };
const SORTS = ob => ob ? [['','마감 가까운 순'],['min_asc','최저가 낮은 순'],['min_desc','최저가 높은 순'],['ap_asc','감정가 낮은 순'],['ap_desc','감정가 높은 순'],['rate_asc','최저가율 낮은 순']]
  : [['','입찰일 가까운 순'],['min_asc','최저가 낮은 순'],['min_desc','최저가 높은 순'],['ap_asc','감정가 낮은 순'],['ap_desc','감정가 높은 순'],['rate_asc','최저가율 낮은 순'],['fail_desc','유찰 많은 순'],['stage_desc','보상 단계 높은 순','g'],['gap_asc','공시지가 대비 낮은 순','g'],['paths_desc','출구 경로 많은 순','g']];
const sSortFn = s => ({min_asc:(a,b)=>a.min-b.min,min_desc:(a,b)=>b.min-a.min,ap_asc:(a,b)=>a.ap-b.ap,ap_desc:(a,b)=>b.ap-a.ap,rate_asc:(a,b)=>a.rate-b.rate,fail_desc:(a,b)=>b.fail-a.fail,stage_desc:(a,b)=>(+b.paths.includes('A6'))-(+a.paths.includes('A6')),gap_asc:(a,b)=>a.rate-b.rate,paths_desc:(a,b)=>b.paths.length-a.paths.length})[s]||((a,b)=>a.dd-b.dd);
const readForm = f => { const fd=new FormData(f), q={...SD(), src:SQ.src, phase:SQ.phase, kw:SQ.kw, sort:SQ.sort}; Object.keys(q).forEach(k=>{ if(ARR.includes(k)) q[k]=fd.getAll(k); else if(fd.has(k)) q[k]=fd.get(k); }); return q; };
const keepOpen = el => el.querySelectorAll('details.sdx').forEach(d=>sOpen[d.dataset.sec]=d.open);

R.page('search', {title:'종합검색', group:'발굴', nav:'search',
  render(){
    if (Object.keys(S.q).length) { SQ = fromQ(S.q); sSave=null; sDone=false; sName=''; if (S.q.flag||S.q.exit) sOpen={1:true,2:!!S.q.flag,3:false}; if(S.q.sido||S.q.type||S.q.rmax) sOpen[3]=true; }
    const ob = SQ.src==='onbid', list = D.items.filter(i=>sMatch(SQ,i)).sort(sSortFn(SQ.sort)), cnt=sCount(SQ), conds=sConds(SQ);
    return `<div class="wrap page">${crumbs(['today','오늘'],'종합검색')}<h1 style="font-size:26px">종합검색</h1><p class="sub" style="margin:6px 0 12px">출구 경로부터 고르고 위험 · 지역 · 가격으로 좁힙니다 — 거르기일 뿐 추천이 아닙니다.</p>
    ${sTabs(SQ.src)}
    <div class="hrow rcp" style="margin:12px 0"><b style="font-size:13px">전략 레시피로 시작</b>${SRECIPE.map((r,i)=>`<button class="chip" data-srcp="${i}" title="${esc(r[2])}">${r[0]}</button>`).join('')}</div>
    ${ob?`<nav class="hrow" aria-label="공매 단계" style="margin-bottom:10px"><div class="seg"><button class="${SQ.phase?'':'on'}" data-sph="">입찰 진행 <span class="num">5,023</span></button><button class="${SQ.phase==='contract'?'on':''}" data-sph="contract">수의계약 가능 <span class="num">13,785</span></button></div><span class="muted" style="font-size:12px">수의계약 가능 = 유찰 뒤 마지막 최저가로 입찰 없이 살 수 있는 물건(마감은 지났다) · 임대(대부) 공고는 뺐습니다</span></nav>`:''}
    ${sForm()}
    <section class="sres" aria-label="검색결과"><div class="hrow" style="align-items:baseline"><h2 style="font-size:20px">검색결과 <span class="num">${n(cnt)}</span>건</h2><span class="muted" style="font-size:12.5px">${ob?'공매 · 입찰 진행 · 판정 전 50건 포함':'매각 묶음 기준 · 판정 전 8,457건 포함'}</span></div>
    ${conds.length?`<div class="chips" style="margin:6px 0">${conds.map(c=>`<span class="tag b">${esc(c)}</span>`).join('')}</div>`:''}
    ${saveBox(conds)}
    ${sFold?'':facets(ob)}
    <nav class="sorts" aria-label="정렬">${SORTS(ob).map(s=>`<button class="${(SQ.sort||'')===s[0]?'on':''} ${s[2]||''}" data-ss="${s[0]}">${s[1]}</button>`).join('')}</nav>
    ${list.length?itable(list):`<div class="empty"><b>조건에 맞는 물건이 없습니다.</b><span>위험 표지 방식이나 출구 경로 결합을 「하나라도」로 바꾸거나 조건을 줄여 보세요.</span><button class="btn p" data-sact="reset">조건 초기화</button></div>`}
    <nav class="pager" aria-label="쪽"><button class="btn sm" disabled>‹ 이전 쪽</button><b class="num">1 / ${n(Math.max(1,Math.ceil(cnt/30)))}</b><button class="btn sm" data-next>다음 쪽 ›</button></nav>
    <p class="muted" style="font-size:12px">출구 경로는 공시 · 고시 · 공고 글자로 거른 결과입니다(매시간 판정 · 하루 한 번 전부 다시) — 거르기일 뿐 추천이 아닙니다. 위험 표지는 공고 낱말 표시이며 판정이 아닙니다.</p></section>${tray()}</div>`;
  },
  after(el){
    const f = el.querySelector('#sForm');
    el.onchange = e => { if (e.target.closest('#sForm')) { const q=readForm(f); const c=sCount(q); el.querySelector('#sGo .num').textContent=n(c); const lc=el.querySelector('#liveC b'); if(lc) lc.textContent=n(c);
      const lab=e.target.closest('label.cbx,label.chip'); if(lab){ if(e.target.type==='radio') lab.parentElement.querySelectorAll('label').forEach(l=>l.classList.toggle('on', l.contains(e.target))); else lab.classList.toggle('on', e.target.checked); } } };
    el.onsubmit = e => { e.preventDefault();
      if (e.target.id==='sForm') { keepOpen(el); SQ=readForm(f); sDone=false; UI.rerender(); toast('검색 결과를 다시 거렀습니다'); el.querySelector('.sres')?.scrollIntoView(); return; }
      if (e.target.id==='saveF') { const nm=e.target.nm.value.trim(); sName=nm; if(!nm) return;
        if (!S.logged) { sSave='login'; UI.rerender(); return; } if (!S.joined) { UI.joinGate('save'); return; }
        const ok = UI.addSaved?.({name:nm, sum:sConds(SQ).join(' · '), q:qs({src:SQ.src, path:SQ.exit[0]?.toLowerCase(), sido:SQ.sido.join(','), type:SQ.type.join(','), rmax:SQ.rmax})});
        if (ok===false) { sSave='limit'; UI.rerender(); return; } sSave=null; sDone=true; UI.rerender(); toast('조건을 저장했습니다 — 새 물건 알림이 켜졌습니다',['보기','#account-alerts']); } };
    el.onclick = e => { const t=e.target; if (trayClear(t)) return;
      if (t.closest('[data-next]')) { toast('목업 — 30행씩 다음 쪽으로 넘어갑니다'); return; }
      const a=t.closest('[data-sact]'); if (a) { const k=a.dataset.sact;
        if (k==='reset') { SQ={...SD(), src:SQ.src}; sDone=false; UI.rerender(); toast('조건을 처음으로 되돌렸습니다'); }
        if (k==='fold') { keepOpen(el); SQ=readForm(f); sFold=!sFold; UI.rerender(); }
        if (k==='saveopen') { sSave='open'; sDone=false; UI.rerender(); el.querySelector('#saveF input')?.focus(); }
        if (k==='savecancel') { sSave=null; UI.rerender(); }
        return; }
      const r=t.closest('[data-srcp]'); if (r) { SQ=fromQ(kv(SRECIPE[r.dataset.srcp][1])); sOpen={1:true,2:false,3:!!(SQ.type.length||SQ.rmax)}; UI.rerender(); toast('「'+SRECIPE[r.dataset.srcp][0]+'」 조건을 채웠습니다'); return; }
      const ph=t.closest('[data-sph]'); if (ph) { SQ.phase=ph.dataset.sph; UI.rerender(); return; }
      const fc=t.closest('[data-sf]'); if (fc) { SQ={...fromQ(kv(fc.dataset.sf)), src:SQ.src, phase:SQ.phase}; UI.rerender(); el.querySelector('.sres')?.scrollIntoView(); return; }
      const so=t.closest('[data-ss]'); if (so) { SQ.sort=so.dataset.ss; UI.rerender(); return; }
      const sm=t.closest('details.sdx>summary'); if (sm) setTimeout(()=>keepOpen(el)); };
  }
});

/* 빠진 물건 /search/gone */
const GONE = [['서울남부지방법원','2024타경884 (1)','서울특별시 금천구 시흥동 237-43','단독 · 다가구','2026-12-16 · 유찰 4',83080,34030,'unclear'],['서울남부지방법원','2024타경3036 (1)','서울특별시 강서구 등촌로35가길 19','빌라 · 다세대','2026-12-16 · 유찰 15',28600,1006,'unclear'],['서울남부지방법원','2026타경106 (1)','서울특별시 양천구 목동 925','아파트','2026-12-16',211000,211000,'unclear'],['수원지방법원','2025타경7712 (2)','경기도 화성시 봉담읍 동화리 421','농지 · 임야','2027-01-08 · 유찰 1',41200,28840,'before_sale'],['인천지방법원','2024타경55120 (1)','인천광역시 미추홀구 주안동 1532-6','근린상가','2027-01-14 · 유찰 2',62000,30380,'before_sale'],['대구지방법원','2025타경3398 (1)','대구광역시 수성구 범어동 177-3','오피스텔','2026-12-15 · 유찰 1',18800,13160,'unclear'],['부산지방법원','2024타경10931 (3)','부산광역시 사하구 장림동 1154','대지 · 개발용지','2027-01-21',95500,95500,'before_sale']];
let G = {kind:'',days:'30',sido:[]};
R.page('search-gone', {title:'목록에서 빠진 물건', group:'발굴', nav:'search',
  render(){ const list=GONE.filter(r=>(!G.kind||r[7]===G.kind)&&(!G.sido.length||G.sido.some(s=>r[2].includes(s)))); const total=Math.round(44674*({7:.21,30:1,60:1.9,120:3.4}[G.days])*(G.kind?.5:1)*(G.sido.length?G.sido.length*.06:1));
    return `<div class="wrap page">${crumbs(['today','오늘'],['search','종합검색'],'빠진 물건')}<h1 style="font-size:26px">목록에서 빠진 물건</h1><p class="sub" style="margin:6px 0 12px">매각기일 전에 법원 목록에서 빠진 경매 물건입니다. 취하 · 정지 · 기각 · 기일 변경 중 하나일 수 있습니다 — 법원 사건 내역에서 확인하세요.</p>${sTabs('gone')}
    <form id="gForm" class="card" style="margin:14px 0"><div class="card-b stack" style="gap:12px">
      <div class="fld"><span>빠진 시점</span>${radio('kind',G.kind,[['','전체'],['before_sale','매각기일 전 목록에서 빠짐'],['unclear','매각기일 즈음 목록에서 빠짐']])}</div>
      <div class="fld"><span>기간</span>${radio('days',G.days,[['7','최근 7일'],['30','최근 30일'],['60','최근 60일'],['120','최근 120일']])}</div>
      <div class="fld"><span>지역</span><div class="cbxs">${SIDO17.map(s=>cbox('sido',G.sido,s,s)).join('')}</div></div>
      <div class="hrow"><button class="btn p">보기</button><button type="button" class="btn" data-greset>조건 초기화</button></div></div></form>
    <div class="hrow" style="align-items:baseline"><h2 style="font-size:20px">빠진 목적물 <span class="num">${n(total)}</span>건</h2><span class="muted" style="font-size:12.5px">최근 ${G.days}일 · 법원 목록 수집 기준(한 바퀴 약 4~5일)</span></div>
    <div class="scroll"><table class="t"><thead><tr><th>사건</th><th>소재지</th><th>유형</th><th>마지막 매각기일</th><th class="r">감정가</th><th class="r">최저가</th><th>빠진 시점</th></tr></thead><tbody>${list.map(r=>`<tr><td>${r[0]}<br><b class="num">${r[1]}</b></td><td>${r[2]}</td><td>${r[3]}</td><td class="num">${r[4]}</td><td class="r num">${n(r[5])}만</td><td class="r num">${n(r[6])}만</td><td>${r[7]==='unclear'?'매각기일 즈음 목록에서 빠짐':'매각기일 전 목록에서 빠짐'}<br><span class="muted num">2026-12-18</span></td></tr>`).join('')||`<tr><td colspan="7"><div class="empty"><b>조건에 맞는 빠진 물건이 없습니다.</b></div></td></tr>`}</tbody></table></div>
    <nav class="pager"><b class="num">1 / ${n(Math.max(1,Math.ceil(total/50)))}</b><button class="btn sm" data-next>다음 ›</button></nav>
    <p class="muted" style="font-size:12px">법원 목록 수집 결과만으로 만든 목록입니다 — 매각기일이 수집 범위(약 10주) 밖으로 바뀐 물건도 여기에 보일 수 있고, 다시 목록에 오르면 빠집니다.</p></div>`; },
  after(el){ el.onsubmit=e=>{ e.preventDefault(); const fd=new FormData(e.target); G={kind:fd.get('kind')||'',days:fd.get('days')||'30',sido:fd.getAll('sido')}; UI.rerender(); };
    el.onchange=e=>{ const lab=e.target.closest('label.cbx,label.chip'); if(lab){ if(e.target.type==='radio') lab.parentElement.querySelectorAll('label').forEach(l=>l.classList.toggle('on',l.contains(e.target))); else lab.classList.toggle('on',e.target.checked); } };
    el.onclick=e=>{ if(e.target.closest('[data-greset]')){ G={kind:'',days:'30',sido:[]}; UI.rerender(); } if(e.target.closest('[data-next]')) toast('목업 — 50행씩 다음 쪽으로 넘어갑니다'); }; }
});

/* ════════════ 빠른 검색 /quick ════════════ */
const T = (id,k,v,l,b,ready=true,why='') => ({id,k,v,l,b,ready,why});
const QCAT = [
  ['물건 유형',[T('apt','type','apt','아파트','법원 용도 「아파트」 · 판정 유형 아파트 · 주상복합'),T('villa','type','villa','빌라 · 다세대','다세대 · 연립 · 도시형생활주택'),T('officetel','type','officetel','오피스텔','법원 용도 「오피스텔」 · 건축물대장으로 오피스텔로 확인된 건물'),T('house','type','house','단독 · 다가구','단독 · 다가구 · 상가주택'),T('retail','type','retail','근린상가','근린생활 · 판매 · 시장'),T('land','type','land','대지 · 개발용지','대지 · 잡종지 · 공장용지'),T('farmland','type','farmland','농지 · 임야','전 · 답 · 과수원 · 임야')]],
  ['가격 · 가치',[T('fail3','fail','3','유찰 3회 이상','법원 기일 내역의 유찰 횟수 3 이상(본진 · 전체 대상)'),T('fail5','fail','5','유찰 5회 이상','법원 기일 내역의 유찰 횟수 5 이상'),T('rate50','rmax','50','최저가율 50% 이하','최저가 ÷ 감정가 ≤ 50% (탐색 화면이 받은 쪽 안에서 거른다)'),T('rate70','rmax','70','최저가율 70% 이하','최저가 ÷ 감정가 ≤ 70%'),T('mkt90','mkt','90','시세 대비 90% 이하','최저가 ≤ 기준시세 × 0.9 (같은 건물 실거래 · 사례 3건 이상)',false,'기준시세는 지금 물건 상세 「입찰 상한가」에서 한 건씩 계산합니다 — 목록 전체 일괄 계산이 남았습니다')]],
  ['매각 일정',[T('soon7','soon','7','7일 안 매각','매각기일이 오늘부터 7일 안'),T('soon30','soon','30','30일 안 매각','매각기일이 오늘부터 30일 안')]],
  ['토지 · 지분',[T('share','path','r2','지분 매각','공고에 지분 표기가 있는 목적물(R2)'),T('small','path','a4','과소 필지','면적 기준 미만 필지 — 인접 소유자 매수 출구(A4)'),T('risk','path','r3','공고 위험 표기','공고에 맹지 · 제시외 · 법정지상권 등 위험 낱말(R3 · 공고 글자 근거)'),T('land-only','kind','land','토지만','목적물이 토지인 매각 단위')]],
  ['개발 · 보상',[T('comp','path','comp','지자체 보상 전체','A6 · A1 · A2 · A3 · A5 신호 중 하나(A0)'),T('a6','path','a6','보상 · 사업 고시','같은 동 · 리 지자체 보상 · 사업 고시 제목 일치(A6)'),T('a2','path','a2','도시계획시설 저촉','토지이용계획 도시계획시설 저촉(A2)'),T('a3','path','a3','개발 예정','개발 예정 지구 · 구역(A3)'),T('redev','path','b1','정비사업 편입','정비구역 안 필지(B1)'),T('b2','path','b2','규제 완화','규제 해제 · 완화 고시(B2)'),T('b3','path','b3','도시관리계획 입안','도시관리계획 입안 고시(B3)'),T('subway','x','','지하철 신설 예정','신설 노선 · 역 반경 안',false,'물건 좌표와 역 · 학교 위치 자료를 잇는 작업이 남았습니다')]],
  ['출구 경로',[T('comp-gap','path','a1','보상 차익','최저가 ≤ 공시지가 합계 × 1.2 + 보상 사업 신호(A1)'),T('legalize','path','b4','위반건축물 양성화','특별조치법 대상 용도 + 공고 「제시외」(B4 · 본진 전체 대상)'),T('farm-pension','path','c1','농지연금','농지 · 소유 요건 · 연금 대상(C1)'),T('park','path','c2','임차공원','공원 저촉 · 지자체 임대 후보(C2)'),T('a5','path','a5','환경청 매수','상수원 · 수변구역 매수 대상(A5)'),T('gb','path','r1','개발제한구역','개발제한구역 저촉 — 매각 · 개발 출구가 좁다(R1 · 위험 신호)')],true],
  ['권리 · 분석',[T('no-tenant','x','','임차인 없음','매각물건명세서 임차인란 0행 · 전입세대 0',false),T('no-oppose','x','','대항력 없음','모든 임차인 전입일 > 말소기준권리 접수일',false),T('all-extinct','x','','모든 권리 소멸','권리분석 결과 인수 0건',false),T('waiver','x','','대항력 포기','명세서 비고란 포기 취지 문구',false)],false,'등기 열람(P2) · 매각물건명세서 업로드 추출이 붙으면 판정합니다'],
  ['명도 · 점유',[T('small-dep','x','','소액 보증금 임차인','최우선변제 대상 임차인만',false),T('guar','x','','보증보험 사건','신청채권자가 보증보험사(관계인 정보)',false),T('owner-live','x','','소유자 거주','현황조사서 점유 = 소유자',false)],false,'매각물건명세서 · 현황조사서 추출이 붙으면 판정합니다'],
  ['절세 · 면세',[T('85','x','','전용 85㎡ 이하','전유부 · 등기 전용면적 ≤ 85㎡',false),T('hp1','x','','공시가격 1억 이하','공동주택 · 개별주택 공시가격 ≤ 1억',false)],false,'전용면적 · 공시가격 자료가 물건마다 붙으면 판정합니다(P2 등기 열람)'],
  ['입지 · 인프라',[T('station','x','','역세권','지하철역 반경 500m 안',false),T('school','x','','초등학교 도보권','초등학교 반경 400m 안',false)],false,'물건 좌표와 역 · 학교 위치 자료를 잇는 작업이 남았습니다']
];
const QT = {}; QCAT.forEach(c=>c[1].forEach(t=>{ t.why = t.why || c[3] || ''; QT[t.id]=t; }));
const COMBOS = [['내 집 마련 아파트','한 달 안 매각되는 아파트',['apt','soon30']],['빌라 소액 투자','반값 이하로 내려온 빌라 · 다세대',['villa','rate50']],['다회 유찰 급매','유찰 3회 이상 · 최저가율 50% 이하',['fail3','rate50']],['이번 주 매각','7일 안 매각 · 70% 이하',['soon7','rate70']],['지분 협상','지분 매각 토지 — 공유자 · 분할 협상 출구',['share','land-only']],['보상 노리기','공시지가 근처 최저가 + 보상 사업 신호',['comp-gap','land-only'],1],['양성화 후 매각','제시외 건물을 특별조치법으로 정상화',['legalize'],1],['농지연금 보유','팔지 않고 매달 받는 농지',['farm-pension'],1],['정비구역 안 물건','정비사업 편입 — 현금청산 · 입주권 출구',['redev'],1],['초보자 안심 물건','임차인 없음 · 모든 권리 소멸',['no-tenant','all-extinct'],0,1]];
let QS = {}, qTip = null, qReady = false;
const qQuery = () => { const o={}; Object.values(QS).forEach(t=>{ o[t.k]=t.v; }); return qs(o); };
R.page('quick', {title:'빠른 검색', group:'발굴', nav:'discover',
  render(){ const sel=Object.values(QS), combo=i=>{ const c=COMBOS[i]; return c[2].every(id=>QS[QT[id].k]?.id===id) && sel.length===c[2].length; };
    return `<div class="wrap page">${crumbs('발굴','빠른 검색')}<h1 style="font-size:26px">태그로 바로 찾기</h1><p class="sub" style="margin:6px 0 16px">유형 · 가격 · 일정 · 개발 신호 · 출구 경로 태그를 골라 조건을 만듭니다. 점선 태그는 등기 · 명세서 자료가 붙은 뒤 판정합니다 — 추천이 아니라 거르기입니다.</p>
    <div class="qgrid"><div style="min-width:0">
      <div class="hrow" style="margin-bottom:8px"><h2 style="font-size:18px">추천 조합</h2><span class="spacer"></span><label class="chk"><input type="checkbox" data-qready ${qReady?'checked':''}> 지금 고를 수 있는 것만</label></div>
      <div class="combos">${COMBOS.map((c,i)=>c[4]&&qReady?'':`<button class="combo ${c[4]?'dis':''} ${combo(i)?'on':''}" data-combo="${i}" aria-pressed="${combo(i)}">${c[3]?'<span class="tag b">바로옥션 출구</span>':''}<b>${c[0]}</b><small>${c[1]}</small>${c[4]?'<span class="tag y">준비 중 · 자료 보강 뒤</span>':''}</button>`).join('')}</div>
      ${QCAT.map(c=>{ const tags=c[1].filter(t=>t.ready||!qReady); return tags.length?`<h3 class="qh">${c[0]}${c[2]?' <span class="tag b">바로옥션 고유</span>':''}</h3><div class="chips">${tags.map(t=>`<button class="chip qt ${t.ready?'':'dash'} ${QS[t.k]?.id===t.id?'on':''}" data-qt="${t.id}" aria-pressed="${QS[t.k]?.id===t.id}" ${t.ready?'':'aria-disabled="true"'}>${t.l}${t.ready?'':'<i class="bk">보강</i>'}</button>`).join('')}</div>`:''; }).join('')}
      <div class="qtip" aria-live="polite">${qTip?`<b>${qTip.l}</b> — ${esc(qTip.b)} <span class="tag ${qTip.ready?'g':'y'}">${qTip.ready?'지금 판정':'준비 중'}</span>${qTip.ready?'':`<div class="muted" style="font-size:12px;margin-top:4px">${esc(qTip.why)}</div>`}`:'태그를 누르면 판정 기준이 여기 보입니다. 같은 종류(유형 · 유찰 · 출구 경로 …)는 하나만 고를 수 있어 새로 누른 것으로 바뀝니다.'}</div>
    </div><aside class="card qside" aria-label="고른 조건"><div class="card-h"><h3>고른 조건</h3>${sel.length?'<button class="btn ghost sm" data-qclear>모두 빼기</button>':''}</div><div class="card-b stack" style="gap:10px">
      ${sel.length?`<div class="chips">${sel.map(t=>`<button class="chip on" data-qrm="${t.k}" aria-label="${t.l} 빼기">${t.l} ✕</button>`).join('')}</div>`:'<p class="muted">아직 없습니다 — 조합이나 태그를 고르세요.</p>'}
      <a class="btn p" data-go="explore" data-q="${qQuery()}" href="#explore">이 조건으로 물건 보기 ›</a>
      <p class="muted" style="font-size:12px">유형 · 지역 · 유찰 · 매각 일정 · 양성화는 전체 물건에서, 출구 경로 · 최저가율은 받은 쪽 안에서 거릅니다. 지금 고를 수 있는 태그 30개 · 거르기일 뿐 추천이 아닙니다.</p></div></aside></div></div>`; },
  after(el){ el.onclick = e => { const t=e.target;
      const q=t.closest('[data-qt]'); if (q) { const tg=QT[q.dataset.qt]; qTip=tg; if (tg.ready) { if (QS[tg.k]?.id===tg.id) delete QS[tg.k]; else QS[tg.k]=tg; } UI.rerender(); return; }
      const c=t.closest('[data-combo]'); if (c) { const cb=COMBOS[c.dataset.combo]; if (cb[4]) { QS={}; qTip=QT[cb[2][0]]; UI.rerender(); return; } const on=cb[2].every(id=>QS[QT[id].k]?.id===id); QS={}; if(!on) cb[2].forEach(id=>QS[QT[id].k]=QT[id]); qTip=null; UI.rerender(); return; }
      const r=t.closest('[data-qrm]'); if (r) { delete QS[r.dataset.qrm]; UI.rerender(); return; }
      if (t.closest('[data-qclear]')) { QS={}; UI.rerender(); } };
    el.onchange = e => { if (e.target.matches('[data-qready]')) { qReady=e.target.checked; UI.rerender(); } }; }
});

/* ════════════ 급매 신호 /deals ════════════ */
const DEALS = [
  {g:'A',p:75,src:'onbid',type:'근린상가',d:-93,addr:'광주광역시 남구 월산동 1070 102동 제2층 제203호 근린생활시설',sub:'전남광주 남구 · 전남광주통합특별시 남구 월산동',ch:['유찰 10회'],dn:[],now:'8,350만',base:'3.3억',basis:'시군구 · 유형 · 면적대 실거래(하위 40%) · 표본 4',memo:'표본 4건 — S 는 5건 이상일 때만',id:'o2'},
  {g:'A',p:75,src:'court',type:'대지 · 개발용지',d:2,addr:'전북특별자치도 남원시 사매면 오신리 33-1',sub:'남원시 · 전북특별자치도 남원시 사매면',ch:['유찰 4회','마감 D-3'],dn:['제시외 건물'],now:'626만',base:'2,498만',basis:'동네 토지 실거래 · 표본 15',memo:'깎는 신호 1개 — 등급을 1단계 내림',id:'c2'},
  {g:'A',p:75,src:'onbid',type:'빌딩 · 업무',d:-33,addr:'서울특별시 강남구 논현동 202-10 제에이동 제1407호 업무시설',sub:'서울 강남구 · 서울특별시 강남구 논현동',ch:['유찰 9회'],dn:[],now:'2.4억',base:'9.5억',basis:'시군구 · 유형 · 면적대 실거래(하위 40%) · 표본 3',memo:'표본 3건 — S 는 5건 이상일 때만',id:'o3'},
  {g:'S',p:75,src:'onbid',type:'빌라 · 다세대',d:-3,addr:'경상남도 밀양시 내이동 720-10 밀성주택(연립주택) 제5동 제3층 제331호',sub:'밀양시 · 경상남도 밀양시 내이동',ch:['유찰 7회','마감 D-1'],dn:[],now:'1,115만',base:'4,448만',basis:'시군구 · 유형 · 면적대 실거래(하위 40%) · 표본 11',memo:'',id:'o1'},
  {g:'B',p:75,src:'court',type:'농지 · 임야',d:-5,addr:'경상남도 거제시 장평동 산83-12',sub:'거제시 · 경상남도 거제시 장평동',ch:['유찰 6회','마감 D-1'],dn:['지분 매각','분묘'],now:'2.8억',base:'11.2억',basis:'동네 토지 실거래 · 표본 5',memo:'깎는 신호 2개 — 등급을 2단계 내림',id:'c5'},
  {g:'A',p:75,src:'onbid',type:'농지 · 임야',d:-3,addr:'경상북도 김천시 봉산면 덕천리 산49',sub:'김천시 · 경상북도 김천시 봉산면',ch:['유찰 3회','마감 D-0'],dn:['농지취득자격증명'],now:'2,756만',base:'1.1억',basis:'공시지가 ÷ 현실화율',memo:'공시지가 기준이라 S 대신 A · 깎는 신호 1개 — 등급을 1단계 내림',id:'o4'},
  {g:'A',p:74,src:'onbid',type:'빌라 · 다세대',d:4,addr:'서울특별시 금천구 시흥동 3-8 외 1필지 한솔그린빌 제비동 제2층 제201호',sub:'서울 금천구 · 서울특별시 금천구 시흥동',ch:['유찰 3회','마감 D-5'],dn:[],now:'9,600만',base:'3.7억',basis:'시군구 · 유형 · 면적대 실거래(하위 40%) · 표본 3',memo:'표본 3건 — S 는 5건 이상일 때만',id:'o4'},
  {g:'S',p:41,src:'court',type:'아파트',d:4,addr:'전북특별자치도 익산시 창인동1가 151',sub:'익산시 · 전북특별자치도 익산시 창인동1가',ch:['유찰 2회'],dn:[],now:'4,459만',base:'7,560만',basis:'같은 단지 실거래 · 표본 8',memo:'',id:'c4'},
  {g:'B',p:18,src:'court',type:'근린상가',d:2,addr:'경기도 수원시 권선구 탑동 809-4 외 1',sub:'수원 권선구 · 경기도 수원시 권선구 탑동',ch:['유찰 1회'],dn:['유치권'],now:'5.97억',base:'7.3억',basis:'시군구 · 유형 · 면적대 실거래(하위 40%) · 표본 9',memo:'깎는 신호 1개 — 등급을 1단계 내림',id:'c1'},
  {g:'–',p:-158,src:'onbid',type:'근린상가',d:-366,addr:'경기도 수원시 영통구 이의동 1256 제지1층 제101호 근린생활시설',sub:'수원 영통구 · 경기도 수원시 영통구 이의동',ch:['유찰 7회'],dn:[],now:'6.9억',base:'2.7억',basis:'시군구 · 유형 · 면적대 실거래(하위 40%) · 표본 5',memo:'',id:'k1',all:1},
  {g:'–',p:null,src:'onbid',type:'오피스텔',d:-360,addr:'부산광역시 강서구 녹산동 262-1, 262-2, 298-1 제1동 녹산유나베네스 1005호',sub:'부산 강서구 · 부산광역시 강서구 녹산동',ch:['유찰 25회'],dn:[],now:'8,100만',base:'—',basis:'근거 부족',memo:'기준가 근거 부족',id:'o2',all:1}
];
let DF = {type:'',grade:'',source:'',sort:''};
const ddTone = d => d<0?'past':d<=3?'hot':d<=11?'soon':'later';
R.page('deals', {title:'급매 신호', group:'발굴', nav:'discover',
  render(){ if (Object.keys(S.q).length) DF={type:'',grade:'',source:'',sort:'',...S.q};
    let list = DEALS.filter(d=>(DF.grade==='all'||!d.all)&&(!DF.grade||DF.grade==='all'||d.g===DF.grade)&&(!DF.source||d.src===DF.source)&&(!DF.type||TK[d.type]===DF.type));
    if (DF.sort==='deadline') list=[...list].sort((a,b)=>(a.d<0?999:a.d)-(b.d<0?999:b.d));
    const total = Math.round((DF.grade==='all'?24533:3061) * list.length / (DF.grade==='all'?DEALS.length:DEALS.filter(d=>!d.all).length));
    const xp = (k,v,b,t,s,cls='') => `<button class="xp ${(DF[k]||'')===v?'on':''}" data-df="${k}=${v}"><i class="${cls}">${b}</i><span><b>${t}</b>${s?`<small>${s}</small>`:''}</span></button>`;
    return `<div class="wrap page"><header class="axh"><small>물건 탐색 · 급매 신호</small><h1>시세보다 싸게 나온 물건</h1><p>경매 · 공매 물건의 지금 가격을 같은 동네 · 같은 유형 실거래(없으면 공시지가 ÷ 현실화율)와 비교했습니다. 할인율이 10% 이상이면 등급을 붙이고, 지분 · 인수 권리 같은 깎는 신호가 있으면 한 단계씩 내립니다. 감정가는 기준가로 쓰지 않습니다.</p></header>
    <p class="note warn" style="margin-bottom:12px">${ic('warn')} 「시세 대비 할인 신호」입니다. 투자 권유가 아니며, 권리 · 현황은 원문으로 확인해야 합니다.</p>
    <nav class="typebar" aria-label="물건 유형"><button class="${DF.type?'':'on'}" data-df="type=">${ic('layers')} 전체</button>${D.typeGroups.flatMap(g=>g.t).filter(t=>t[0]!=='etc').map(t=>`<button class="${DF.type===t[0]?'on':''}" data-df="type=${t[0]}">${t[1]}</button>`).join('')}</nav>
    <div class="dgrid2"><aside class="card xfilters" aria-label="거르기"><div class="card-b stack" style="gap:14px">
      <div role="group" aria-label="할인 등급"><h4>할인 등급</h4>${xp('grade','','S·A·B','등급 있는 것','할인율 10% 이상')}${xp('grade','S','S','S 등급','시세 대비 30% 이상','gs')}${xp('grade','A','A','A 등급','20 ~ 30%','ga')}${xp('grade','B','B','B 등급','10 ~ 20%','gb')}${xp('grade','all','ALL','신호만 있는 것까지','근거 부족 · 유찰 2회 이상 포함')}</div>
      <div role="group" aria-label="출처"><h4>출처</h4>${xp('source','','ALL','경매 + 공매','')}${xp('source','court','C','경매','법원경매정보')}${xp('source','onbid','O','공매','온비드')}</div>
      <div role="group" aria-label="정렬"><h4>정렬</h4>${xp('sort','','%','할인율 큰 순','')}${xp('sort','deadline','D','매각 · 마감 빠른 순','')}</div></div></aside>
    <section aria-label="급매 신호 목록" style="min-width:0"><p class="muted" style="margin-bottom:8px"><b class="num" style="color:var(--fg)">${n(total)}건</b> <span class="num">1~${Math.min(50,list.length)}번</span></p>
      ${list.length?list.map((d,i)=>{ const it=item(d.id); return `<article class="drow"><a class="drow-a" href="${it?detailHref(it):'#explore'}" aria-label="${esc(d.addr)} 열기"></a>
        <div class="dgrade g-${d.g==='–'?'x':d.g}"><b>${d.g}</b><span class="num">${d.p==null?'—':d.p+'%'}</span></div>
        <div class="dth">${it?thumb(it,'lg'):''}</div>
        <div class="dbody"><div class="hrow" style="gap:4px"><span class="tag ${d.src}">${d.src==='court'?'경매':'공매'}</span><span class="tag">${d.type}</span><span class="ddb ${ddTone(d.d)}">D${d.d<0?'+'+(-d.d):'-'+d.d}</span></div>
          <h3><span class="num circ">${i+1}</span>${d.addr}</h3><p class="muted" style="font-size:12px">${d.sub}</p>
          <div class="hrow" style="gap:4px">${d.ch.map(c=>`<span class="tag">${c}</span>`).join('')}${d.dn.map(c=>`<span class="tag red" title="깎는 신호">${c}</span>`).join('')}</div></div>
        <div class="dnum"><div><small>지금 가격</small><b class="num">${d.now}</b></div><div><small>기준가</small><b class="num">${d.base}</b></div><small class="muted">${d.basis}</small>${d.memo?`<em class="dmemo">${d.memo}</em>`:''}</div></article>`; }).join('')
      : `<div class="empty"><b>조건에 맞는 급매 신호가 없습니다</b><span>신호는 매시간 조금씩 계산됩니다(원천 한 바퀴에 며칠). 등급을 「신호만 있는 것까지」로 넓히거나 유형을 바꿔 보세요.</span><button class="btn p" data-df="grade=all">신호만 있는 것까지 보기</button></div>`}
      <nav class="pager"><button class="btn sm" data-next>다음</button></nav></section></div></div>`; },
  after(el){ el.onclick = e => { const f=e.target.closest('[data-df]'); if (f) { const [k,v]=f.dataset.df.split('='); DF[k]=v; UI.rerender(); return; } if (e.target.closest('[data-next]')) toast('목업 — 50건씩 다음 쪽(page=1)으로 넘어갑니다'); }; }
});

/* ════════════ 분양 · 공급 /supply ════════════ */
const SUP = [
  {k:'remain',kl:'무순위 · 잔여',t:'아파트',d:3,name:'두산위브더제니스 센트럴 사하',loc:'부산광역시 사하구 장림로 199 (장림동 1154번지) · 장림1구역주택재개발정비사업조합',n:'1세대',a:'2026-12-17',r:'2026-12-22 ~ 2026-12-22',w:'2026-12-28',m:'2027-01'},
  {k:'apt',kl:'APT 분양',t:'아파트',d:4,name:'영등 해모로 에클라임',loc:'전북특별자치도 익산시 영등동 530-1번지 · 영등주공1단지아파트재건축정비사업조합',n:'393세대',a:'2026-12-16',r:'2026-12-21 ~ 2026-12-23',w:'2026-12-30',m:'2030-03'},
  {k:'apt',kl:'APT 분양',t:'아파트',d:5,name:'힐스테이트 고덕엘리스트 A31BL',loc:'경기도 평택시 고덕동 고덕국제화계획지구 A-31블록 · 한국토지주택공사 경기남부지역본부, 현대건설(주)',n:'690세대',a:'2026-12-17',r:'2026-12-22 ~ 2026-12-24',w:'2027-01-06',m:'2029-07'},
  {k:'urbty',kl:'오피스텔 · 도시형',t:'오피스텔',d:6,name:'e편한세상 시티 부평역',loc:'인천광역시 부평구 부평동 183-1 · (주)디엘이앤씨',n:'84실',a:'2026-12-15',r:'2026-12-23 ~ 2026-12-24',w:'2026-12-29',m:'2029-02'},
  {k:'apt',kl:'APT 분양',t:'아파트',d:11,name:'대전도안 라온프라이빗',loc:'대전광역시 서구 도안동 1573 번지 일원 · 한국자산신탁(주)',n:'264세대',a:'2026-12-17',r:'2026-12-28 ~ 2026-12-30',w:'2027-01-06',m:'2029-12'},
  {k:'apt',kl:'APT 분양',t:'아파트',d:17,name:'시흥거모지구 A-10블록 공공분양주택(본청약)',loc:'경기도 시흥시 거모동, 군자동 일원 시흥거모 공공주택지구 · 한국토지주택공사 경기남부지역본부',n:'301세대',a:'2026-12-11',r:'2026-12-21 ~ 2027-01-05',w:'2027-01-15',m:'2030-04'},
  {k:'urbty',kl:'오피스텔 · 도시형',t:'오피스텔',d:-88,name:'호반써밋 풍무Ⅱ',loc:'경기도 김포시 풍무역세권 도시개발사업 C5블록 · (주)호반건설',n:'14세대',a:'2026-09-17',r:'2026-09-22 ~ 2026-09-22',w:'2026-09-29',m:'2030-01',closed:1},
  {k:'remain',kl:'무순위 · 잔여',t:'아파트',d:-41,name:'래미안 원페를라 (계약 취소분)',loc:'서울특별시 서초구 방배동 818-14 · 방배6구역주택재건축정비사업조합',n:'2세대',a:'2026-11-01',r:'2026-11-06 ~ 2026-11-06',w:'2026-11-11',m:'2025-11',closed:1}
];
let SF = {kind:'',open:''};
const KINDS = [['','전체',''],['apt','APT 분양','청약홈'],['remain','무순위 · 잔여','청약홈 · 계약 취소분 포함'],['urbty','오피스텔 · 도시형','청약홈 · 민간임대 포함'],['lh_land','LH 토지','용지 공급 공고'],['lh_shop','LH 상가','단지내상가 공급'],['lh_house','LH 분양주택','분양 · 신혼희망타운']];
R.page('supply', {title:'분양 · 공급', group:'발굴', nav:'discover',
  render(){ if (Object.keys(S.q).length) SF={kind:'',open:'',...S.q};
    const list = SUP.filter(s=>(!SF.kind||s.k===SF.kind)&&(SF.open==='0'||!s.closed)), total = SF.open==='0' ? (SF.kind?Math.round(235*list.length/SUP.length):235) : list.length;
    return `<div class="wrap page"><header class="axh"><small>물건 탐색 · 분양 · 공급</small><h1>새로 나오는 공급</h1><p>청약홈 분양공고(APT · 무순위 · 잔여세대 · 오피스텔 · 도시형)와 LH 토지 · 상가 · 분양주택 공고입니다. 최근 60일 공고를 하루 한 번 받고, 접수 마감이 남은 것부터 보입니다.</p></header>
    <nav class="typebar" aria-label="공급 종류">${KINDS.map(k=>`<button class="${SF.kind===k[0]?'on':''}" data-sf2="kind=${k[0]}"${k[2]?` title="${k[2]}"`:''}>${k[1]}</button>`).join('')}<button class="tg ${SF.open==='0'?'on':''}" data-sf2="open=${SF.open==='0'?'':'0'}">${SF.open==='0'?'접수 중인 것만':'마감된 공고도 보기'}</button></nav>
    <p class="muted" style="margin:10px 0"><b class="num" style="color:var(--fg)">${n(total)}건</b> <span class="num">${list.length?'1~'+list.length+'번':''}</span></p>
    ${list.length?`<div class="stack" style="gap:10px">${list.map((s,i)=>`<article class="card srow"><div class="card-b"><div class="hrow" style="gap:4px"><span class="tag b">${s.kl}</span><span class="tag">${s.t}</span><span class="ddb ${ddTone(s.d)}">마감 D${s.d<0?'+'+(-s.d):'-'+s.d}</span><span class="spacer"></span><a class="btn sm" href="https://www.applyhome.co.kr" target="_blank" rel="noopener">원문 ${ic('ext')}</a></div>
      <h3><span class="num circ">${i+1}</span>${s.name}</h3><p class="muted" style="font-size:12.5px">${s.loc}</p>
      <dl class="sdates"><div><dt>공급</dt><dd>${s.n}</dd></div><div><dt>공고</dt><dd class="num">${s.a}</dd></div><div><dt>접수</dt><dd class="num">${s.r}</dd></div><div><dt>발표</dt><dd class="num">${s.w}</dd></div><div><dt>입주</dt><dd class="num">${s.m}</dd></div></dl></div></article>`).join('')}</div>`
    : `<div class="empty"><b>받아 둔 공고가 없습니다</b><span>분양 · 공급 수집은 공공데이터포털 활용신청(청약홈 15098547 · LH 15058530) 뒤 켜집니다. 켜져 있다면 다음 날 아침에 채워집니다.</span></div>`}</div>`; },
  after(el){ el.onclick = e => { const f=e.target.closest('[data-sf2]'); if (f) { const [k,v]=f.dataset.sf2.split('='); SF[k]=v; UI.rerender(); } }; }
});

/* ════════════ 지도 /map ════════════ */
const PINXY = {c1:[38,44],c2:[44,58],o1:[70,78],c3:[46,62],o2:[30,82],o3:[62,36],c4:[34,72],o4:[42,30],c5:[52,30],c6:[30,40],c7:[37,38],k1:[78,74],c8:[50,56],c9:[54,48]};
const VIOL_PINS = [{id:'v1',g:'A',s:92,x:41,y:34,t:'서울특별시 강북구 미아동 1xx-xx',k:'이행강제금',dt:'2026-11-20',a:'32.5'},{id:'v2',g:'P',s:81,x:40,y:47,t:'경기도 수원시 팔달구 인계동 1xxx-x',k:'시정명령',dt:'2026-11-02',a:'64'},{id:'v3',g:'B',s:64,x:32,y:42,t:'인천광역시 부평구 부평동 3xx-x',k:'송달',dt:'2026-10-14',a:''},{id:'v4',g:'C',s:40,x:76,y:78,t:'부산광역시 사하구 장림동 9xx',k:'이행강제금',dt:'2026-09-30',a:''},{id:'v5',g:'D',s:12,x:47,y:33,t:'경기도 남양주시 진접읍 장현리 4xx',k:'고발 · 철거',dt:'2026-08-22',a:'120'}];
let MP = {base:'map',cad:true,edit:false,court:true,onbid:true,viol:false,days:'30',sel:null,mode:''};
const GL = {A:'적격 예상',P:'B+ 서류 · 현장만',B:'조건부',C:'판정 보류',D:'대상 아님',M:'주소 비공개'};
R.page('map', {title:'지도', group:'발굴', nav:'discover',
  render(){ if (Object.keys(S.q).length) { MP={...MP,sel:null,mode:S.q.src==='viol'?'viol':''}; if(MP.mode){MP.viol=true;MP.court=false;MP.onbid=false;} else {MP.viol=false;MP.court=true;MP.onbid=true;} }
    const vm = MP.mode==='viol', lim=+MP.days;
    const items = D.items.filter(i=>i.src!=='kdic'&&((i.src==='court'&&MP.court)||(i.src==='onbid'&&MP.onbid))&&i.dd<=lim);
    const cC=D.items.filter(i=>i.src==='court'&&i.dd<=lim).length, cO=D.items.filter(i=>i.src==='onbid'&&i.dd<=lim).length;
    const vErr = MP.viol && !S.logged, vp = MP.viol && S.logged ? VIOL_PINS : [];
    const sel = MP.sel && (item(MP.sel) || VIOL_PINS.find(v=>v.id===MP.sel));
    const tg = (k,l,cls='') => `<button class="${MP[k]?'on':''} ${cls}" data-mp="${k}" aria-pressed="${!!MP[k]}">${l}</button>`;
    return `<div class="wrap page"><header class="axh"><small>발굴 · 지도</small><h1>${vm?'위반건축물 지도':'물건 지도'}</h1><p>${vm?'위반건축물을 양성화 등급 색 핀으로 봅니다. 핀을 누르면 공고 원문 · 소유주 · 로드뷰를 팝업으로 엽니다. 경매 · 공매 핀도 함께 켤 수 있습니다.':'경매 · 공매 물건을 지도에서 봅니다. 위성 · 연속지적도 · 지적편집도를 겹쳐 필지 경계와 주변을 확인하세요. 「위반」 단추로 위반건축물 핀도 켤 수 있습니다.'}</p></header>
    <div class="card mapcard"><div class="mtool" role="toolbar" aria-label="지도 보기">
      <div class="seg" aria-label="바탕 지도"><button class="${MP.base==='map'?'on':''}" data-mbase="map">일반</button><button class="${MP.base==='sat'?'on':''}" data-mbase="sat">위성</button></div>
      <div class="seg" aria-label="겹쳐보기">${tg('cad','연속지적도')}${tg('edit','지적편집도')}</div>
      <div class="seg" aria-label="출처">${tg('court','경매 <span class="num">'+cC+'</span>','tc')}${tg('onbid','공매 <span class="num">'+cO+'</span>','to')}<button class="${MP.viol?'on':''} tv" data-mp="viol" aria-pressed="${MP.viol}" title="위반건축물 — 양성화 등급 · 점수 상위 150건(소유주는 팝업에서만)">위반${vp.length?' <span class="num">'+vp.length+'</span>':''}</button></div>
      <div class="seg" aria-label="매각기일">${['7','30','60'].map(d=>`<button class="${MP.days===d?'on':''}" data-mdays="${d}">${d}일 안</button>`).join('')}</div>
      <span class="mstat ${vErr?'err':''}" role="status">${vErr?'위반건축물을 불러오지 못했습니다':`지도 위 ${items.length+vp.length}건 · 위치 못 찾음 0`}${MP.cad?' · 연속지적도는 더 확대하면 보입니다':''}</span></div>
    <div class="mapbox ${MP.base==='sat'?'sat':''}" style="min-height:560px">
      <svg class="m" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="${MP.base==='sat'?'#33452f':'#e7eef6'}"/>
        <path d="M0 64 C20 60 30 70 48 66 S78 58 100 62" stroke="${MP.base==='sat'?'#4a6b8f':'#b8d0ea'}" stroke-width="5" fill="none"/>
        <path d="M10 0 L36 100 M60 0 L52 100 M0 30 L100 22 M0 88 L100 80" stroke="${MP.base==='sat'?'#7a7a6a':'#fff'}" stroke-width="1.2"/>
        ${MP.edit?`<rect x="24" y="26" width="28" height="22" fill="#f7d36b" opacity=".3"/><rect x="56" y="40" width="20" height="26" fill="#9cd89c" opacity=".35"/><rect x="30" y="66" width="24" height="16" fill="#f2a6a6" opacity=".3"/>`:''}
        ${MP.cad?Array.from({length:9},(_,i)=>`<path d="M${8+i*10} 0 L${4+i*10} 100" stroke="#e7a84b" stroke-width=".25" opacity=".55"/>`).join(''):''}</svg>
      ${items.map(it=>{ const [x,y]=PINXY[it.id]||[50,50]; return `<button class="pin ${it.src==='onbid'?'o':''} ${it.rate<=50?'deep':''} ${MP.sel===it.id?'on':''}" style="left:${x}%;top:${y}%" data-pin="${it.id}" title="${esc(it.addr)}"><span>${Math.round(it.rate)}%</span></button>`; }).join('')}
      ${vp.map(v=>`<button class="pin v vg-${v.g} ${MP.sel===v.id?'on':''}" style="left:${v.x}%;top:${v.y}%" data-pin="${v.id}" title="${esc(v.t)}"><span>${v.g==='P'?'B+':v.g} ${v.s}</span></button>`).join('')}
      ${sel?`<div class="mpop" role="dialog" aria-label="고른 ${sel.g?'위반건축물':'물건'}"><button class="ic-btn" data-pin="" aria-label="닫기" style="float:right">${ic('x')}</button>
        ${sel.g?`<span class="tag red">위반 ${sel.g==='P'?'B+':sel.g}</span><b>${sel.t}</b><p class="num">${sel.g==='P'?'B+':sel.g} · ${GL[sel.g]} <b>${sel.s}점</b> · ${sel.k} · 공고일 <b>${sel.dt}</b>${sel.a?` · 위반 <b>${sel.a}㎡</b>`:''}</p><a class="lnk" data-go="violations" data-q="open=${sel.id}" href="#violations">공고 원문 · 지도 열기 →</a>`
        :`${srcTag(sel)}<b>${sel.addr}</b><p class="num">최저가율 <b>${Math.round(sel.rate)}%</b> · 최저가 <b>${eok(sel.min)}</b> · ${sel.src==='onbid'?'입찰 마감':'매각기일'} <b>2026-${sel.date.replace('.','-')}</b></p><a class="lnk" href="${detailHref(sel)}">물건 보기 →</a>`}</div>`:''}
      <div class="mzoom" aria-hidden="true"><b>+</b><i></i><b>−</b></div><span class="mscale">4km</span></div></div>
    <p class="muted" style="font-size:12px;margin-top:8px">위치는 주소 검색 결과라 실제 필지와 다를 수 있습니다 · 연속지적도 VWorld · 지적편집도 카카오 · 숫자 · 판정은 물건 화면이 정본입니다.</p>
    <p class="muted" style="font-size:12px">핀은 최대 160개(경매 80 · 공매 80)까지 날짜순으로 올립니다 · 위반 핀은 로그인한 회원에게만 보입니다.</p></div>`; },
  after(el){ el.onclick = e => { const t=e.target;
      const p=t.closest('[data-pin]'); if (p) { MP.sel=p.dataset.pin||null; UI.rerender(); return; }
      const m=t.closest('[data-mp]'); if (m) { MP[m.dataset.mp]=!MP[m.dataset.mp]; MP.sel=null; UI.rerender(); if(m.dataset.mp==='viol'&&MP.viol&&!S.logged) toast('위반건축물 핀은 로그인한 회원만 볼 수 있습니다',['로그인','#login']); return; }
      const b=t.closest('[data-mbase]'); if (b) { MP.base=b.dataset.mbase; UI.rerender(); return; }
      const d=t.closest('[data-mdays]'); if (d) { MP.days=d.dataset.mdays; MP.sel=null; UI.rerender(); } }; }
});

UI.tray = tray; UI.trayClear = trayClear; UI.crumbs = crumbs; UI.SIDO17 = SIDO17; UI.inSido = inSido; UI.kvq = kv;
}
