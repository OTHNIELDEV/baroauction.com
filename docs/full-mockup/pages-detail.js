/* 물건 상세 — /item/[group] (경매 · 예보) · /onbid/[id] (공매) */
{
const {ic,esc,n,won,code,srcTag,starBtn,cmpBtn,toast,modal,closeModal,item,detailHref,printPreview} = UI;
const LS = (k,d) => { try{ const v=localStorage.getItem('baro-mk-'+k); return v?JSON.parse(v):d; }catch(e){ return d; } };
const SS = (k,v) => { try{ localStorage.setItem('baro-mk-'+k, JSON.stringify(v)); }catch(e){} };
const U = () => UI; // pages-deal.js 가 채운 조각(ring · dd · calc …)

/* 근거 표지 6종 */
const MARKS = {pub:['공공데이터','국토부 · VWorld · 실거래','매일 ~ 월 1회','계산용'],court:['법원 · 서류','법원경매정보 · 매각물건명세서','매각기일마다','사실 표시용'],law:['법령','국가법령정보센터','개정 시','사실 표시용'],calc:['바로옥션 계산','APX 엔진 v3 · 세후 계산','값이 바뀔 때마다','계산 결과'],asm:['가정값','사용자 · 의뢰서 · 기본 가정','입력할 때','계산용'],ai:['AI 코치','서류 판독 · 요약','요청할 때','참고']};
let density = LS('density','always');
const mark = k => density==='need'?'':`<button class="mark m-${k}" data-mark="${k}" title="${MARKS[k][0]} — 눌러서 출처 보기">${MARKS[k][0]}</button>`;
let whyHide = LS('present-why', false);

const facts = it => [['용도 · 면적',it.spec],['감정가',won(it.ap)],['최저가',won(it.min)+' ('+it.rate+'%)'],['유찰',it.fail+'회'],['매각기일','2026.'+it.date+' '+it.time],['담당',it.court]];
const SOURCES = ['법원경매정보','온비드','VWorld 필지','공시지가','토지이용계획','건축물대장','토지대장','실거래(아파트)','실거래(연립 · 다세대)','실거래(토지)','보상 고시','도시계획 고시','세움터 위반건축물','학구도','공동주택관리정보'];
const srcState = (i,it) => i===1&&it.src==='court'?'—':i===12&&!it.viol?'해당 없음':i===8&&it.ev==='약함'?'멈춤 3일':'정상';

/* ── 입찰 상한가 계산 (BidCeilingCalc) ── */
const bidCalc = it => `<div class="card" id="bidcalc"><div class="card-h"><h3>입찰 상한가 · 목표 수익 ${mark('calc')}</h3><span class="muted" style="font-size:12px">기준시세 − 낙찰가 − 비용 = 남는 돈</span></div><div class="card-b grid2" style="grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);align-items:start">
  <form class="stack" id="bcForm"><label class="fld"><span>목표 수익률 <b id="bcTv">10</b>%</span><input type="range" min="0" max="30" value="10" name="t"></label>
   <label class="fld"><span>인수금(만원)</span><input class="inp" type="number" name="acq" value="${it.src==='court'&&it.id==='c1'?'':0}" placeholder="0"><small class="muted">${it.src==='court'?'아래 「권리분석 · 예상배당표」에서 계산한 인수금이 있으면 자동으로 들어옵니다 — 등기 · 매각명세서 확인 전에는 0':'온비드 원문 임대차 · 점유를 확인해 직접 적으세요'}</small></label>
   <label class="fld"><span>명도 · 정리 비용(만원)</span><input class="inp" type="number" name="ev" value="300"></label>
   <label class="chk"><input type="checkbox" name="cons"> <span>보수적 — 기준시세 대신 범위 하단(${esc(it.mr.split('~')[0])})으로 계산</span></label>
   <p class="muted" style="font-size:12px">기준시세: 같은 건물/같은 동 유사 ${it.deals}건 · 최근 12개월 · ${esc(it.spec.split('·').pop())} ${mark('pub')}</p></form>
  <div id="bcOut"></div></div></div>`;
const runBid = (el,it) => { const f=el.querySelector('#bcForm'); if(!f) return; const t=+f.t.value/100, acq=(+f.acq.value||0)*1e4, ev=(+f.ev.value||0)*1e4, base=it.mkt||it.ap*0.9, mk=f.cons.checked?base*0.9:base;
  el.querySelector('#bcTv').textContent=f.t.value;
  const capAt = tt => Math.floor((mk - acq - ev - mk*0.01)/(1+tt)/(1+0.058)/1e5)*1e5;
  const cap = capAt(t), leftMin = mk - it.min*1.058 - mk*0.01 - acq - ev;
  const st = cap<=0?['어떤 값으로도 안 남음','red']:cap<it.min?['최저가로도 안 남음','red']:cap<it.min*1.03?['거의 같음','y']:['여유 있음','g'];
  el.querySelector('#bcOut').innerHTML=`<div class="big-cap"><small>입찰 상한가 · 목표 ${f.t.value}%</small><b>${cap>0?won(cap):'계산 불가'}</b><span class="tag ${st[1]}">${st[0]}</span><div class="muted" style="font-size:12px">${cap>0?`최저가보다 ${cap>=it.min?'높음':'낮음'} · 감정가의 ${Math.round(cap/it.ap*100)}%`:''}</div></div>
   <table class="t" style="margin-top:10px"><tbody><tr><td>기준시세${f.cons.checked?' (하단)':''}</td><td class="r">${won(mk)}</td></tr><tr><td>− 낙찰가(상한가)</td><td class="r">${won(Math.max(cap,0))}</td></tr><tr><td>− 취득세 등 (4.6% + 1.2%)</td><td class="r">${won(Math.max(cap,0)*0.058)}</td></tr><tr><td>− 법무비(추정)</td><td class="r">${won(mk*0.01)}</td></tr><tr><td>− 인수금</td><td class="r">${won(acq)}</td></tr><tr><td>− 명도 · 정리 비용</td><td class="r">${won(ev)}</td></tr><tr><th>= 남는 돈</th><th class="r">${won(Math.max(cap,0)*t)}</th></tr></tbody></table>
   <h4 style="font-size:13px;margin:12px 0 6px">목표 수익률별 상한가</h4><div class="grid4" style="gap:6px">${[0,5,10,15,20,25].map(x=>{const c=capAt(x/100);return `<div class="mini ${x===+f.t.value?'on':''}"><small>${x}%</small><b>${c>0?(c/1e8).toFixed(2)+'억':'불가'}</b></div>`;}).join('')}</div>
   <p class="note" style="margin-top:10px">최저가(${won(it.min)})로 낙찰받으면 남는 돈 <b style="color:${leftMin>=0?'var(--green)':'var(--danger)'}">${won(leftMin)}</b> — 낙찰을 예측하지 않으며 감정평가 · 투자자문이 아닙니다.</p>`; };

/* ── 출구 시뮬레이터 (ExitSimulator) ── */
const exitSim = it => { const land=/토지|농지|대지|공장/.test(it.type); return `<div class="card" id="exitsim"><div class="card-h"><h3>세후 수익 시뮬레이터 ${mark('calc')} ${mark('asm')}</h3><span class="muted" style="font-size:12px">남는 돈 = 출구에서 받는 돈 − 낙찰가 − 비용 · 세금 (기다린 시간만큼 줄어듭니다)</span></div><div class="card-b stack">
  <div class="seg" role="radiogroup" id="esBasis">${(it.src==='onbid'?[['sale','매각 금액 기준'],['contract','수의계약가 기준'],['ap','감정가 기준'],['pub','공시지가 기준']]:[['sale','보상 · 매각 금액 기준'],['comp','보상 금액 기준'],['ap','감정가 기준'],['pub','공시지가 기준']]).map((b,i)=>`<button data-esb="${b[0]}" class="${i===(land?1:0)?'on':''}">${b[1]}</button>`).join('')}</div>
  <form class="grid4" id="esForm"><label class="fld"><span>공시지가 합계(원)</span><input class="inp" name="pub" type="number" value="${Math.round(it.ap*0.62)}"></label>
   <label class="fld"><span>배율 <b id="esMv">1.3</b>배 <small class="muted">1.2–1.6</small></span><input type="range" name="mult" min="1.2" max="1.6" step="0.05" value="1.3"></label>
   <label class="fld"><span>보유 기간(개월)</span><input class="inp" name="m" type="number" value="${land?24:12}"></label>
   <label class="fld"><span>${it.src==='onbid'?'매입잔금대출':'경락잔금대출'} 비율 · 연 5.8%</span><select class="inp" name="ltv">${[0,30,50,60,70,80].map(v=>`<option ${v===50?'selected':''}>${v}</option>`).join('')}</select></label>
   <label class="fld"><span>입찰가(원)</span><input class="inp" name="bid" type="number" value="${it.min}"></label>
   <div class="fld"><span>취득세</span><div class="seg"><button type="button" data-tax="3.4" class="${it.type.includes('농지')?'on':''}">농지 3.4% (농취증)</button><button type="button" data-tax="4.6" class="${it.type.includes('농지')?'':'on'}">일반 4.6%</button></div></div>
   <div class="fld"><span>세금 지위</span><div class="seg"><button type="button" data-ent="개인" class="on">개인</button><button type="button" data-ent="법인">법인</button></div></div></form>
  <div id="esOut"></div>
  <details><summary class="muted" style="cursor:pointer;font-size:12.5px">양도소득세(간이) 규칙 · 사업인정고시 5년 규칙</summary><ul class="muted" style="font-size:12.5px;margin:6px 0 0 18px;list-style:disc"><li>개인 양도세: 12개월 미만 50% · 24개월 미만 40% · 그 밖은 기본세율 + 비사업용 토지 10%p</li><li>법인: 법인세 구간에 토지 양도 추가 10%</li><li>사업인정고시일 5년 전에 취득한 토지는 보상 양도세 감면 대상일 수 있습니다 — 경매로 새로 산 토지는 대상이 아닐 수 있어 세무 확인이 필요합니다</li></ul></details>
  <div class="hrow"><a class="btn" href="#imreview-${it.id}">${ic('doc')} 이 계산으로 IM 만들기</a><button class="btn ghost" data-handoff="auction-invest">IM 스튜디오에서 열기 ↗</button></div></div></div>`; };
let esBasis='', esTax='', esEnt='개인';
const runSim = (el,it) => { const f=el.querySelector('#esForm'); if(!f) return; const b=esBasis||el.querySelector('#esBasis .on').dataset.esb, mult=+f.mult.value, m=+f.m.value||12, bid=+f.bid.value||it.min, pub=+f.pub.value||0;
  el.querySelector('#esMv').textContent=mult.toFixed(2);
  const exit = b==='pub'||b==='comp'?pub*mult:b==='ap'?it.ap*0.95:b==='contract'?it.min*1.0*1.25:(it.mkt||it.ap*0.9);
  const c = U().calc(it,{bid,exit,months:m,ltv:+f.ltv.value,tax:esEnt});
  const be = (bid*1.058+c.interest)/(pub||1);
  const delay = [0,6,12,24].map(d=>U().calc(it,{bid,exit,months:m+d,ltv:+f.ltv.value,tax:esEnt}));
  const wf = [['낙찰가',-bid],['취득 비용',-c.acq],['이자',-c.interest],['세금',-c.tax],['받는 돈',exit]], mx=Math.max(...wf.map(w=>Math.abs(w[1])));
  const sens = [1.2,1.25,1.3,1.35,1.4,1.45,1.5,1.55,1.6].map(x=>U().calc(it,{bid,exit:(b==='pub'||b==='comp'?pub*x:exit*x/1.3),months:m,ltv:+f.ltv.value,tax:esEnt}).irr);
  const sx=i=>20+i*32, sy=v=>70-Math.max(-60,Math.min(60,v*100))*0.9;
  el.querySelector('#esOut').innerHTML=`<div class="grid4"><div class="kpi"><h5>세후 순이익</h5><b style="color:${c.net>=0?'var(--green)':'var(--danger)'}">${won(c.net)}</b></div><div class="kpi"><h5>자기자본 대비</h5><b>${U().pct(c.roe)}</b><p>자기자본 ${won(c.eq)}</p></div><div class="kpi"><h5>연환산 세후 수익률</h5><b>${U().pct(c.irr)}</b>${c.irr<0.1?'<p style="color:var(--danger)">목표 미달 (10%)</p>':''}</div><div class="kpi"><h5>손익분기 배율</h5><b>${be.toFixed(2)}배</b><p>이보다 낮으면 손실</p></div></div>
   <div class="grid3" style="margin-top:12px"><div><h4 class="h4">보상이 늦어지면</h4><table class="t"><tbody>${delay.map((d,i)=>`<tr><td>${['예정대로','+6개월','+12개월','+24개월'][i]}</td><td class="r"><span class="dly ${d.irr>=0.1?'g':d.irr>=0?'y':'r'}">${U().pct(d.irr)}</span></td></tr>`).join('')}</tbody></table></div>
    <div><h4 class="h4">폭포 막대</h4><div class="wf">${wf.map(w=>`<div><span>${w[0]}</span><i style="width:${Math.abs(w[1])/mx*100}%" class="${w[1]<0?'neg':'pos'}"></i><b>${(w[1]/1e8).toFixed(2)}억</b></div>`).join('')}</div></div>
    <div><h4 class="h4">민감도 — 배율별 연환산</h4><svg viewBox="0 0 300 140" class="sens" role="img" aria-label="배율 1.2~1.6에 따른 연환산 수익률"><line x1="20" x2="290" y1="70" y2="70" class="ax"/><polyline points="${sens.map((v,i)=>sx(i)+','+sy(v)).join(' ')}"/>${sens.map((v,i)=>`<circle cx="${sx(i)}" cy="${sy(v)}" r="3"/>`).join('')}<text x="20" y="135">1.2배</text><text x="250" y="135">1.6배</text><text x="2" y="66">0%</text></svg></div></div>`; };

/* ── 권리분석 · 예상배당표 (RightsCalc, 경매만) ── */
const STOPS = ['유치권','법정지상권','분묘기지권','가처분','예고등기','환매특약등기','가장임차인의심','지분경매','공유물분할','형식적경매'];
const RKINDS = ['근저당','저당','가압류','압류','담보가등기','경매개시결정','전세권','조세','기타'];
let rights = null;
const seedRights = it => ({rows:[['근저당','2019-04-12',42000,'○○은행 · 말소기준'],['가압류','2022-08-03',6500,'○○캐피탈'],['압류','2023-02-15',1200,'○○시 (지방세)'],['경매개시결정','2023-06-20',0,'임의경매']], ten:[['상가',5000,150,'2020-01-10','2020-01-10',true,true]], none:false, stops:it.id==='c1'?['유치권']:it.paths.includes('R2')?['지분경매']:[], done:false, price:it.min});
const rightsCalc = it => { rights = rights&&rights.id===it.id?rights:{id:it.id,...seedRights(it)}; const r=rights;
  return `<div class="card" id="rights"><div class="card-h"><h3>권리분석 · 예상배당표 ${mark('court')} ${mark('law')}</h3><span class="muted" style="font-size:12px">경매만 · 서류를 옮겨 적고 사람이 확인한 뒤 엔진이 계산</span></div><div class="card-b stack">
   <div class="docs"><b style="font-size:13px">서류 판독 현황</b><div class="steps4">${['받음','옮겨 적기','사람 확인','엔진 계산'].map((s,i)=>`<span class="${i<(r.done?4:2)?'on':''}">${i+1}. ${s}</span>`).join('')}</div>
    <table class="t"><tbody>${[['매각물건명세서','법원 상세 · PDF 채우기','받음'],['등기부','PDF 넣기 → AI 옮겨 적기',r.rows.length?'옮겨 적음':'대기'],['현황조사서','법원 원문','원문 링크'],['감정평가서','원문','원문 링크']].map(d=>`<tr><td><b>${d[0]}</b></td><td class="muted">${d[1]}</td><td><span class="tag ${d[2]==='대기'?'y':'g'}">${d[2]}</span></td></tr>`).join('')}</tbody></table></div>
   <div class="upl"><label class="btn">${ic('upload')} 등기부 PDF 넣기<input type="file" accept="application/pdf" id="pdfIn" hidden></label><small class="muted">4MB 이하 PDF만 · 서버에 저장하지 않습니다 · 판독은 Anthropic 의 AI 모델이 하고 이름은 가립니다 · 등기부를 뗀 날이 30일을 넘으면 「참고」로 낮춥니다</small></div>
   ${r.stops.length?`<div class="stopbar">${ic('warn')} <b>계산 멈춤 — ${r.stops.join(' · ')}</b> 이 사정이 있으면 인수 금액을 엔진이 확정하지 못합니다. 원문 · 전문가 확인 뒤 체크를 풀면 계산합니다. ${it.id==='c1'?'(명세서 비고: 유치권 신고 · 공사대금 1.2억 — 성립 여부 불분명)':''}</div>`:''}
   <div><h4 class="h4">등기 권리</h4><div class="scroll"><table class="t rt"><thead><tr><th>종류</th><th>접수일</th><th class="r">금액(만원)</th><th>메모</th><th></th></tr></thead><tbody>${r.rows.map((x,i)=>`<tr><td><select class="inp sm" data-rr="${i}" data-f="0">${RKINDS.map(k=>`<option ${k===x[0]?'selected':''}>${k}</option>`).join('')}</select></td><td><input class="inp sm" type="date" data-rr="${i}" data-f="1" value="${x[1]}"></td><td><input class="inp sm r" type="number" data-rr="${i}" data-f="2" value="${x[2]}"></td><td><input class="inp sm" data-rr="${i}" data-f="3" value="${esc(x[3])}"></td><td><button class="btn sm ghost" data-rdel="${i}" aria-label="이 줄 지우기">${ic('x')}</button></td></tr>`).join('')}</tbody></table></div><button class="btn sm" data-radd>${ic('plus')} 권리 더하기</button></div>
   <div><h4 class="h4">임차인 <label class="chk" style="display:inline-flex;margin-left:10px;font-weight:400"><input type="checkbox" data-rnone ${r.none?'checked':''}> 임차인 없음</label></h4>${r.none?'':`<div class="scroll"><table class="t"><thead><tr><th>구분</th><th class="r">보증금(만원)</th><th class="r">월세</th><th>전입</th><th>확정일자</th><th>점유 중</th><th>배당요구</th></tr></thead><tbody>${r.ten.map(x=>`<tr><td>${x[0]}</td><td class="r">${n(x[1])}</td><td class="r">${n(x[2])}</td><td>${x[3]}</td><td>${x[4]}</td><td>${x[5]?'예':'아니오'}</td><td>${x[6]?'예':'아니오'}</td></tr>`).join('')}</tbody></table></div>`}
    <button class="btn sm ghost" data-spec>${ic('users')} 점유자 1명을 권리분석 칸에 넣기 <small class="muted">(매각물건명세서에서)</small></button></div>
   <fieldset><legend>계산을 멈추는 사정 10가지</legend><div class="chips">${STOPS.map(s=>`<label class="chip ${r.stops.includes(s)?'on':''}"><input type="checkbox" hidden data-stop="${s}" ${r.stops.includes(s)?'checked':''}>${s}</label>`).join('')}</div></fieldset>
   <div class="grid3"><div class="fld"><span>낙찰가 빠른 입력</span><div class="seg"><button data-qp="${it.min}">최저가</button><button data-qp="${it.cap}">입찰 상한가</button><button data-qp="${it.ap}">감정가</button></div></div><label class="fld"><span>낙찰가(원)</span><input class="inp" type="number" id="rPrice" value="${r.price}"></label><div class="muted" style="font-size:12px">집행비용(추정) 300만원 · 당해세 반영 · 소액임차 지역: ${it.addr.startsWith('서울')?'서울':'과밀억제권역'}(자동)</div></div>
   <label class="chk"><input type="checkbox" data-rdone ${r.done?'checked':''}> <span><b>모두 옮겨 적었습니다</b> — 등기부 · 명세서의 권리와 임차인을 빠짐없이 옮겼고 사람이 확인했습니다</span></label>
   <div id="rOut">${r.done&&!r.stops.length?rightsOut(it):`<p class="muted" style="font-size:13px">${r.stops.length?'계산을 멈추는 사정이 있어 결과를 내지 않습니다.':'「모두 옮겨 적었습니다」를 체크하면 낙찰자 인수금 · 권리 판정표 · 예상배당표가 나옵니다.'}</p>`}</div>
   <div class="card" style="background:var(--bg-subtle)"><div class="card-b hrow"><b>법원 원문 보기</b><span class="muted" style="font-size:12.5px">① 사건번호 복사 ② 법원경매정보 → 경매사건검색 ③ 매각물건명세서 · 현황조사서 열기</span><span class="spacer"></span><button class="btn sm" data-copy="${it.no}">${ic('copy')} ${it.no} 복사</button><a class="btn sm" href="https://www.courtauction.go.kr" target="_blank" rel="noopener">${ic('ext')} 법원경매정보 열기</a></div></div></div></div>`; };
const rightsOut = it => { const r=rights, price=+r.price||it.min, exec=3e6; let left=price-exec; const base=r.rows.filter(x=>['근저당','저당','담보가등기','가압류','압류','경매개시결정'].includes(x[0])).sort((a,b)=>a[1]<b[1]?-1:1)[0];
  const list=[['집행비용',exec,exec],...r.rows.map(x=>[x[0]+' '+x[3],x[2]*1e4,0])];
  const ten=r.none?[]:r.ten.map(t=>['임차인 보증금('+t[0]+')',t[1]*1e4,0]); const tenFirst=ten.length&&base&&r.ten[0][3]<base[1];
  const all=[list[0],...(tenFirst?ten:[]),...list.slice(1),...(tenFirst?[]:ten)]; all.slice(1).forEach(x=>{ x[2]=Math.min(x[1],Math.max(0,left)); left-=x[2]; });
  const assume=tenFirst?Math.max(0,r.ten[0][1]*1e4-(all.find(x=>x[0].startsWith('임차인'))?.[2]||0)):0;
  return `<div class="grid2" style="align-items:start"><div><div class="big-cap"><small>낙찰자 인수금</small><b>${won(assume)||'0원'}</b><span class="tag ${assume?'red':'g'}">${assume?'인수 있음':'인수 없음'}</span></div>
   <h4 class="h4">권리 판정표</h4><table class="t"><tbody>${r.rows.map(x=>`<tr><td>${x[0]} · ${x[1]}</td><td>${base&&x===base?'<span class="tag b">말소기준</span> ':''}<span class="tag ${x[0]==='전세권'&&base&&x[1]<base[1]?'red':'g'}">${x[0]==='전세권'&&base&&x[1]<base[1]?'인수':'소멸'}</span></td></tr>`).join('')}${r.none?'':`<tr><td>임차인(${r.ten[0][0]}) · 전입 ${r.ten[0][3]}</td><td><span class="tag ${tenFirst?'red':'g'}">${tenFirst?'대항력 — 미배당분 인수':'대항력 없음 — 소멸'}</span></td></tr>`}</tbody></table></div>
   <div><h4 class="h4">예상배당표 <small class="muted">낙찰가 ${won(price)}</small></h4><table class="t"><thead><tr><th>순위</th><th>항목</th><th class="r">청구</th><th class="r">배당</th></tr></thead><tbody>${all.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x[0])}</td><td class="r">${n(Math.round(x[1]/1e4))}</td><td class="r"><b>${n(Math.round(x[2]/1e4))}</b></td></tr>`).join('')}</tbody></table><small class="muted">단위 만원 · 예상 배당 막대</small><div class="wf">${all.map(x=>`<div><span>${esc(x[0]).slice(0,10)}</span><i class="pos" style="width:${x[1]?x[2]/x[1]*100:0}%"></i><b>${x[1]?Math.round(x[2]/x[1]*100):0}%</b></div>`).join('')}</div></div></div>
   <p class="muted" style="font-size:12px;margin-top:8px">권리 순서 타임라인: ${[...r.rows].sort((a,b)=>a[1]<b[1]?-1:1).map(x=>x[1]+' '+x[0]).join(' → ')}. 참고 계산이며 법률 검토를 대신하지 않습니다.</p>`; };

/* ── 출구 · 판단 ── */
let pathSel = '';
const exitSec = it => { const ps=it.paths.map(c=>c.toLowerCase()); pathSel = ps.includes(pathSel)?pathSel:ps[0]||''; const P=D.pathInfo[pathSel], pay=P&&D.payers.find(p=>p.id===P.payer);
  return `<div class="card" id="ev"><div class="card-h"><h3>출구 경로 · 판단 ${mark('pub')} ${mark('calc')}</h3><button class="btn sm ghost" data-guide>${ic('info')} 출구 경로 읽는 법</button></div><div class="card-b stack">
   ${ps.length?`<div class="hrow">${it.paths.map(c=>{const pi=D.pathInfo[c.toLowerCase()];return `<button class="pathchip ${c.toLowerCase()===pathSel?'on':''}" data-path="${c.toLowerCase()}">${code(c)} ${UI.pathOf(c).n} ${U().evDots(pi.level)}</button>`;}).join('')}${it.more?`<span class="tag">겹친 경로 +${it.more}</span>`:''}</div>
   <div class="why3"><div><small>① 싸게 나온 이유</small><b>${P.cheap}</b></div><span>→</span><div><small>② 이 일이 생기면</small><b>${P.event}</b></div><span>→</span><div><small>③ 돈이 들어온다</small><b>${P.exit}</b></div></div>
   <p>${P.plain}</p>
   <dl class="kv kv-l"><dt>누가 주나</dt><dd>${pay.label} — ${pay.title} <small class="muted">(${pay.money})</small></dd><dt>시간</dt><dd>${P.time}</dd><dt>먼저 볼 것</dt><dd>${P.check}</dd><dt>근거 세기</dt><dd>${U().evDots(P.level)} ${D.evidence[P.level].label} <small class="muted">— ${D.evidence[P.level].desc}</small></dd></dl>
   <p class="muted" style="font-size:12px">근거 세기는 신호가 있다는 근거의 단단함이며, 돈이 될 확률이 아닙니다.</p>
   <div class="hrow"><a class="btn sm" data-go="explore" data-q="path=${pathSel}" href="#explore">같은 경로 물건 보기</a><a class="btn sm ghost" data-go="search" data-q="path=${pathSel}" href="#search">이 경로로 거르기</a></div>`
   :'<div class="empty" style="padding:18px"><b>판정된 출구 경로 없음</b>공공데이터로 잡힌 출구 신호가 없습니다 — 시세 · 가격 구역의 입찰 상한가로 판단하세요.</div>'}
   <div><h4 class="h4">돈 주는 사람으로 거르기</h4><div class="seg">${[['gov','국가 · 지자체'],['dev','개발사업자'],['nbr','이웃'],['use','실수요자'],['ten','임차인']].map(p=>`<button data-payer="${p[0]}">${p[1]}</button>`).join('')}</div></div>
   ${it.paths.some(c=>/A[1-6]|B1/.test(c))?`<div><h4 class="h4">보상 사업 단계 <small class="muted">(지자체 고시 기준)</small></h4><ol class="ladder6">${['계획 검토','계획 결정','사업인정','보상계획 공고','감정 · 협의','재결 · 공탁'].map((s,i)=>`<li class="${i<2?'done':i===2?'on':''}">${s}${i===2?' <small>지금</small>':''}</li>`).join('')}</ol></div>`:''}
   ${it.paths.some(c=>['A4','R2'].includes(c))||it.type.includes('토지')||it.type.includes('대지')?`<div><h4 class="h4">협상형 출구 — 이웃 필지</h4><table class="t"><thead><tr><th>필지</th><th>지목 · 면적</th><th>접한 길이</th><th>관계</th></tr></thead><tbody>${[['-1','대 · 286㎡','14.2m','북쪽 인접'],['-3','전 · 512㎡','9.8m','동쪽 인접'],['-8','도 · 120㎡','22.0m','도로(공유)']].map(x=>`<tr><td>${esc(it.addr.split(' ').slice(-1)[0].replace(/\d+$/,''))}${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td></tr>`).join('')}</tbody></table><button class="btn sm" data-letter="${it.id}" style="margin-top:8px">${ic('mail')} 매수 제안 안내문 빈칸 만들기</button></div>`:''}
  </div></div>`; };

/* ── AI 검토 코치 (경매만) ── */
let coachTab = 0;
const coach = it => `<div class="card coach" id="coach"><div class="card-h"><h3>${ic('sparkle')} AI 검토 코치 ${mark('ai')}</h3><span class="muted" style="font-size:12px">근거 표지 F 사실 · E 추정 · P 계획</span></div>
  <div class="tabs" style="padding:0 8px">${['브리핑','수익 시나리오','SWOT','질문하기','할 일'].map((t,i)=>`<button data-ctab="${i}" class="${coachTab===i?'on':''}">${t}</button>`).join('')}</div>
  <div class="card-b stack">${[
   `<ul class="clist"><li><i>F</i>감정가 ${won(it.ap)} · 최저가 ${won(it.min)}(${it.rate}%) · 유찰 ${it.fail}회 — 법원 공고</li><li><i>F</i>출구 경로 ${it.paths.join(' · ')||'없음'} — 공공데이터 신호</li><li><i>E</i>기준시세 ${it.mr} — 유사 ${it.deals}건으로 추정, 표본이 적으면 범위가 넓습니다</li><li><i>P</i>입찰 전: 현황조사서 점유자 · 명세서 비고 확인, 현장 답사</li></ul>`,
   `<table class="t"><thead><tr><th>시나리오</th><th class="r">매각가</th><th class="r">연환산</th></tr></thead><tbody>${[['보수',0.85],['기준',1],['낙관',1.12]].map(s=>{const c=U().calc(it,{exit:(it.mkt||it.ap*0.9)*s[1],months:12});return `<tr><td>${s[0]}</td><td class="r">${won((it.mkt||it.ap*0.9)*s[1])}</td><td class="r">${U().pct(c.irr)}</td></tr>`;}).join('')}</tbody></table>`,
   `<div class="grid2 swot"><div><b>강점</b><p>최저가율 ${it.rate}% · ${it.paths.length?'출구 신호 있음':'일반 매각 출구'}</p></div><div><b>약점</b><p>${it.ev==='약함'?'기준시세 표본 부족':'유찰 이력'}</p></div><div><b>기회</b><p>${it.paths.includes('A6')||it.paths.includes('A1')?'보상 사업 진행 시 감정 보상':'시장 회복 시 매각'}</p></div><div><b>위협</b><p>${it.id==='c1'?'유치권 신고 — 성립 시 인수':'명도 지연 · 금리'}</p></div></div>`,
   `<form class="hrow" id="askForm" style="flex-wrap:nowrap"><input class="inp" id="askQ" placeholder="예: 유치권이 성립하면 인수 금액은?"><button class="btn p">질문하기</button></form><div id="askOut"></div><small class="muted">근거 밖 숫자는 검증에서 지웁니다 · 질문 · 답은 저장하지 않음</small>`,
   `<ul class="todo">${['매각물건명세서 비고 확인','현황조사서 점유자 확인','등기부 최신본 다시 떼기 (매각 7일 전)','현장 답사 · 로드뷰','입찰 상한가 확정 · 입찰표 준비'].map((t,i)=>`<li><label class="chk"><input type="checkbox" ${i<1?'checked':''}> ${t}</label></li>`).join('')}</ul>`][coachTab]}
   <div class="hrow"><button class="btn sm" data-coachnote>${ic('doc')} 서류까지 넣어 노트</button><button class="btn sm" data-coachpdf>${ic('print')} A4 한 장 PDF</button><a class="btn sm" href="#imreview-${it.id}">${ic('users')} 고객 보고서</a><span class="spacer"></span><small class="muted">내 서류 2 · 노트 보기</small></div>
   <p class="muted" style="font-size:11.5px">AI 검토 코치는 서류를 요약하고 확인할 것을 짚어 주는 도구입니다. 법률 · 세무 판단이나 투자자문이 아니며, 결론은 원문과 전문가 확인으로 정하세요.</p></div></div>`;

/* ── 시세 · 가격 / 물건 사실 탭 ── */
let factTab=0, priceTab=0;
const factSec = it => `<div class="card" id="value0"><div class="card-h"><h3>물건 사실 ${mark('pub')} ${mark('court')}</h3></div><div class="tabs" style="padding:0 8px">${['건축물','토지','입지','행정 · 개발'].map((t,i)=>`<button data-ftab="${i}" class="${factTab===i?'on':''}">${t}</button>`).join('')}</div><div class="card-b">
  ${[`<dl class="kv kv-l"><dt>주용도</dt><dd>${it.type}</dd><dt>면적</dt><dd>${it.spec}</dd><dt>사용승인</dt><dd>2004-06-18</dd><dt>구조 · 층</dt><dd>철근콘크리트 · 지상 4층</dd><dt>위반건축물</dt><dd>${it.viol?'<span class="tag red">등재 · 예비 등급 '+it.viol+'</span>':'없음'}</dd></dl>`,
    `<dl class="kv kv-l"><dt>지목</dt><dd>${/농지/.test(it.type)?'전':'대'}</dd><dt>공시지가</dt><dd>${n(Math.round(it.ap*0.62/300))}원/㎡ (2026-01-01)</dd><dt>용도지역</dt><dd>${/농지/.test(it.type)?'계획관리지역':'제2종일반주거지역'}</dd><dt>규제 저촉</dt><dd>${it.paths.includes('A2')?'<span class="tag g">도시계획시설(도로) 저촉 18%</span>':'없음'}</dd><dt>도로 접면</dt><dd>세로(가)</dd></dl>`,
    `<dl class="kv kv-l"><dt>가까운 역</dt><dd>도보 14분</dd><dt>학구</dt><dd>○○초등학교</dd><dt>주변 진행 물건</dt><dd>반경 1km 경매 6 · 공매 2</dd><dt>주변 낙찰 사례</dt><dd>최근 12개월 9건 · 평균 낙찰가율 81%</dd></dl>`,
    `<dl class="kv kv-l"><dt>지자체 고시</dt><dd>${it.paths.includes('A6')?'<b>도시계획시설(소로2-14) 사업 고시</b> · 2026-10-02':'최근 1년 같은 동 고시 없음'}</dd><dt>도시관리계획</dt><dd>${it.paths.includes('B3')?'용도지역 변경 공람 중 (2026-11-20 ~ 12-04)':'—'}</dd><dt>토지거래허가</dt><dd>${it.paths.includes('B2')?'만료 2027-03':'해당 없음'}</dd></dl>`][factTab]}
  <h4 class="h4" style="margin-top:14px">공고 ↔ 대장 대조</h4><table class="t"><thead><tr><th>항목</th><th>매각 공고</th><th>대장</th><th>판정</th></tr></thead><tbody><tr><td>면적</td><td>${esc(it.spec.split('·').pop())}</td><td>${esc(it.spec.split('·').pop())}</td><td><span class="tag g">일치</span></td></tr><tr><td>용도</td><td>${it.type}</td><td>${it.id==='c1'?'제2종근린생활시설(사무소)':it.type}</td><td><span class="tag ${it.id==='c1'?'red':'g'}">${it.id==='c1'?'불일치':'일치'}</span></td></tr><tr><td>사용승인</td><td>—</td><td>2004-06-18</td><td><span class="tag">공고에 없음</span></td></tr></tbody></table></div></div>`;
const priceSec = it => { const rounds=Array.from({length:it.fail+1},(_,i)=>[i+1,Math.round(it.ap*Math.pow(it.src==='onbid'?0.9:0.7,i))]);
  return `<div class="card" id="value"><div class="card-h"><h3>시세 · 가격 ${mark('pub')}</h3><span class="muted" style="font-size:12px">기준시세 ${it.mr}</span></div><div class="tabs" style="padding:0 8px">${['실거래 흐름','회차별 최저가','주변 경공매 비교'].map((t,i)=>`<button data-ptab2="${i}" class="${priceTab===i?'on':''}">${t}</button>`).join('')}</div><div class="card-b">
  ${[`<div class="seg" style="margin-bottom:8px"><button class="on">1년</button><button>2년</button></div><svg viewBox="0 0 400 120" class="sens" role="img" aria-label="실거래 흐름"><polyline points="${[62,60,64,61,66,68,65,67,70,69,72,71].map((v,i)=>(20+i*33)+','+(120-v*1.4)).join(' ')}"/><text x="20" y="116">2025.12</text><text x="330" y="116">2026.11</text></svg><p class="muted" style="font-size:12px">같은 건물/같은 동 유사 ${it.deals}건 · 국토부 실거래가</p>`,
    `<table class="t"><thead><tr><th>회차</th><th class="r">최저가</th><th>결과</th></tr></thead><tbody>${rounds.map((r,i)=>`<tr><td>${r[0]}회</td><td class="r">${n(r[1])}원</td><td>${i<rounds.length-1?'유찰':'<b>진행 · '+it.date+'</b>'}</td></tr>`).join('')}</tbody></table>`,
    `<table class="t"><thead><tr><th>물건</th><th class="r">감정가</th><th class="r">낙찰가율</th></tr></thead><tbody>${D.items.filter(x=>x.id!==it.id&&x.type===it.type).slice(0,4).map(x=>`<tr><td><a href="${detailHref(x)}">${x.no}</a></td><td class="r">${won(x.ap)}</td><td class="r">${x.rate}%</td></tr>`).join('')||'<tr><td colspan="3" class="muted">같은 유형 주변 물건이 없습니다</td></tr>'}</tbody></table>`][priceTab]}
  <h4 class="h4" style="margin-top:14px">가격 사다리</h4><div class="ladder">${[['최저가',it.min,'r'],['입찰 상한가',it.cap,'b'],['기준시세',it.mkt||it.ap*0.9,'g'],['감정가',it.ap,'']].map(l=>`<div><span>${l[0]}</span><div class="bar"><i class="${l[2]==='b'?'y':''}" style="width:${Math.min(100,l[1]/it.ap*100)}%"></i></div><b>${won(l[1])}</b></div>`).join('')}</div>
  <p class="note" style="margin-top:10px">${ic('sparkle')} 코치 한마디 — ${it.cap>=it.min?'입찰 상한가가 최저가보다 높아 목표 10% 여유가 있습니다. 인수 권리 확인 전까지는 최저가 근처로 보세요.':'입찰 상한가가 최저가보다 낮습니다 — 한 번 더 유찰을 기다리는 선택지도 있습니다.'}</p></div></div>`; };

/* ── 오른쪽 레일 · 지도 ── */
const rail = it => `<aside class="drail"><div class="card"><div class="card-b"><h5>구역 이동</h5>${[['value0','물건 사실'],['value','시세 · 가격'],['bidcalc','입찰 상한가'],['exitsim','세후 수익'],...(it.src==='court'?[['rights','권리 · 위험'],['coach','AI 코치']]:[]),['ev','출구 · 판단'],['map','지도 · 원문']].map(s=>`<a href="#" data-jump="${s[0]}">${s[1]}</a>`).join('')}
  <h5>원문 서류</h5>${(it.src==='court'?['명세서','등기부','건축물대장','토지대장','감정평가서','현황조사서','물건사진','부동산표시','문건접수 · 송달내역']:['온비드 공고문','감정평가서','건축물대장','토지대장','물건사진']).map(d=>`<a href="#" data-doc="${d}">${ic('doc','i sm')} ${d}</a>`).join('')}
  <h5>지도 · 입지</h5>${['지도 · 연속지적도','로드뷰','토지이용계획','도시계획 · 고시','학구도','공동주택관리정보'].map(d=>`<a href="#" data-doc="${d}">${d}</a>`).join('')}
  <h5>분석 도구</h5>${[...(it.src==='court'?['예상 배당표']:[]),'입찰 상한가','세후 수익 시뮬','소액임차 기준표',...(it.src==='court'?['AI 검토 코치']:[]),'주변 진행 물건','주변 낙찰 사례'].map(d=>`<a href="#" data-doc="${d}">${d}</a>`).join('')}<a class="muted">입찰표 미리 채우기 <span class="tag">준비</span></a>
  <h5>공공데이터 조회 현황</h5><p class="muted" style="font-size:12px">${SOURCES.length}개 원천 중 정상 ${SOURCES.filter((s,i)=>srcState(i,it)==='정상').length} · 멈춤 ${SOURCES.filter((s,i)=>srcState(i,it).startsWith('멈춤')).length}</p></div></div></aside>`;
const mapSec = it => `<div class="card" id="map"><div class="card-h"><h3>${ic('map')} 지도 · 외부 링크</h3><button class="btn sm ghost" data-rv="${it.id}">${ic('camera')} 로드뷰</button></div><div class="card-b"><div class="mapbox" style="min-height:260px"><svg class="m" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="200" fill="#e7eef6"/><path d="M0 120 L400 90 M180 0 L210 200 M0 40 L400 60" stroke="#fff" stroke-width="8"/><path d="M150 70 L230 64 L236 120 L158 126Z" fill="rgba(42,98,197,.15)" stroke="#2a62c5" stroke-width="2"/></svg><span class="pin on" style="left:48%;top:50%"><span>${it.no}</span></span></div>
  <div class="hrow" style="margin-top:10px">${[['카카오맵','https://map.kakao.com','위성 · 로드뷰'],['네이버 지도','https://map.naver.com','거리뷰'],['구글 지도','https://maps.google.com','위성'],['토지이음','https://www.eum.go.kr','토지이용계획'],['브이월드','https://map.vworld.kr','연속지적도'],['세움터','https://cloud.eais.go.kr','건축물대장']].map(m=>`<a class="btn sm" href="${m[1]}" target="_blank" rel="noopener" title="${m[2]}">${ic('ext')} ${m[0]}</a>`).join('')}</div></div></div>`;

/* ── 페이지 본문 ── */
const page = it => { const U2=U(), court=it.src==='court';
  return `<div class="sticky-head" id="sticky"><div class="wrap hrow" style="flex-wrap:nowrap">${srcTag(it)}<b class="ellip">${esc(it.addr)}</b><b class="num" style="color:var(--danger)">${won(it.min)}</b>${U2.dd(it.dd)}<span class="spacer"></span>${starBtn(it.id)}${cmpBtn(it.id)}<button class="btn sm" data-noti-item>${ic('bell')} 새 물건 알림</button>${court?`<a class="btn sm" href="#" data-jump="coach">${ic('sparkle')} AI 코치</a>`:''}<a class="btn sm p" href="#imreview-${it.id}">IM 만들기</a></div></div>
  <div class="wrap page"><div class="crumb"><a href="#explore">물건 탐색</a> › ${court?'경매':it.src==='onbid'?'공매':'예보 공매'} › ${it.no}</div>
  <div class="dhero"><div class="gallery">${court||it.src==='kdic'?`<div class="gmain">${UI.thumb(it,'xl')}</div><div class="gthumbs">${[1,2,3,4,5,6].map(i=>`<button class="gt" data-rv="${it.id}" aria-label="사진 ${i}">${ic(i%2?'camera':'bldg')}</button>`).join('')}</div>`
     :`<div class="gmain">${UI.thumb(it,'xl')}</div><div class="seg" style="margin-top:6px"><button class="on">대표 사진</button><button data-jump="map">위치 지도</button><button data-rv="${it.id}">사진 더 보기</button></div>`}</div>
   <div class="dinfo"><div class="hrow">${srcTag(it)}<b class="num">${it.no}</b>${it.sub?`<span class="tag">${it.sub}</span>`:''}<span class="muted">${it.court}</span>${it.npl?`<span class="tag npl">NPL ${({confirmed:'확정',likely:'유력',reserve:'예비군'})[it.npl]}</span>`:''}${it.org?`<span class="tag onbid">${({trust:'신탁공매',finance:'금융기관 매각',public:'공공기관 자산'})[it.org]}</span>`:''}</div>
    <h1 class="dtitle">${esc(it.addr)}</h1><p class="muted">${it.type} · ${it.spec}</p>
    <div class="dsum2"><div><small>감정평가액</small><b>${won(it.ap)}</b></div><div><small>${it.src==='onbid'?'최저입찰가':'최저매각가'}</small><b style="color:var(--danger)">${won(it.min)}</b></div><div><small>${it.src==='onbid'?'입찰 마감':'매각기일'}</small><b>${it.date} ${it.time} ${U2.dd(it.dd)}</b></div><div>${U2.ring(it.rate)}<small>최저가율</small></div></div>
    <ol class="steps4 sched">${(it.src==='onbid'?['공고','입찰 시작','입찰 마감','개찰']:['감정','1회 기일','현재 기일','매각결정']).map((s,i)=>`<li class="${i<2?'on':i===2?'now':''}">${s}</li>`).join('')}</ol>
    <div class="hrow">${starBtn(it.id)}<span class="muted" style="font-size:12px">관심 담기</span>${cmpBtn(it.id)}<span class="muted" style="font-size:12px">비교 담기</span><span class="spacer"></span>${court?`<a class="btn" href="#" data-jump="coach">${ic('sparkle')} AI 검토 코치</a>`:''}<a class="btn" href="#" data-jump="bidcalc">입찰 상한가 계산</a><a class="btn p" href="#imreview-${it.id}">${ic('doc')} IM 만들기</a></div>
    ${it.id==='c1'?`<div class="mismatch">${ic('warn')} 공고 ↔ 대장 불일치 — 공고 용도 「근린상가」, 건축물대장 「제2종근린생활시설(사무소)」 · <a href="#" data-jump="value0">대조표 보기</a></div>`:''}</div></div>
  ${whyHide?'':`<div class="whyb">${ic('sparkle')}<span><b>여기서부터가 바로옥션입니다.</b> 이 물건은 출구 경로 ${it.paths.length}개(${it.paths.map(c=>UI.pathOf(c).n).join(' · ')||'없음'})가 잡혔습니다. 경로마다 누가 돈을 주는지, 무엇을 먼저 확인할지 아래에 적었습니다. <a href="#why">무엇이 다른가</a></span><button class="btn sm ghost" data-whyhide>이 안내 다시 보지 않기</button></div>`}
  <div class="srcband"><b>공공데이터 자동 조회</b>${SOURCES.map((s,i)=>{const st=srcState(i,it);return `<span class="${st==='정상'?'ok':st.startsWith('멈춤')?'stale':'na'}" title="${s} · ${st}">${s}</span>`;}).join('')}</div>
  <div class="factband">${facts(it).map(f=>`<div><small>${f[0]}</small><b>${f[1]}</b></div>`).join('')}</div>
  <div class="hrow" style="margin:10px 0"><span class="muted" style="font-size:12px">근거 표지</span><div class="seg">${[['always','늘 보임'],['sum','구역 요약'],['need','필요할 때']].map(d=>`<button data-density="${d[0]}" class="${density===d[0]?'on':''}">${d[1]}</button>`).join('')}</div><span class="muted" style="font-size:12px">${Object.keys(MARKS).map(k=>`<button class="mark m-${k}" data-mark="${k}">${MARKS[k][0]}</button>`).join(' ')}</span></div>
  <div class="dgrid"><div class="stack">${factSec(it)}${priceSec(it)}${bidCalc(it)}${exitSim(it)}${court?rightsCalc(it):''}${exitSec(it)}${court?coach(it):''}${mapSec(it)}
   <div class="card handoff"><div class="card-b hrow"><span class="mi-ic">${ic('users')}</span><div style="flex:1;min-width:220px"><b>전문가 검토 의뢰 — 계산은 여기까지 — 사람의 검토가 필요하다면</b><div class="muted" style="font-size:12.5px">사건 정보 · 출구 경로 · 입찰 상한가가 채워진 채로 접수됩니다. 상담 접수는 무료이고 사이트에서 결제를 받지 않습니다.</div></div><a class="btn y" data-go="consult-request" data-q="item=${it.id}" href="#consult-request">상담 신청</a>${court?`<a class="btn" href="#consult-rights">전문가 권리분석</a>`:''}</div></div>
   <p class="muted" style="font-size:12px">공고는 바뀔 수 있으니 입찰 전 매각물건명세서 · 현황조사서 · 감정평가서 원문을 반드시 확인하세요. 출구 경로 · 세후 수익은 공공데이터와 가정에 따른 참고 계산이며 투자자문 · 투자권유가 아닙니다.</p></div>${rail(it)}</div></div>`; };

const after = (el, id) => { const it=item(id); if(!it) return; S.last=it.id; UI.save(); runBid(el,it); runSim(el,it);
  const sticky=el.querySelector('#sticky'); const onScroll=()=>sticky&&sticky.classList.toggle('on', scrollY>380); window.onscroll=onScroll;
  el.querySelector('#bcForm')?.addEventListener('input',()=>runBid(el,it));
  el.querySelector('#esForm')?.addEventListener('input',()=>runSim(el,it));
  el.onclick = e => { const t=e.target;
    const j=t.closest('[data-jump]'); if(j){ e.preventDefault(); document.getElementById(j.dataset.jump)?.scrollIntoView({behavior:'smooth',block:'start'}); return; }
    const mk=t.closest('[data-mark]'); if(mk){ const m=MARKS[mk.dataset.mark]; modal('근거 표지 · '+m[0], `<dl class="kv kv-l"><dt>기관 · 원천</dt><dd>${m[1]}</dd><dt>쓴 칸</dt><dd>이 구역의 숫자 · 표</dd><dt>갱신 주기</dt><dd>${m[2]}</dd><dt>역할</dt><dd>${m[3]}</dd><dt>오래됨 판정</dt><dd>${m[3]==='계산용'?'2–7일 멈추면 결과에 「참고」 · 7일을 넘거나 확인하지 못하면 결과를 가림':'「오래됨」 표시만 하고 계산은 그대로'}</dd></dl>`); return; }
    const dn=t.closest('[data-density]'); if(dn){ density=dn.dataset.density; SS('density',density); UI.rerender(); return; }
    if(t.closest('[data-whyhide]')){ whyHide=true; SS('present-why',true); t.closest('.whyb').remove(); toast('안내를 감췄습니다 — 마이페이지 화면 설정에서 되살립니다'); return; }
    const esb=t.closest('[data-esb]'); if(esb){ esBasis=esb.dataset.esb; el.querySelectorAll('[data-esb]').forEach(b=>b.classList.toggle('on',b===esb)); runSim(el,it); return; }
    const tx=t.closest('[data-tax],[data-ent]'); if(tx&&tx.closest('#esForm')){ tx.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===tx)); if(tx.dataset.ent) esEnt=tx.dataset.ent; runSim(el,it); return; }
    const hf=t.closest('[data-handoff]'); if(hf){ UI.handoff(it, hf.dataset.handoff); return; }
    const ft=t.closest('[data-ftab]'); if(ft){ factTab=+ft.dataset.ftab; UI.rerender(); return; }
    const pt=t.closest('[data-ptab2]'); if(pt){ priceTab=+pt.dataset.ptab2; UI.rerender(); return; }
    const ct=t.closest('[data-ctab]'); if(ct){ coachTab=+ct.dataset.ctab; UI.rerender(); return; }
    const pc=t.closest('[data-path]'); if(pc){ pathSel=pc.dataset.path; UI.rerender(); return; }
    const py=t.closest('[data-payer]'); if(py){ R.go('explore',{payer:py.dataset.payer}); return; }
    if(t.closest('[data-guide]')){ modal('출구 경로 읽는 법', `<p>바로옥션은 물건을 「누가 돈을 주나」로 나눕니다.</p><div class="stack" style="margin-top:10px">${D.payers.map(p=>`<div><b>${p.label} — ${p.title}</b><div class="muted" style="font-size:12.5px">${p.sub} · ${p.money}</div></div>`).join('')}</div><p class="note" style="margin-top:10px">① 싸게 나온 이유 → ② 이 일이 생기면 → ③ 돈이 들어온다. 근거 세기 3 = 공적 자료 · 계산, 2 = 공고 제목 일치, 1 = 공고 글자.</p>`); return; }
    const lt=t.closest('[data-letter]'); if(lt){ UI.setLetter(lt.dataset.letter); toast('이웃 이름 · 주소는 넣지 않습니다'); location.hash='letter'; return; }
    if(t.closest('[data-noti-item]')){ toast('이 물건과 같은 조건의 새 물건 알림을 켰습니다 — 마이페이지 저장한 조건',['보기','#account-alerts']); return; }
    const dc=t.closest('[data-doc]'); if(dc){ e.preventDefault(); toast(`「${dc.dataset.doc}」 원문은 새 창으로 열립니다 (목업)`); return; }
    const cp=t.closest('[data-copy]'); if(cp){ try{ navigator.clipboard.writeText(cp.dataset.copy); }catch(_){} toast('사건번호를 복사했습니다 — 법원경매정보 경매사건검색에 붙여 넣으세요'); return; }
    if(t.closest('[data-coachnote]')){ toast('검토 노트를 만들었습니다 — 고객 검토 보고서에 요약을 실을 수 있습니다'); return; }
    if(t.closest('[data-coachpdf]')){ printPreview('AI 검토 노트', `<h1>바로옥션 AI 검토 노트 — ${it.no}</h1><p style="font-size:12px;color:#555">${esc(it.addr)} · ${UI.today}</p><ul style="margin:12px 0 0 18px;list-style:disc;font-size:13px"><li>F 감정가 ${won(it.ap)} · 최저가 ${won(it.min)}</li><li>F 출구 경로 ${it.paths.join(' · ')}</li><li>E 기준시세 ${it.mr}</li><li>P 현장 답사 · 명세서 비고 확인</li></ul><p style="font-size:11px;color:#777;margin-top:12px">파일명: 바로옥션-AI검토노트-${it.no}.pdf · 투자자문이 아닙니다.</p>`); return; }
    /* 권리분석 */
    if(!rights) return;
    if(t.closest('[data-radd]')){ rights.rows.push(['근저당',UI.today,0,'']); UI.rerender(); return; }
    const rd=t.closest('[data-rdel]'); if(rd){ rights.rows.splice(+rd.dataset.rdel,1); UI.rerender(); return; }
    const qp=t.closest('[data-qp]'); if(qp){ rights.price=+qp.dataset.qp; UI.rerender(); return; }
    if(t.closest('[data-spec]')){ rights.none=false; if(rights.ten.length<2) rights.ten.push(['주택',3000,0,'2021-05-02','2021-05-03',true,false]); toast('점유자 1명을 권리분석 칸에 넣었습니다'); UI.rerender(); return; } };
  el.onchange = e => { const t=e.target; if(!rights) return;
    if(t.dataset.rr!=null){ const v=t.dataset.f==='2'?+t.value:t.value; rights.rows[+t.dataset.rr][+t.dataset.f]=v; if(rights.done) UI.rerender(); }
    if(t.dataset.stop){ rights.stops=t.checked?[...rights.stops,t.dataset.stop]:rights.stops.filter(s=>s!==t.dataset.stop); UI.rerender(); }
    if(t.hasAttribute('data-rnone')){ rights.none=t.checked; UI.rerender(); }
    if(t.hasAttribute('data-rdone')){ rights.done=t.checked; UI.rerender(); }
    if(t.id==='rPrice'){ rights.price=+t.value; UI.rerender(); }
    if(t.id==='pdfIn'){ const f=t.files[0]; if(!f) return; if(f.size>4*1024*1024){ toast('4MB 이하 PDF만 받습니다'); return; } toast('등기부를 옮겨 적었습니다 — 고른 줄로 채우기 전에 원문과 대조하세요'); rights.rows.push(['근저당','2024-03-08',8000,'판독 · ○○저축은행']); UI.rerender(); } };
  el.querySelector('#askForm')?.addEventListener('submit', e => { e.preventDefault(); const q=el.querySelector('#askQ').value.trim()||'인수 권리가 있나요?'; el.querySelector('#askOut').innerHTML=`<div class="note" style="margin:8px 0"><b>Q. ${esc(q)}</b><p style="margin-top:6px">명세서 비고 기준으로 ${it.id==='c1'?'유치권 신고(공사대금 1.2억)가 있습니다. 성립하면 낙찰자가 그 금액을 떠안을 수 있어 입찰 상한가에서 빼고 보세요 <i class="fx">F</i>. 점유 개시 시점과 경매개시결정 기입등기 선후를 원문으로 확인해야 합니다 <i class="fx">P</i>.':'인수할 권리 표시가 없습니다 <i class="fx">F</i>. 다만 현황조사서의 점유자를 확인하세요 <i class="fx">P</i>.'}</p></div>`; });
};
R.page('item', {title:a=>(item(a)?item(a).no:'물건')+' · 물건 상세', group:'물건 상세', auth:true, isItem:true, param:'c1', nav:'discover',
  gate:['로그인하면 물건 상세가 열립니다','비회원은 물건 목록과 건수만 볼 수 있습니다. 상세 · 분석 · 관심 · 알림은 로그인한 회원에게 열립니다.',[['출구 경로 · 근거','누가 돈을 주는지, 무엇을 먼저 볼지'],['입찰 상한가 · 세후 수익','목표 수익에서 거꾸로 계산'],['권리분석 · AI 코치','등기 · 명세서를 옮겨 적고 예상 배당까지']]],
  render: id => item(id)&&item(id).src!=='onbid' ? page(item(id)) : R.pages.notfound.render(id), after });
R.page('onbid', {title:a=>(item(a)?item(a).no:'공매')+' · 공매 상세', group:'물건 상세', auth:true, isItem:true, param:'o1', nav:'discover',
  gate:['로그인하면 공매 상세가 열립니다','비회원은 물건 목록과 건수만 볼 수 있습니다.',[['회차 · 처분기관','온비드 원문과 회차별 최저입찰가'],['입찰 상한가 · 세후 수익','수의계약가까지 계산'],['지도 · 원문','대표 사진 · 위치 지도 · 사진 더 보기']]],
  render: id => item(id)&&item(id).src==='onbid' ? page(item(id)) : R.pages.notfound.render(id), after });
}
