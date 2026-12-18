/* 오늘(홈) — 로그인 전 · 후 */
{
const {ic,esc,n,won,code,srcTag,starBtn,cmpBtn,itable,toast,modal,item,detailHref} = UI;

const heroArt = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1d4a"/><stop offset="1" stop-color="#2b4f8f"/></linearGradient>
  <linearGradient id="fld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f4b3a"/><stop offset="1" stop-color="#1a2a22"/></linearGradient></defs>
  <rect width="400" height="300" fill="url(#sky)"/>
  <path d="M0 120 C60 100 110 112 160 104 S260 92 300 100 S370 96 400 104 V140 H0Z" fill="#26406e" opacity=".8"/>
  <path d="M0 140 H400 V300 H0Z" fill="url(#fld)"/>
  <g opacity=".9">${Array.from({length:42},(_,i)=>`<rect x="${(i*37)%400}" y="${128+((i*13)%22)}" width="${6+(i%4)*3}" height="${4+(i%3)*3}" fill="#ffd27a" opacity="${.35+((i*7)%5)/10}"/>`).join('')}</g>
  <path d="M30 190 L140 170 L230 200 L120 232Z" fill="#3e6a4a" stroke="#ffd24a" stroke-width="1.6"/>
  <path d="M230 200 L340 182 L390 214 L280 240Z" fill="#36583f" stroke="#9cc3ff" stroke-width="1" stroke-dasharray="4 3"/>
  <path d="M0 250 L400 222" stroke="#e8c26a" stroke-width="2" opacity=".7"/>
  <path d="M120 300 L210 205" stroke="#e8c26a" stroke-width="1.5" opacity=".5"/>
  <circle cx="160" cy="196" r="5" fill="#ffd24a"/><circle cx="160" cy="196" r="12" fill="none" stroke="#ffd24a" opacity=".5"/>
</svg>`;

const quick = () => `<nav class="qpanel" aria-label="바로가기"><h4>바로가기</h4>
  <a data-go="explore" data-q="src=court" href="#explore">${ic('gavel')} 경매 물건 <em>${n(D.counts.court)}</em></a>
  <a data-go="explore" data-q="src=onbid" href="#explore">${ic('flag')} 공매 물건 <em>${n(D.counts.onbid)}</em></a>
  <a data-go="explore" data-q="src=onbid&phase=contract" href="#explore">${ic('flag')} 수의계약 공매 <em>${n(D.counts.contract)}</em></a>
  <a data-go="explore" data-q="src=kdic" href="#explore">${ic('shield')} 예보 매물 <em>${n(D.counts.kdic)}</em></a>
  <a href="#deals">${ic('bolt')} 급매 신호</a><a href="#map">${ic('map')} 지도</a>
  <a href="#violations">${ic('warn')} 위반건축물 <em>${n(D.counts.viol)}</em></a>
  <a class="btn p" href="#explore" style="display:flex">전체 물건 보기</a></nav>`;

let ni = 0;
const noticeBar = () => `<div class="notice" role="region" aria-label="공지사항"><b>${ic('bell')}공지사항</b><span class="vbar" style="margin:0"></span><span class="tx" id="ntx">${esc(D.notices[ni][1])}</span><span class="tg" id="ntg">${D.notices[ni][0]}</span><button class="ic-btn" style="width:28px;height:28px" data-nt="-1" aria-label="이전 공지">${ic('chev')}</button><button class="ic-btn" style="width:28px;height:28px" data-nt="1" aria-label="다음 공지">${ic('chev')}</button><button class="btn sm" data-act="allnotice">전체</button></div>`;

const statCards = () => `<div class="grid4">
  <a class="kpi" data-go="explore" data-q="src=court" href="#explore"><h5>${ic('gavel')} 경매 목적물</h5><b>${n(D.counts.court)}<small>건</small></b><p>법원경매정보 · 진행 중 · 7일 신규 ${n(D.counts.new7court)}건</p></a>
  <a class="kpi" data-go="explore" data-q="src=onbid" href="#explore"><h5>${ic('flag')} 공매 물건</h5><b>${n(D.counts.onbid)}<small>건</small></b><p>온비드 · 진행 중(마감 전) · 수의계약 ${n(D.counts.contract)}건 따로</p></a>
  <a class="kpi" data-go="explore" data-q="src=court&soon=7" href="#explore"><h5>${ic('cal')} 7일 안 매각</h5><b>${n(D.counts.soon7)}<small>건</small></b><p>경매 목적물 · 오늘부터</p></a>
  <a class="kpi" data-go="explore" data-q="src=court&fail=3" href="#explore"><h5>${ic('down')} 3회 이상 유찰</h5><b>${n(D.counts.fail3)}<small>건</small></b><p>최저가가 깊게 내려간 물건</p></a></div>`;

const typeBoard = () => `<div class="card"><div class="card-h"><h3>유형별 물건 <small class="muted" style="font-weight:400;font-size:12px">원문 용도 표기로 나눴습니다 · 경매 / 공매</small></h3><a class="more" href="#explore">모두 보기 ›</a></div>
  <div class="grid4" style="padding:12px 16px;gap:18px">${D.typeGroups.map(g=>`<div><h4 style="font-size:14px;color:var(--primary-strong);display:flex;gap:6px;margin-bottom:6px">${ic(g.ic)}${g.n}</h4>${g.t.map(t=>`<a data-go="explore" data-q="type=${t[0]}" href="#explore" class="hrow" style="justify-content:space-between;padding:3px 0;font-size:13.5px"><span>${t[1]}</span><span class="muted num">${n(t[2])} / ${n(t[3])}</span></a>`).join('')}</div>`).join('')}</div></div>`;

let ptab = 'comp';
const exitBoard = () => `<div class="card"><div class="card-h"><h3>출구 경로 <small class="muted" style="font-weight:400;font-size:12px">돈 주는 사람으로 — 보상 · 가치 · 보유 · 협상 · 위험 · 16개 코드</small></h3><a class="more" href="#recipes">왜 돈이 되나 ›</a></div>
  <div class="tabs" role="tablist" style="padding:0 8px">${D.groups.map(g=>`<button role="tab" data-ptab="${g.k}" class="${ptab===g.k?'on':''}" aria-selected="${ptab===g.k}"><span class="${g.cls}-t">●</span> ${g.name}</button>`).join('')}</div>
  <div class="card-b"><p class="sub" style="margin-bottom:10px"><b>${D.groups.find(g=>g.k===ptab).line}</b> — ${D.groups.find(g=>g.k===ptab).desc}</p><div class="grid3">${ptab==='comp'?`<a class="hrow" data-go="explore" data-q="path=comp" href="#explore" style="border:1px solid var(--border);border-radius:6px;padding:10px"><span class="code c-comp">A0</span><b>지자체 보상 전체</b></a>`:''}${D.paths.filter(p=>p.g===ptab).map(p=>`<a class="hrow" data-go="explore" data-q="path=${p.c.toLowerCase()}" href="#explore" style="border:1px solid var(--border);border-radius:6px;padding:10px;align-items:flex-start;flex-wrap:nowrap">${code(p.c)}<span><b>${p.n}</b><br><small class="muted">${p.d}</small></span><b class="num" style="margin-left:auto">${p.cnt}</b></a>`).join('')}</div></div></div>`;

const capCard = (it,i) => { const diff = ((it.cap/it.min-1)*100).toFixed(1), ok = it.cap>=it.min, left = it.mkt? it.mkt*0.9 - it.min - it.min*0.046 : 0;
  return `<article class="icard"><div class="acts">${starBtn(it.id)}</div><div class="top"><b class="num" style="font-size:18px;color:var(--fg-3)">${i+1}</b><a href="${detailHref(it)}" class="num" style="font-weight:800">${it.no}</a>${srcTag(it)}<span class="tag">${it.dd<=7?'1주 안':it.dd<=14?'2주 뒤':it.dd<=21?'3주 뒤':'4주 뒤'}</span><span class="dday">${it.deadline?'마감':''}D-${it.dd}</span></div>
  <a class="addr" href="${detailHref(it)}">${it.addr}</a><div class="spec">${it.spec} · 유찰 ${it.fail}회</div>
  <div style="background:var(--bg-subtle);border-radius:6px;padding:10px"><div class="muted" style="font-size:12px">입찰 상한가 · 목표 수익 10%</div><div class="hrow"><span class="big" style="font-size:22px">${won(it.cap)}</span><span class="tag ${ok?'g':'red'}">최저가보다 ${diff}% ${ok?'높음':'낮음'}</span></div><div style="font-size:12px;color:${ok?'var(--t-comp)':'var(--danger)'};font-weight:700">${ok?'최저가보다 여유':'최저가로도 목표 미달'}</div>
  <div class="ladder" style="margin-top:8px">${[['최저',it.min,'gr'],['상한',it.cap,''],['시세',it.mkt||it.cap*1.15,'g'],['감정',it.ap,'y']].map(r=>`<div><span>${r[0]}</span><div class="bar"><i class="${r[2]}" style="width:${Math.min(100,r[1]/Math.max(it.ap,it.mkt||0,it.cap)*100)}%"></i></div><span class="won" style="text-align:right">${won(r[1])}</span></div>`).join('')}</div></div>
  <dl class="kv"><dt>기준시세 실거래 ${it.deals}건</dt><dd>${won(it.mkt)}</dd><dt>시세 범위</dt><dd>${it.mr}</dd><dt>최저가 낙찰 시 남는 돈</dt><dd style="color:${left>0?'var(--t-comp)':'var(--danger)'}">${left>0?'+':'−'}${won(Math.abs(left))}</dd></dl>
  <div class="hrow" style="font-size:12px"><span class="tag ${it.ev==='약함'?'y':'b'}">근거 ${it.ev}</span><span class="muted">${it.type==='아파트'||it.type==='오피스텔'?'같은 건물 · 12개월':'같은 동 유사 · 24개월'}</span><a href="${detailHref(it)}#cap" style="margin-left:auto;color:var(--primary);font-weight:700">상한가 자세히 · 조건 바꾸기 ›</a></div></article>`; };

const lowRate = [['경기도 고양시 일산서구 원일로 85-22','2024타경61871 · 다세대',312000000,1481000,0.5,3,''],['경기도 고양시 일산동구 동국로 99-9','2024타경69714 · 다세대',206000000,980000,0.5,11,''],['경기도 수원시 팔달구 경수대로466번길 33','2024타경78032 · 근린시설',145000000,982000,0.7,4,''],['경상남도 창원시 마산합포구 해안대로 367','2023타경2974 · 오피스텔',66000000,467000,0.7,5,'R3'],['경기도 시흥시 은계중앙로 237','2024타경61229 · 오피스텔',337000000,3264000,1.0,12,'']];

const cal = sel => { const cnt={21:1765,22:2361,23:1166,24:832,28:722,29:962,30:423,31:205}; let h='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;font-size:12px;text-align:center">'+['일','월','화','수','목','금','토'].map(d=>`<b class="muted">${d}</b>`).join('');
  for(let i=0;i<1;i++) h+='<span></span>'; for(let d=1;d<=31;d++){ const c=cnt[d]; h+=`<button data-cal="${d}" style="border:1px solid ${d===sel?'var(--primary-strong)':'var(--border-subtle)'};background:${d===19?'var(--primary-strong)':d===sel?'var(--primary-soft)':c?'var(--bg)':'var(--bg-subtle)'};color:${d===19?'#fff':'inherit'};border-radius:4px;min-height:44px;padding:4px 2px" ${c?'':'disabled'}><span>${d}</span>${c?`<b style="display:block;color:var(--primary-strong);font-size:12px" class="num">${n(c)}</b>`:''}</button>`; } return h+'</div>'; };
const courts = [['순천지원',178],['진주지원',163],['목포지원',133],['원주지원',124],['충주지원',117],['평택지원',115],['전주',106],['해남지원',101],['군산지원',98],['춘천',93],['수원',91],['대구',90],['논산지원',87],['남원지원',83],['밀양지원',83],['포항지원',62],['안동지원',41]];

/* 로그인 후 「오늘」 알림 */
const ALERTS = [
  {k:'최저가',c:'red',id:'c1',t:'최저가가 8억 5,337만 → 5억 9,736만원으로 내려갔습니다 (유찰 1회)',w:'오늘 07:20'},
  {k:'임박',c:'y',id:'o1',t:'입찰 마감 D-4 — 12. 22.(화) 17:00 까지 온비드 전자입찰',w:'오늘 07:20'},
  {k:'기일',c:'b',id:'c6',t:'매각기일이 12. 21. → 12. 28.로 바뀌었습니다 (변경 · 채권자 요청)',w:'오늘 07:20'},
  {k:'사라짐',c:'',id:'c4',t:'목록에서 사라졌습니다 — 취하 또는 매각 확정 여부를 원문에서 확인하세요',w:'어제 07:20'},
  {k:'의뢰 맞춤',c:'g',id:'c7',t:'「강서 빌라 2억대 · 양성화」 의뢰서 조건 4/4 충족 새 물건',w:'오늘 07:20',client:'cl1'},
  {k:'의뢰 맞춤',c:'g',id:'c5',t:'「경기 북부 농지 · 연금형」 의뢰서 조건 3/4 충족 새 물건',w:'오늘 07:20',client:'cl2'}
];
const todayMember = () => { const w=Object.keys(S.watch).length;
  return `<section class="wrap" style="padding-top:22px"><div class="grid2" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)">
  <div class="card"><div class="card-h"><h3>${ic('bell')} 오늘 할 일 · 관심 · 의뢰 알림 <span class="tag b">6</span></h3><span class="muted" style="font-size:12px">매일 07:20 점검 · 12. 19.(토)</span></div>
    <div class="tabs" style="padding:0 8px">${['전체 6','최저가 1','기일 1','임박 1','사라짐 1','의뢰 맞춤 2'].map((t,i)=>`<button class="${i?'':'on'}" data-atab="${i}">${t}</button>`).join('')}</div>
    <div id="alertList">${ALERTS.map((a,i)=>{const it=item(a.id);return `<div class="hrow alert-row" data-k="${a.k}" style="padding:12px 16px;border-bottom:1px solid var(--border-subtle);flex-wrap:nowrap;align-items:flex-start"><span class="tag ${a.c} ${a.c?'':''}" style="min-width:64px;justify-content:center">${a.k}</span><div style="flex:1"><a href="${detailHref(it)}" style="font-weight:700">${it.no} · ${esc(it.addr)}</a><div class="sub" style="font-size:13px">${a.t}</div><div class="muted" style="font-size:11.5px">${a.client?'「'+D.clients.find(c=>c.id===a.client).name+'」 의뢰서 · ':''}${a.w}</div></div><div class="hrow" style="flex-wrap:nowrap"><button class="btn sm" data-done="${i}">확인</button>${a.client?`<a class="btn sm" href="#client-${a.client}">의뢰서</a>`:`<a class="btn sm" href="#watch">파이프라인</a>`}</div></div>`;}).join('')}</div>
    <div class="hrow" style="padding:10px 16px;font-size:12.5px"><span class="muted">알림 종류 · 받는 시각은 마이페이지에서 바꿉니다</span><a href="#account-alerts" style="margin-left:auto;color:var(--primary);font-weight:700">알림 설정 ›</a></div></div>
  <div class="stack">
    <div class="card"><div class="card-h"><h3>파이프라인</h3><a class="more" href="#watch">관심 · 파이프라인 ›</a></div><div class="card-b"><div class="pipe">${D.stages.map((s,i)=>`<a href="#watch"><span><i>${Object.values(S.watch).filter(v=>v.stage===i).length}</i>${s}</span></a>`).join('')}</div><p class="muted" style="font-size:12px;margin-top:8px">관심 물건 ${w}건 · 이번 주 매각기일 2건</p></div></div>
    <div class="card"><div class="card-h"><h3>이번 주 매각 · 마감</h3><a class="more" href="#review">일괄 검토표 ›</a></div><div class="card-b" style="display:grid;gap:8px">${Object.keys(S.watch).map(item).filter(Boolean).sort((a,b)=>a.dd-b.dd).slice(0,4).map(it=>`<a href="${detailHref(it)}" class="hrow" style="flex-wrap:nowrap"><span class="dday" style="min-width:44px">D-${it.dd}</span>${UI.srcTag(it)}<span style="overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${it.no} · ${esc(it.addr)}</span></a>`).join('')}</div></div>
    <div class="card"><div class="card-h"><h3>바로 이어서</h3></div><div class="card-b grid2" style="gap:8px"><a class="btn" href="#compare">${ic('cols')} 후보 비교 ${S.cmp.length}/5</a><a class="btn" href="#clients">${ic('users')} 고객 의뢰서 3</a><a class="btn" href="#im">${ic('doc')} IM 제작</a><a class="btn" href="#account-alerts">${ic('search')} 저장한 검색 4</a></div></div>
  </div></div></section>`; };

R.page('today', {title:'오늘', group:'오늘 · 검색', nav:'today',
  render: () => `
  <section class="hero"><div class="wrap hero-g">
    <div><small class="kick">바로옥션 · 출구부터 거꾸로</small><h1>궁금한 물건이 있다면,<br><em>바로옥션</em>에 물어보세요.</h1>
      <p class="lead">사건번호나 온비드 물건관리번호 하나면 출구 경로 · 세후 수익 · 입찰 상한가까지 이어서 계산합니다. 법원경매 · 온비드 공매 · 예보 매물을 한곳에 모았습니다.</p>
      <form class="hsrch" id="heroForm" role="search"><span style="display:grid;place-items:center;color:#888;padding-left:8px">${ic('search')}</span><input id="heroQ" placeholder="사건번호 · 지역 · 단지명 · 가격으로 검색" aria-label="매물 통합검색"><button class="btn p">${ic('search')} 물어보기</button></form>
      <div class="hrow" style="margin-top:14px"><a class="btn wf" href="#explore">물건 탐색 열기 ${ic('arrow')}</a><a class="btn w" data-go="explore" data-q="src=court&soon=7" href="#explore">7일 안 매각 보기</a></div>
      <div class="srcchips">${[['법원경매정보',1],['온비드',1],['예보 매물 준비 중',0],['VWorld 필지',1],['공시지가',1],['보상 고시',1]].map(s=>`<span><i class="${s[1]?'':'off'}"></i>${s[0]}</span>`).join('')}</div></div>
    <figure class="heroart" style="margin:0">${heroArt}<figcaption><span>배경 사진 · AI 생성 이미지</span><span>도시 외곽 필지</span></figcaption></figure>
    ${quick()}</div></section>
  ${S.logged ? todayMember() : ''}
  <div class="wrap">${noticeBar()}</div>
  <section class="wrap" style="padding-top:16px"><div class="grid2" style="grid-template-columns:420px minmax(0,1fr)">
    <div class="card"><div class="tabs" role="tablist">${['경매','공매','예보'].map((t,i)=>`<button class="${i?'':'on'}" data-stab="${i}" style="flex:1">${ic(['gavel','flag','shield'][i])} ${t}</button>`).join('')}</div>
      <form class="card-b stack" id="homeSearch"><div class="grid2" style="gap:8px"><select class="inp" id="hsSido" aria-label="지역">${D.sido.map(s=>`<option>${s}</option>`).join('')}</select><select class="inp" id="hsType" aria-label="유형"><option>유형 전체</option>${D.typeGroups.flatMap(g=>g.t).map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('')}</select></div>
      <button class="btn p lg">${ic('search')} 검색</button><p class="muted" style="font-size:12.5px" id="hsDesc">법원경매정보 진행 물건 — 같은 사건 · 물건번호의 필지는 한 줄로 묶었습니다.</p></form></div>
    <div class="stack">${statCards()}${typeBoard()}</div></div></section>
  <section class="wrap" style="padding-top:16px">${exitBoard()}</section>
  <section class="wrap" style="padding-top:16px"><div class="card"><div class="card-h"><h3>AI 물건 분석 <small class="muted" style="font-weight:400;font-size:12px">경매 · 공매 진행 중 · 10주 안 매각 · 국토부 실거래 기준시세 · 목표 수익 역산</small></h3><a class="more" href="#quick">빠른 검색 ›</a></div>
    <div class="card-b"><div class="grid3">${['o1','c3','o2','o3','c4','o4'].map((id,i)=>capCard(item(id),i)).join('')}</div>
    <p class="note" style="margin-top:12px">입찰 상한가는 「이 값 이하로 낙찰받으면 기준시세에 팔았을 때 목표 수익이 남는다」는 역산입니다. 낙찰을 예측하지 않으며 감정평가 · 투자자문이 아닙니다 — 인수 권리 · 점유는 입찰 전 직접 확인하세요.</p></div></div></section>
  <section class="wrap" style="padding-top:16px"><div class="card" style="background:var(--navy);color:#fff;border:0"><div class="card-b grid2" style="grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);align-items:center;padding:26px">
    <div><small style="color:#ffd24a;font-weight:800;letter-spacing:.14em;font-size:12px">PRIVATE ADVISORY</small><h2 style="color:#fff;font-size:24px;margin:8px 0">계산은 도구로, 결정 전 확인은 사람에게</h2><p style="color:#c9d6f0">바로옥션이 낸 출구 경로와 입찰 상한가를 그대로 넘겨받아 권리 검토 · 현장조사 · 입찰 준비를 이어서 맡습니다. 상담 접수는 무료이고 사이트에서 결제를 받지 않습니다.</p><div class="hrow" style="margin-top:14px"><a class="btn y" data-go="consult-request" data-q="src=home" href="#consult-request">상담 신청</a><a class="btn w" style="color:#fff;border-color:rgba(255,255,255,.5);background:none" href="#consulting">컨설팅 안내</a></div></div>
    <div class="grid3">${[['consult-rights','전문가 권리분석','12만원부터','물건 1건 · 서면 검토서'],['consult-allinone','올인원 컨설팅','가입비 30만원부터','낙찰 시 성공 보수 0.8%부터 · 패찰 시 추가 비용 없음'],['consult-npl','NPL 상담','상담 후 안내','구조 설명 · 자격 갖춘 제휴 기관 연결']].map(c=>`<a href="#${c[0]}" style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:14px;display:grid;gap:6px"><b>${c[1]}</b><span style="font-family:var(--f-brand);font-size:18px;color:#ffd24a">${c[2]}${c[0]!=='consult-npl'?' <small style="font-size:11px;color:#9fb4d8">가정값</small>':''}</span><small style="color:#c9d6f0">${c[3]}</small></a>`).join('')}</div></div></div></section>
  <section class="wrap" style="padding-top:16px"><div class="card"><div class="card-h"><h3>곧 매각 · 마감 <small class="muted" style="font-weight:400;font-size:12px">경매 · 공매 한 목록 · 1~8번</small></h3><a class="more" data-go="explore" data-q="soon=7" href="#explore">모두 보기 ›</a></div>${itable(D.items.slice().sort((a,b)=>a.dd-b.dd).slice(0,8))}</div></section>
  <section class="wrap" style="padding-top:16px"><div class="grid2">
    <div class="card"><div class="card-h"><h3>최저가율 낮은 물건 <small class="muted" style="font-weight:400;font-size:12px">앞으로 14일 안 매각 · 추천 아님</small></h3><a class="more" data-go="explore" data-q="sort=rate" href="#explore">최저가율 순으로 ›</a></div>
      <div>${lowRate.map((r,i)=>`<div class="hrow" style="padding:10px 16px;border-bottom:1px solid var(--border-subtle);flex-wrap:nowrap"><b class="num" style="color:var(--fg-3);width:16px">${i+1}</b><div style="flex:1;min-width:0"><div class="hrow"><span class="tag court">경매</span><span class="dday">D-${r[5]}</span>${r[6]?code(r[6])+'<small class="muted">선순위 · 대항력</small>':''}<span class="tag y">확인 못 함</span></div><b style="display:block;margin-top:2px">${r[0]}</b><small class="muted">${r[1]} · 감정가 ${n(r[2])}원 · 최저가 ${n(r[3])}원</small></div><div style="text-align:right"><small class="muted">최저가율</small><div class="big" style="font-size:20px;color:var(--danger)">${r[4]}%</div></div></div>`).join('')}</div></div>
    <div class="card"><div class="card-h"><h3>매각기일 달력 <small class="muted" style="font-weight:400;font-size:12px">날짜를 누르면 그날 매각 법원</small></h3><span class="hrow"><button class="ic-btn" style="width:28px;height:28px;transform:rotate(90deg)" aria-label="이전 달">${ic('chev')}</button><b>2026.12</b><button class="ic-btn" style="width:28px;height:28px;transform:rotate(-90deg)" aria-label="다음 달">${ic('chev')}</button><span class="tag">오늘부터 14일</span></span></div>
      <div class="card-b"><div id="calBox">${cal(21)}</div><p class="muted" style="font-size:11.5px;margin:6px 0 10px">숫자 = 그날 매각기일 경매 묶음 수 · 오늘 = 진한 칸</p>
      <div class="hrow"><b id="calTitle">12월 21일 매각 법원</b><a data-go="explore" data-q="day=2026-12-21" href="#explore" style="margin-left:auto;color:var(--primary);font-size:12.5px;font-weight:700">그날 물건 모두 보기 ›</a></div><div class="chips" style="margin-top:8px">${courts.map(c=>`<a class="chip" data-go="explore" data-q="day=2026-12-21" href="#explore">${c[0]}<em class="num">${c[1]}</em></a>`).join('')}</div></div></div></div></section>
  <section class="wrap" style="padding-top:16px"><div class="grid2">
    <div class="card"><div class="card-h"><h3>관심 · 의뢰 알림 <small class="muted" style="font-weight:400;font-size:12px">매일 07:20</small></h3><a class="more" href="#watch">관심 · 파이프라인 ›</a></div><div class="card-b"><b>관심 · 의뢰 알림</b><p class="sub" style="font-size:13px">매일 07:20 점검 · 최저가 · 기일 · 임박 · 사라짐 · 의뢰 맞춤 새 물건</p>${S.logged?`<p style="margin-top:8px">오늘 알림 <b style="color:var(--primary-strong)">6건</b>이 위 「오늘 할 일」에 올라와 있습니다.</p>`:`<p class="muted" style="margin-top:8px;font-size:13px">관심에 담은 물건의 가격 · 기일 변동은 로그인한 회원에게 매일 아침 알려 드립니다. <a href="#login" style="color:var(--primary);font-weight:700">로그인하고 알림 받기 ›</a></p>`}</div></div>
    <div class="card"><div class="card-h"><h3>바로옥션이 읽는 순서 <small class="muted" style="font-weight:400;font-size:12px">실선 = 지금 돌아가는 것 · 점선 = 준비 중</small></h3></div><div class="card-b" style="display:grid;gap:8px">${[['수집','법원경매정보 전국 물건(매일 밤) · 온비드 공매 공고'],['필지 보강 · 주변 거래 묶기','경매 목적물마다 지목 · 면적 · 공시지가 · 용도지역 · 규제 저촉(VWorld) · 주변 실거래 · 진행 경매 · 공매 낙찰(시세 참고판)'],['출구 판정','보상 · 개발 · 보유 · 위험 신호를 근거 값과 함께 칩으로'],['세후 계산 → IM','시뮬레이터 숫자를 바로집 IM 스튜디오(경공매 투자분석 · 고객 검토 보고서)로 결속해 넘김'],['보상공고 · 알림','지자체 보상계획 공고 수집 · 관심 물건 변동 알림 — 준비 중']].map((s,i)=>`<div class="hrow" style="flex-wrap:nowrap;align-items:flex-start;border:1px ${i===4?'dashed':'solid'} var(--border);border-radius:6px;padding:8px 10px"><b class="num" style="color:var(--primary-strong)">${i+1}</b><div><b>${s[0]}</b><div class="muted" style="font-size:12.5px">${s[1]}</div></div></div>`).join('')}</div></div></div></section>`,
  after: el => {
    let it=0; const nt=()=>{ ni=(ni+D.notices.length)%D.notices.length; el.querySelector('#ntx').textContent=D.notices[ni][1]; el.querySelector('#ntg').textContent=D.notices[ni][0]; };
    el.querySelectorAll('[data-nt]').forEach(b=>b.onclick=()=>{ ni+=+b.dataset.nt; nt(); });
    el.querySelector('[data-act=allnotice]').onclick=e=>{ e.stopPropagation(); modal('공지사항', D.notices.map(x=>`<div class="hrow" style="flex-wrap:nowrap;align-items:flex-start;border-bottom:1px solid var(--border-subtle);padding-bottom:8px"><span class="tag b" style="min-width:76px;justify-content:center">${x[0]}</span><span>${esc(x[1])}</span></div>`).join('')); };
    el.querySelectorAll('[data-ptab]').forEach(b=>b.onclick=()=>{ ptab=b.dataset.ptab; UI.rerender(); });
    el.querySelectorAll('[data-stab]').forEach(b=>b.onclick=()=>{ el.querySelectorAll('[data-stab]').forEach(x=>x.classList.toggle('on',x===b)); el.querySelector('#hsDesc').textContent=['법원경매정보 진행 물건 — 같은 사건 · 물건번호의 필지는 한 줄로 묶었습니다.','온비드 진행 공매 — 마감 전 가까운 회차 기준, 수의계약은 따로 셉니다.','예금보험공사 파산재단 매물 — 공공데이터포털 매물현황 기준(준비 중).'][b.dataset.stab]; });
    el.querySelector('#homeSearch').onsubmit=e=>{ e.preventDefault(); const src=['court','onbid','kdic'][[...el.querySelectorAll('[data-stab]')].findIndex(x=>x.classList.contains('on'))]; R.go('explore',{src,sido:el.querySelector('#hsSido').value,type:el.querySelector('#hsType').value}); };
    el.querySelector('#heroForm').onsubmit=e=>{ e.preventDefault(); R.go('search',{kw:el.querySelector('#heroQ').value}); };
    el.querySelector('#calBox').onclick=e=>{ const b=e.target.closest('[data-cal]'); if(!b) return; el.querySelector('#calBox').innerHTML=cal(+b.dataset.cal); el.querySelector('#calTitle').textContent=`12월 ${b.dataset.cal}일 매각 법원`; };
    el.querySelectorAll('[data-atab]').forEach(b=>b.onclick=()=>{ el.querySelectorAll('[data-atab]').forEach(x=>x.classList.toggle('on',x===b)); const k=['','최저가','기일','임박','사라짐','의뢰 맞춤'][b.dataset.atab]; el.querySelectorAll('.alert-row').forEach(r=>r.hidden=!!k&&r.dataset.k!==k); });
    el.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{ b.closest('.alert-row').style.opacity=.45; b.textContent='확인함'; b.disabled=true; toast('알림을 확인했습니다'); });
  },
  noti: () => modal('알림', ALERTS.map(a=>{const it=item(a.id);return `<a href="${detailHref(it)}" class="hrow" style="flex-wrap:nowrap;align-items:flex-start;border-bottom:1px solid var(--border-subtle);padding-bottom:8px"><span class="tag ${a.c}" style="min-width:64px;justify-content:center">${a.k}</span><span><b>${it.no}</b><br><small class="sub">${a.t}</small><br><small class="muted">${a.w}</small></span></a>`;}).join(''), `<a class="btn" href="#account-alerts">알림 설정</a><a class="btn p" href="#today">오늘 할 일 모두 보기</a>`)
});
}
