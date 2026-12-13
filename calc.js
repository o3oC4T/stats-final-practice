// Casio fx-350ES PLUS (2nd edition). All button sequences are for this model.
const casio=(()=>{
  const docs='https://support.casio.com/global/ko/calc/manual/fx-82ESPLUS_85ESPLUS_95ESPLUS_350ESPLUS_ko/';
  const guide=docs+'using_calculation_modes/stat.html';
  const nums=[2,3,4,6,7,16,17];
  const names={2:'모평균 t 검정',3:'모분산 χ² 검정',4:'대응표본 t 검정',6:'모평균 신뢰구간',7:'두 평균 차이의 신뢰구간',16:'기대도수',17:'적합성 검정'};
  const start='MODE 2 1', comp='MODE 1', mean='SHIFT 1 4 2', sx='SHIFT 1 4 4';
  const val=x=>x<0?'(−) '+Math.abs(x):String(x);
  const fmt=(x,d=4)=>String(Number(x.toFixed(d))).replace('-','−');
  const arr=a=>a.map(x=>val(x)+' =').join(' ');
  const interval=(m,w)=>('['+(m-w).toFixed(2)+', '+(m+w).toFixed(2)+']').replaceAll('-','−');
  const sum=a=>a.reduce((s,x)=>s+x,0);
  const stat=xs=>{
    const n=xs.length,m=sum(xs)/n,s2=sum(xs.map(x=>(x-m)**2))/(n-1);
    return {n,m,s2,s:Math.sqrt(s2)};
  };
  const direct=(title,seq,result,tip)=>({mode:'COMP',steps:[[title,seq]],result,tip});
  const dataStep=(xs,title='X열에 숫자마다 = 입력')=>[title,arr(xs)+' AC'];
  function test(xs,mu,paired=false,sub=false){
    const {n,m,s}=stat(xs);
    const expr=paired?mean:'( '+mean+' − '+mu+' )';
    const steps=[dataStep(xs,sub?'각 열에서 후 − 전을 구해 X열에 입력':paired?'차이 d만 X열에 입력':'X열에 숫자마다 = 입력'),
      ['t값을 한 번에 계산',expr+' ÷ '+sx+' × √ '+n+' =']];
    return {mode:'STAT',steps,result:'t ≈ '+fmt((m-mu)*Math.sqrt(n)/s),
      check:'평균 '+fmt(m)+'  ·  sₓ ≈ '+fmt(s)+'  ·  n = '+n,
      tip:(xs.some(x=>x<0)?'음수는 (−) 키로 시작한다. ':'')+(paired?'차이 한 줄만 쓰므로 1-VAR를 고른다. 마지막 √ 뒤에는 쌍의 수를 넣는다.':'첫 SHIFT 묶음은 평균, 두 번째는 sₓ다. 중간에 =를 누르지 않는다. 마지막 √ 뒤에는 입력한 자료 수를 넣는다.')};
  }
  function variance(xs,v){
    const {n,s2}=stat(xs);
    return {mode:'STAT',steps:[dataStep(xs),['sₓ를 제곱하고 n − 1을 곱하기',sx+' x² × '+(n-1)+' ÷ '+v+' =']],
      result:'χ² = '+fmt((n-1)*s2/v),check:'s² ≈ '+fmt(s2)+'  ·  n = '+n,
      tip:'x²는 숫자 2가 아니라 제곱 키다. 끝에는 문제의 모분산 '+v+'을 넣는다.'};
  }
  function ci(m,n,s,z,varianceGiven=false,marginOnly=false){
    const w=z*s/Math.sqrt(n);
    return {mode:'COMP',steps:[['한쪽 폭 구하기',z+' × '+s+' ÷ √ '+n+' =']],
      result:'한쪽 폭 ≈ '+w.toFixed(2)+(marginOnly?'':' → '+interval(m,w)),
      tip:(varianceGiven?'모분산 '+s*s+'의 제곱근 '+s+'을 쓴다. ':'')+(marginOnly?'한쪽 폭만 물었으므로 여기서 끝낸다.':'중심 '+m+'에서 화면의 값만큼 빼고 더한다. 보기가 멀리 떨어져 있으면 아래쪽 끝만 맞춰도 된다.')};
  }
  function diff(a,b,n,k,v,t){
    const m=a-b,w=t*Math.sqrt(v*(1/n+1/k));
    const root=n===k?v+' × 2 ÷ '+n:v+' × ( 1 ÷ '+n+' + 1 ÷ '+k+' )';
    return {mode:'COMP',steps:[['양 끝의 합부터 확인','( '+a+' − '+b+' ) × 2 =','합이 '+fmt(2*m)+'인 보기만 남긴다.'],
      ['여러 개 남으면 한쪽 폭 계산',t+' × √ ( '+root+' ) =']],
      result:fmt(m)+' ± '+w.toFixed(2)+' → '+interval(m,w),
      tip:(n===k?'두 집단의 인원이 같아서 1/'+n+' + 1/'+n+'을 2/'+n+'으로 줄였다.':'두 집단의 인원이 달라서 1/n₁과 1/n₂를 따로 더한다.')+' 루트 안에 합동분산까지 넣는다.'};
  }
  const candy=[
    [200,[50,30,20],[70,60,70],5.99],
    [100,[25,25,25,25],[24,27,26,23],7.815],
    [120,[50,25,25],[80,22,18],5.991],
    [100,[40,40,20],[42,37,21],5.991],
    [100,[30,40,30],[42,40,18],5.991],
    [100,[25,25,25,25],[24,26,28,22],7.815],
    [200,[70,20,10],[116,36,48],9.21],
    [200,[10,20,30,40],[17,43,61,79],7.815],
    [200,[60,40],[104,96],3.841],
    [100,[20,50,30],[4,59,37],5.991]
  ];
  function expected(n,p,obs,crit,exam=false){
    const e=p.map(x=>n*x/100),same=p.every(x=>x===p[0]);
    const steps=[];
    if(exam||same)steps.push(['전체 개수 확인',obs.join(' + ')+' =','전체 '+n+'개']);
    if(same)steps.push(['같은 비율이면 종류 수로 나누기','Ans ÷ '+p.length+' =']);
    else if(exam)steps.push(['바로 앞 합계로 10% 계산','Ans ÷ 10 =','10%는 40개. 20%는 두 배, 30%는 세 배다.']);
    else steps.push(['첫 비율부터 계산',n+' × '+p[0]+' ÷ 100 =','첫 칸은 '+e[0]+'개. 나머지도 비율만 바꾼다.']);
    return {mode:'COMP',steps,result:e.join(', '),tip:same||exam?'Ans는 직전 계산 결과다. 중간에 다른 계산을 하면 값이 바뀐다.':'% 키를 찾는 대신 비율을 곱한 다음 100으로 나눈다. 같은 비율은 한 번만 계산한다.'};
  }
  function goodness(n,p,obs,crit){
    const e=p.map(x=>n*x/100),part=obs.map((x,i)=>(x-e[i])**2/e[i]),mx=Math.max(...part),i=part.indexOf(mx);
    if(mx>crit)return direct((i+1)+'번째 칸부터 확인','( '+obs[i]+' − '+e[i]+' ) x² ÷ '+e[i]+' =',
      '한 칸만으로 '+fmt(mx)+' > '+crit+' → 기각','모든 칸이 0 이상이다. 이 한 칸만으로 기준을 넘었으니 나머지는 계산하지 않는다.');
    const d=obs.map((x,i)=>Math.abs(x-e[i]));
    const same=e.every(x=>x===e[0]);
    const seq=same?'( '+d.map(x=>x+' x²').join(' + ')+' ) ÷ '+e[0]+' =':d.map((x,j)=>x+' x² ÷ '+e[j]).join(' + ')+' =';
    const q=sum(part);
    return {mode:'COMP',steps:[['각 칸의 차이에서 부호 빼기','',d.join(', ')+' 순서로 넣는다.'],['한 줄로 더하기',seq]],
      result:'Q ≈ '+fmt(q)+(q>crit?' > '+crit+' → 기각':' < '+crit+' → 기각 못 함'),
      tip:same?'기대도수가 전부 같아서 맨 끝에 한 번만 나눌 수 있다.':'한 칸이 기준보다 작다고 멈추지 않는다. 각 칸의 제곱을 해당 기대도수로 나눈 뒤 더한다.'};
  }
  const past={
    2:test([10,12,11,9,11,10,13,12],10),
    3:variance([20,22,24,21,23,20,25,22,21,22],4),
    4:test([2,4,1,3,2,5,2],0,true),
    6:ci(101,10,5,1.96),
    7:diff(20,15,10,10,4.95,2.101),
    16:expected(400,[30,20,20,10,10,10],[84,79,75,79,36,47],11.07,true),
    17:goodness(400,[30,20,20,10,10,10],[84,79,75,79,36,47],11.07)
  };
  const cases={
    2:['8개 자료 · 기준 평균 10 · 오른쪽 단측 5%','2.1602 > 1.895 → 기각 · ②','평균은 11, 표본분산은 1.7143이다. ‘한 번 입력하고 계속 쓰는 값’에서 두 값의 버튼을 확인한다.'],
    3:['10개 자료 · 기준 모분산 4','2.70 < 6 < 19.02 → 기각 못 함 · ②','기출에 방향과 유의수준이 없어 양측 5%로 계산했다.'],
    4:['7쌍의 차이 · 기준 차이 0','5.2034 > 2.447 → 기각 · ②','기출에 방향과 유의수준이 없어 양측 5%로 계산했다. 보기의 2.7은 차이의 평균이다.'],
    6:['n = 10 · 모표준편차 5 · 신뢰수준 95%','101 ± 3.10 → [97.90, 104.10] · ①','이 기출은 모든 보기의 중심이 101이다. 평균을 직접 확인하려면 아래 순서대로 X열에 넣는다.'],
    7:['두 평균 20과 15 · 각 10명 · 합동분산 4.95','2.91 + 7.09 = 10 → ①','이 문제는 첫 줄에서 끝난다. 폭은 두 수를 표본평균으로 보고 신뢰수준 95%를 가정해 확인했다.'],
    16:['비율 30%, 20%, 20%, 10%, 10%, 10%','120, 80, 80, 40, 40, 40 → ①','비율의 비가 3∶2∶2∶1∶1∶1인 보기가 하나면 계산 없이 고를 수 있다.'],
    17:['오렌지색 관측 79 · 기대 40 · 임계값 11.07','38.025 > 11.07 → 기각 · ②','38.025는 오렌지색의 몫이다. 전체 Q를 묻는 문제라면 여섯 칸을 더해 50.775가 된다.']
  };
  const raw2=[
    [[4,6,5,7,8],4],[[12,11,9,10,8],11],[[12,13,11,14,10],11],[[16,18,16,18],19],
    null,null,[[20,22,21,23,19,21,22,20],20],null,null,[[17,18,17,19,19],20]];
  const raw3=[
    [[3,5,5,7,5],4],[[2,4,5,6,8],1],[[7,7,8,9,9],8],[[10,13,14,15,18],2],
    null,null,null,null,[[1,4,4,4,7],1],null];
  const raw4=[[1,2,3,2,2],[-1,0,1,2,3],[1,3,1,3],[-3,-2,-1,0,1],[1,3,2,4,0],[-2,-1,-3,-2],null,null,null,[0,1,2,1,0,2]];
  const oneCI=[[70,36,12,1.96],[50,25,10,1.645,true],[80,64,8,1.96],[30,25,5,1.96,true],[120,100,20,1.645],[7,36,1.2,2.576],[45,16,8,1.96,true,true],[40,81,18,2.576]];
  const twoCI=[[18,12,9,9,4.5,2.12],[14,18,10,10,20,2.101],[25,19,10,10,5,2.101],[32,35,8,8,9,2.145],[78,72,6,12,4,2.12],[9,9,9,9,4.5,2.12],[50,42,5,5,10,1.86],[27,22,12,12,6,2.819],[71,68,8,24,6,2.042],[16,13,6,6,3,1.812]];
  const quick={
    '2E':['( 54 − 50 ) ÷ 4 × √ 6 =','t ≈ 2.4495','240명 중 실제로 뽑은 6명만 쓴다. 양측이므로 |t|와 2.571을 비교한다.'],
    '2F':['( 54 − 50 ) ÷ 4 × √ 6 =','t ≈ 2.4495','오른쪽 단측이다. 양측 문제와 t가 같아도 이번 기준은 2.015다.'],
    '2H':['( 72 − 76 ) ÷ 6 × √ 9 =','t = −2','9명을 뽑았으므로 n = 9. 분산 36에서 루트를 씌운 6으로 나눈다. 왼쪽 기준은 −1.860이다.'],
    '2I':['( 46 − 43 ) ÷ 3 × √ 10 =','t ≈ 3.1623','하루 생산량 500은 제외한다. 10개를 조사했고, 분산 9의 제곱근이 3이다.'],
    '3E':['8 × 3 ÷ 4 =','χ² = 6','표본 수 9에서 1을 뺀다. 표본평균 18은 쓰지 않는다.'],
    '3F':['9 × 2 x² ÷ 3 x² =','χ² = 4','두 값 모두 표준편차이므로 각각 제곱한다.'],
    '3G':['6 × 5 ÷ 2 =','χ² = 15','(n − 1) × 표본분산 ÷ 기준 모분산. 평균 105는 필요 없다.'],
    '3H':['10 × 3 ÷ 10 =','χ² = 3','앞의 10은 11 − 1, 뒤의 10은 기준 모분산이다. 왼쪽 경계보다 작은지 확인한다.'],
    '3J':['5 × 6 ÷ 5 =','χ² = 6','표본평균 15는 빼고 (n − 1) × 표본분산 ÷ 기준 모분산만 쓴다.'],
    '4G':['2 ÷ 2 × √ 9 =','t = 3','9쌍에서 차이의 평균과 표준편차가 이미 주어졌다. 1% 양측 기준과 비교한다.'],
    '4H':['(−) 1.5 ÷ 2 × √ 16 =','t = −3','첫 키는 음수 기호 (−)다. 분산 4를 표준편차 2로 바꾼다.'],
    '4I':['1 ÷ 2 × √ 8 =','t ≈ 1.4142','전후 두 번씩 측정해도 8쌍이면 8을 넣는다.'],
    '5H':['( 4 + 10 ) ÷ 2 =','합동분산 7','인원이 같으면 두 분산의 단순평균으로 끝낸다.'],
    '5I':['( 4 × 3 + 8 × 6 ) ÷ 12 =','합동분산 5','인원에서 하나씩 빼면 4, 8이다. 합계 12로 나누고 두 표본평균은 쓰지 않는다.'],
    '5J':['11 + 14 − 2 =','자유도 23','각 집단의 인원에서 1명씩 빼면 된다.'],
    '6I':['√ ( 25 ÷ 100 ) =','기존의 0.5배','기존 n을 새 n으로 나눈 뒤 루트를 씌운다.'],
    '6J':['( 56.08 + 63.92 ) ÷ 2 =','평균 60 · 한쪽 폭 3.92','이어 63.92 − Ans = 을 누르면 한쪽 폭이다.'],
    '8A':['0.64 × 100 =','64%','Y의 변동을 설명한 비율이다.'],
    '8B':['( (−) 0.7 ) x² × 100 =','49%','음수는 괄호 안에 넣는다. r만 주어지면 제곱한다.'],
    '8C':['0.72 × 100 =','72%','이미 R²이므로 다시 제곱하지 않는다.'],
    '8D':['( 1 − 0.81 ) × 100 =','19%','설명되지 않은 부분을 물었으므로 1에서 뺀다.'],
    '8E':['0.36 × 100 =','36%','R 제곱 열만 본다. 수정된 R 제곱은 제외한다.'],
    '8F':['350 ÷ 500 =','R² = 0.7','회귀제곱합을 총제곱합으로 나눈다.'],
    '8G':['( 1 − 200 ÷ 800 ) × 100 =','75%','잔차 ÷ 총합은 설명하지 못한 비율이다.'],
    '8H':['( 0.58 − 0.46 ) × 100 =','12%p','새 비율에서 원래 비율을 뺀다.'],
    '8I':['0.93 × 100 =','93%','표본에서 설명한 변동의 비율이다.'],
    '8J':['(−) √ 0.49 =','r = −0.7','기울기 −2에서 부호만 가져온다.'],
    '9I':['84 − 90 =','잔차 −6','실제값에서 예측값을 뺀다. 음수이면 0선 아래에 있다.'],
    '11J':['3 × 2 =','6 증가','원래 단위이므로 비표준화 계수 3을 쓴다.'],
    '12E':['1 ÷ 0.05 =','VIF = 20','허용오차의 역수를 구한다.'],
    '12F':['1 − 0.96 =','허용오차 0.04','다른 X로 설명하지 못하는 부분을 구한다.'],
    '13E':['7 − 1 =','자유도 6','미리 정한 비율이면 범주 수에서 하나만 뺀다.'],
    '13J':['6 − 1 − 2 =','자유도 3','자료에서 추정한 모수 두 개도 뺀다.']
  };
  function plan(id,b){
    const tag=id+letter(b);
    if(id===2&&raw2[b])return test(...raw2[b]);
    if(id===3&&raw3[b])return variance(...raw3[b]);
    if(id===4&&raw4[b])return test(raw4[b],0,true,b===4||b===5);
    if(id===6&&oneCI[b])return ci(...oneCI[b]);
    if(id===7)return diff(...twoCI[b]);
    if(id===16)return expected(...candy[b]);
    if(id===17)return goodness(...candy[b]);
    if(id===14){
      if(b===5)return direct('열 수 구하기','8 ÷ ( 3 − 1 ) + 1 =','5열','행 수에서 1을 빼서 나누고 1을 더한다.');
      const [r,c]=[[4,3],[2,3],[2,5],[4,4],[4,5],[],[3,5],[2,2],[3,4],[4,2]][b];
      return direct(b===8?'3행 4열 보기를 확인':'행과 열에서 1씩 빼기','( '+r+' − 1 ) × ( '+c+' − 1 ) =','자유도 '+(r-1)*(c-1),
        b===9?'두 열을 합치면 4행 2열이 된다.':'합계 행과 열은 빼고 센다. 전체 인원은 계산에 넣지 않는다.');
    }
    if(quick[tag])return direct('일반 계산',...quick[tag]);
    if(id===18||id===19||tag==='13F'){
      const alpha=bank[id][b].picks[0][0];
      const one=alpha==='1%';
      return {mode:'비교',steps:[['유의수준을 소수로 읽기','',alpha+' = '+(one?'0.01':'0.05')],
        [id===18?'ANOVA 표에서 회귀 행만':id===19?'상수를 빼고 X₁, X₂, X₃ 행만':'본문에 있는 유의확률만','',
        tag==='19I'?'유의하지 않은 변수를 물었다. 기준보다 p값이 큰 것만 찾는다.':'유의확률 p가 이 기준 이하면 유의하다.']],
        tip:id===18?'F와 R²는 넣지 않는다. 회귀 행의 p값으로 전체 모형만 판단한다.':id===19?'계수나 t값의 크기는 건너뛰고 맨 오른쪽 p값만 본다.':'p가 기준보다 크면 기각할 근거가 부족하다.'};
    }
    return null;
  }
  function keys(s){
    return '<span class="keyrun">'+s.match(/SHIFT 1 4 [1-4]|(?:[0-9.]+ )?=|[^ ]+/g).map(group=>'<span class="keyunit">'+group.split(' ').map(k=>'<kbd class="'+(k==='SHIFT'?'shift':k==='AC'||k==='='?'enter':k==='MODE'?'modekey':'')+'">'+k+'</kbd>').join(' ')+'</span>').join(' ')+'</span>';
  }
  function steps(p,compact=false){
    const intro=p.mode==='STAT'?['1-VAR 입력표 열기',start,'2는 STAT, 1은 1-VAR. '+(compact?'빈 표에서 시작한다.':'이전 자료가 남아 있으면 아래의 삭제 방법부터 확인한다.')]:
      p.mode==='COMP'?['일반 계산 화면으로',comp,compact?'':'이미 COMP면 생략한다. STAT에서 나가면 입력표는 지워진다.']:null;
    return '<ol class="runs">'+[...(intro?[intro]:[]),...p.steps].map(([title,s,note])=>'<li><b>'+title+'</b>'+(s?keys(s):'')+(note?'<p>'+note+'</p>':'')+'</li>').join('')+'</ol>';
  }
  function panel(t,b,choice){
    const p=plan(t.id,b);
    const body=p?steps(p,true)+(p.result?`<details class="lcd" ${choice?'open':''}><summary>계산 결과 확인</summary><strong>${p.result}</strong>${p.check?'<small>'+p.check+'</small>':''}</details>`:'')+
      '<p class="calcnote">'+p.tip+'</p>':'<p class="noentry">이 문제는 계산기 없이 보기를 대조하면 된다.</p><p class="rule">'+(variants[t.id]?.find(([set])=>set.includes(letter(b)))?.[2]??t.rule)+'</p>';
    return `<aside class="trick miniCalc">
      <div class="line"><h2>${ico('calc')}계산기 풀이</h2><button class="textbtn" data-action="calculator">${ico('left')}빠른 풀이</button></div>
      <div class="modelrow">fx-350ES PLUS · 연습 ${letter(b)}${p?'<b>'+p.mode+'</b>':''}</div>
      ${body}
      ${p?.mode==='STAT'?'<div class="extrahelp">값마다 =, 마지막에도 = 다음 AC. 자료를 다시 보려면 SHIFT 1 2.</div>':p?.mode==='COMP'?'<div class="extrahelp">분수나 루트가 보이면 S⇔D를 누른다.</div>':''}
      <a class="gocalc" href="#calc${nums.includes(t.id)?'-'+t.id:''}">기출 버튼표와 입력 팁 ${ico('right')}</a>
    </aside>`;
  }
  const shortcuts=[
    ['표본 수 n','SHIFT 1 4 1 =','입력한 개수 확인'],
    ['평균 x̄',mean+' =','t의 분자'],
    ['표본표준편차 sₓ',sx+' =','t의 분모'],
    ['표본분산 s²',sx+' x² =','모분산 검정'],
    ['합계 Σx','SHIFT 1 3 2 =','입력값 합산']
  ];
  const reference=()=>'<div class="lookup">'+shortcuts.map(([title,line,hint])=>'<div><b>'+title+'</b>'+keys(line)+'<small>'+hint+'</small></div>').join('')+'</div>';
  function sources(){
    return '<div class="casiosrc">CASIO 공식 사용설명서 '+[['using_calculation_modes/stat.html','통계 계산'],['basic_calculations/toggling_calculation.html','소수 변환'],['basic_calculations/memory_functions.html','Ans'],['calculation_calculator/configuring_calculator.html','표시 설정']].map(([link,title])=>'<a target="_blank" rel="noopener noreferrer" href="'+docs+link+'">'+title+'</a>').join('')+'</div>';
  }
  function sheet(){
    return `<section class="buttonsheet">
      <h1>통계학 기말　·　계산기 버튼표</h1><p>CASIO fx-350ES PLUS　2nd edition / NATURAL-V.P.A.M.</p>
      <h2>① 원자료가 한 줄로 나오면　${keys(start)}</h2>
      <p>X열에 값 하나마다 =를 누른다. 마지막 값도 =로 확정한 뒤 AC로 계산 화면에 나온다. 자료는 남아 있다.</p>
      ${reference()}
      <p>각 줄은 독립적으로 사용한다. 식 중간에 평균 또는 sₓ를 불러올 때는 맨 끝의 =를 생략한다. SHIFT 1 4 3은 σₓ이므로 주의한다.</p>
      <h2>② 기출 숫자 그대로 누르기</h2>
      <p>2·3·4번은 MODE 2 1로 빈 표부터 연다. 6·7·16·17번은 일반 계산 MODE 1을 쓴다.</p>
      ${nums.map(id=>`<article><b>${id}번　${names[id]}</b><div>${past[id].steps.map(([name,seq])=>keys(seq)).join('')}<p>${({2:'평균 11, 분산 1.7143',3:'χ² = 6',4:'평균 2.7143, sₓ ≈ 1.3801',6:'한쪽 폭 3.10',7:'폭 확인 시 5 ± 2.09',16:'10%는 40개',17:'오렌지 한 칸'})[id]}　·　${cases[id][1]}</p></div></article>`).join('')}
      <h2>③ 실수 줄이기</h2>
      <p><b>다음 문제</b>　SHIFT 1 2로 입력표를 연 뒤, 이전 자료가 필요 없을 때만 SHIFT 1 3 2로 표 전체를 삭제한다.<br>
      <b>음수</b>　맨 앞에 (−) 키를 쓴다.　<b>소수</b>　분수나 루트가 뜨면 S⇔D.　<b>Ans</b>　직전 계산 결과를 불러온다.<br>
      <b>판정</b>　계산기는 통계량까지 구한다. 단측·양측과 임계값은 문제나 분포표에서 확인한다. p값은 유의수준 이하면 기각한다.</p>
      <p>생략된 기출 조건은 3·4번 양측 5%, 7번 신뢰수준 95%로 가정했다. 6번은 보기의 중심이 모두 101이다. 17번은 한 칸의 값이다.</p>
      ${sources()}
    </section>`;
  }
  function page(){
    let id=Number(location.hash.split('-')[1]);
    if(!nums.includes(id))id=2;
    const p=past[id], [about,conclusion,remark]=cases[id];
    return `<div class="page calculator">
      <div class="line pagetitle"><div><h1>계산기 사용법</h1><p>CASIO fx-350ES PLUS · 2nd edition / NATURAL-V.P.A.M.</p></div>
        <a href="buttons.pdf" class="btn primary" download="통계학_계산기_한장.pdf">${ico('save')}버튼표 PDF</a>
      </div>
      <div class="casgrid"><div class="casleft">
      <div class="castabs" aria-label="기출 번호">${nums.map(n=>`<a href="#calc-${n}" ${n===id?'aria-current="true"':''}>${n}번</a>`).join('')}</div>
      <section class="calcbox example">
        <div class="line"><h2>기출 ${id}번　${names[id]}</h2><b class="modebadge">${p.mode}</b></div>
        <p class="casabout">${about}</p>
        ${steps(p)}
        <div class="lcd"><small>화면에서 확인할 값</small><strong>${p.result}</strong>${p.check?'<small>'+p.check+'</small>':''}</div>
        <p class="judgement">${conclusion}</p>
        <p class="calcnote">${p.tip}</p><p class="calcnote">${remark}</p>
        ${id===6?'<details class="checkmean"><summary>평균 101도 확인하기</summary>'+keys(start)+keys(arr([100,105,98,102,107,95,101,103,99,100])+' AC')+keys(mean+' =')+'</details>':''}
        <button class="btn" data-calcgo="${id}">같은 유형 연습하기 ${ico('right')}</button>
      </section></div>
      <div class="casright">
        <section class="calcbox">
          <h2>한 번 입력하고 계속 쓰는 값</h2>
          <p>${keys(start)} 으로 X열을 열고 한 값마다 =를 누른다. 마지막 = 다음에 AC를 누르면 통계 계산 화면이 된다.</p>
          ${reference()}
          <p>각 줄은 따로 누른다. <b>SHIFT 1 4</b>까지 같고 끝의 2가 평균, 4가 표본표준편차다. 3은 모표준편차 σₓ다.</p>
        </section>
        <section class="calcbox smallhelp"><h2>버튼을 잘못 눌렀다면</h2>
          <details open><summary>입력값 수정 또는 다음 문제 시작</summary>
          <p>${keys('SHIFT 1 2')} 로 입력표에 돌아간다. 방향키로 칸을 고르고 새 값과 =를 누른다. 행 하나는 DEL로 지운다.</p>
          <p><b>이전 표를 전부 지울 때만</b> 입력표 안에서 ${keys('SHIFT 1 3 2')} (Edit → Del-A)를 누른다. AC로 나온 계산 화면에서는 같은 순서가 합계 호출이다.</p></details>
          <details><summary>분수, 루트, 음수, Ans</summary><p>분수나 루트 결과는 ${keys('S⇔D')}로 소수로 바꾼다. 음수를 입력할 때는 뺄셈 키와 구분해서 ${keys('(−)')} 키를 쓴다. Ans는 가장 최근 결과다. 10처럼 묶인 숫자는 1, 0을 연달아 누른다.</p><p>STAT은 한 줄 입력으로 바뀐다. √ 뒤 숫자가 식의 끝이면 =로 마쳐도 된다. 7번은 √ 뒤 괄호 전체를 넣는다.</p></details>
          <details><summary>FREQ 열이 보이거나 일반 계산으로 돌아갈 때</summary><p>같은 수를 반복해서 입력했다면 FREQ는 모두 1이어야 한다. 자료 입력 전에 ${keys('SHIFT MODE ↓ 3 2')}로 FREQ를 숨길 수 있다. 통계 형식을 바꾸거나 ${keys(comp)}로 STAT을 나가면 입력표가 지워진다.</p></details>
          <details><summary>기각 여부도 계산기가 알려 주나?</summary><p>이 기종에서는 위 식으로 통계량을 구하고 문제에 주어진 임계값과 직접 비교한다. 기준이 없다면 검정 방향, 유의수준, 자유도에 맞는 분포표가 필요하다. 회귀분석 표에 p가 있으면 p ≤ α인지 확인한다.</p></details>
        </section>
      </div></div>
      ${sources()}
    </div>`;
  }
  return {page,panel,sheet,plan,nums,past};
})();
