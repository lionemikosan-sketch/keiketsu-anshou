/* ======================================================================
   ツボガチャ & 361穴図鑑（経穴暗唱スタンプラリーの「ツボガチャ」タブ）
   チャレンジでポイントをためて、ガチャで十四経361穴のカードを集める。
   レア度は「要穴の肩書きの数」で決まる：なし＝★1、1つ＝★2、2つ＝★3、3つ以上＝★4。
   アプリ本体（index.html）の store・save・M・MI・STAGES・stCount・sfx・tone・buzz・toast・
   openSheet・closeSheet・confetti・tsubo・esc・ruby・col・setTab・reduced と Zukan を使う。
   ====================================================================== */
const Gacha=(()=>{
const COST=10,COST10=100,GIFT=30,DAILY=10,STAMP_BONUS=100,PAST_MAX=500;

// ---------- 要穴の肩書き ----------
const L=s=>s.split(" ");
const YIN=new Set(["LU","SP","HT","KI","PC","LR"]);
const SHU={
  井:L("少商 商陽 厲兌 隠白 少衝 少沢 至陰 湧泉 中衝 関衝 足竅陰 大敦"),
  滎:L("魚際 二間 内庭 大都 少府 前谷 足通谷 然谷 労宮 液門 侠渓 行間"),
  兪:L("太淵 三間 陥谷 太白 神門 後渓 束骨 太渓 大陵 中渚 足臨泣 太衝"),
  経:L("経渠 陽渓 解渓 商丘 霊道 陽谷 崑崙 復溜 間使 支溝 陽輔 中封"),
  合:L("尺沢 曲池 足三里 陰陵泉 少海 小海 委中 陰谷 曲沢 天井 陽陵泉 曲泉")};
const GOGYO={yin:"木火土金水",yang:"金水木火土"};
const GEN=L("太淵 合谷 衝陽 太白 神門 腕骨 京骨 太渓 大陵 陽池 丘墟 太衝");
const RAKU={列欠:"",偏歴:"",豊隆:"",公孫:"",通里:"",支正:"",飛揚:"",大鍾:"",内関:"",外関:"",光明:"",蠡溝:"",長強:"督脈",鳩尾:"任脈",大包:"脾の大絡"};
const GEKI={孔最:"",温溜:"",梁丘:"",地機:"",陰郄:"",養老:"",金門:"",水泉:"",郄門:"",会宗:"",外丘:"",中都:"",交信:"陰蹻脈",跗陽:"陽蹻脈",築賓:"陰維脈",陽交:"陽維脈"};
const BO={中府:"肺",天枢:"大腸",中脘:"胃",章門:"脾",巨闕:"心",関元:"小腸",中極:"膀胱",京門:"腎",膻中:"心包",石門:"三焦",日月:"胆",期門:"肝"};
const YU=L("肺兪 厥陰兪 心兪 肝兪 胆兪 脾兪 胃兪 三焦兪 腎兪 大腸兪 小腸兪 膀胱兪");
const HACHIE={章門:"臓会",中脘:"腑会",膻中:"気会",膈兪:"血会",陽陵泉:"筋会",太淵:"脈会",大杼:"骨会",懸鍾:"髄会"};
const HACHIMYAKU={公孫:"衝脈",内関:"陰維脈",足臨泣:"帯脈",外関:"陽維脈",後渓:"督脈",申脈:"陽蹻脈",列欠:"任脈",照海:"陰蹻脈"};
const GEGO={足三里:"胃",上巨虚:"大腸",下巨虚:"小腸",委中:"膀胱",委陽:"三焦",陽陵泉:"胆"};
const SISO={足三里:"肚腹",委中:"腰背",列欠:"頭項",合谷:"面口"};
const par=s=>s?`（${s}）`:"";
function tagsOf(mid,n){
  const t=[];
  Object.keys(SHU).forEach((k,j)=>{if(SHU[k].includes(n))t.push(`${k}${GOGYO[YIN.has(mid)?"yin":"yang"][j]}穴`);});
  if(GEN.includes(n))t.push("原穴");
  if(n in RAKU)t.push(RAKU[n]==="脾の大絡"?"絡穴（脾の大絡）":"絡穴"+par(RAKU[n]));
  if(n in GEKI)t.push("郄穴"+par(GEKI[n]));
  if(n in BO)t.push(`募穴（${BO[n]}）`);
  if(YU.includes(n))t.push("背部兪穴");
  if(n in HACHIE)t.push(`八会穴（${HACHIE[n]}）`);
  if(n in HACHIMYAKU)t.push(`八脈交会穴（${HACHIMYAKU[n]}）`);
  if(n in GEGO)t.push(`下合穴（${GEGO[n]}）`);
  if(n in SISO)t.push(`四総穴（${SISO[n]}）`);
  return t;
}
const RAR=[
  {k:"n",star:1,name:"ノーマル",rate:62,back:1},
  {k:"r",star:2,name:"レア",rate:30,back:2},
  {k:"sr",star:3,name:"スーパーレア",rate:6.5,back:5},
  {k:"ssr",star:4,name:"レジェンド",rate:1.5,back:15}];
let CARDS=null;const BY={};
function cards(){
  if(CARDS)return CARDS;CARDS=[];let no=0;
  M.forEach(m=>m.pts.forEach((p,i)=>{no++;const tags=tagsOf(m.id,p.n);
    const c={id:m.id+(i+1),no,m:m.id,i,n:p.n,y:p.y,tags,r:Math.min(3,tags.length)};CARDS.push(c);BY[c.id]=c;}));
  return CARDS;
}
const pool=r=>cards().filter(c=>c.r===r);

// ---------- ポイント ----------
const dayKey=(t=Date.now())=>{const d=new Date(t);return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;};
function ptsFor(l){
  if(l.mode==="rally"){const s=(typeof ALLST!=="undefined"?ALLST:STAGES)[l.stage-1],cnt=s?stCount(s):10;
    if(l.status==="clear")return {p:cnt+20,why:`第${l.stage}段階クリア`};
    if(l.status==="over")return {p:Math.round(cnt/2)+5,why:`第${l.stage}段階 完走`};
    if(l.status==="fail")return {p:5,why:"スタンプラリーに挑戦"};
    return {p:0,why:""};}
  if(l.mode==="zukan")return {p:(l.correct||0)+(l.total&&l.correct===l.total?5:0),why:"ずかん練習"};
  if(l.mode==="cumul")return {p:(l.done||0)*2+(l.status==="clear"?10:0),why:"累積リハーサル"};
  if(l.mode==="cont"||l.mode==="single")return {p:(l.done||0)+(l.status==="clear"?10:0),why:l.mode==="cont"?"連続モード":"個別モード"};
  return {p:0,why:""};
}
function st(){
  if(!store.gacha||typeof store.gacha!=="object"){
    // これまでの記録もポイントに換算する（たくさん練習してきた人でも一度に配りすぎないよう上限つき）
    const past=Math.min(PAST_MAX,store.logs.reduce((a,l)=>a+ptsFor(l).p,0)+Object.keys(store.official||{}).length*STAMP_BONUS);
    store.gacha={pt:GIFT+past,earned:GIFT+past,got:{},pulls:0,day:"",hist:[],welcome:{gift:GIFT,past},seen:{}};
    save();
  }
  const g=store.gacha;g.got=g.got||{};g.hist=g.hist||[];g.seen=g.seen||{};
  return g;
}
function award(l){
  const g=st(),{p,why}=ptsFor(l);if(p<=0)return;
  let bonus=0;const today=dayKey();if(g.day!==today){g.day=today;bonus=DAILY;}
  g.pt+=p+bonus;g.earned+=p+bonus;save();badge();
  setTimeout(()=>coinPop(p+bonus,bonus?`${why}／きょうの初チャレンジ+${DAILY}`:why),450);
}
function bonus(n,why){const g=st();g.pt+=n;g.earned+=n;save();badge();setTimeout(()=>coinPop(n,why),900);}

// ---------- 部品 ----------
const COIN=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#FFC83D" stroke="#E59E12" stroke-width="2"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#fff" stroke-width="1.6" opacity=".75"/><path d="M12 7.6v8.8M9.2 10.2h5.6" stroke="#B9700A" stroke-width="2" stroke-linecap="round"/></svg>`;
const stars=(r,on=true)=>`<span class="g-stars" aria-label="星${r+1}つ">${"★".repeat(r+1)}</span>`;
let uid=0;
function machine(){
  const id="gm"+(++uid);
  const caps=[[66,150,0],[98,160,1],[132,158,2],[164,150,3],[84,128,4],[116,134,5],[148,130,6],[178,126,1],[58,120,2],[104,108,3],[136,104,0],[166,102,4],[78,100,6],[120,84,5],[150,78,2],[94,78,1],[120,58,3]];
  const C=["#FFC83D","#3D6FD6","#E5402B","#33A866","#8A61CF","#FF9F55","#D2559A"];
  return `<svg class="g-mach" viewBox="0 0 240 300" aria-hidden="true">
    <defs><clipPath id="${id}c"><circle cx="120" cy="96" r="77"/></clipPath>
      <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A3D"/><stop offset="1" stop-color="#E85C10"/></linearGradient></defs>
    <ellipse cx="120" cy="292" rx="94" ry="7" fill="rgba(122,46,6,.18)"/>
    <rect x="96" y="12" width="48" height="18" rx="9" fill="#D4520A"/>
    <circle cx="120" cy="96" r="82" fill="#FFF8F1"/>
    <g clip-path="url(#${id}c)"><g class="g-caps">${caps.map(([x,y,k])=>`<g transform="translate(${x} ${y}) rotate(${(x*7+y)%60-30})"><circle r="15" fill="#fff" stroke="rgba(58,36,24,.18)" stroke-width="1.2"/><path d="M-15 0a15 15 0 0 1 30 0z" fill="${C[k]}"/></g>`).join("")}</g></g>
    <circle cx="120" cy="96" r="82" fill="none" stroke="#fff" stroke-width="6"/>
    <circle cx="120" cy="96" r="85.5" fill="none" stroke="rgba(212,82,10,.28)" stroke-width="1.6"/>
    <path d="M58 62a72 72 0 0 1 44-36" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>
    <rect x="82" y="168" width="76" height="16" rx="6" fill="#D4520A"/>
    <rect x="26" y="178" width="188" height="108" rx="26" fill="url(#${id}b)"/>
    <path d="M26 254H214V260a26 26 0 0 1-26 26H52a26 26 0 0 1-26-26Z" fill="#D4520A" opacity=".55"/>
    <rect x="50" y="190" width="140" height="26" rx="13" fill="#fff"/>
    <text x="120" y="208.5" text-anchor="middle" font-size="15" font-weight="900" fill="#D4520A" letter-spacing="2">ツボガチャ</text>
    <g class="g-handle"><circle cx="82" cy="248" r="21" fill="#FFC83D" stroke="#fff" stroke-width="4"/><rect x="76" y="230" width="12" height="36" rx="6" fill="#fff"/></g>
    <rect x="134" y="228" width="58" height="42" rx="12" fill="#7A2E06" opacity=".75"/>
    <rect x="140" y="234" width="46" height="18" rx="8" fill="#5A2104" opacity=".55"/>
  </svg>`;
}
function capsule(r){return `<span class="g-cap c${r}"><i class="t"></i><i class="b"></i><b class="sh"></b></span>`;}

// カード（大）：おもて＝位置図と肩書き、うら＝取り方とおもな効果（tsubo-info.js）
const info=c=>typeof TSUBO_INFO!=="undefined"&&TSUBO_INFO[c.m]?TSUBO_INFO[c.m][c.i]:null;
const NOTE="効果は、東洋医学で伝えられてきた主治と、いまよく使われる症状の例です。";
function card(c,{isNew=false,cnt=0,flip=true}={}){
  const m=MI[c.m],R=RAR[c.r],inf=info(c),fl=flip&&inf;
  const art=typeof Zukan!=="undefined"&&Zukan.mini?Zukan.mini(c.m,c.i):"";
  const top=`<div class="tc-top"><span class="tc-code">${m.short} ${c.i+1}</span>${stars(c.r)}</div>`;
  return `<div class="tcard r${c.r} ${fl?"can-flip":""}" style="--mc:${col(c.m)}" ${fl?'role="button" aria-label="カードを裏返す"':""}><div class="tc-flip">
    <div class="tc-in">
      ${isNew?`<span class="tc-new">NEW!</span>`:""}
      ${top}
      <div class="tc-art">${art}${fl?`<span class="tc-turn">↻ 取り方・効果</span>`:""}</div>
      <div class="tc-name">${ruby(c.n,c.y)}</div>
      <div class="tc-mer"><i></i>${esc(m.name)}</div>
      <div class="tc-tags">${c.tags.length?c.tags.map(t=>`<span>${esc(t)}</span>`).join(""):`<span class="none">要穴の肩書きなし</span>`}</div>
      <div class="tc-foot"><span>No.${String(c.no).padStart(3,"0")}</span><b>${R.name}</b>${cnt>1?`<span class="tc-cnt">×${cnt}</span>`:"<span></span>"}</div>
    </div>
    ${fl?`<div class="tc-back">${top}<div class="tb-name">${ruby(c.n,c.y)}</div>${infoHTML(inf)}<span class="tc-turn back">↻ おもてへ</span></div>`:""}
  </div></div>`;
}
function infoHTML(inf){
  return `<div class="tb-sec"><h4>取り方</h4><p>${esc(inf[0])}</p></div><div class="tb-sec eff"><h4>おもな効果</h4><p>${esc(inf[1])}</p></div><p class="tb-note">${NOTE}</p>`;
}
// どこに置いたカードでも、タップで裏返す
document.addEventListener("click",e=>{const t=e.target.closest(".tcard.can-flip");if(!t)return;t.classList.toggle("flipped");tone(t.classList.contains("flipped")?880:660,.07,"sine",.16);buzz(8);});

// ---------- ガチャを引く ----------
function roll(minR=0){
  const x=Math.random()*100;let r=x<1.5?3:x<8?2:x<38?1:0;
  if(r<minR)r=Math.random()<1.5/8?3:2;   // 10連の★3以上確定枠
  const g=st(),pl=pool(r),un=pl.filter(c=>!g.got[c.id]);
  const from=un.length&&Math.random()<0.5?un:pl;   // まだ持っていないツボが少し出やすい
  return from[Math.random()*from.length|0];
}
let busy=false;
function pull(n){
  const g=st(),cost=n===10?COST10:COST;
  if(busy)return;
  if(g.pt<cost){toast(`あと ${cost-g.pt}pt でまわせます`);return;}
  busy=true;g.pt-=cost;
  const picks=[];for(let k=0;k<n;k++)picks.push(roll());
  if(n===10&&!picks.some(c=>c.r>=2))picks[9]=roll(2);
  const res=picks.map(c=>{const isNew=!g.got[c.id];g.got[c.id]=(g.got[c.id]||0)+1;const back=isNew?0:RAR[c.r].back;g.pt+=back;return {c,isNew,back};});
  g.pulls+=n;g.hist=res.map(x=>x.c.id).reverse().concat(g.hist).slice(0,30);
  save();badge();
  play(res,n);
}

// 効果音
const gsfx={
  crank:k=>{for(let i=0;i<k;i++)tone(i%2?240:200,.05,"square",.06,i*.11);},
  drop:()=>{tone(300,.14,"sine",.5,0,120);tone(520,.06,"triangle",.15,.16);},
  open:r=>{const base=[784,988,1175,1568];base.forEach((f,i)=>tone(f*(r>=2?1.06:1),.18,"triangle",.2,i*.07));if(r>=3){[1047,1319,1568,2093].forEach((f,i)=>tone(f,.4,"sine",.16,.3+i*.09));}},
  wow:()=>{tone(392,.5,"sawtooth",.05,0,1568);tone(1568,.6,"triangle",.12,.45);},
  coin:()=>{tone(988,.07,"square",.07);tone(1319,.28,"square",.07,.07);},
};

function play(res,n){
  const top=Math.max(...res.map(x=>x.c.r)),quick=reduced();
  const ov=document.createElement("div");ov.id="gx";ov.className=`gx top${top} ${n===10?"ten":"one"}`;
  ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","ガチャの結果");
  ov.innerHTML=`<div class="gx-rays"></div><div class="gx-flash"></div>
    <div class="gx-in"><div class="gx-mach" id="gx-mach">${machine()}</div>
      <div class="gx-stage" id="gx-stage"></div>
      <p class="gx-msg" id="gx-msg" role="status">ガチャ ガチャ…</p>
      <div class="gx-act" id="gx-act"></div></div>
    <button class="gx-skip" id="gx-skip">スキップ</button>`;
  document.body.appendChild(ov);
  const T=[];const at=(ms,f)=>T.push(setTimeout(f,quick?Math.min(ms,60):ms));
  const stageEl=$("#gx-stage",ov),msg=$("#gx-msg",ov),act=$("#gx-act",ov),mach=$("#gx-mach",ov);
  let finished=false;
  const finishAll=()=>{if(finished)return;finished=true;T.forEach(clearTimeout);$("#gx-skip",ov).hidden=true;mach.classList.add("away");
    if(n===1)reveal1(true);else{build10(true);openAll(true);}};
  $("#gx-skip",ov).onclick=finishAll;
  // 1) ハンドルを回す
  at(80,()=>{mach.classList.add("turn");gsfx.crank(n===10?14:9);buzz(20);});
  if(top>=3)at(n===10?1400:950,()=>{ov.classList.add("hot");msg.innerHTML="<b>…！？ なんだか光ってる！</b>";gsfx.wow();buzz([30,40,30]);});
  else if(top>=2)at(n===10?1400:950,()=>{ov.classList.add("warm");});
  // 2) カプセルが出る
  at(n===10?1900:1300,()=>{mach.classList.add("away");if(n===1)drop1();else build10(false);});

  function drop1(){
    const {c}=res[0];
    stageEl.innerHTML=`<button class="gx-capbtn" id="gx-cap" aria-label="カプセルをひらく">${capsule(c.r)}</button>`;
    gsfx.drop();buzz(25);msg.textContent="タップしてひらこう！";
    const b=$("#gx-cap",ov);b.onclick=()=>{if(b.classList.contains("opening"))return;b.classList.add("opening");buzz(15);setTimeout(()=>reveal1(false),quick?0:620);};
  }
  function reveal1(skip){
    const {c,isNew,back}=res[0];finished=true;$("#gx-skip",ov).hidden=true;
    stageEl.innerHTML=`<div class="gx-burst"></div><div class="gx-card">${card(c,{isNew,cnt:st().got[c.id]})}</div>`;
    ov.classList.add("shown");gsfx.open(c.r);buzz(c.r>=3?[40,30,60]:30);
    if(c.r>=3&&!skip)setTimeout(()=>{confetti();sfx.fanfare();},300);
    msg.innerHTML=(isNew?`<b>${RAR[c.r].name}</b>「${esc(c.n)}」をゲット！`:`もう持ってた！ かけら <b>+${back}pt</b>`)+"<br><small>カードをタップすると、取り方と効果が見られるよ</small>";
    actions();
  }
  // 10連
  function build10(skip){
    stageEl.innerHTML=`<div class="gx-grid">${res.map((x,k)=>`<button class="gx-slot" data-k="${k}" style="--d:${k*90}ms" aria-label="カプセル${k+1}をひらく">${capsule(x.c.r)}</button>`).join("")}</div>`;
    if(!skip){gsfx.drop();msg.textContent="タップでひらく（ぜんぶひらくもOK）";
      act.innerHTML=`<button class="btn-p" id="gx-all">ぜんぶひらく</button>`;$("#gx-all",ov).onclick=()=>openAll(false);}
    $$(".gx-slot",ov).forEach(b=>b.onclick=()=>{if(b.classList.contains("op")){zoom(+b.dataset.k);return;}open1(b);check10();});
  }
  function open1(b,silent){
    const k=+b.dataset.k,{c,isNew}=res[k];
    b.classList.add("op",`r${c.r}`);if(isNew)b.classList.add("nw");
    b.innerHTML=`<span class="mini r${c.r}" style="--mc:${col(c.m)}">${isNew?`<em>NEW</em>`:""}${stars(c.r)}<b>${esc(c.n)}</b><small>${esc(MI[c.m].short)}</small></span>`;
    b.setAttribute("aria-label",`${c.n} ${RAR[c.r].name}${isNew?" 新しく入手":""}`);
    if(!silent){tone(880+c.r*180,.12,"triangle",.18);if(c.r>=3){gsfx.open(3);buzz([40,30,60]);}else buzz(12);}
  }
  function openAll(skip){
    const rest=$$(".gx-slot:not(.op)",ov);
    if(skip){rest.forEach(b=>open1(b,true));check10(true);return;}
    act.innerHTML="";rest.forEach((b,j)=>setTimeout(()=>{open1(b);if(j===rest.length-1)check10();},j*130));
  }
  function check10(skip){
    if($$(".gx-slot:not(.op)",ov).length)return;
    finished=true;$("#gx-skip",ov).hidden=true;ov.classList.add("shown");
    const nw=res.filter(x=>x.isNew).length,back=res.reduce((a,x)=>a+x.back,0);
    msg.innerHTML=`NEW <b>${nw}枚</b>${back?` · かけら <b>+${back}pt</b>`:""}<br><small>カードをタップすると大きく見られます</small>`;
    if(top>=3&&!skip)setTimeout(()=>{confetti();sfx.fanfare();},200);else if(!skip)sfx.fanfare();
    actions();
  }
  function zoom(k){
    const {c,isNew}=res[k];
    const z=document.createElement("div");z.className="gx-zoom";z.innerHTML=`<div class="gx-card">${card(c,{isNew,cnt:st().got[c.id]})}</div><p>カードをタップで裏返す・外側をタップでもどる</p>`;
    z.onclick=e=>{if(!e.target.closest(".tcard"))z.remove();};ov.appendChild(z);tone(660,.08,"sine",.2);
  }
  function actions(){
    const g=st(),cost=n===10?COST10:COST;
    act.innerHTML=`<button class="btn-p" id="gx-again" ${g.pt<cost?"disabled":""}>もう${n===10?"10連":"1回"}<small>${COIN}${cost}pt（のこり ${g.pt}pt）</small></button>
      <div class="gx-2"><button class="btn-s" id="gx-book">図鑑で見る</button><button class="btn-s" id="gx-close">とじる</button></div>`;
    const close=then=>{busy=false;ov.classList.add("bye");setTimeout(()=>{ov.remove();render();then&&then();},250);};
    $("#gx-again",ov).onclick=()=>{busy=false;ov.remove();pull(n);};
    $("#gx-book",ov).onclick=()=>close(()=>{tabSeg="book";render();const id=res[0].c.id;setTimeout(()=>{const t=$(`.bk-t[data-c="${id}"]`);if(t)t.scrollIntoView({block:"center"});},60);});
    $("#gx-close",ov).onclick=()=>close();
  }
}

// ---------- 画面 ----------
let tabSeg="gacha",filt="all";
function badge(){const b=$('#tabbar [data-tab="gacha"]');if(b)b.classList.toggle("has-dot",st().pt>=COST);}
function counts(){const g=st();const got=cards().filter(c=>g.got[c.id]);
  return {got:got.length,byR:RAR.map((_,r)=>({have:got.filter(c=>c.r===r).length,all:pool(r).length}))};}
function render(){
  const v=$("#v-gacha");if(!v)return;
  const g=st(),C=counts(),pct=Math.round(C.got/cards().length*100);
  v.innerHTML=`<div class="wrap ga">
    <header class="ga-hero">
      <div class="ga-top"><div class="ga-ttl"><small>361穴をあつめよう</small><h1>ツボガチャ</h1></div>
        <div class="ga-wallet" aria-label="ポイント"><span class="coin">${COIN}</span><b>${g.pt}</b><small>pt</small></div></div>
      <div class="seg ga-seg" role="group" aria-label="表示の切り替え"><button data-gs="gacha" aria-pressed="${tabSeg==="gacha"}">ガチャ</button><button data-gs="book" aria-pressed="${tabSeg==="book"}">361穴図鑑 <b>${C.got}</b></button></div>
    </header>
    ${tabSeg==="gacha"?gachaPane(g,C):bookPane(g,C,pct)}
  </div>`;
  $$("[data-gs]",v).forEach(b=>b.onclick=()=>{tabSeg=b.dataset.gs;render();v.scrollTop=0;});
  $$("[data-pull]",v).forEach(b=>b.onclick=()=>pull(+b.dataset.pull));
  $$("[data-f]",v).forEach(b=>b.onclick=()=>{filt=b.dataset.f;render();});
  $$(".bk-t",v).forEach(b=>b.onclick=()=>detail(b.dataset.c));
  $$("[data-hist]",v).forEach(b=>b.onclick=()=>detail(b.dataset.hist));
  badge();
  if(g.welcome&&!g.welcome.done)welcomeSheet();
}
function gachaPane(g,C){
  const can1=g.pt>=COST,can10=g.pt>=COST10;
  const hist=g.hist.slice(0,10).map(id=>BY[id]||(cards(),BY[id])).filter(Boolean);
  return `<section class="ga-stage">
      <div class="ga-mach">${machine()}<div class="ga-mas">${tsubo(can1?"happy":"normal")}</div></div>
      <div class="ga-btns">
        <button class="ga-pull" data-pull="1" ${can1?"":"disabled"}><span>1回まわす</span><small>${COIN}${COST}pt</small></button>
        <button class="ga-pull ten" data-pull="10" ${can10?"":"disabled"}><em>★3以上 1枚確定</em><span>10連まわす</span><small>${COIN}${COST10}pt</small></button>
      </div>
      <p class="ga-need">${can1?`あと <b>${Math.floor(g.pt/COST)}回</b> まわせるよ`:`あと <b>${COST-g.pt}pt</b> で1回まわせる！ 練習してためよう`}</p>
    </section>
    ${hist.length?`<section><div class="sec-h"><h2>さいきん出たツボ</h2><span>タップでカード</span></div>
      <div class="ga-hist">${hist.map(c=>`<button class="hchip r${c.r}" data-hist="${c.id}" style="--mc:${col(c.m)}"><i></i>${esc(c.n)}</button>`).join("")}</div></section>`:""}
    <section class="box ga-how"><div class="sec-h"><h2>ポイントのため方</h2></div>
      <ul>
        <li><b>練習（連続・個別）</b><span>できた数×1pt、完走で＋10pt</span></li>
        <li><b>累積リハーサル</b><span>1周×2pt、完走で＋10pt</span></li>
        <li><b>スタンプラリー</b><span>クリアで「穴の数＋20pt」、時間オーバーでも完走なら半分＋5pt、挑戦するだけで5pt</span></li>
        <li><b>ずかんの練習</b><span>正解×1pt、全問正解で＋5pt</span></li>
        <li><b>本番の合格スタンプ</b><span>＋${STAMP_BONUS}pt</span></li>
        <li><b>その日はじめてのチャレンジ</b><span>＋${DAILY}pt</span></li>
      </ul>
      <p class="hint">もう持っているツボが出たら「かけら」としてポイントが少し戻ります（★1:1pt〜★4:15pt）。これまでにためた合計 <b>${g.earned}pt</b></p>
    </section>
    <section class="box ga-rate"><div class="sec-h"><h2>レア度と出る確率</h2></div>
      <p class="hint">レア度は<b>要穴の肩書きの数</b>で決まります。たとえば太淵は「兪土穴・原穴・八会穴（脈会）」の3つで★4。</p>
      <div class="rate-rows">${RAR.slice().reverse().map(R=>{const r=R.star-1,b=C.byR[r];
        return `<div class="rate r${r}"><span class="rk">${stars(r)}<b>${R.name}</b></span><span class="rp">${R.rate}%</span><span class="rc">${b.have}/${b.all}</span><small>${["要穴の肩書きなし","肩書き1つ","肩書き2つ","肩書き3つ以上"][r]}</small></div>`;}).join("")}</div>
    </section>`;
}
function bookPane(g,C,pct){
  const show=c=>filt==="all"||(filt==="have"&&g.got[c.id])||(filt==="miss"&&!g.got[c.id])||(filt==="rare"&&c.r>=2);
  return `<section class="box bk-sum">
      <div class="bk-ring" style="--p:${pct}"><b>${C.got}</b><small>/ ${cards().length}</small></div>
      <div class="bk-rows">${RAR.slice().reverse().map(R=>{const r=R.star-1,b=C.byR[r];return `<div class="bk-r r${r}"><span>${stars(r)}</span><i style="--w:${b.all?b.have/b.all*100:0}%"></i><b>${b.have}/${b.all}</b></div>`;}).join("")}</div>
    </section>
    <div class="seg bk-filt" role="group" aria-label="しぼりこみ">${[["all","ぜんぶ"],["have","もってる"],["miss","まだ"],["rare","★3以上"]].map(([k,l])=>`<button data-f="${k}" aria-pressed="${filt===k}">${l}</button>`).join("")}</div>
    ${M.map(m=>{const cs=cards().filter(c=>c.m===m.id),have=cs.filter(c=>g.got[c.id]).length,list=cs.filter(show);
      if(!list.length)return "";
      return `<section class="bk-mer" style="--mc:${col(m.id)}"><div class="bk-mh"><i></i><b>${esc(m.name)}</b><span>${have}/${cs.length}</span>${have===cs.length?`<em>コンプ！</em>`:""}</div>
        <div class="bk-grid">${list.map(c=>{const n=g.got[c.id]||0,nw=n&&!g.seen[c.id];
          return n?`<button class="bk-t got r${c.r} ${nw?"nw":""}" data-c="${c.id}" aria-label="${c.i+1} ${c.n} ${RAR[c.r].name}"><span class="no">${c.i+1}</span>${stars(c.r)}<b>${esc(c.n)}</b>${n>1?`<span class="cnt">×${n}</span>`:""}</button>`
            :`<button class="bk-t none r${c.r}" data-c="${c.id}" aria-label="${c.i+1}番 まだ持っていない ${RAR[c.r].name}"><span class="no">${c.i+1}</span>${stars(c.r)}<b>？</b></button>`;}).join("")}</div></section>`;}).join("")}`;
}
function detail(id){
  cards();const c=BY[id];if(!c)return;const g=st(),n=g.got[c.id]||0;
  if(n&&!g.seen[c.id]){g.seen[c.id]=1;save();const t=$(`.bk-t[data-c="${id}"]`);if(t)t.classList.remove("nw");}
  const list=cards(),k=list.indexOf(c);
  const sc=openSheet(`<div class="dt">
      <div class="dt-nav"><button class="dt-arrow" id="dtPrev" aria-label="前のツボ" ${k?"":"disabled"}>‹</button>
        ${n?card(c,{cnt:n,flip:false}):`<div class="tcard none r${c.r}"><div class="tc-in"><div class="tc-top"><span class="tc-code">${esc(MI[c.m].short)} ${c.i+1}</span>${stars(c.r)}</div><div class="tc-q">？</div><p class="tc-yet">まだ出ていないツボです<br>ガチャで見つけよう！</p><div class="tc-foot"><span>No.${String(c.no).padStart(3,"0")}</span><b>${RAR[c.r].name}</b><span></span></div></div></div>`}
        <button class="dt-arrow" id="dtNext" aria-label="次のツボ" ${k<list.length-1?"":"disabled"}>›</button></div>
      ${n&&info(c)?`<div class="dt-info" style="--mc:${col(c.m)}">${infoHTML(info(c))}</div>`:""}
      ${n?`<button class="btn-p" id="dtMap">経絡ずかんで場所を見る</button>`:""}
      <button class="btn-s" id="dtClose">とじる</button></div>`);
  $("#dtPrev",sc).onclick=()=>detail(list[k-1].id);
  $("#dtNext",sc).onclick=()=>detail(list[k+1].id);
  $("#dtClose",sc).onclick=closeSheet;
  const mp=$("#dtMap",sc);if(mp)mp.onclick=()=>{closeSheet();setTab("zukan");if(Zukan.focus)Zukan.focus(c.m,c.i);};
}
function welcomeSheet(){
  const g=st(),w=g.welcome;w.done=1;save();
  const sc=openSheet(`<div class="rr"><div class="mas">${tsubo("happy")}</div><h3 class="ok">ツボガチャ オープン！</h3>
      <p>練習やスタンプラリーでポイントをためて、<b>十四経361穴</b>のカードを集めよう。</p></div>
    <div class="wl-gift"><div><span>はじめてプレゼント</span><b>${w.gift}pt</b></div>${w.past?`<div><span>これまでの記録から${w.past>=PAST_MAX?"（上限）":""}</span><b>${w.past}pt</b></div>`:""}<div class="sum"><span>いまのポイント</span><b>${COIN}${g.pt}pt</b></div></div>
    <button class="btn-p" id="wlGo">さっそくまわす！</button>`);
  setTimeout(()=>gsfx.coin(),300);
  $("#wlGo",sc).onclick=closeSheet;
}
function coinPop(n,why){
  const d=document.createElement("div");d.className="coinpop";d.setAttribute("role","status");
  d.innerHTML=`<span class="coin">${COIN}</span><b>+${n}<small>pt</small></b><span class="why">${esc(why)}</span>`;
  document.body.appendChild(d);gsfx.coin();setTimeout(()=>d.classList.add("out"),2300);setTimeout(()=>d.remove(),2700);
}
function init(){st();cards();badge();}
return {init,render,award,bonus,badge,cards:()=>cards(),ptsFor,tagsOf};
})();
