/* 바로옥션 전체 목업 — 셸(헤더 · GNB 메가메뉴 · 라우터 · 상태 · 공통 컴포넌트) */
{
const P = {
  search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  star:'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z',
  cols:'M4 5h6v14H4zM14 5h6v14h-6z',
  list:'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  chev:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',arrow:'M5 12h14M13 6l6 6-6 6',
  gavel:'M14 4l6 6M12 6l6 6M4 20l8-8M9 9l6 6',flag:'M5 21V4M5 4h11l-2 4 2 4H5',shield:'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z',
  bolt:'M13 2L4 14h7l-1 8 9-12h-7z',map:'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',warn:'M12 3l10 18H2zM12 10v5M12 18v.5',
  home:'M3 11l9-7 9 7M5 9.5V21h14V9.5M10 21v-6h4v6',bldg:'M4 21V5l8-2v18M12 8h8v13M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2',
  factory:'M3 21V10l6 3V10l6 3V6h6v15zM7 17h2M12 17h2M17 17h2',land:'M3 20h18M5 20l4-8 3 5 3-3 4 6M8 7a2 2 0 1 0 0-.1',
  sparkle:'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
  house2:'M4 10l8-6 8 6v10H4zM10 20v-5h4v5',bell:'M6 10a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 20a2 2 0 0 0 4 0',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',doc:'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  print:'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',x:'M6 6l12 12M18 6L6 18',plus:'M12 5v14M5 12h14',check:'M5 12l5 5 9-10',
  info:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6M12 7.5v.5',clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2',
  cal:'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',trend:'M3 17l6-6 4 4 8-8M15 7h6v6',down:'M3 7l6 6 4-4 8 8M15 17h6v-6',
  pin:'M12 22s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  share:'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  copy:'M9 9h11v11H9zM5 15H4V4h11v1',edit:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  lock:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',mail:'M3 5h18v14H3zM3 6l9 7 9-7',phone:'M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z',
  filter:'M3 5h18l-7 8v6l-4 2v-8z',grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',rows:'M4 6h16M4 12h16M4 18h16',
  layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  screen:'M3 4h18v12H3zM8 20h8M12 16v4',menu:'M4 6h16M4 12h16M4 18h16',users:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 0 1 0 7.5M18 15c2.3.6 4 2.4 4 6',
  coin:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9h4.5a1.5 1.5 0 0 1 0 3H10.5a1.5 1.5 0 0 0 0 3H15M12 7v2M12 15v2',
  out:'M14 4h6v16h-6M10 8l-4 4 4 4M6 12h11',ext:'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',route:'M6 19a2 2 0 1 0 0-.1M18 5a2 2 0 1 0 0-.1M6 17V9a4 4 0 0 1 4-4h6M18 7v8a4 4 0 0 1-4 4H8',
  upload:'M12 16V4M6 10l6-6 6 6M4 20h16',refresh:'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',camera:'M4 8h4l2-3h4l2 3h4v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15l1.6 2.8-2.2 2.2-2.8-1.6-1.6.7L14 22h-4l-.4-2.9-1.6-.7-2.8 1.6-2.2-2.2L4.6 15l-.7-1.6L1 13v-4l2.9-.4.7-1.6L3 4.2 5.2 2l2.8 1.6 1.6-.7L10 0h4'
};
const ic = (n,c='i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]||P.info}"/></svg>`;
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n = v => Number(v||0).toLocaleString('ko-KR');
/* 원 → 「1억 2,360만원」 */
const won = v => { v=Math.round(v||0); if(!v) return '—'; const e=Math.floor(v/1e8), m=Math.round((v%1e8)/1e4); return (e?e+'억'+(m?' ':''):'')+(m?n(m)+'만':'')+'원'; };
const pathOf = c => D.paths.find(p=>p.c===c);
const gcls = g => D.groups.find(x=>x.k===g)?.cls||'c-dev';
const code = (c,outline) => { const p=pathOf(c); return p?`<span class="code ${outline?'o '+gcls(p.g)+'-t':gcls(p.g)}" title="${esc(p.n)}">${c}</span>`:''; };
const srcTag = it => `<span class="tag ${it.src}">${it.src==='court'?'경매':it.src==='onbid'?'공매':'예보'}</span>`;

/* ── 상태 ── */
const LS = (k,d) => { try{ const v=localStorage.getItem('baro-mk-'+k); return v?JSON.parse(v):d; }catch(e){ return d; } };
const SS = (k,v) => { try{ localStorage.setItem('baro-mk-'+k, JSON.stringify(v)); }catch(e){} };
const S = window.S = {
  logged: LS('logged', true),
  joined: LS('joined', true),
  last: LS('last', 'c6'),
  watch: LS('watch', {c1:{stage:0,memo:'현장 답사 12/20 예정 · 임차인 확인 필요',at:'12. 15.'},o1:{stage:1,memo:'',at:'12. 16.'},c6:{stage:2,memo:'보상 추정 3.9억 · 공시지가 재확인',at:'12. 10.'},c7:{stage:0,memo:'',at:'12. 17.'},c4:{stage:4,memo:'',at:'11. 28.'}}),
  cmp: LS('cmp', ['c1','c6','o1']),
  theme: LS('theme', ''),
  q:{}
};
const save = () => { SS('joined',S.joined); SS('last',S.last); SS('logged',S.logged); SS('watch',S.watch); SS('cmp',S.cmp); SS('theme',S.theme); };
const item = id => D.items.find(i=>i.id===id);

/* ── 라우터 ── */
const R = window.R = { pages:{}, cur:null };
R.page = (name, def) => { R.pages[name] = def; };
R.go = (name, q) => { S.q = q||{}; if(location.hash==='#'+name) render(); else location.hash = name; };
const parse = () => {
  const h = decodeURIComponent(location.hash.slice(1)) || 'today';
  if (R.pages[h]) return {name:h, arg:''};
  const i = h.indexOf('-');
  if (i>0 && R.pages[h.slice(0,i)]?.param) return {name:h.slice(0,i), arg:h.slice(i+1)};
  return {name:'notfound', arg:h};
};

/* ── 헤더 ── */
const logo = `<svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="16" fill="#0056d2"/><path d="M20 16h14c7 0 11 3.6 11 9 0 3.4-1.8 5.8-4.6 7 3.8 1.1 6.1 4 6.1 8 0 6.2-4.6 10-12.4 10H20z" fill="#fff"/><path d="M27 23v7.6h6.4c3 0 4.6-1.4 4.6-3.8S36.4 23 33.4 23zM27 37v7.4h7.2c3.2 0 4.9-1.4 4.9-3.7S37.4 37 34.2 37z" fill="#0056d2"/><path d="M45.5 13.6h9.9v9.9M55 14l-8 8" stroke="#ffd24a" stroke-width="3.2" fill="none" stroke-linecap="round"/></svg>`;
const avatar = () => (D.user.org.replace(/^\(주\)\s*/,'')[0]||D.user.email[0]||'A').toUpperCase();
const header = () => {
  const wc = Object.keys(S.watch).length, cc = S.cmp.length;
  return `<div class="wrap hd-row">
    <a class="brand" href="#today" aria-label="바로옥션 처음으로">${logo}<span><b>바로옥션</b><small>BARO AUCTION</small></span></a>
    <form class="hsearch" id="hsForm" role="search">
      <label>${ic('search')}<input id="hsq" autocomplete="off" placeholder="사건번호 · 지역 · 단지명 · 가격으로 검색" aria-label="매물 통합검색"><span class="kbd">/</span></label>
      <div class="sug" id="hsSug" hidden></div>
    </form>
    <nav class="util" aria-label="내 물건">
      <a class="ic-btn" href="#watch" title="관심 물건 ${wc}건" aria-label="관심 물건 ${wc}건">${ic('star')}${wc?`<span class="badge">${wc}</span>`:''}</a>
      <a class="ic-btn" href="#compare" title="후보 비교 ${cc}건" aria-label="후보 비교 ${cc}건">${ic('cols')}${cc?`<span class="badge b">${cc}</span>`:''}</a>
      ${S.logged&&S.last&&item(S.last)?`<a class="ic-btn" href="${detailHref(item(S.last))}" title="최근 본 물건 이어서 보기" aria-label="최근 본 물건 이어서 보기">${ic('clock')}</a>`:''}
      <button class="ic-btn" data-act="present" title="고객 앞 화면 — 내부용 표시를 감추고 숫자를 키웁니다" aria-label="발표 모드">${ic('screen')}</button>
      <div style="position:relative"><button class="ic-btn" id="allMenuBtn" aria-label="전체 메뉴" aria-expanded="false">${ic('list')}</button><div class="pop" id="allMenu" hidden style="width:260px">
        <a class="row" href="#today">${ic('check')} 오늘 할 일 ${S.logged?'<span class="tag b" style="margin-left:auto">알림 6</span>':''}</a>
        <button class="row" data-act="present">${ic('screen')} 발표 모드 <span class="muted" style="margin-left:auto;font-size:12px">고객 화면용</span></button>
        <hr><a class="row" href="#sitemap">${ic('grid')} 전체 메뉴 · 사이트맵</a>
        <p class="beta">베타 · 검색 비노출</p></div></div>
      <span class="vbar"></span>
      ${S.logged ? `<button class="ic-btn" data-act="noti" aria-label="알림 6건">${ic('bell')}<span class="badge">6</span></button>
      <div style="position:relative"><button class="me" id="meBtn" aria-expanded="false" aria-label="계정 메뉴 · ${D.user.email}"><span class="av">${avatar()}</span><span>${D.user.name}<small> 님</small></span>${ic('chev')}</button>
      <div class="pop" id="meMenu" hidden style="width:288px">
        <div class="hrow" style="padding:8px 10px 10px;flex-wrap:nowrap"><span class="av">${avatar()}</span><div style="min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis">${D.user.email}</b><div class="muted" style="font-size:12px">${D.user.org}${S.joined?'':' · <span style="color:var(--t-hold)">바로옥션 가입 전</span>'}</div></div></div>
        <a class="row" href="#account" style="font-weight:700">${ic('user')} 마이페이지 <span style="margin-left:auto">${ic('arrow')}</span></a>
        <hr><h6>바로 가기</h6>
        <a class="row" href="#watch">${ic('star')} 관심 물건 <em class="muted" style="margin-left:auto;font-style:normal">${wc}</em></a>
        <a class="row" href="#account-alerts">${ic('bell')} 알림 설정 <small class="muted" style="margin-left:auto">변동 · 레시피 · 저장 조건</small></a>
        <a class="row" href="#clients">${ic('users')} 고객 의뢰서</a>
        <a class="row" href="#account-security">${ic('shield')} 로그인 · 보안 <small class="muted" style="margin-left:auto">세션 관리</small></a>
        <hr><a class="row" href="https://www.exitwise.io/dashboard" target="_blank" rel="noopener">${ic('ext')} ExitWise 대시보드</a>
        <button class="btn p" data-act="logout" style="width:100%;margin-top:6px">로그아웃</button></div></div>`
      : `<a class="btn" href="#login">로그인</a><a class="btn p" href="#signup">회원가입</a>`}
    </nav></div>`;
};

/* ── GNB · 메가메뉴 (라이브 메뉴 구조 그대로) ── */
const GNB = [
  {k:'today',n:'오늘',href:'#today'},
  {k:'discover',n:'발굴',mega:true,routes:['explore','quick','deals','supply','map','violations']},
  {k:'search',n:'종합검색',href:'#search'},
  {k:'exit',n:'출구 전략',mega:true,routes:['recipes','track']},
  {k:'deal',n:'딜 관리',mega:true,routes:['watch','compare','review','clients','client','clientnew','report']},
  {k:'deliver',n:'산출물',mega:true,routes:['im','letter']},
  {k:'consulting',n:'컨설팅',href:'#consulting',routes:['consulting','consult']},
  {k:'why',n:'왜 바로옥션',href:'#why'}
];
const go = (r,q) => `data-go="${r}"${q?` data-q="${q}"`:''} href="#${r}"`;
const mrow = (r,q,mi,icn,b,s,em) => `<a class="mrow" ${go(r,q)}><span class="mi ${mi}">${ic(icn)}</span><span style="min-width:0"><b>${b}</b><small>${s}</small></span>${em?`<em class="num">${em}</em>`:''}</a>`;
const megas = {
  discover: () => `<div class="mega-card"><div class="mega-rail"><small>DISCOVER</small><h3>물건 발굴</h3><p>경매 · 공매 · 예보 물건을 원천 · 유형 · 기일로 고릅니다.</p>
    <div class="mega-kpis"><a ${go('explore','src=court&soon=7')}><b class="num">${n(D.counts.soon7)}</b><span>7일 안 매각</span></a><a ${go('explore','src=court&fail=3')}><b class="num">${n(D.counts.fail3)}</b><span>3회 이상 유찰</span></a></div>
    <a class="btn" ${go('explore')}>전체 물건 보기 ${ic('arrow')}</a><span class="foot">전략 레시피 9가지는 「출구 전략」에</span></div>
    <div class="mega-body"><div class="mega-cols">
      <div><h4>원천</h4>${mrow('explore','src=court','','gavel','경매 물건','법원경매정보 · 진행 중',n(D.counts.court))}${mrow('explore','src=onbid','o','flag','공매 물건','온비드 · 가까운 회차',n(D.counts.onbid))}${mrow('explore','src=kdic','k','shield','예보 매물','예금보험공사 파산재단 공매',n(D.counts.kdic))}<a class="mrow" ${go('explore','npl=any')}><span class="mi n">${ic('gavel')}</span><span style="min-width:0"><b>NPL 물건</b><small>경매 채권자 · 승계로 본 NPL 추정</small></span><span class="pill n" style="margin-left:auto">수집 중</span></a>
        <h4 style="margin-top:12px">공매 처분기관</h4>${mrow('explore','src=onbid&org=trust','o','flag','신탁공매','부동산신탁사 담보신탁 물건',n(D.counts.trust))}${mrow('explore','src=onbid&org=finance','o','flag','금융기관 매각','은행 · 저축은행 · 상호금융 유입 자산',n(D.counts.finance))}${mrow('explore','src=onbid&org=public','o','flag','공공기관 자산','공기업 · 공단 · 행정기관 유휴 자산',n(D.counts.public))}</div>
      <div><h4>신호 · 보기</h4>${mrow('search','','','search','종합검색','출구 경로 · 위험 · 지역 · 가격을 한 번에')}${mrow('quick','','','sparkle','빠른 검색','태그 · 추천 조합으로 조건 만들기')}${mrow('deals','','r','bolt','급매 신호','시세 대비 할인율 순 · 경매 + 공매')}${mrow('supply','','g','house2','분양 · 공급','청약홈 분양공고 · LH 토지 · 상가')}${mrow('map','','','map','지도','핀 · 위성 · 지적도')}${mrow('violations','','y','warn','위반건축물','양성화 등급 A~D',n(D.counts.viol))}</div>
      <div><h4>유형 <span class="muted">15종</span></h4><div class="mega-types">${D.typeGroups.map(g=>`<b>${ic(g.ic)}${g.n}</b><div class="tchips">${g.t.map(t=>`<a ${go('explore','type='+t[0])}>${t[1]}</a>`).join('')}</div>`).join('')}</div></div>
    </div><div class="mega-foot"><span>원문 용도 표기 기준 · 같은 사건 · 물건번호 필지는 한 줄</span><a ${go('explore')}>물건 탐색에서 조건 더 바꾸기 →</a></div></div></div>`,
  exit: () => `<div class="mega-card"><div class="mega-rail"><small>EXIT FIRST</small><h3>출구부터 거꾸로</h3><p>출구 경로를 돈 주는 사람으로 나눴습니다 — 나라 · 시장 · 연금 · 이웃, 그리고 싸게 나온 이유. 거르기일 뿐 추천이 아닙니다.</p>
    <div class="mega-chips"><a ${go('explore','kind=land&path=a1&stage=2')}>수용 보상 차익</a><a ${go('explore','kind=building&path=b4')}>위반건축물 양성화</a><a ${go('explore','kind=land&path=c1')}>농지연금 보유형</a><a ${go('explore','kind=land&path=a4&rmax=60')}>과소 필지 인접 매수</a></div>
    <a class="btn" ${go('recipes')}>전략 레시피 9가지 ${ic('arrow')}</a><a class="foot" ${go('why','from=rail')}>바로옥션이 다른 이유 →</a><span class="foot">자주 쓰는 찾는 법을 조건으로 묶음</span></div>
    <div class="mega-body"><div class="exit-grid">${D.groups.map(g=>`<div><h4><span class="${g.cls}-t" style="font-weight:800">${g.name}</span><small class="muted" style="font-weight:400">${g.line}</small></h4>${g.k==='comp'?`<a class="er" ${go('explore','path=comp')}><b class="c-comp-t">A0 전체 →</b></a>`:''}${D.paths.filter(p=>p.g===g.k).map(p=>`<a class="er" ${go('explore','path='+p.c.toLowerCase())}>${code(p.c)}<span><b>${p.n}</b><small>${p.d}</small></span></a>`).join('')}</div>`).join('')}</div>
    <div class="mega-foot"><span>보상 · 가치 · 보유 · 협상 · 위험</span><a ${go('track')}>판정 추적 — 판정한 물건이 그 뒤 어떻게 됐나 →</a></div></div></div>`,
  deal: () => `<div class="mega-card"><div class="mega-rail"><small>DEAL DESK</small><h3>관심 · 의뢰 알림</h3><p>매일 07:20 — 최저가 · 기일 · 임박 · 사라짐 · 의뢰 맞춤 새 물건을 「오늘」에 올립니다.</p><a class="btn" ${go('today')}>오늘 알림 보기 ${ic('arrow')}</a></div>
    <div class="mega-body"><div class="mega-cols"><div><h4>진행</h4>${mrow('watch','','','star','관심 · 파이프라인','단계 · 메모 · 변동 알림',Object.keys(S.watch).length+'건')}${mrow('compare','','','cols','후보 비교','최대 5개 · 같은 가정으로 나란히',S.cmp.length+'/5')}${mrow('review','','','rows','일괄 검토표','관심 물건 최대 20건 · 한 장 표 · 인쇄')}</div>
      <div><h4>고객</h4>${mrow('clients','','g','users','고객 의뢰서','조건 → 충족 n/m 맞춤 목록')}${mrow('clients','','g','print','고객 검토 보고서','의뢰서 안에서 인쇄 · PDF')}</div>
      <div><h4>파이프라인 6단계</h4><div class="pipe" style="flex-direction:column;align-items:flex-start">${D.stages.map((s,i)=>`<span><i>${i+1}</i>${s}</span>`).join('')}</div><a class="btn ghost sm" ${go('watch')} style="margin-top:8px;padding:0">단계별로 보기 →</a></div></div></div></div>`,
  deliver: () => `<div class="mega-card"><div class="mega-rail"><small>DELIVER</small><h3>검토 문서로 잇기</h3><p>고른 물건의 계산을 IM 스튜디오로 숫자 그대로 넘기고, 고객 보고서는 인쇄 · PDF 로 건넵니다.</p><a class="btn" ${go('im')}>IM 제작 열기 ${ic('arrow')}</a></div>
    <div class="mega-body"><div class="mega-cols"><div><h4>문서</h4><a class="mrow" ${go('im')}><span class="mi">${ic('doc')}</span><span><b>IM 제작</b><small>고른 물건 → IM 스튜디오로 숫자 그대로</small></span><span class="tag b" style="margin-left:auto">결속 인계</span></a><a class="mrow" ${go('clients')}><span class="mi g">${ic('print')}</span><span><b>고객 검토 보고서</b><small>고객 의뢰서에서 만든다</small></span><span class="tag" style="margin-left:auto">인쇄 · PDF</span></a>${mrow('letter','','y','mail','협의 안내문 서식','과소 필지 · 지분 공유자에게 보내는 안내문')}</div>
      <div><h4>바깥 사이트</h4><a class="mrow" href="https://barozip.xwise.net" target="_blank" rel="noopener"><span class="mi">${ic('ext')}</span><span><b>IM 스튜디오</b><small>barozip.xwise.net</small></span></a><a class="mrow" href="https://www.exitwise.io" target="_blank" rel="noopener"><span class="mi">${ic('ext')}</span><span><b>ExitWise</b><small>www.exitwise.io</small></span></a><p class="muted" style="font-size:12px;margin-top:6px">바깥 사이트는 새 창으로 열립니다</p></div></div></div></div>`
};
const MORE = [['map','지도'],['violations','위반건축물'],['deals','급매 신호'],['supply','분양 · 공급'],['recipes','전략 레시피'],['compare','후보 비교'],['clients','고객 의뢰서'],['im','IM 제작'],['pricing','요금제 미리보기'],['letter','협의 안내문 서식']];
const gnb = active => `<div class="wrap" style="position:relative"><nav class="gnb-row ax-mega-bar" aria-label="바로옥션 상단 메뉴">${GNB.map(g=>g.mega
    ? `<button data-mega="${g.k}" aria-expanded="false" class="${active===g.k?'on':''}">${g.n}${ic('chev','i chev')}</button>`
    : `<a href="${g.href}" class="${active===g.k?'on':''}">${g.n}</a>`).join('')}
    <div class="gnb-more"><button id="moreBtn" aria-expanded="false">더보기 ${ic('chev','i chev')}</button></div></nav>
    <div class="more-pop" id="morePop" hidden>${MORE.map(m=>`<a href="#${m[0]}">${m[1]}</a>`).join('')}</div>
    <div class="mega" id="mega" hidden></div></div>`;

/* ── 푸터 ── */
const footer = () => `<div class="wrap">
  <nav class="ft-links" aria-label="바닥글 링크">${S.logged?'':'<a href="#login">로그인</a><a href="#signup">회원가입</a>'}<a href="#explore">물건 탐색</a><a href="#map">지도</a><a href="#recipes">전략 레시피</a><a href="#im">IM · 고객 검토 보고서</a><a href="https://www.exitwise.io" target="_blank" rel="noopener">ExitWise 플랫폼</a><a href="#faq">자주 묻는 질문</a><a href="#terms">이용약관</a><a href="#privacy">개인정보처리방침</a><a href="#refund">환불정책</a></nav>
  <ul><li>필지 · 용도지역 · 규제와 공공데이터로 부동산의 출구 경로를 읽고, 세후 수익과 검토 문서(IM)까지 이어 주는 분석 도구입니다. ExitWise 플랫폼 위에서 동작합니다.</li><li>운영 (주)바로세움터 · 기술 제공 (주)엔비트코리아</li><li>문의 <span class="num">wise@exitwise.io</span></li></ul>
  <b style="color:var(--fg)">바로옥션 · 부동산 필지 출구분석 · ExitWise</b> <span><a href="https://barozip.kr" target="_blank" rel="noopener">barozip.kr</a> · <a href="https://www.exitwise.io" target="_blank" rel="noopener">www.exitwise.io</a></span>
  <dl><dt>운영</dt><dd>(주)바로세움터</dd><dt>대표</dt><dd>정재원</dd><dt>사업자등록번호</dt><dd class="num">415-87-03796</dd><dt>주소</dt><dd>서울특별시 서초구 남부순환로335길 35, 3층 303호 V4호(서초동, 일광빌딩)</dd></dl>
  <div class="src"><p><b>자료 출처</b> 경매 물건 · 감정가 · 최저매각가 · 매각기일: 대법원 법원경매정보(courtauction.go.kr) 공고 · 공매 물건 · 회차별 최저입찰가: 한국자산관리공사 온비드(onbid.co.kr) 공고 · 파산재단 매물 · 감정가 · 최저공매가: 예금보험공사 파산금융회사 매물현황(공공데이터포털) · 필지 · 공시지가 · 용도지역 · 규제: 국토교통부 VWorld · 카카오 주소 검색. 공고는 바뀔 수 있으니 입찰 전 매각물건명세서 · 현황조사서 · 감정평가서 원문을 반드시 확인하세요.</p>
  <p>출구 경로 · 세후 수익은 공공데이터와 가정에 따른 참고 계산이며 감정평가 · 법률 · 세무 검토와 사업 시행 · 보상 확정을 대신하지 않습니다. 투자자문 · 투자권유를 제공하지 않습니다.</p><p>© 2026 바로옥션 · 운영 (주)바로세움터 · 기술 제공 (주)엔비트코리아 · ExitWise</p></div></div>`;

/* ── 공통 컴포넌트 ── */
const starBtn = id => `<button class="star ${S.watch[id]?'on':''}" data-star="${id}" aria-pressed="${!!S.watch[id]}" aria-label="관심에 담기" title="관심에 담기">${ic('star')}</button>`;
const cmpBtn = id => `<button class="star ${S.cmp.includes(id)?'on':''}" data-cmp="${id}" aria-pressed="${S.cmp.includes(id)}" aria-label="비교에 담기" title="비교에 담기" style="${S.cmp.includes(id)?'color:var(--primary-strong)':''}">${ic('cols')}</button>`;
const detailHref = it => it.src==='onbid'?`#onbid-${it.id}`:`#item-${it.id}`;
const icard = it => `<article class="icard">
  <div class="acts">${starBtn(it.id)}${cmpBtn(it.id)}</div>
  <div class="top">${srcTag(it)}<b class="num">${it.no}</b><span class="muted" style="font-size:12px">${it.court}</span>${it.npl?'<span class="tag npl">NPL '+({confirmed:'확정',likely:'유력',reserve:'예비군'}[it.npl])+'</span>':''}<span class="dday">${it.deadline?'마감':''}D-${it.dd}</span></div>
  <a class="addr" href="${detailHref(it)}">${it.addr}</a>
  <div class="spec">${it.spec} · 유찰 ${it.fail}회 · 매각 ${it.date} ${it.time}</div>
  <div class="hrow">${it.paths.map(c=>code(c)).join('')}${it.more?`<span class="tag">+${it.more}</span>`:''}${!it.paths.length?'<span class="muted" style="font-size:12px">판정된 출구 경로 없음</span>':''}</div>
  <div class="prices"><div><span>감정가</span><b>${won(it.ap)}</b></div><div><span>최저가 (${it.rate}%)</span><b style="color:var(--danger)">${won(it.min)}</b></div><div><span>입찰 상한가 · 목표 10%</span><b style="color:var(--primary-strong)">${won(it.cap)}</b></div></div>
</article>`;
const itable = (list,opt={}) => `<div class="scroll"><table class="t"><thead><tr>${opt.chk?'<th><span class="sr">선택</span></th>':''}<th>순번</th><th>구분</th><th>사건번호 · 물건</th><th>소재지 · 용도</th><th class="r">감정가 · 최저가</th><th class="r">최저가율<br>유찰</th><th>매각기일</th><th>출구 경로</th><th>관심<br>비교</th></tr></thead><tbody>
${list.map((it,i)=>`<tr>${opt.chk?`<td><input type="checkbox" class="rowchk" value="${it.id}" aria-label="${it.no} 선택"></td>`:''}<td>${i+1}</td><td>${srcTag(it)}</td><td><a href="${detailHref(it)}" style="color:var(--primary-strong);font-weight:700">${it.no}</a>${it.sub?`<div class="muted" style="font-size:11.5px">${it.sub}</div>`:''}<div class="muted" style="font-size:12px">${it.court}</div></td><td><a href="${detailHref(it)}">${it.addr}</a><div class="muted" style="font-size:12px">${it.type} · ${it.spec}</div></td><td class="r won">감정 ${n(it.ap)}원<br><b style="color:var(--danger)">최저 ${n(it.min)}원</b></td><td class="r"><b>${it.rate}%</b><br><span class="muted">유찰 ${it.fail}회</span></td><td>${it.date}<br>${it.time} <span class="dday">D-${it.dd}</span></td><td><div class="hrow">${it.paths.map(c=>code(c)).join('')||'<span class="muted">—</span>'}</div></td><td><div class="hrow" style="flex-wrap:nowrap">${starBtn(it.id)}${cmpBtn(it.id)}</div></td></tr>`).join('')}</tbody></table></div>`;
const gate = (title, lead, feats) => `<div class="wrap page"><div class="gate"><small>MEMBERS ONLY · 회원 전용</small><h1>${title}</h1><p class="sub">${lead}</p>
  <div class="feats">${feats.map(f=>`<div><b>${f[0]}</b><span>${f[1]}</span></div>`).join('')}</div>
  <div class="hrow"><a class="btn p lg" href="#login" data-act="loginback">로그인하고 계속 보기</a><a class="btn lg" href="#signup">회원가입</a></div>
  <p class="muted" style="font-size:12.5px">ExitWise 계정이 있으면 같은 이메일 · 비밀번호로 바로 로그인할 수 있습니다.</p></div></div>`;
const memberJoin = isItem => `<div class="wrap page"><div class="gate"><small>ONE-CLICK JOIN · 한 번 클릭 가입</small><h1>${isItem?'바로옥션 가입 한 번이면 바로 열립니다':'바로옥션 가입 뒤에 쓸 수 있는 기능입니다'}</h1>
  <p class="sub">지금 로그인한 ExitWise 계정을 그대로 씁니다. 따로 적을 것은 없고, 아래 한 가지만 확인하면 ${isItem?'이 물건 상세가':'이 화면이'} 바로 열립니다.</p>
  <label class="chk" style="justify-content:center"><input type="checkbox" class="joinChk"> <span><b>[필수]</b> 바로옥션 <a href="#terms" style="color:var(--primary)">이용약관</a> · <a href="#privacy" style="color:var(--primary)">개인정보처리방침</a>에 동의하며, 만 19세 이상입니다.</span></label>
  <div class="hrow" style="justify-content:center"><button class="btn p lg" data-act="join" disabled>${isItem?'가입하고 바로 보기 →':'가입하고 계속 →'}</button></div>
  <p class="muted" style="font-size:12.5px">동의 기록은 바로옥션이 ExitWise 와 따로 남깁니다. 목록 둘러보기는 가입하지 않아도 계속할 수 있습니다.</p></div></div>`;
const joinGate = from => modal('바로옥션 가입', `<p>${from==='save'?'<b>저장하려면 바로옥션 가입이 필요합니다.</b> ':''}ExitWise 계정 그대로 쓰고, 따로 적을 것은 없습니다. 아래 한 가지만 확인하면 가입이 끝납니다.</p>
  <label class="chk" style="margin-top:12px"><input type="checkbox" class="joinChk"> <span><b>[필수]</b> 바로옥션 <a href="#terms" style="color:var(--primary)">이용약관</a> · <a href="#privacy" style="color:var(--primary)">개인정보처리방침</a>에 동의하며, 만 19세 이상입니다.</span></label>
  <p class="muted" style="font-size:12.5px;margin-top:8px">동의 기록은 바로옥션이 ExitWise 와 따로 남깁니다. 가입하지 않아도 물건 둘러보기는 계속할 수 있습니다.</p>`, `<button class="btn" data-act="close">나중에</button><button class="btn p" data-act="join" disabled>가입하고 계속</button>`);
const DEFAULT_GATE = ['로그인한 회원만 쓸 수 있는 기능입니다','이 화면은 계정에 저장되는 기능이라 로그인이 필요합니다. 로그인하시면 지금 이 화면으로 바로 돌아옵니다.',[['관심 · 알림','물건을 담아 두면 변동을 매일 아침 알려 드립니다'],['고객 의뢰 · 검토표','여러 물건을 한 장에 비교하고 인쇄합니다'],['출구 경로 · 판정 추적','판정한 물건이 그 뒤 어떻게 됐는지 이어 봅니다']]];

/* 토스트 · 모달 */
const toast = (msg, act) => { const t=document.createElement('div'); t.className='toast'; t.innerHTML=esc(msg)+(act?` <a href="${act[1]}">${esc(act[0])}</a>`:''); document.getElementById('toasts').append(t); setTimeout(()=>t.remove(), 3200); };
const modal = (title, body, foot='', wide) => { closeModal(); const s=document.createElement('div'); s.className='scrim'; s.id='scrim'; s.innerHTML=`<div class="modal ${wide?'wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-h"><h3>${title}</h3><button class="ic-btn" data-act="close" aria-label="닫기">${ic('x')}</button></div><div class="modal-b">${body}</div>${foot?`<div class="modal-f">${foot}</div>`:''}</div>`; document.body.append(s); s.querySelector('button,input,select,a')?.focus(); };
const closeModal = () => document.getElementById('scrim')?.remove();

/* 인쇄 · PDF 미리보기 (목업에서는 브라우저 인쇄창 대신 화면 안 미리보기) */
const printPreview = (title, html) => modal(title+' — 인쇄 미리보기', `<div class="paper">${html}</div>`, `<span class="muted" style="font-size:12px;margin-right:auto">실서비스는 브라우저 인쇄창(window.print)을 엽니다 · A4 · PDF 로 저장</span><button class="btn" data-act="close">닫기</button><button class="btn p" data-act="close" onclick="UI.toast('인쇄 · PDF 저장 — 실서비스에서는 인쇄창이 열립니다')">${ic('print')} 인쇄 · PDF 저장</button>`, true);
const download = (name, text, type='text/csv') => { try { const b=new Blob(['\ufeff'+text],{type}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.append(a); a.click(); a.remove(); toast(name+' 을 받았습니다'); } catch(e) { toast('이 미리보기 창에서는 파일을 받을 수 없습니다'); } };
const today = '2026-12-18';
/* ── 렌더 ── */
let returnTo = 'today';
const render = () => {
  const {name, arg} = parse();
  const pg = R.pages[name] || R.pages.notfound;
  R.cur = name;
  document.getElementById('hd').innerHTML = header();
  document.getElementById('gnb').innerHTML = gnb(pg.nav || (GNB.find(g=>g.routes?.includes(name))||GNB.find(g=>g.k===name))?.k);
  document.getElementById('ft').innerHTML = footer();
  const main = document.getElementById('main');
  main.onclick = main.onchange = main.oninput = main.onsubmit = null;
  window.onscroll = null;
  const blocked = pg.auth && (!S.logged || !S.joined);
  if (pg.auth && !S.logged) { returnTo = location.hash.slice(1); const g=pg.gate||DEFAULT_GATE; main.innerHTML = gate(g[0],g[1],g[2]); }
  else if (blocked) main.innerHTML = memberJoin(pg.isItem);
  else main.innerHTML = pg.render(arg) ;
  document.title = (pg.title ? (typeof pg.title==='function'?pg.title(arg):pg.title)+' · ' : '') + '바로옥션';
  if (!blocked) pg.after?.(main, arg);
  S.q = {};
  window.scrollTo(0,0);
  document.querySelectorAll('.mk-route').forEach(a=>a.classList.toggle('on', a.getAttribute('href')==='#'+name));
};
const rerender = () => { const y=scrollY; render(); scrollTo(0,y); };

/* ── 헤더 검색 자동완성 ── */
const RECENT = ['2023타경10565','수원 권선구 근린상가','농지 3회 유찰'];
const sugHtml = q => {
  if (!q) return `<h5>최근 검색</h5>${RECENT.map(r=>`<button type="button" data-sq="${esc(r)}">${ic('clock')} ${esc(r)}</button>`).join('')}<h5>이렇게 찾을 수 있어요</h5><button type="button" data-sq="2026타경">${ic('gavel')} 사건번호 <em>2026타경51405</em></button><button type="button" data-sq="2026-09606">${ic('flag')} 온비드 물건관리번호 <em>2026-09606-002</em></button><button type="button" data-sq="평택 아파트">${ic('pin')} 지역 · 단지명 <em>평택 아파트</em></button><button type="button" data-sq="3억 이하">${ic('coin')} 가격 <em>3억 이하</em></button>`;
  const hit = D.items.filter(i=>(i.no+i.addr+i.type).includes(q)).slice(0,6);
  return `<h5>물건 ${hit.length}건</h5>${hit.map(i=>`<a href="${detailHref(i)}">${srcTag(i)} <b>${i.no}</b> <span class="muted" style="overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc(i.addr)}</span></a>`).join('')||'<p class="muted" style="padding:8px">일치하는 물건이 없습니다 — 종합검색에서 조건으로 찾아보세요.</p>'}<button type="button" data-sq-all="${esc(q)}">${ic('search')} 「${esc(q)}」 종합검색 결과 모두 보기</button>`;
};

/* ── 이벤트 위임 ── */
const closePops = except => { ['allMenu','meMenu','morePop','mega','hsSug'].forEach(id=>{ if(id!==except){ const e=document.getElementById(id); if(e) e.hidden=true; }}); document.querySelectorAll('[aria-expanded=true]').forEach(b=>{ if(!except||!b.matches(`[data-mega="${except}"]`)) b.setAttribute('aria-expanded','false'); }); };
document.addEventListener('click', e => {
  const t = e.target;
  const g = t.closest('[data-go]');
  if (g) { e.preventDefault(); closePops(); const q={}; (g.dataset.q||'').split('&').filter(Boolean).forEach(kv=>{const [k,v]=kv.split('=');q[k]=v;}); R.go(g.dataset.go,q); return; }
  const mg = t.closest('[data-mega]');
  if (mg) { const k=mg.dataset.mega, m=document.getElementById('mega'), open=mg.getAttribute('aria-expanded')==='true'; closePops(); if(!open){ m.innerHTML=megas[k](); m.hidden=false; mg.setAttribute('aria-expanded','true'); } return; }
  if (t.closest('#moreBtn')) { const p=document.getElementById('morePop'), o=p.hidden; closePops(); p.hidden=!o; t.closest('#moreBtn').setAttribute('aria-expanded',String(o)); return; }
  if (t.closest('#allMenuBtn')) { const p=document.getElementById('allMenu'), o=p.hidden; closePops(); p.hidden=!o; return; }
  if (t.closest('#meBtn')) { const p=document.getElementById('meMenu'), o=p.hidden; closePops(); p.hidden=!o; return; }
  const sq = t.closest('[data-sq]');
  if (sq) { const i=document.getElementById('hsq'); i.value=sq.dataset.sq; document.getElementById('hsSug').innerHTML=sugHtml(i.value); i.focus(); return; }
  const sa = t.closest('[data-sq-all]');
  if (sa) { closePops(); R.go('search',{kw:sa.dataset.sqAll}); return; }
  const st = t.closest('[data-star]');
  if (st) { e.preventDefault(); const id=st.dataset.star; if(!S.logged){ toast('관심에 담으려면 로그인하세요',['로그인','#login']); return; } if(!S.joined){ joinGate('save'); return; } if(!S.watch[id] && Object.keys(S.watch).length>=50){ toast('관심 물건은 50건까지 담을 수 있습니다 — 회수 단계 물건을 빼 주세요'); return; } if(S.watch[id]){ delete S.watch[id]; toast('관심에서 뺐습니다'); } else { S.watch[id]={stage:0,memo:'',at:'오늘'}; toast('관심에 담았습니다 — 「검토」 단계',['관심 보기','#watch']); } save(); rerender(); return; }
  const cb = t.closest('[data-cmp]');
  if (cb) { e.preventDefault(); const id=cb.dataset.cmp; if(S.cmp.includes(id)){ S.cmp=S.cmp.filter(x=>x!==id); toast('비교에서 뺐습니다'); } else if(S.cmp.length>=5){ toast('비교는 5개까지 — 하나를 빼고 담으세요',['비교 보기','#compare']); return; } else { S.cmp.push(id); toast(`비교에 담았습니다 (${S.cmp.length}/5)`,['비교 보기','#compare']); } save(); rerender(); return; }
  const a = t.closest('[data-act]');
  if (a) {
    const k=a.dataset.act;
    if (k==='close') { closeModal(); return; }
    if (k==='logout') { S.logged=false; save(); toast('로그아웃했습니다'); location.hash='today'; render(); return; }
    if (k==='join') { S.joined=true; save(); closeModal(); toast('가입했습니다 — 관심 물건 · 의뢰서 · 알림을 저장할 수 있습니다'); rerender(); return; }
    if (k==='login') { e.preventDefault(); S.logged=true; save(); if(!S.joined) setTimeout(()=>joinGate('first'),300); toast(`${D.user.name} 님, 다시 오셨네요`); location.hash = returnTo && returnTo!=='login' ? returnTo : 'today'; render(); return; }
    if (k==='present') { document.body.classList.toggle('present'); closePops(); toast(document.body.classList.contains('present')?'발표 모드 — 머리글 · 메뉴를 숨겼습니다 (Esc 로 끝내기)':'발표 모드를 끝냈습니다'); return; }
    if (k==='noti') { R.pages.today.noti?.(); return; }
    if (k==='mk-login') { if(!S.logged){S.logged=true;S.joined=false;} else if(!S.joined){S.joined=true;} else {S.logged=false;} save(); render(); mkbar(); return; }
    if (k==='mk-map') { const p=document.getElementById('mkPanel'); p.hidden=!p.hidden; return; }
    if (k==='mk-theme') { S.theme = S.theme==='dark'?'light':S.theme==='light'?'':'dark'; save(); applyTheme(); mkbar(); return; }
  }
  if (!t.closest('.pop,.mega,.more-pop,.sug,.hsearch')) closePops();
  if (t.id==='scrim') closeModal();
});
document.addEventListener('keydown', e => {
  if (e.key==='Escape') { closePops(); closeModal(); document.body.classList.remove('present'); }
  if (e.key==='/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); document.getElementById('hsq')?.focus(); }
});
document.addEventListener('change', e => { if (e.target.classList?.contains('joinChk')) { const box=e.target.closest('.gate,.modal'); box.querySelector('[data-act=join]').disabled=!e.target.checked; } });
document.addEventListener('focusin', e => { if (e.target.id==='hsq') { const s=document.getElementById('hsSug'); s.innerHTML=sugHtml(e.target.value); s.hidden=false; } });
document.addEventListener('input', e => { if (e.target.id==='hsq') { document.getElementById('hsSug').innerHTML=sugHtml(e.target.value.trim()); } });
document.addEventListener('submit', e => { if (e.target.id==='hsForm') { e.preventDefault(); closePops(); R.go('search',{kw:document.getElementById('hsq').value.trim()}); } });
window.addEventListener('hashchange', render);

/* ── 목업 도구 막대 ── */
const applyTheme = () => { if (S.theme) document.documentElement.dataset.theme=S.theme; else delete document.documentElement.dataset.theme; };
const mkbar = () => {
  document.getElementById('mk').innerHTML = `<b>목업</b><span class="t" style="opacity:.8">라이브 메뉴 · 기능 전부</span>
   <button data-act="mk-login" class="${S.logged&&S.joined?'on':''}" title="누를 때마다 로그인 전 → ExitWise 계정 · 가입 전 → 회원으로 바뀝니다">${!S.logged?'로그인 전 화면':!S.joined?'ExitWise 계정 · 가입 전':'로그인 후 화면 (회원)'}</button>
   <button data-act="mk-map" aria-controls="mkPanel">화면 목록 ${Object.keys(R.pages).length-2}</button>
   <button data-act="mk-theme" title="테마">${S.theme==='dark'?'다크':S.theme==='light'?'라이트':'시스템'}</button>`;
};
const mkPanel = () => { const grp={}; Object.entries(R.pages).forEach(([k,p])=>{ if(!p.group) return; (grp[p.group]=grp[p.group]||[]).push([k,p]); });
  document.getElementById('mkPanel').innerHTML = `<div class="hrow" style="margin-bottom:8px"><h3 style="margin:0">화면 목록 — 라이브 라우트 전부</h3><span class="spacer"></span><a class="btn sm" href="#coverage">대조표 보기</a></div>
  <p class="muted" style="font-size:12px;margin-bottom:12px"><i class="tag g">라이브</i> 라이브 사이트에 있는 화면 · <i class="tag b">회원</i> 로그인 후 화면 · <i class="tag y">보완</i> 메뉴는 있었지만 화면이 흩어져 있던 것을 이번에 묶은 화면</p>
  <div class="cols">${Object.entries(grp).map(([g,l])=>`<div><h5>${g}</h5>${l.map(([k,p])=>`<a class="mk-route" href="#${k}${p.param?'-'+p.param:''}">${p.auth?'<i class="lk">회원</i>':'<i>라이브</i>'}${p.added?'<i class="nw">보완</i>':''} ${typeof p.title==='function'?p.title(p.param):p.title}</a>`).join('')}</div>`).join('')}</div>`; };

window.UI = {ic,memberJoin,joinGate,printPreview,download,today,avatar,esc,n,won,code,srcTag,starBtn,cmpBtn,icard,itable,gate,toast,modal,closeModal,item,pathOf,gcls,detailHref,render,rerender,save,go:(r,q)=>R.go(r,q),mkPanel};
window.addEventListener('DOMContentLoaded', () => { applyTheme(); mkbar(); mkPanel(); render(); });
}
