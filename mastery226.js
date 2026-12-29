// Manakuru YELLOW v226. No connection to XP, legacy completion or cloud data.
(function(root){
  'use strict';
  const day = at => Math.floor((at+9*3600000)/86400000);
  function shuffle(a,random){
    const copy=a.slice();
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  function makeTest(course,mode,target,random=Math.random){
    if(!['unit','chapter','final'].includes(mode))throw Error('出題範囲を確認してください。');
    const units=course.units.filter(u=>mode==='final'||(mode==='chapter'?u.chapter:u.id)===target);
    const count=mode==='unit'?Infinity:mode==='chapter'?2:1;
    const items=units.flatMap(u=>shuffle(u.questions,random).slice(0,count).map(q=>({
      ...q,unit:u.title,unitId:u.id,hint:u.hint,
      order:shuffle(q.choices.map((_,i)=>i),random)
    })));
    return shuffle(items,random);
  }
  function grade(items,replies){
    if(!items.length||replies.length!==items.length)throw Error('問題数が一致しません。');
    let solo=0,help=0;
    const missed=[],assisted=[];
    items.forEach((q,i)=>{
      const a=replies[i];
      if(!a||!Number.isInteger(a.pick)||a.pick<0||a.pick>=q.choices.length)throw Error('未回答の問題があります。');
      if(a.pick!==q.answer)missed.push(q.id);
      else if(a.hint){help++;assisted.push(q.id)}else solo++;
    });
    const total=items.length;
    return {total,solo,help,assisted,missed,pass:solo*5>=total*4};
  }
  // Re-checks never replace the most recent independent score.
  function update(prior,score,at){
    const previous=prior?.last;
    const previousPass=previous?.pass&&day(previous.at)<=day(at);
    const last={...score,at,recovered:[],confirmed:!!(score.pass&&previousPass&&
      (previous.confirmed||day(at)>day(previous.at)))};
    return {version:1,last,best:Math.max(prior?.best||0,score.solo),runs:(prior?.runs||0)+1,
      passedAt:prior?.passedAt??(score.pass?at:null)};
  }
  function retention(row,now=Date.now()){
    if(!row)return '未測定';
    const r=row.last;
    if(day(now)-day(r.at)>=7)return '再確認の時期';
    if(r.pass)return r.confirmed?'別日にも合格':'自力で合格';
    if(r.recovered.length===r.missed.length+r.help)return '復習済み・再テストへ';
    return r.solo*2>=r.total?'あと一歩':'要復習';
  }
  function read(storage,key){
    const raw=storage.getItem(key);
    if(raw===null)return null;
    const v=JSON.parse(raw), r=v?.last;
    if(v?.version!==1||!r||!Number.isSafeInteger(v.runs)||v.runs<1||
      ![r.solo,r.total,r.help,v.best,r.at].every(n=>Number.isSafeInteger(n)&&n>=0)||
      r.total<1||v.best>r.total||v.best<r.solo||!Array.isArray(r.missed)||!Array.isArray(r.recovered)||
      r.missed.length+r.solo+r.help!==r.total||!r.missed.every(x=>typeof x==='string')||
      !Array.isArray(r.assisted)||r.assisted.length!==r.help||!r.assisted.every(x=>typeof x==='string')||
      new Set([...r.missed,...r.assisted]).size!==r.missed.length+r.help||new Set(r.recovered).size!==r.recovered.length||
      !r.recovered.every(x=>r.missed.includes(x)||r.assisted.includes(x))||r.pass!==(r.solo*5>=r.total*4)||
      typeof r.confirmed!=='boolean'||(r.confirmed&&!r.pass)||r.at>8640000000000000-32400000||
      (v.passedAt===null?v.best*5>=r.total*4:(!Number.isSafeInteger(v.passedAt)||v.passedAt<0||v.passedAt>8640000000000000-32400000||v.best*5<r.total*4)))
      throw Error('既存記録を読み込めません。');
    return v;
  }
  function fromDraft(c){
    const chapters=[],units=[];
    for(const ch of c.chapters){
      const id=String(chapters.length);
      for(const u of ch.units){
        const questions=u.blocks.filter(b=>b.type==='choice').map(b=>{
          const d=b.data;
          if(!d.prompt?.trim())throw Error('選択問題の問題文を入力してください。');
          if(new Set(d.options.map(o=>o.text.trim())).size!==d.options.length)throw Error('同じ選択肢がある問題を確認してください。');
          return {id:b.id,prompt:d.prompt,choices:d.options.map(o=>o.text),
            answer:d.options.findIndex(o=>o.id===d.correctId),explanations:d.options.map(o=>o.feedback||'')};
        });
        if(questions.length)units.push({id:u.id,title:u.title,chapter:id,questions});
      }
      if(units.some(u=>u.chapter===id))chapters.push(ch.title);
    }
    if(!units.length)throw Error('選択問題を1問以上追加してください。');
    return {id:'draft-'+c.id+'-'+c.revision,title:c.title,chapters,units};
  }
  const api={day,makeTest,grade,update,retention,read,fromDraft};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ManakuruMastery226=api;
})(globalThis);
