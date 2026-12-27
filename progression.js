// XP is stored in tenths, separately from leaderboard points.
(() => {
  "use strict";
  const key=STORAGE_PREFIX+":progression-v1";
  const ranks=[[1,"見習い"],[10,"探究者"],[20,"研究者"],[30,"知識人"],[40,"学者"],[50,"博識者"],[60,"賢者"],[70,"大賢者"],[80,"叡智の継承者"],[90,"真理の探究者"],[100,"全知の到達者"],[150,"叡智の導き手"],[200,"知識の守護者"],[300,"真理の体現者"],[500,"万象の賢者"],[1000,"知の超越者"]];
  const level=x=>Math.max(1,Math.floor(Math.sqrt(x/200)));
  const threshold=l=>l===1?0:200*l*l;
  const fmt=x=>(x/10).toLocaleString("ja-JP",{maximumFractionDigits:1});
  const rank=l=>ranks.filter(r=>l>=r[0]).at(-1)[1];
  const count=x=>Number.isSafeInteger(x)&&x>=0?x:0;
  const today=()=>dailyGoalDateKey(Date.now());
  const find=id=>document.getElementById(id);
  const finished=()=>window.MANAKURU_RANKING?.completedCourseKeys?.()||[];
  let round={};
  function questionId(pair){
    const data=JSON.stringify(pair.slice(0,2).map(x=>String(x).normalize("NFKC").trim()).sort());
    return hashText(data)+"-"+hashText([...data].reverse().join(""));
  }
  function read(){
    const raw=localStorage.getItem(key);
    if(raw===null)return {version:1,total:0,legacy:0,courses:[],day:today(),daily:{},best:false};
    const s=JSON.parse(raw);
    if(s?.version!==1||count(s.total)!==s.total||!Array.isArray(s.courses)||!s.daily||typeof s.daily!=="object"||Array.isArray(s.daily))throw Error("XP形式エラー");
    if(s.day!==today()){s.day=today();s.daily={};s.best=false;}
    return s;
  }
  function coinInit(s,initial=false){
    if(s.coin!==undefined){if(count(s.coin)!==s.coin||count(s.coinLegacy)!==s.coinLegacy)throw Error("MC形式エラー");return;}
    if(!initial){s.coin=s.coinLegacy=0;return;}
    let legacy=0;
    for(const deck of deckLibrary){
      const raw=localStorage.getItem(getDeckStatsStorageKey(deck.id));if(!raw)continue;
      for(const entry of Object.values(JSON.parse(raw)?.items||{})){
        const correct=count(Number(entry?.correct)),unsure=Math.min(correct,count(Number(entry?.unsureCorrect)));
        legacy+=5*(2*(correct-unsure)+unsure);
      }
    }
    legacy+=250*finished().length;
    s.coin=s.coinLegacy=legacy;
  }
  function write(s){
    if(count(s.total)!==s.total||!writeAndVerifyStorage(key,JSON.stringify(s)))throw Error("XPを保存できません");
    paint(s);
  }
  function warn(err){
    console.warn("XP",err);
    find("xpError").hidden=false;
    find("xpMini").textContent="XP ⚠";
  }
  function initialize(){
    try{
      round={};
      const s=read();
      if(localStorage.getItem(key)===null){
        for(const deck of deckLibrary){
          const raw=localStorage.getItem(getDeckStatsStorageKey(deck.id));
          if(!raw)continue;
          for(const entry of Object.values(JSON.parse(raw)?.items||{})){
            const correct=count(Number(entry?.correct)), unsure=Math.min(correct,count(Number(entry?.unsureCorrect)));
            s.legacy+=5*((correct-unsure)*5+unsure*3+count(Number(entry?.wrong)));
          }
        }
        s.courses=finished();
        s.legacy+=s.courses.length*500;
        s.total=s.legacy;
        // Avoid creating sync data on a completely empty browser.
        
      }
      if(s.coin===undefined){coinInit(s,true);if(s.total||s.coin)write(s);else paint(s);}else paint(s);
    }catch(err){warn(err);}
  }
  function paint(s){
    const l=level(s.total),lo=threshold(l),hi=threshold(l+1);
    for(const id of ["xpMini","xpProfile"]){
      const node=find(id);
      node.style.setProperty("--xp-fill",100*(s.total-lo)/(hi-lo)+"%");
      node.title="Lv."+l+" "+rank(l)+"　次まで "+fmt(hi-s.total)+" XP";
      node.setAttribute("aria-label",node.title);
    }
    find("xpMini").textContent="Lv."+l;
    find("xpRank").textContent=rank(l);
    find("xpLevel").textContent="Lv."+l;
    find("xpTotal").textContent="累計 "+fmt(s.total)+" XP";
    find("xpLeft").textContent="Lv."+(l+1)+" まで "+fmt(hi-s.total)+" XP";
    find("xpLegacy").textContent=s.legacy?"引き継ぎ分 "+fmt(s.legacy)+" XP を含みます。":"";
    for(const id of ["mcHome","mcProfile"]){const node=find(id);if(node)node.textContent="仮残高 "+fmt(s.coin||0)+" MC";}
    find("xpError").hidden=true;
    window.ManakuruWallet?.draw();
  }
  function courses(){
    try{
      const s=read();coinInit(s);const fresh=finished().filter(k=>!s.courses.includes(k));
      if(!fresh.length)return;
      s.courses.push(...fresh);
      const before=level(s.total);s.total+=1000*fresh.length;
      s.coin+=500*fresh.length+200*(level(s.total)-before);
      write(s);
      window.ManakuruWallet?.record(fresh.map(course=>({course})));
    }catch(err){warn(err);}
  }
  function award(events,summary){
    try{
      const s=read();coinInit(s);const before=s.total,coinBefore=s.coin;
      let bonus=0;
      for(const e of events){
        const id=questionId(e.pair);
        // Low two bits store the capped repeat count. Bit 2 records a recovery today.
        const flags=Number(s.daily[id])||0,n=flags&3;
        const base=e.result===true?5:e.result==="unsure"?3:1;
        s.total+=base*[10,6,4,2][n];
        s.coin+=(e.result===true?2:e.result==="unsure"?1:0)*[10,6,4,2][n];
        let recovered=flags&4;
        if(e.result===true){
          if(e.recovered&&!recovered){bonus+=150;s.coin+=50;recovered=4;}
          if(e.due){bonus+=100;if(!(flags&8)){s.coin+=30;}}
          if(e.best&&!s.best){bonus+=200;s.best=true;}
        }
        s.daily[id]=recovered|Math.min(3,n+1)|(flags&8)|(e.result===true&&e.due?8:0);
      }
      s.total+=bonus;
      s.coin+=200*(level(s.total)-level(before));
      write(s);
      window.ManakuruWallet?.record(events);
      summary.coin=count(summary.coin)+s.coin-coinBefore;
      summary.gain=count(summary.gain)+s.total-before;
      summary.bonus=count(summary.bonus)+bonus;
      summary.start=count(summary.start)||level(before);
      summary.end=level(s.total);
    }catch(err){summary.error=true;warn(err);}
  }
  function show(id,summary){
    const box=find(id);
    if(!box)return;
    box.replaceChildren();
    box.hidden=!summary;
    if(!summary)return;
    const up=summary.end>summary.start;
    box.classList.toggle("xp-up",up);
    const strong=document.createElement("strong");
    strong.textContent="+"+fmt(count(summary.gain))+" XP";
    const desc=document.createElement("span");
    desc.textContent=summary.error?"一部のXPを保存できませんでした":
      (up?"Lv."+summary.start+" → ":"")+"Lv."+(summary.end||1)+"　"+rank(summary.end||1)+
      (summary.bonus?"（ボーナス "+fmt(summary.bonus)+" XP 込み）":"");
    box.append(strong,desc);
    if(summary.coin!==undefined){const mc=document.createElement("span");mc.textContent=(window.ManakuruWallet?.signed()?"目安 +":"仮コイン +")+fmt(count(summary.coin))+" MC";box.append(mc);}
  }
  window.ManakuruXP={
    begin(saved){round=saved&&typeof saved==="object"&&!Array.isArray(saved)?saved:{};show("xpRound",null);},
    checkpoint(){return round;},
    answer(event){award([event],round);},
    finish(){show("xpRound",round);},
    award,show,initialize,courses
  };
  find("xpProfile").hidden=false;find("xpMini").hidden=false;
  initialize();
  window.addEventListener("storage",e=>{
    if(e.key===key||e.key===null){try{paint(read());}catch(err){warn(err);}}
  });
  window.addEventListener("pageshow",courses);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)courses();});
})();
