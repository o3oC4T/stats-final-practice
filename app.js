'use strict';
const $ = s => document.querySelector(s);
const glyphs = {
  calc:'<rect x="4" y="2" rx="3" width="16" height="20"/><path d="M8 6h8v3H8zM8 13h.2M12 13h.2M16 13h.2M8 17h.2M12 17h.2M16 17h.2" stroke-width="2"/>',
  edit:'<path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M17 3a2.8 2.8 0 0 1 4 4L11 17l-5 1 1-5Z"/>',
  book:'<path d="M12 6c-3-2-6-2-10-2v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v15"/>',
  again:'<path d="M3 5v6h6M3 11a9 9 0 1 1 2.1 7"/><path d="M12 7v5l3 2"/>',
  keyboard:'<rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M5 9h.1M8.5 9h.1M12 9h.1M15.5 9h.1M19 9h.1M5 12.2h.1M8.5 12.2h.1M12 12.2h.1M15.5 12.2h.1M19 12.2h.1M8 15.5h8"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  hide:'<path d="m3 3 18 18M9 5.5l3-.5c6 0 10 7 10 7l-3 4M6 7q-2 1-4 5s4 7 10 7q2 0 4-1M10 10a3 3 0 0 0 4 4"/>',
  check:'<path d="m4 13 5 5L20 6" stroke-width="2.8"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  sort:'<path d="M7 19V4l-4 4m4-4 4 4m6-4v15l-4-4m4 4 4-4"/>',
  bolt:'<path d="M14 2 4 14h7l-1 8 10-13h-7z" fill="currentColor" stroke-width="1.5"/>',
  warn:'<path d="M10 4Q12 1 14 4L23 19q1 2-2 2H3q-3 0-2-2Z"/><path d="M12 9v5m0 3v.2"/>',
  save:'<path d="M12 3v12M7 10l5 5 5-5M4 15v5h16v-5"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/>',
};
const ico = name => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[name]+'</svg>';
document.querySelectorAll('i[data-icon]').forEach(e=>e.outerHTML=ico(e.dataset.icon));
const main = $('#main');
const storageKey = 'stats-final-practice-2026-v1';
const initial = ()=>({answers:{},id:1,b:0,hidden:false,numbered:false});
let state = initial();
try {
  let prev = JSON.parse(localStorage.getItem(storageKey));
  if(prev && prev.answers && bank[prev.id]?.[prev.b]) Object.assign(state,prev);
} catch { $('#offline').hidden=false }
function save(){
  try { localStorage.setItem(storageKey,JSON.stringify(state)) }
  catch { $('#offline').hidden=false }
}
const chapter = {7:'추정',8:'가설검정',9:'회귀분석',10:'범주형 자료분석'};
const circled = ['','①','②','③','④'];
const pad = x=>String(x).padStart(2,'0');
const key = (id,b)=>id+'-'+b;
const sets=bank[1].map((_,i)=>i);
const totalQuestions=sets.length*topics.length;
const letter=b=>String.fromCharCode(65+b);
const setKeys=b=>order().map(i=>key(i,b));
const reads = k=>k.split('-').map(Number);
const correct = k=>{const [i,j]=reads(k);return bank[i][j].correct===state.answers[k]};
const order = ()=>state.numbered ? topics.map(t=>t.id) : groups.flatMap(g=>g[1]);
const all=()=>sets.flatMap(setKeys);
const errors = ()=>all().filter(k=>state.answers[k] && !correct(k));
const view = ()=>/^#calc(-[0-9]+)?$/.test(location.hash)?'calc':['#notes','#wrong'].includes(location.hash)?location.hash.slice(1):'study';
let review = null, replay = false, drawer = false;
let calcMode=false, markOn=false;
function spotNumbers(item){
  const target=$('.examtext');
  if(!target||!markOn||!item.picks.length)return;
  const boxes=[];
  item.picks.forEach(([value,role],i)=>{
    const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);
    let node;
    while(node=walker.nextNode()){
      if(node.parentElement.closest('mark'))continue;
      if(node.parentElement.closest('td')&&node.data!==value)continue;
      // Skip partial numbers, e.g. 5% inside 25%, and keep searching the same sentence.
      let at=node.data.indexOf(value);
      while(at>=0){
        const before=node.data.slice(0,at),after=node.data.slice(at+value.length);
        const partialStart=/^\d/.test(value)&&/\d[.,]?$/.test(before);
        const partialEnd=/\d$/.test(value)&&/^(?:\d|[.,]\d)/.test(after);
        if(!partialStart&&!partialEnd)break;
        at=node.data.indexOf(value,at+1);
      }
      if(at<0)continue;
      const word=node.splitText(at);
      word.splitText(value.length);
      const mark=document.createElement('mark');
      mark.className='spot tone'+(i%4);
      mark.title=role;
      mark.textContent=value;
      word.replaceWith(mark);
      break;
    }
    boxes.push(`<span class="tone${i%4}"><b>${value}</b> → ${role}</span>`);
  });
  target.insertAdjacentHTML('afterend','<div class="numbermap">'+boxes.join('')+'</div>');
}
function active(){return review ? review.items[review.pos] : key(state.id,state.b)}
function header(){
  const mode = view();
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.dataset.tab===mode) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  $('#count').textContent=errors().length;
  document.title=({notes:'요약 노트',wrong:'오답 노트',calc:'계산기 사용법',study:'문제 풀기'})[mode]+' · 통계 벼락치기';
}
function status(i){
  const done=sets.map(b=>key(i,b)).filter(k=>state.answers[k]);
  const bad=done.filter(k=>!correct(k)).length;
  const label=sets.length+'문제 중 '+done.length+'문제 풀이, 오답 '+bad+'개';
  const icon=bad?'bad':done.length===sets.length?'good':done.length?'partial':'';
  return `<span class="status ${icon}" aria-label="${label}" title="${label}">${bad?ico('x'):icon==='good'?ico('check'):done.length||''}</span>`;
}
function setPicker(id,b){
  return `<div class="sets" role="group" aria-label="같은 유형 연습 세트">${sets.map(j=>{
    const k=key(id,j), done=state.answers[k], ok=correct(k);
    const title='연습 '+letter(j)+' · '+(done?(ok?'정답':'오답'):'미풀이');
    return `<button data-b="${j}" aria-pressed="${j===b}" title="${title}" aria-label="${title}">${letter(j)}${done?`<span class="${ok?'inkgood':'inkbad'}">${ico(ok?'check':'x')}</span>`:''}</button>`;
  }).join('')}</div>`;
}
function sidebar(){
  const total=Object.keys(state.answers).length;
  const sections=state.numbered?[['기출 번호순',order()]]:groups;
  return `<aside class="side ${drawer?'open':''}" aria-label="기출 유형 목록">
    <div class="sidehead">
      <div class="line"><h2>학습 진도</h2><span class="nums"><strong>${total}</strong> / ${totalQuestions}문제</span></div>
      <div class="bar"><div style="width:${total/totalQuestions*100}%"></div></div>
      <div class="sort"><button data-action="quick" aria-pressed="${!state.numbered}">추천순</button><button data-action="number" aria-pressed="${state.numbered}">기출 번호순</button></div>
    </div>
    <div class="sidelist">${sections.map(([name,ids])=>`<h3>${name} <small>${ids.length}</small></h3>
      ${ids.map(i=>`<button class="topic" data-id="${i}" ${state.id===i?'aria-current="true"':''}><span class="idx">${pad(i)}</span>${state.hidden?'기출 '+i+'번':topics[i-1].name}${status(i)}</button>`).join('')}`).join('')}
    </div>
  </aside>`;
}
function trick(t,b,choice){
  if(calcMode&&!state.hidden)return casio.panel(t,b,choice);
  const variant=variants[t.id]?.find(([letters])=>letters.includes(letter(b)));
  const cue=variant?.[1]??t.cue, rule=variant?.[2]??t.rule;
  const hidden=state.hidden;
  return `<aside class="trick ${hidden?'closed':''}">
    <div class="line"><h2>${ico('bolt')}빠른 풀이</h2><button class="textbtn" data-action="toggle" aria-expanded="${!hidden}" title="H 키">${ico(hidden?'eye':'hide')}${hidden?'보기':'가리기'}</button></div>
    ${!hidden&&casio.plan(t.id,b)?`<button class="calcswap" data-action="calculator" title="C 키">${ico('calc')}이 문제 계산기 풀이 <kbd>C</kbd></button>`:''}
    ${hidden?`<div class="unhide"><img src="pencil.svg" alt=""><p>먼저 혼자 풀어 보세요.</p><button class="btn" data-action="toggle">풀이 보기 <kbd>H</kbd></button></div>`:
    `<div class="cue"><strong>${cue}</strong><img src="pencil.svg" alt=""></div>
    <p class="rule">${rule}</p>
    <div class="original"><h3>기출 ${t.id}번에 대입하면 <span>기출 답 ${circled[t.ans]}</span></h3><p>${t.original}</p></div>
    <div class="trap"><h3>${ico('warn')}헷갈리기 쉬운 부분</h3><p>${t.trap}</p></div>`}
  </aside>`;
}
function labelNext(){
  if(review)return review.pos===review.items.length-1?'복습 마치기':'다음 오답';
  if(order().at(-1)!==state.id)return '다음 유형';
  if(state.b+1<sets.length)return '연습 '+letter(state.b+1)+' 시작';
  return all().some(k=>!state.answers[k])?'안 푼 문제로':'결과 보기';
}
function question(){
  const k=active(), [id,b]=reads(k), t=topics[id-1], item=bank[id][b];
  const choice=replay?0:state.answers[k], ok=choice===item.correct;
  const prevOff=review?review.pos===0:all()[0]===k;
  const detail=item.extra? (item.extra.startsWith('<div')?item.extra:`<div class="given">${item.extra}</div>`):'';
  return `<section class="work">
    <div class="headrow">
      <div><div class="eyebrow"><span>기출 ${pad(id)}번</span><em></em>${t.ch}장 ${chapter[t.ch]}${review?` <em></em>오답 복습 ${review.pos+1} / ${review.items.length}`:''}</div><h1>${state.hidden?'실전 연습':t.name}</h1></div>
      ${review?`<button class="btn" data-action="stop">복습 종료</button>`:
      setPicker(id,b)}
    </div>
    <div class="pair">
      <div class="quiz">
        <section class="card" aria-label="연습 ${letter(b)}">
          <div class="qmeta"><span>연습문제 ${letter(b)}${review?'':`<small>${letter(b)} 세트 ${setKeys(b).filter(x=>state.answers[x]).length}/${topics.length} 완료</small>`}</span><div class="qtools">${item.picks.length?`<button class="textbtn findnum" data-action="numbers" aria-pressed="${markOn}" title="N 키">${markOn?'표시 끄기':'숫자 찾기'} <kbd>N</kbd></button>`:''}${choice?`<button class="textbtn" data-action="retry">${ico('again')}다시 풀기</button>`:''}</div></div>
          <div class="examtext"><h2 class="ask">${item.ask}</h2>${detail}</div>
          <div class="options">${item.options.map((s,j)=>{
            const n=j+1, yes=choice&&n===item.correct,no=choice===n&&!ok;
            return `<button class="opt ${yes?'yes':no?'no':''}" data-answer="${n}" ${choice?'disabled':''}><span class="number">${n}</span><span>${s}</span>${yes||no?ico(yes?'check':'x'):''}</button>`
          }).join('')}</div>
          ${choice?`<div class="feedback ${ok?'right':'miss'}"><b>${ok?'정답이에요':'정답은 '+circled[item.correct]+'이에요'}</b><span>${item.why}</span></div>`:''}
        </section>
        <div class="pager"><button class="btn prev" data-action="prev" ${prevOff?'disabled':''}>${ico('left')}이전</button>
          ${!review&&choice?`<button class="textbtn repeat" data-action="another" title="같은 유형에서 다음 세트로 이동">같은 유형 더 풀기 <kbd>↓</kbd></button>`:`<span class="keyhint">${choice?'<kbd>Enter</kbd> 다음':'<kbd>1</kbd> ~ <kbd>4</kbd> 보기 선택'}</span>`}
          <button class="btn primary" data-action="next">${labelNext()}${ico('right')}</button></div>
      </div>
      ${trick(t,b,choice)}
    </div>
  </section>`;
}
function notes(){
  const lesson=([title,ids])=>`<section class="summary"><h2>${title}<span>${ids.length}개 유형</span></h2>
    ${ids.map(i=>{const t=topics[i-1];return `<article>
    <div class="abc"><span>${pad(i)}</span><b>${t.name}</b><small>기출 답 ${circled[t.ans]}</small></div>
    <div class="noterule"><p>${t.rule}</p><p class="ex">${t.original}</p>
      ${groups[2][1].includes(i)?`<p class="hint">${t.trap}</p>`:''}</div>
    <button class="goto" data-go="${i}" aria-label="${i}번 풀기">풀기 ${ico('right')}</button></article>`}).join('')}</section>`;
  return `<div class="page notes">
    <div class="line pagetitle"><div><h1>시험 직전 요약 노트</h1><p>기출 19개 유형의 풀이와 정답입니다. 연습문제의 보기 순서는 달라요.</p></div><a class="btn primary" href="quick.pdf" download="통계학_기말_두장요약.pdf">${ico('save')}PDF 저장</a></div>
    <div class="sheet"><h1 class="printonly">통계학 기말　·　먼저 챙길 14문제 <small>1 / 2</small></h1>
      ${lesson(groups[0])}${lesson(groups[1])}
      <div class="footnote">적합성은 이론 비율과 비교하는 문제, 독립성은 한 집단의 두 특성, 동질성은 여러 집단의 비율 비교다.</div>
    </div>
    <div class="sheet math"><h1 class="printonly">통계학 기말　·　계산 5문제 <small>2 / 2</small></h1>
      ${lesson(groups[2])}
      <div class="footnote"><b>계산기 통계 모드</b>　자료 한 줄 입력 → 평균 x̄, 표본표준편차 sₓ 확인. 계산기에서 σₓ는 분모가 n이므로 표본표준편차 자리에 쓰지 않는다.<br><b>손계산</b>　s² = [제곱의 합 − (합계)² ÷ n] ÷ (n − 1). 예를 들어 4번은 (63 − 19²/7) ÷ 6 ≈ 1.905, 루트를 씌우면 s ≈ 1.38이다.</div>
      <p class="assume">기출에서 생략된 조건은 답안에 맞춰 3·4번은 양측 5%, 7번은 두 수를 표본평균으로 보고 신뢰수준 95%로 두었다. 새 문제에서는 제시된 조건을 우선한다.</p>
    </div>
  </div>`;
}
function wrong(){
  const list=errors(), total=Object.keys(state.answers).length;
  return `<div class="page wrong">
    <div class="line pagetitle"><div><h1>오답 노트 <span>${list.length}</span></h1><p>${totalQuestions}문제 중 ${total}문제 풀이 · 현재 정답 ${total-list.length}개 · 오답 ${list.length}개</p></div>
    ${list.length?`<button class="btn primary" data-action="review">${ico('again')}오답만 다시 풀기</button>`:''}</div>
    ${list.length?`<div class="wronglist">${list.map(k=>{
      const [i,b]=reads(k), t=topics[i-1], item=bank[i][b];
      return `<button class="missed" data-review="${k}"><div><div class="eyebrow"><span>기출 ${pad(i)}번</span><em></em>연습 ${letter(b)} · ${t.name}</div>
      <p>${item.ask}</p></div>${ico('right')}</button>`}).join('')}</div>
      <p class="assume">다시 풀어서 맞힌 문제는 오답 노트에서 빠집니다.</p>`:
      `<div class="empty"><img src="pencil.svg" alt=""><h2>${total===totalQuestions?totalQuestions+'문제 모두 정답이에요!':total?'지금까지 푼 문제는 모두 맞았어요.':'아직 틀린 문제가 없어요.'}</h2><p>${total===totalQuestions?'요약 노트에서 헷갈렸던 부분만 다시 짚어 보세요.':'틀린 문제는 여기 모아서 다시 풀 수 있어요.'}</p><a class="btn primary" ${total===totalQuestions?'href="#notes"':'href="#study" data-action="continue"'}>${total===totalQuestions?'요약 노트 보기':'문제 풀기'}${ico('right')}</a></div>`}
  </div>`;
}
function render(move=false){
  header();
  const y=$('.sidelist')?.scrollTop||0, mode=view();
  if(mode==='calc')main.innerHTML=casio.page();
  else if(mode==='notes')main.innerHTML=notes();
  else if(mode==='wrong'&&!review)main.innerHTML=wrong();
  else if(review)main.innerHTML='<div class="review">'+question()+'</div>';
  else {
    main.innerHTML=`<div class="layout"><button class="openlist btn" data-action="drawer" aria-expanded="${drawer}">${ico('list')}기출 유형 목록${ico('down')}</button>${sidebar()}${question()}</div>`;
    const sc=$('.sidelist'), cur=$('.topic[aria-current]');
    sc.scrollTop=y;
    const r=cur.getBoundingClientRect(), sr=sc.getBoundingClientRect();
    if(r.bottom>sr.bottom||r.top<sr.top) sc.scrollTop+=r.top-sr.top-sr.height/2;
  }
  if($('.examtext')){const [i,j]=reads(active());spotNumbers(bank[i][j]);}
  if(move){ main.focus({preventScroll:true});window.scrollTo(0,0) }
}
function changePage(){
  review=null;replay=false;drawer=false;markOn=calcMode&&!state.hidden;
  render(true);
}
function toTopic(k){
  [state.id,state.b]=reads(k);replay=false;drawer=false;markOn=calcMode&&!state.hidden;
  save();
  if(view()!=='study')location.hash='study';
  else render(true);
}
function switchSet(step){
  if(!review)toTopic(key(state.id,(state.b+step+sets.length)%sets.length));
}
function shift(step){
  if(review){
    if(review.pos+step<0)return;
    if(review.pos+step>=review.items.length)return changePage();
    review.pos+=step;replay=true;markOn=calcMode&&!state.hidden;render(true);return;
  }
  const ks=all(), n=ks.indexOf(active())+step;
  if(n<0)return;
  if(n>=ks.length){
    const first=ks.find(k=>!state.answers[k]);
    if(!first){location.hash='wrong';return}
    return toTopic(first);
  }
  toTopic(ks[n]);
}
function answer(n){
  const k=active();
  if(!replay&&state.answers[k])return;
  state.answers[k]=n;replay=false;
  save();render();
  main.focus({preventScroll:true});
  $('#announce').textContent=$('.feedback').textContent;
  const fb=$('.feedback').getBoundingClientRect();
  if(fb.bottom>innerHeight-8) $('.feedback').scrollIntoView({block:'nearest'});
}
function startReview(k){
  const items=errors();
  if(!items.length)return;
  review={items,pos:Math.max(0,items.indexOf(k))};
  replay=true;markOn=calcMode&&!state.hidden;render(true);
}
function action(name){
  switch(name){
    case 'next':return shift(1);
    case 'another':return switchSet(1);
    case 'prev':return shift(-1);
    case 'retry':replay=true;render(true);return;
    case 'review':return startReview();
    case 'continue':return toTopic(all().find(k=>!state.answers[k])||active());
    case 'stop':return changePage();
    case 'toggle':state.hidden=!state.hidden;calcMode=false;markOn=false;break;
    case 'calculator':calcMode=!calcMode;markOn=calcMode;state.hidden=false;break;
    case 'numbers':markOn=!markOn;break;
    case 'number':case 'quick':state.numbered=name==='number';break;
    case 'drawer':drawer=!drawer;break;
    case 'keys':return $('#keys').showModal();
    case 'close':return $('dialog[open]')?.close();
    case 'askreset':$('#keys').close();return $('#reset').showModal();
    case 'reset':$('#reset').close();state=initial();calcMode=false;markOn=false;review=null;replay=false;drawer=false;save();location.hash='study';return render(true);
  }
  save();render();
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button,a');
  if(!el||el.disabled)return;
  const d=el.dataset;
  if(d.action){e.preventDefault();return action(d.action)}
  if(d.answer)return answer(+d.answer);
  if(d.review)return startReview(d.review);
  if(d.id)return toTopic(key(+d.id,state.b));
  if(d.calcgo){state.hidden=false;calcMode=true;return toTopic(key(+d.calcgo,state.b))}
  if(d.go)return toTopic(key(+d.go,state.b));
  if('b' in d)return toTopic(key(state.id,+d.b));
  if(d.tab==='wrong'&&review)changePage();
});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  if($('dialog[open]')){if(e.key==='?')action('close');return}
  if(e.key==='?')return action('keys');
  if(view()!=='study'&&!review)return;
  const v=e.key.toLowerCase();
  if('1234'.includes(v)&&v.length===1)return answer(+v);
  if(v==='arrowright'||v==='arrowleft'){e.preventDefault();return shift(v==='arrowright'?1:-1)}
  if(!review&&(v==='arrowup'||v==='arrowdown')){
    e.preventDefault();return switchSet(v==='arrowup'?-1:1);
  }
  if(!review&&e.shiftKey&&/^Key[A-Z]$/.test(e.code)){
    const target=e.code.charCodeAt(3)-65;
    if(sets.includes(target))return toTopic(key(state.id,target));
  }
  if(e.code==='KeyC'||v==='c')return action('calculator');
  if((e.code==='KeyN'||v==='n')&&$('.findnum'))return action('numbers');
  if(e.code==='KeyH'||v==='h')return action('toggle');
  if(e.code==='KeyR'||v==='r')return action('retry');
  if(!review&&(v==='a'||v==='b'))return toTopic(key(state.id,+(v==='b')));
  if(v==='enter'&&state.answers[active()]&&!replay&&!e.target.closest('button,a')){
    e.preventDefault();shift(1);
  }
});
window.addEventListener('hashchange',changePage);
render();
