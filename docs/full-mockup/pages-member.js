/* 마이페이지(/account/*) · 로그인 · 회원가입 · 비밀번호 찾기 · 새 비밀번호 */
{
const {ic,esc,n,toast,modal,closeModal} = UI;
const LS = (k,d) => { try{ const v=localStorage.getItem('baro-mk-'+k); return v?JSON.parse(v):d; }catch(e){ return d; } };
const SS = (k,v) => { try{ localStorage.setItem('baro-mk-'+k, JSON.stringify(v)); }catch(e){} };

const TABS = [['account','내 정보','user','로그인 계정은 ExitWise 와 같고, 표시 이름 · 소속 · 회원 유형 · 소식 받기는 바로옥션에서 따로 관리합니다.'],['account-security','로그인 · 보안','shield','비밀번호를 바꾸고, 로그인된 기기를 확인해 끊습니다.'],['account-alerts','알림 설정','bell','관심 물건 · 의뢰서 · 전략 레시피 · 저장한 조건 알림을 종류별로 켜고 끕니다.'],['account-activity','내 활동','list','관심 물건 · 비교함 · 의뢰서 · 판정 추적으로 바로 갑니다.'],['account-prefs','화면 설정','layers','명도비 기본표와 이 브라우저에 남은 기록을 관리합니다.'],['account-leave','약관 · 탈퇴','doc','약관 · 동의 기록을 보고, 회원 탈퇴를 안내합니다.']];
const shell = (k, body) => { const t=TABS.find(x=>x[0]===k); return `<div class="wrap page"><div class="bx-my"><nav class="my-tabs" aria-label="마이페이지">${TABS.map(x=>`<a href="#${x[0]}" class="${x[0]===k?'on':''}" ${x[0]===k?'aria-current="page"':''}>${ic(x[2])}<span><b>${x[1]}</b><small>${x[3]}</small></span></a>`).join('')}<a class="my-www" href="https://www.exitwise.io/settings" target="_blank" rel="noopener">${ic('ext')} ExitWise 계정 설정</a></nav>
  <div class="my-body"><div class="ph" style="margin:0 0 4px"><small class="eyebrow">마이페이지</small><h1>${t[1]}</h1><p>${t[3]}</p></div>${body}</div></div></div>`; };
const sw = (key, on, label) => `<label class="sw-row"><span class="sw"><input type="checkbox" role="switch" data-sw="${key}" ${on?'checked':''} aria-label="${label}"><i></i></span><em>${on?'켜짐':'꺼짐'}</em></label>`;
const msg = (el, sel, text, ok) => { const m=el.querySelector(sel); m.textContent=text; m.dataset.tone=ok?'ok':'no'; };
const mtitle = k => '마이페이지 · '+TABS.find(x=>x[0]===k)[1];
const GATE = ['로그인한 회원만 쓸 수 있는 기능입니다','이 화면은 계정에 저장되는 기능이라 로그인이 필요합니다. 로그인하시면 지금 이 화면으로 바로 돌아옵니다.',UI.DEFAULT_FEATS()];

/* 회원 유형 */
const TRACKS = [['seller','Seller','자산 매각자','건물·토지·법인 자산 매각, 출구전략 수립, AI IM 생성',['개인 건물주','법인·기업','기관·공기업','해외 거주자']],['expert','Expert','전문가 파트너','중개·법률·세무·컨설팅 전문가, 마켓플레이스 입점, 매물 수임',['공인중개사·에이전시*','법무사·변호사*','세무사·회계사*','감정평가사*','금융·투자 자문','출구전략 컨설턴트','NPL·경매 전문가*','자산관리사(PB)','부동산 마케터','글로벌 투자 전문가','ESG 컨설턴트','건축·인테리어·기타']],['investor','Investor','투자자·매수자','매물 탐색, IM 열람, 투자 분석 리포트',['임대수익형','개발·시행','포트폴리오·펀드','해외 투자자']],['explorer','Explorer','탐색자 · 관심자','시장이 궁금하거나 둘러보러 온 분 — 나중에 역할을 추가할 수 있어요',[]]];
const trackPicker = (track, subs, name='track') => { const T=TRACKS.find(t=>t[0]===track); return `<div class="tracks">${TRACKS.map(t=>`<label class="trk ${t[0]===track?'on':''}"><input type="radio" name="${name}" value="${t[0]}" ${t[0]===track?'checked':''} hidden><small>${t[1]}</small><b>${t[2]}</b><span>${t[3]}</span></label>`).join('')}</div>
  ${T&&T[4].length?`<fieldset style="margin-top:12px"><legend>세부 유형 <small class="muted">하나 이상 · 여러 개 골라도 됩니다</small></legend><div class="chips">${T[4].map(s=>{const v=s.replace('*','');return `<label class="chip ${subs.includes(v)?'on':''}"><input type="checkbox" hidden data-sub="${esc(v)}" ${subs.includes(v)?'checked':''}>${v}${s.endsWith('*')?' <small>· 자격 확인</small>':''}</label>`;}).join('')}</div></fieldset>`:''}`; };

/* ── 내 정보 ── */
let prof = LS('profile', {name:D.user.name, org:D.user.org, mkt:false, track:D.user.track, subs:D.user.subs});
let draft = null;
R.page('account', {title:()=>mtitle('account'), group:'마이페이지', auth:true, gate:GATE, nav:'',
  render: () => { draft = draft||JSON.parse(JSON.stringify(prof)); const dirty=JSON.stringify(draft)!==JSON.stringify(prof);
    return shell('account', `<div class="card"><div class="card-h"><h3>계정</h3></div><div class="card-b"><dl class="kv kv-l acct"><dt>이메일</dt><dd>${D.user.email}</dd><dt>계정 만든 날</dt><dd>${D.user.joined}</dd><dt>로그인 방법</dt><dd>${D.user.login}</dd></dl><p class="hint">로그인 계정(이메일 · 비밀번호)은 ExitWise 와 같습니다. 이메일 주소 바꾸기는 ExitWise 설정에서 합니다(인증 메일 확인 필요).</p></div></div>
    <div class="sep"><b>바로옥션 회원 정보는 ExitWise 와 따로 관리합니다.</b> 여기서 정하는 표시 이름 · 소속 · 회원 유형 · 소식 받기는 바로옥션에만 저장되고, ExitWise 회원 정보는 바뀌지 않습니다.</div>
    <form id="profForm" class="stack"><div class="card"><div class="card-h"><h3>기본 정보</h3></div><div class="card-b stack"><div class="grid2"><label class="fld"><span>표시 이름</span><input class="inp" name="name" maxlength="40" value="${esc(draft.name)}" placeholder="화면에 보일 이름"></label><label class="fld"><span>소속 <small class="muted">선택</small></span><input class="inp" name="org" maxlength="60" value="${esc(draft.org)}" placeholder="회사 · 사무소 이름"></label></div>
     <label class="chk"><input type="checkbox" name="mkt" ${draft.mkt?'checked':''}> <span>새 기능 · 이벤트 소식 받기 <small class="muted">선택 · 언제든 끌 수 있습니다</small></span></label></div></div>
     <div class="card"><div class="card-h"><h3>회원 유형</h3></div><div class="card-b">${trackPicker(draft.track, draft.subs)}</div></div>
     <div class="hrow"><span class="msg" id="pMsg" role="status"></span><span class="spacer"></span><button class="btn p" ${dirty?'':'disabled'}>${ic('check')} 저장</button></div></form>`); },
  after: el => { const f=el.querySelector('#profForm');
    f.oninput = () => { draft.name=f.name.value; draft.org=f.org.value; draft.mkt=f.mkt.checked; f.querySelector('.btn.p').disabled=JSON.stringify(draft)===JSON.stringify(prof); };
    f.onchange = e => { const t=e.target; if(t.name==='track'){ draft.track=t.value; draft.subs=t.value===prof.track?[...prof.subs]:[]; UI.rerender(); } else if(t.dataset.sub){ draft.subs=t.checked?[...draft.subs,t.dataset.sub]:draft.subs.filter(s=>s!==t.dataset.sub); UI.rerender(); } };
    f.onsubmit = e => { e.preventDefault(); if(draft.track!=='explorer'&&!draft.subs.length){ msg(el,'#pMsg','세부 유형을 하나 이상 골라 주세요.',false); return; } prof=JSON.parse(JSON.stringify(draft)); SS('profile',prof); D.user.name=prof.name||D.user.name; msg(el,'#pMsg','저장했습니다. 바로옥션 회원 정보에만 저장되며 ExitWise 정보는 바뀌지 않습니다.',true); f.querySelector('.btn.p').disabled=true; }; }
});

/* ── 로그인 · 보안 ── */
let sessions = [{d:'컴퓨터 · Chrome · macOS',w:'서울 · 마지막 활동 12. 18. 오후 03:20',me:true},{d:'휴대폰 · Safari · iOS',w:'부산 · 마지막 활동 12. 17. 오후 09:41'},{d:'태블릿 · Chrome · Android',w:'서울 · 마지막 활동 12. 12. 오전 11:05'}];
let confirmAll = false;
R.page('account-security', {title:()=>mtitle('account-security'), group:'마이페이지', auth:true, gate:GATE,
  render: () => shell('account-security', `<form class="card" id="pwForm"><div class="card-h"><h3>비밀번호 바꾸기</h3></div><div class="card-b stack" style="max-width:520px">
    <label class="fld"><span>현재 비밀번호</span><input class="inp" type="password" name="cur" required autocomplete="current-password"></label>
    <label class="fld"><span>새 비밀번호 <small class="muted">8자 이상</small></span><input class="inp" type="password" name="nw" maxlength="128" autocomplete="new-password"></label>
    <label class="fld"><span>새 비밀번호 확인</span><input class="inp" type="password" name="nw2" maxlength="128" autocomplete="new-password"></label>
    <p class="hint">카카오 · 네이버 · 구글로만 가입했다면 현재 비밀번호가 없습니다 — 로그인 화면의 「비밀번호 찾기」로 먼저 만드세요.</p>
    <div class="hrow"><button class="btn p">${ic('shield')} 비밀번호 바꾸기</button><span class="msg" id="pwMsg" role="status"></span></div></div></form>
   <div class="card" style="max-width:640px"><div class="card-b stack"><small class="eyebrow">계정 · 세션 관리</small><h3 style="font-size:18px">로그인된 기기</h3><p class="sub" style="font-size:13px">ExitWise 와 바로옥션 로그인이 한 목록에 나옵니다. 동시에 3곳까지 로그인할 수 있고, 넘으면 가장 오래된 로그인이 끝납니다.</p>
    ${sessions.length?`<ul class="sess">${sessions.map((s,i)=>`<li><div><b>${s.d}</b><small>${s.w}</small></div>${s.me?'<span class="tag g">지금 이 기기</span>':`<button class="btn sm ghost" style="color:var(--danger)" data-kill="${i}">종료</button>`}</li>`).join('')}</ul>`:'<p class="muted">로그인된 기기 기록이 없습니다.</p>'}
    <span class="msg" id="sMsg" role="status"></span>
    <h4 class="h4">최근 기록</h4><ul class="audit">${[['로그인','12. 18. 오후 03:20'],['평소와 다른 로그인','12. 16. 오전 02:11'],['로그인 실패','12. 16. 오전 02:10'],['동시 로그인 초과 · 종료','12. 15. 오후 06:02'],['로그아웃 · 종료','12. 14. 오전 10:00']].map(a=>`<li><span class="${a[0].includes('다른')||a[0].includes('실패')?'warn':''}">${a[0]}</span><small>${a[1]}</small></li>`).join('')}</ul>
    ${confirmAll?`<div class="confirm"><p style="color:var(--danger);font-weight:700">이 기기를 뺀 모든 브라우저와 BenchWise 설치 앱 연결을 끊습니다.</p><div class="hrow"><button class="btn ghost" data-allno>취소</button><button class="btn p" data-allyes>모두 로그아웃</button></div></div>`:`<button class="btn ghost" data-all style="width:100%">모든 기기 로그아웃</button>`}
    <a href="#today" class="muted" style="font-size:12.5px">바로옥션으로 돌아가기</a></div></div>
   <p class="hint">2단계 인증과 소셜 계정 연결 · 해제는 ExitWise 설정에서 합니다 — 지금 연결된 로그인 방법은 「내 정보」에 보입니다.</p>`),
  after: el => { const f=el.querySelector('#pwForm');
    f.onsubmit=e=>{ e.preventDefault(); if(f.nw.value.length<8) return msg(el,'#pwMsg','새 비밀번호는 8자 이상이어야 합니다.',false); if(f.nw.value!==f.nw2.value) return msg(el,'#pwMsg','새 비밀번호 두 칸이 서로 다릅니다.',false); f.reset(); msg(el,'#pwMsg','비밀번호를 바꿨습니다. 다른 기기는 다음 화면 이동 때 다시 로그인해야 합니다.',true); };
    el.onclick=e=>{ const k=e.target.closest('[data-kill]'); if(k){ sessions.splice(+k.dataset.kill,1); UI.rerender(); toast('선택한 기기에서 로그아웃했습니다.'); }
      if(e.target.closest('[data-all]')){ confirmAll=true; UI.rerender(); } if(e.target.closest('[data-allno]')){ confirmAll=false; UI.rerender(); }
      if(e.target.closest('[data-allyes]')){ const c=sessions.filter(s=>!s.me).length; sessions=sessions.filter(s=>s.me); confirmAll=false; UI.rerender(); toast(`다른 기기 ${c}곳 · BenchWise 1대에서 로그아웃했습니다.`); } }; }
});

/* ── 알림 설정 ── */
const AKINDS = [['price','최저가 변동','관심 물건의 최저가가 내리거나 오를 때'],['date','기일 변경','매각기일 · 입찰 마감이 바뀔 때'],['soon','매각 임박','매각기일이 7일 안으로 들어올 때'],['gone','목록에서 빠짐','취하 · 낙찰 등으로 목록에서 사라질 때'],['match','의뢰서 맞춤 새 물건','고객 의뢰서 조건에 맞는 새 물건이 올라올 때'],['recipe','전략 레시피 새 물건','구독한 레시피에 맞는 새 물건이 올라올 때(꺼도 구독은 그대로)'],['search','저장한 조건 새 물건','종합검색에서 저장한 조건에 맞는 새 물건이 올라올 때(꺼도 조건은 그대로)']];
let mute = LS('mute', []), digest = LS('digest', {on:false,freq:'daily'});
let saved = LS('saved', [{id:1,name:'강남 3구 아파트 5억 이하',sum:'경매 · 서울 강남구 · 서초구 · 송파구 · 아파트 · 최저가 5억 이하 · 유찰 1회 이상',q:'src=court&sido=서울&type=apt&pmax=5',alert:true},{id:2,name:'경기 토지 보상 출구',sum:'경매 · 공매 · 경기 · 출구 보상 · 개발 외 1 · 위험 표지 2개 제외',q:'sido=경기&kind=land&path=comp',alert:false},{id:3,name:'서울 위반건축물 A등급',sum:'시·군·구 선택 서울 마포구 · 등급 A · 유형 다세대 · 위반 무단 증축',q:'',viol:true,alert:true}]);
const saveAll = () => { SS('mute',mute); SS('digest',digest); SS('saved',saved); };
R.page('account-alerts', {title:()=>mtitle('account-alerts'), group:'마이페이지', auth:true, gate:GATE,
  render: () => shell('account-alerts', `<div class="card"><div class="card-h"><h3>관심 · 의뢰서 · 레시피 알림</h3></div><div class="card-b">${AKINDS.map(k=>`<div class="swline"><div><b>${k[1]}</b><small>${k[2]}</small></div>${sw('a:'+k[0], !mute.includes(k[0]), k[1]+' 알림')}</div>`).join('')}
     <span class="msg" id="aMsg" role="status"></span><p class="hint">알림은 「오늘」 화면과 관심 물건 화면에 쌓입니다. 메일로도 받으려면 아래 「메일로 받기」를 켜세요. 꺼 둔 동안에도 관심 물건의 가격 · 기일은 계속 확인합니다.</p></div></div>
   <div class="card"><div class="card-h"><h3>메일로 받기</h3></div><div class="card-b"><div class="swline"><div><b>읽지 않은 알림을 메일 한 통으로</b><small>관심 물건 변동 · 의뢰서 맞춤 · 전략 레시피 새 물건 중 아직 확인하지 않은 것만 담습니다. 새 알림이 없는 날은 보내지 않습니다.</small></div>${sw('digest', digest.on, '알림 메일 받기')}</div>
     ${digest.on?`<fieldset><legend>받는 때</legend><div class="chips">${[['daily','매일 08:10'],['weekly','매주 월요일 08:10']].map(f=>`<button class="chip ${digest.freq===f[0]?'on':''}" data-freq="${f[0]}">${f[1]}</button>`).join('')}</div></fieldset>`:''}
     <p class="hint">메일 발송은 준비 중입니다 — 켜 두면 발송이 시작되는 날부터 받습니다. 메일은 가입한 계정 이메일로 갑니다. 물건 링크는 로그인한 뒤 열립니다. 언제든 여기서 끌 수 있습니다.</p></div></div>
   <div class="card" id="saved"><div class="card-h"><h3>저장한 조건 <span class="muted num" style="font-weight:400">${saved.length}/20</span></h3><a class="more" href="#search">종합검색 ›</a></div>
     ${saved.length?saved.map(s=>`<div class="savedrow"><div style="flex:1;min-width:0"><b>${esc(s.name)}</b><small>${esc(s.sum)||'조건'}</small><div class="hrow" style="gap:12px;margin-top:4px">${s.viol?`<a href="#violations" class="lnk">다시 검색 ›</a><span class="tag y">위반건축물</span>`:`<a href="#search" data-go="search" data-q="${s.q}" class="lnk">다시 검색 ›</a><a href="#clients" data-go="clients" data-q="seed=${encodeURIComponent(s.name)}" class="lnk">고객 의뢰서로 ›</a>`}<button class="lnk" style="color:var(--danger)" data-sdel="${s.id}">지우기</button></div></div>${sw('s:'+s.id, s.alert, s.name+(s.viol?' 새 건물 알림':' 새 물건 알림'))}</div>`).join('')
      :`<div class="empty" style="margin:12px">아직 저장한 조건이 없습니다. <span><a href="#search" style="color:var(--primary)">종합검색</a>에서 조건을 고른 뒤 「이 조건 저장」을 누르세요.</span></div>`}
     <p class="hint" style="padding:0 16px 14px">켜 둔 조건에 맞는 새 물건(최근 36시간에 올라온 물건)이 매일 07:20 「오늘」 화면에 올라옵니다. 조건마다 하루 10건까지, 의뢰서 · 레시피 알림과 합쳐 20건까지 받고 넘친 물건은 다음 날 이어서 올라옵니다. 모든 저장 조건 알림을 잠시 멈추려면 위 「저장한 조건 새 물건」을 끄세요. 위반건축물 조건은 최근 72시간에 수집한 판정 끝난 새 건물을 알리며, 알림에는 주소 · 소유주를 싣지 않고 지자체 · 건물 유형 · 예비 등급만 보입니다.</p></div>
   <div class="card"><div class="card-h"><h3>구독한 전략 레시피</h3><a class="more" href="#recipes">전략 레시피 ›</a></div><div class="card-b">${D.recipes.map(r=>{const on=!!UI.recipeOn()[r.id];return `<div class="swline"><div><b>${r.title}</b><small>${r.thesis}</small></div><button class="btn sm ${on?'on-bell':'ghost'}" data-rcp2="${r.id}" aria-pressed="${on}">${ic('bell')} ${on?'새 물건 알림 켜짐':'새 물건 알림 받기'}</button></div>`;}).join('')}</div></div>`),
  after: el => { if(location.hash.includes('saved')) el.querySelector('#saved')?.scrollIntoView();
    el.onchange = e => { const k=e.target.dataset.sw; if(!k) return; e.target.closest('.sw-row').querySelector('em').textContent=e.target.checked?'켜짐':'꺼짐';
      if(k.startsWith('a:')){ const id=k.slice(2); mute=e.target.checked?mute.filter(x=>x!==id):[...mute,id]; saveAll(); msg(el,'#aMsg','저장했습니다. 다음 점검(매일 07:20)부터 적용됩니다.',true); }
      else if(k==='digest'){ digest.on=e.target.checked; saveAll(); toast('저장했습니다.'); UI.rerender(); }
      else if(k.startsWith('s:')){ saved.find(s=>s.id==k.slice(2)).alert=e.target.checked; saveAll(); toast('저장했습니다.'); } };
    el.onclick = e => { const f=e.target.closest('[data-freq]'); if(f){ digest.freq=f.dataset.freq; saveAll(); toast('저장했습니다.'); UI.rerender(); }
      const d=e.target.closest('[data-sdel]'); if(d){ const s=saved.find(x=>x.id==d.dataset.sdel); modal('조건 지우기',`<p>「${esc(s.name)}」 조건을 지울까요? 이 조건으로 받은 알림도 함께 지워집니다.</p>`,`<button class="btn" data-act="close">취소</button><button class="btn d" id="sdelOk">지우기</button>`); document.getElementById('sdelOk').onclick=()=>{ saved=saved.filter(x=>x!==s); saveAll(); closeModal(); UI.rerender(); toast('조건을 지웠습니다'); }; }
      const r=e.target.closest('[data-rcp2]'); if(r){ UI.setRecipe(r.dataset.rcp2, !UI.recipeOn()[r.dataset.rcp2]); UI.rerender(); } }; }
});
UI.saved = () => saved; UI.addSaved = s => { if(saved.length>=20) return false; saved.push({id:Date.now(),alert:true,...s}); saveAll(); return true; };

/* ── 내 활동 ── */
R.page('account-activity', {title:()=>mtitle('account-activity'), group:'마이페이지', auth:true, gate:GATE,
  render: () => shell('account-activity', `<div class="tiles">${[['관심 물건','#watch','star',Object.keys(S.watch).length,'담아 둔 물건 · 단계 · 변동 알림'],['비교함','#compare','cols',S.cmp.length,'나란히 놓고 보는 물건'],['고객 의뢰서','#clients','users','','고객 조건 · 맞춤 새 물건'],['일괄 검토표','#review','list','','여러 물건을 한 표로'],['판정 추적','#track','trend','','판정한 물건의 그 뒤'],['전략 레시피','#recipes','sparkle','','찾는 법 · 새 물건 알림 구독']].map(t=>`<a class="tile" href="${t[1]}"><span class="ti">${ic(t[2])}</span><b>${t[0]}</b>${t[3]!==''?`<em class="num">${t[3]}</em>`:''}<small>${t[4]}</small></a>`).join('')}</div>
   <div class="hrow"><a class="btn ghost" href="#watch">${ic('bell')} 읽지 않은 알림 5건</a>${S.last&&UI.item(S.last)?`<a class="btn ghost" href="${UI.detailHref(UI.item(S.last))}">${ic('clock')} 마지막으로 본 물건 다시 열기</a>`:''}</div>`)
});

/* ── 화면 설정 ── */
R.page('account-prefs', {title:()=>mtitle('account-prefs'), group:'마이페이지', auth:true, gate:GATE,
  render: () => shell('account-prefs', `${UI.evictEditor(true)}
   <div class="card"><div class="card-h"><h3>이 브라우저에 남은 기록</h3></div><div class="card-b">${[['last','최근 본 물건','상단 「최근 본 물건」이 여는 마지막 물건',!!S.last],['cmp','비교함','비교하려고 담아 둔 물건(최대 5개)',S.cmp.length>0],['present','발표 모드 기억','다음에 열 때 발표 모드로 시작할지 · 물건 상세 안내 띠 감춤 포함',LS('present-why',false)]].map(r=>`<div class="swline"><div><b>${r[1]}</b><small>${r[2]}</small></div><button class="btn sm ghost" data-clear="${r[0]}" ${r[3]?'':'disabled'}>${r[3]?'지우기':'없음'}</button></div>`).join('')}
    <p class="hint">관심 물건 · 의뢰서 · 알림은 계정에 저장돼 있어 여기서 지워지지 않습니다.</p></div></div>
   <p class="hint">테마(라이트 · 다크)는 운영체제 설정을 따릅니다 — 목업에서는 왼쪽 아래 목업 도구로 바꿔 볼 수 있습니다.</p>`),
  after: el => { UI.bindEvict(el); el.onclick=e=>{ const c=e.target.closest('[data-clear]'); if(!c) return; const k=c.dataset.clear, lab={last:'최근 본 물건',cmp:'비교함',present:'발표 모드 기억'}[k];
    if(k==='last') S.last=''; if(k==='cmp') S.cmp=[]; if(k==='present'){ SS('present-why',false); document.body.classList.remove('present'); } UI.save(); UI.rerender(); toast(`${lab}을(를) 지웠습니다.`); }; }
});

/* ── 약관 · 탈퇴 ── */
R.page('account-leave', {title:()=>mtitle('account-leave'), group:'마이페이지', auth:true, gate:GATE,
  render: () => shell('account-leave', `<div class="card"><div class="card-h"><h3>바로옥션 동의 기록</h3></div><div class="card-b">${S.joined?`<dl class="kv kv-l acct"><dt>이용약관</dt><dd>2026년 12월 12일 판</dd><dt>개인정보처리방침</dt><dd>2026년 12월 11일 판</dd><dt>연령 확인</dt><dd>만 19세 이상 확인</dd><dt>동의한 날</dt><dd>2026년 12월 13일</dd><dt>가입한 곳</dt><dd>바로옥션 가입 창(ExitWise 계정)</dd></dl>`
     :`<p class="note">아직 바로옥션 가입 전입니다(ExitWise 계정). 이용약관 · 개인정보처리방침 동의와 만 19세 확인을 한 번 하면 가입이 끝나고, 관심 물건 · 의뢰서 · 알림 설정을 저장할 수 있습니다.</p><button class="btn p" data-joinopen style="margin-top:10px">바로옥션 가입하기</button>`}
     <p class="hint">ExitWise 약관 동의 기록은 ExitWise 설정에서 따로 관리합니다.</p></div></div>
   <div class="card leave"><div class="card-h"><h3>회원 탈퇴</h3></div><div class="card-b"><ol class="olist" style="font-size:13.5px"><li>바로옥션은 ExitWise 계정을 그대로 쓰므로, 계정을 지우려면 ExitWise 계정 탈퇴를 합니다.</li><li>같은 계정을 쓰므로 탈퇴하면 ExitWise 와 그 연결 서비스도 함께 이용할 수 없게 됩니다.</li><li>탈퇴 후 30일 이내에 바로옥션 회원 정보와 서비스 데이터(관심 물건 · 의뢰서 · 알림 설정)도 함께 파기됩니다.</li><li>바로옥션 이용만 그만두고 싶다면 문의 메일(wise@exitwise.io)로 요청해 주세요.</li></ol>
     <div class="hrow" style="margin-top:12px"><a class="btn d" href="https://www.exitwise.io/settings" target="_blank" rel="noopener">ExitWise 에서 탈퇴하기 ↗</a><a class="btn" href="mailto:wise@exitwise.io?subject=%EB%B0%94%EB%A1%9C%EC%98%A5%EC%85%98%20%EC%9D%B4%EC%9A%A9%20%EC%A4%91%EB%8B%A8">이용 중단 문의 메일</a><span class="spacer"></span><a href="#terms" class="lnk">이용약관</a><a href="#privacy" class="lnk">개인정보처리방침</a><a href="#refund" class="lnk">환불정책</a></div></div></div>`),
  after: el => { el.querySelector('[data-joinopen]')?.addEventListener('click',()=>UI.joinGate('mypage')); }
});

/* ══ 공개 인증 화면 ══ */
const cover = () => `<div class="auth-cover"><div class="ac-bg" aria-hidden="true"></div><div class="ac-in"><b class="ac-logo">바로옥션 <small>BARO AUCTION</small></b><h1>궁금한 땅이 있다면,<br><em>바로옥션</em>에 물어보세요.</h1><p>필지 · 용도지역 · 규제와 공공데이터로 출구 경로를 고르고 세후 수익과 검토 문서(IM)까지 이어 줍니다.</p><div class="chips">${['필지 판독','출구 경로','세후 수익','IM 인계'].map(c=>`<span class="chip">${c}</span>`).join('')}</div>
  <div class="ac-dots" role="tablist">${['도심과 강변','도시 외곽 필지','산업단지 · 물류','재개발 구역'].map((d,i)=>`<button aria-label="배경 사진 ${i+1} · ${d}" class="${i?'':'on'}"></button>`).join('')}</div><small class="muted2">운영 (주)바로세움터 · 기술 제공 (주)엔비트코리아</small></div></div>`;
const authWrap = card => `<div class="auth"><div class="auth-g">${cover()}<div class="auth-card">${card}</div></div></div>`;
const social = verb => `<div class="or"><span>${verb==='시작'?'또는 소셜 계정으로 바로 시작':'또는'}</span></div><button class="btn soc g" data-soc="Google">${ic('user')} Google로 ${verb==='시작'?'계속':'로그인'}</button><div class="grid2" style="gap:8px"><button class="btn soc k" data-soc="카카오">카카오</button><button class="btn soc n" data-soc="네이버">네이버</button></div>`;
let fails = 0;
R.page('login', {title:'로그인', group:'로그인 · 가입',
  render: () => authWrap(`<small class="step">로그인</small><h2>바로옥션에 로그인</h2><p class="sub">ExitWise 계정과 같은 이메일 · 비밀번호입니다.</p>
   <a class="sso" href="#" data-act="login"><small>www.exitwise.io 에 로그인해 있다면</small><b>ExitWise 로그인으로 계속 ${ic('arrow')}</b></a>
   <form class="stack" id="loginForm" novalidate><label class="fld"><span>이메일</span><input class="inp" name="email" type="email" autocomplete="email" value="${LS('saved-email','')}"></label>
    <label class="fld"><span class="hrow" style="justify-content:space-between">비밀번호 <a href="#forgot" class="lnk">비밀번호 찾기</a></span><span class="pw"><input class="inp" name="pw" type="password" autocomplete="current-password"><button type="button" class="pwt" data-pwt>보기</button></span></label>
    <label class="chk"><input type="checkbox" name="save" ${LS('saved-email','')?'checked':''}> 이메일 저장</label>
    <p class="msg" id="lMsg" role="alert"></p><button class="btn p lg" id="lBtn" ${fails>=5?'disabled':''}>로그인</button></form>
   ${social('로그인')}<p class="foot">아직 계정이 없나요? <a href="#signup" class="lnk">회원가입</a></p>
   <p class="muted" style="font-size:11.5px;margin-top:8px">목업: 아무 이메일 · 8자 이상 비밀번호로 로그인됩니다. 비밀번호 「wrong」 은 실패를 재현합니다(5번이면 30분 잠금).</p>`),
  after: el => { const f=el.querySelector('#loginForm');
    f.onsubmit=e=>{ e.preventDefault(); const em=f.email.value.trim(), pw=f.pw.value;
      if(!em) return msg(el,'#lMsg','이메일을 입력해 주세요.'); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return msg(el,'#lMsg','이메일 형식이 맞지 않아요.'); if(!pw) return msg(el,'#lMsg','비밀번호를 입력해 주세요.');
      if(pw==='wrong'){ fails++; if(fails>=5){ el.querySelector('#lBtn').disabled=true; return msg(el,'#lMsg','로그인 시도 횟수를 초과했습니다. 30분 후 다시 시도하거나 소셜 로그인을 이용해주세요.'); } return msg(el,'#lMsg',`이메일 또는 비밀번호가 맞지 않아요. (${fails}/5)`); }
      SS('saved-email', f.save.checked?em:''); const b=el.querySelector('#lBtn'); b.textContent='확인하는 중…'; setTimeout(()=>{ b.textContent='로그인하는 중…'; setTimeout(()=>{ const a=document.createElement('a'); a.dataset.act='login'; document.body.append(a); a.click(); a.remove(); },350); },350); };
    el.onclick=e=>{ const p=e.target.closest('[data-pwt]'); if(p){ const i=p.previousElementSibling; i.type=i.type==='password'?'text':'password'; p.textContent=i.type==='password'?'보기':'숨기기'; }
      const s=e.target.closest('[data-soc]'); if(s){ toast(`${s.dataset.soc} 계정 확인이 끝났습니다 — 가입 마무리`); signup.social=s.dataset.soc; signup.step=1; location.hash='signup'; } }; }
});

/* 회원가입 3단계 */
const signup = {step:1, track:'', subs:[], acc:{name:'',org:'',tel:'',email:'',pw:'',pw2:''}, agree:[false,false,false,false], social:''};
const strength = pw => { let s=0; if(pw.length>=8) s++; if(/[A-Za-z]/.test(pw)&&/\d/.test(pw)) s++; if(/[^A-Za-z0-9]/.test(pw)) s++; if(pw.length>=12) s++; return s; };
R.page('signup', {title:'회원가입', group:'로그인 · 가입',
  render: () => { const g=signup, total=g.social?2:3, lab=['회원 유형','계정 정보','약관 동의'];
    if(g.step===4) return authWrap(`<small class="step">회원가입 · 이메일 인증</small><div class="env">${ic('mail')}</div><h2>인증 메일을 보냈습니다</h2><p class="sub"><b>${esc(g.acc.email)}</b> 받은 편지함의 링크를 누르면 가입이 끝납니다. 메일이 보이지 않으면 스팸함도 확인해 주세요.</p>
      <ol class="olist"><li>noreply@exitwise.io 에서 온 「이메일 인증」 메일을 엽니다.</li><li>이 브라우저에서 링크를 누르면 바로 로그인됩니다.</li><li>다른 기기에서 열면 인증만 끝나요 — 그다음 로그인 한 번이면 됩니다.</li></ol>
      <div class="stack" style="margin-top:14px"><button class="btn ghost" data-resend>인증 메일 다시 보내기</button><button class="btn ghost" data-fix>이메일 주소 고치기</button><a class="btn p" href="#login">로그인 화면으로</a></div><p class="foot">이미 계정이 있나요? <a href="#login" class="lnk">로그인</a></p>`);
    const stepNo = g.social? (g.step===1?1:2) : g.step;
    const head = `<small class="step">${g.social?'가입 마무리':'회원가입'} · ${stepNo} / ${total} · ${lab[g.step-1]}</small><ol class="dots3">${lab.filter((l,i)=>!g.social||i!==1).map(l=>`<li class="${l===lab[g.step-1]?'on':''}">${l}</li>`).join('')}</ol>`;
    let body='';
    if(g.step===1) body=`<h2>어떤 일로 오셨나요?</h2><p class="sub">${g.social?`${g.social} 계정 확인이 끝났습니다. 회원 유형과 약관 동의만 고르면 바로 시작합니다.`:'ExitWise 가입과 같은 유형입니다. 나중에 설정에서 바꿀 수 있습니다.'}</p><form id="s1">${trackPicker(g.track,g.subs,'strack')}<p class="msg" id="sMsg" role="alert"></p><button class="btn p lg" style="width:100%">다음</button></form>${g.social?'':social('시작')}`;
    if(g.step===2) { const st=strength(g.acc.pw); body=`<h2>계정 정보</h2><p class="sub">이 이메일 · 비밀번호로 ExitWise 에도 로그인합니다.</p><form id="s2" class="stack" novalidate><div class="grid2"><label class="fld"><span>이름</span><input class="inp" name="name" value="${esc(g.acc.name)}" autocomplete="name"></label><label class="fld"><span>회사 <small class="muted">선택</small></span><input class="inp" name="org" value="${esc(g.acc.org)}"></label></div>
      <label class="fld"><span>연락처 <small class="muted">선택</small></span><input class="inp" name="tel" type="tel" value="${esc(g.acc.tel)}"></label><label class="fld"><span>이메일</span><input class="inp" name="email" type="email" value="${esc(g.acc.email)}" autocomplete="email"></label>
      <label class="fld"><span>비밀번호</span><input class="inp" name="pw" type="password" value="${esc(g.acc.pw)}" autocomplete="new-password"><span class="meter4">${[1,2,3,4].map(i=>`<i class="${i<=st?'s'+st:''}"></i>`).join('')}</span><small class="muted" id="pwHint">${['약함','약함','보통','좋음','강함'][st]} · 8자 이상 · 영문 · 숫자 · 기호를 섞으면 안전해요</small></label>
      <label class="fld"><span>비밀번호 확인</span><input class="inp" name="pw2" type="password" value="${esc(g.acc.pw2)}" autocomplete="new-password"></label><p class="msg" id="sMsg" role="alert"></p><div class="grid2"><button type="button" class="btn ghost" data-prev>이전</button><button class="btn p">다음</button></div></form>`; }
    if(g.step===3) body=`<h2>약관 동의</h2><p class="sub">바로옥션 · ExitWise 약관에 함께 동의합니다. 가입을 마치면 곧바로 쓸 수 있습니다.</p><form id="s3" class="stack"><fieldset class="agree"><legend>약관 동의</legend><label class="chk all"><input type="checkbox" data-ag="all" ${g.agree.every(Boolean)?'checked':''}> <b>전체 동의</b></label>
      ${['[필수] 바로옥션 이용약관 · ExitWise 이용약관에 동의합니다','[필수] 개인정보 수집 · 이용(바로옥션 · ExitWise 개인정보처리방침)에 동의합니다','[필수] 만 19세 이상입니다','[선택] 마케팅 정보 수신(이메일)'].map((t,i)=>`<label class="chk"><input type="checkbox" data-ag="${i}" ${g.agree[i]?'checked':''}> ${t}${i<2?` <a href="#${i?'privacy':'terms'}" class="lnk">보기</a>`:''}</label>`).join('')}</fieldset>
      <p class="msg" id="sMsg" role="alert"></p><div class="grid2"><button type="button" class="btn ghost" data-prev>이전</button><button class="btn p">가입하기</button></div></form>`;
    return authWrap(head+body+`<p class="foot">이미 계정이 있나요? <a href="#login" class="lnk">로그인</a></p>`); },
  after: el => { const g=signup;
    el.onchange=e=>{ const t=e.target; if(t.name==='strack'){ g.track=t.value; g.subs=[]; UI.rerender(); } if(t.dataset.sub){ g.subs=t.checked?[...g.subs,t.dataset.sub]:g.subs.filter(s=>s!==t.dataset.sub); UI.rerender(); }
      if(t.dataset.ag){ if(t.dataset.ag==='all') g.agree=g.agree.map(()=>t.checked); else g.agree[+t.dataset.ag]=t.checked; UI.rerender(); } };
    el.oninput=e=>{ if(e.target.form?.id==='s2'){ g.acc[e.target.name]=e.target.value; if(e.target.name==='pw'){ const st=strength(e.target.value); el.querySelectorAll('.meter4 i').forEach((x,i)=>x.className=i<st?'s'+st:''); el.querySelector('#pwHint').textContent=['약함','약함','보통','좋음','강함'][st]+' · 8자 이상 · 영문 · 숫자 · 기호를 섞으면 안전해요'; } } };
    el.onsubmit=e=>{ e.preventDefault(); const id=e.target.id;
      if(id==='s1'){ if(!g.track) return msg(el,'#sMsg','회원 유형을 골라 주세요.'); if(g.track!=='explorer'&&!g.subs.length) return msg(el,'#sMsg','세부 유형을 하나 이상 골라 주세요.'); g.step=g.social?3:2; }
      if(id==='s2'){ const a=g.acc; if(!a.name.trim()) return msg(el,'#sMsg','이름을 입력해 주세요.'); if(!a.email) return msg(el,'#sMsg','이메일을 입력해 주세요.'); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a.email)) return msg(el,'#sMsg','이메일 형식이 맞지 않아요.'); if(a.pw.length<8) return msg(el,'#sMsg','비밀번호는 8자 이상이어야 해요.'); if(a.pw!==a.pw2) return msg(el,'#sMsg','비밀번호가 서로 달라요.'); if(a.email===D.user.email) return msg(el,'#sMsg','이미 가입된 이메일이에요. 로그인해 주세요. 비밀번호가 기억나지 않으면 「비밀번호 찾기」를 이용해 주세요.'); g.step=3; }
      if(id==='s3'){ if(!g.agree.slice(0,3).every(Boolean)) return msg(el,'#sMsg','필수 항목 3개에 동의해 주세요.'); if(g.social){ S.logged=true; S.joined=true; UI.save(); g.social=''; g.step=1; toast('가입을 마쳤습니다 — 바로 시작합니다'); location.hash='today'; return; } g.step=4; }
      UI.rerender(); };
    el.onclick=e=>{ if(e.target.closest('[data-prev]')){ g.step=g.step===3&&g.social?1:g.step-1; UI.rerender(); }
      const r=e.target.closest('[data-resend]'); if(r){ r.textContent='다시 보냈습니다'; r.disabled=true; }
      if(e.target.closest('[data-fix]')){ g.step=2; UI.rerender(); }
      const s=e.target.closest('[data-soc]'); if(s){ g.social=s.dataset.soc; g.step=1; UI.rerender(); } }; }
});
R.page('forgot', {title:'비밀번호 찾기', group:'로그인 · 가입',
  render: () => authWrap(`<small class="step">비밀번호 찾기</small><h2>비밀번호 재설정</h2><p class="sub">가입한 이메일로 재설정 링크를 보냅니다. ExitWise 비밀번호도 함께 바뀝니다. 링크는 이 브라우저에서 열어 주세요.</p>
   <form class="stack" id="fgForm" novalidate><label class="fld"><span>이메일</span><input class="inp" name="email" type="email"></label><p class="msg" id="fMsg" role="status"></p><button class="btn p lg">재설정 링크 받기</button></form>
   <p class="foot"><a href="#login" class="lnk">로그인으로 돌아가기</a> · <a href="#reset" class="lnk">메일 링크를 눌렀을 때 화면 보기</a></p>`),
  after: el => { el.querySelector('#fgForm').onsubmit=e=>{ e.preventDefault(); const v=e.target.email.value.trim(); if(!v) return msg(el,'#fMsg','이메일을 입력해 주세요.'); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return msg(el,'#fMsg','이메일 형식이 맞지 않아요.'); const b=e.target.querySelector('.btn'); b.textContent='보내는 중…'; setTimeout(()=>{ b.textContent='다시 보내기'; msg(el,'#fMsg','가입된 이메일이면 재설정 링크를 보냈습니다. 메일함(스팸함 포함)을 확인해 주세요.',true); },400); }; }
});
R.page('reset', {title:'새 비밀번호 설정', group:'로그인 · 가입', added:true,
  render: () => authWrap(`<small class="step">비밀번호 찾기 · 새 비밀번호</small><h2>새 비밀번호 만들기</h2><p class="sub">메일의 재설정 링크로 들어왔습니다. 새 비밀번호를 정하면 ExitWise 비밀번호도 함께 바뀝니다.</p>
   <form class="stack" id="rsForm" novalidate><label class="fld"><span>새 비밀번호 <small class="muted">8자 이상</small></span><input class="inp" name="a" type="password" autocomplete="new-password"></label><label class="fld"><span>새 비밀번호 확인</span><input class="inp" name="b" type="password" autocomplete="new-password"></label><p class="msg" id="rMsg" role="status"></p><button class="btn p lg">비밀번호 바꾸기</button></form>
   <p class="muted" style="font-size:12px;margin-top:8px">링크가 만료됐거나 이미 쓰였으면: 「재설정 링크가 만료됐거나 이미 쓰였어요. 로그인 창의 「비밀번호 찾기」에서 링크를 다시 받아 주세요.」</p><p class="foot"><a href="#login" class="lnk">로그인으로 돌아가기</a></p>`),
  after: el => { el.querySelector('#rsForm').onsubmit=e=>{ e.preventDefault(); const f=e.target; if(f.a.value.length<8) return msg(el,'#rMsg','비밀번호는 8자 이상이어야 해요.'); if(f.a.value!==f.b.value) return msg(el,'#rMsg','비밀번호가 서로 달라요.'); if(f.a.value==='password1') return msg(el,'#rMsg','지금 쓰는 비밀번호와 다른 비밀번호를 입력해 주세요.'); msg(el,'#rMsg','비밀번호를 바꿨습니다. 새 비밀번호로 로그인하세요.',true); setTimeout(()=>location.hash='login',900); }; }
});
R.page('noperm', {title:'사용 권한이 없습니다', group:'로그인 · 가입', added:true,
  render: () => `<div class="wrap page"><div class="gate"><small>ACCESS</small><h1>사용 권한이 없습니다</h1><p class="sub">이용이 제한된 계정이거나 일시적인 오류일 수 있습니다. 다시 로그인한 뒤에도 같으면 문의 메일(wise@exitwise.io)로 알려 주세요.</p><div class="hrow" style="justify-content:center"><button class="btn p lg" data-act="logout">다른 계정으로 로그인</button><a class="btn lg" href="#faq">자주 묻는 질문</a></div></div></div>`
});
}
