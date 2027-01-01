// Read only completed rounds. No extra storage keys or network requests.
(() => {
  "use strict";
  const panel = document.getElementById("studyTrends");
  if (!panel) return;
  const select = panel.querySelector("select");
  const output = panel.querySelector(".tr-result");
  let days = 7, metricMode = "total";
  const metricValue = (s, mode) => mode === "accuracy" ? (s.total ? 100*s.correct/s.total : null) : mode === "confidence" ? (s.total ? 100*(s.correct-s.unsure)/s.total : null) : s.total;
  const metricLabel = (s, mode) => { const v=metricValue(s,mode); return v===null?"—":mode==="total"?fmt(v):Math.round(v*10)/10+"%"; };
  const fmt = n => n.toLocaleString("ja-JP");
  const dateLabel = d => (d.getMonth()+1)+"/"+d.getDate();
  const empty = () => ({total:0, correct:0, unsure:0, ms:0});
  function sum(a,b) {
    for (const key of ["total","correct","unsure","ms"]) a[key]+=b[key];
    return a;
  }
  const rate = s => s.total ? Math.round(1000*s.correct/s.total)/10+"%" : "—";
  function el(parent,tag,text,cls) {
    const node=document.createElement(tag);
    if(cls) node.className=cls;
    if(text!=null) node.textContent=text;
    parent.append(node);
    return node;
  }
  function refresh() {
    if(!panel.open || !panel.offsetWidth) return;
    try {
      const last=select.value;
      const folders=[...new Set(deckLibrary.map(d=>d.folder||""))].sort((a,b)=>a.localeCompare(b,"ja"));
      select.replaceChildren(new Option("この問題集","current"),new Option("全問題集","all"));
      select.options[0].disabled=!currentDeckId;
      for(const name of folders) select.add(new Option(name?"フォルダ："+name:"未分類","folder:"+name));
      select.value=[...select.options].some(o=>!o.disabled && o.value===last)?last:currentDeckId?"current":"all";
      draw();
    } catch(err) {
      console.warn("学習の推移",err);
      output.textContent="履歴を集計できませんでした。";
    }
  }
  function draw() {
    output.replaceChildren();
    const now=new Date();
    // Calendar days in the device's local time, including today.
    const slots=Array.from({length:days*2},(_,i)=>{
      const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()-2*days+1+i);
      return {...empty(),date,decks:new Map()};
    });
    const byDate=new Map(slots.map(s=>[s.date.toDateString(),s]));
    let skipped=false;
    for(const deck of deckLibrary) {
      if(select.value==="current" ? deck.id!==currentDeckId :
        select.value!=="all" && select.value!=="folder:"+(deck.folder||"")) continue;
      try {
        const raw=deck.id===currentDeckId?null:localStorage.getItem(getDeckHistoryStorageKey(deck.id));
        if(deck.id!==currentDeckId&&raw===null)continue;
        const items=deck.id===currentDeckId?studyHistory:JSON.parse(raw)?.items;
        if(!Array.isArray(items)){skipped=true;continue;}
        for(const item of items.slice(-100)) {
          const timestamp=Number(item?.timestamp);
          const total=Number(item?.total),correct=Number(item?.correct),unsure=Number(item?.unsure??0);
          if(!Number.isFinite(timestamp)||timestamp<=0||![total,correct,unsure].every(Number.isSafeInteger)||
            total<=0||correct>total||correct<unsure||unsure<0){skipped=true;continue;}
          const slot=byDate.get(new Date(timestamp).toDateString());
          if(!slot||timestamp>now.getTime())continue;
          const ms=Number(item.durationMs);
          const record={total,correct,unsure,ms:Number.isFinite(ms)&&ms>0?ms:0};
          sum(slot,record);
          if(!slot.decks.has(deck))slot.decks.set(deck,empty());
          sum(slot.decks.get(deck),record);
        }
      }catch{skipped=true;}
    }
    const recent=slots.slice(days), previous=slots.slice(0,days);
    const a=recent.reduce(sum,empty()),b=previous.reduce(sum,empty());
    const range=list=>dateLabel(list[0].date)+"〜"+dateLabel(list.at(-1).date);
    if(select.value==="current") el(output,"b",deckLibrary.find(d=>d.id===currentDeckId)?.title||"","tr-title");
    el(output,"p",range(recent)+"　比較対象 "+range(previous),"tr-caption");
    const metrics=el(output,"div",null,"tr-metrics");
    function metric(label,value,prior) {
      const cell=el(metrics,"div");
      el(cell,"span",label);el(cell,"strong",value);el(cell,"small","前期 "+prior);
    }
    const active=list=>list.filter(s=>s.total).length+"日";
    const duration=s=>!s.ms?"—":s.ms<60000?"1分未満":fmt(Math.floor(s.ms/60000))+"分";
    metric("回答数",fmt(a.total)+"回",fmt(b.total)+"回");
    metric("正答率",rate(a),rate(b));
    metric("自信あり率",metricLabel(a,"confidence"),metricLabel(b,"confidence"));
    metric("学習日数",active(recent),active(previous));
    metric("記録時間",duration(a),duration(b));
    if(!a.total) el(output,"p","この期間に完了した履歴はありません。期間や範囲を変えてみましょう。");
    else {
      const controls=el(output,"div",null,"tr-mode");
      controls.setAttribute("role","group");controls.setAttribute("aria-label","グラフの指標");
      for(const [key,label] of [["total","回答数"],["accuracy","正答率"],["confidence","自信あり率"]]){
        const button=el(controls,"button",label);button.type="button";button.setAttribute("aria-pressed",String(metricMode===key));button.onclick=()=>{metricMode=key;draw();output.querySelector(".tr-mode button[aria-pressed=true]")?.focus();};
      }
      el(output,"p","日別の推移　日付を選んで内訳を確認（—は記録なし）","tr-caption");
      const chart=el(output,"div",null,"tr-chart");
      const peak=metricMode==="total"?Math.max(1,...recent.map(d=>d.total)):100;
      const info=el(output,"div",null,"tr-info");
      info.setAttribute("aria-live","polite");
      function detail(day) {
        info.replaceChildren();
        const list=day?[day]:recent;
        const stats=day||a;
        const grouped=new Map();
        for(const slot of list)for(const [deck,r] of slot.decks)
          grouped.set(deck,sum(grouped.get(deck)||empty(),r));
        const head=el(info,"div",null,"tr-head");
        el(head,"b",(day?dateLabel(day.date):"期間合計")+"　"+fmt(stats.total)+"回 ・ "+rate(stats));
        if(day){
          const back=el(head,"button","期間合計に戻る");
          back.type="button";back.onclick=()=>{detail(null);day.btn.focus({preventScroll:true});};
        }
        for(const d of recent)d.btn.setAttribute("aria-pressed",String(day===d));
        if(!stats.total){el(info,"p","この日の完了履歴はありません。");return;}
        const split=s=>"○ 自信あり "+fmt(s.correct-s.unsure)+"　△ 自信なし "+fmt(s.unsure)+"　× 不正解 "+fmt(s.total-s.correct);
        el(info,"p",split(stats),"tr-split");
        if(select.value==="current")return;
        const rows=el(info,"div",null,"tr-list");
        for(const [deck,r] of [...grouped].sort((x,y)=>y[1].total-x[1].total)){
          const row=el(rows,"div");
          el(row,"b",deck.title+(deck.archived?"（保管中）":""));
          el(row,"span",fmt(r.total)+"回 ・ "+rate(r));
          el(row,"small",split(r));
        }
      }
      for(const d of recent) {
        const btn=d.btn=el(chart,"button");
        btn.type="button";
        btn.setAttribute("aria-label",dateLabel(d.date)+" 回答"+d.total+"回 正答率"+rate(d));
        el(btn,"small",metricLabel(d,metricMode));
        const bar=el(btn,"span");
        el(bar,"i").style.height=(metricValue(d,metricMode)||0)/peak*100+"%";
        el(btn,"small",dateLabel(d.date));
        btn.onclick=()=>detail(d);
      }
      chart.scrollLeft=chart.scrollWidth;
      if(chart.scrollWidth>chart.clientWidth+2) chart.previousElementSibling.append("（横スクロール可）");
      detail(null);
    }
    if(skipped)el(output,"p","一部の履歴を読み取れなかったため集計から除外しました。");
    el(output,"p","各問題集の直近100件までの完了履歴を集計（途中の学習は対象外）。正答率には△も含み、自信あり率は○のみです。記録時間は終了までの経過時間の合計です。","tr-caption");
  }
  panel.hidden=false;
  // Let the reader expand the time series when they need it.
  panel.ontoggle=refresh;
  select.onchange=refresh;
  for(const btn of panel.querySelectorAll("[data-days]"))btn.onclick=()=>{
    days=Number(btn.dataset.days);
    for(const other of panel.querySelectorAll("[data-days]"))other.setAttribute("aria-pressed",String(other===btn));
    refresh();
  };
  window.refreshStudyTrends=refresh;
  window.addEventListener("focus",refresh);
})();
