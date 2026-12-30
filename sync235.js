// v235: one coherent library, one companion ledger, independent official course records.
// No generic localStorage import. Scoped keys must match the authenticated owner exactly.
(function(root){
  "use strict";
  const comp="manakuru.game.companion.v1.", test="manakuru.assessment226.v1.", lesson="manakuru.renewal22804.v1.";
  function scope(key,uid){
    if(!uid || typeof key!=="string")return "";
    const who="user:"+uid;
    if(key===comp+who)return "companion";
    for(const prefix of [lesson,test]){
      const start=prefix+encodeURIComponent(who)+".";
      if(!key.startsWith(start))continue;
      const [id,...parts]=key.slice(start.length).split(".");
      if(!["tri","prob","mid"].includes(id))return "";
      const unit=v=>/^[1-9]\d?$/.test(v)&&Number(v)<=(id==="tri"?24:20);
      if(prefix===lesson)return parts.length===1&&unit(parts[0])?"lesson":"";
      const [mode,target]=parts;
      const ok=mode==="unit"?unit(target):mode==="chapter"?/^[0-5]$/.test(target)&&Number(target)<(id==="tri"?6:5):mode==="final"&&target==="all";
      return parts.length===2&&ok?"test":"";
    }
    return "";
  }
  function validate(key,raw,uid){
    const kind=scope(key,uid);
    if(!kind)return;
    try{
      if(kind==="companion"){
        const s=root.ManakuruCompanion.decode(raw);
        if(!s||Array.isArray(s.owned)||Object.values(s.owned).some(c=>Array.isArray(c.seen)||c.days.some(d=>!/^\d{4}-\d\d-\d\d$/.test(d))))throw Error();
        if(s.course228!==undefined&&(!s.course228||typeof s.course228!=="object"||Array.isArray(s.course228)||
          Object.values(s.course228).some(v=>!/^\d{4}-\d\d-\d\d$/.test(v.first)||typeof v.confirmed!=="boolean")))throw Error();
      }else if(kind==="test"){
        if(!root.ManakuruMastery226.read({getItem:()=>raw},key))throw Error();
      }else{
        const value=JSON.parse(raw);
        if(value?.version!==1||!Number.isSafeInteger(value.revision)||value.revision<1)throw Error();
      }
    }catch(_){throw Error((kind==="companion"?"相棒の育成":"公式講座")+"記録の形式を確認できないため、上書きを止めました。");}
  }
  function sorted(entries){
    return Object.fromEntries(Object.entries(entries).sort(([a],[b])=>a<b?-1:a>b?1:0));
  }
  function parse(value){try{return JSON.parse(value)}catch{return null}}
  // Filter only known boot metadata and form copies. A real, unsaved edit stays in the library.
  function classify(entries,uid,prefix){
    const groups=new Map(),ui={},old={};
    const decks=parse(entries[prefix+":decks"]);
    const byId=new Map(Array.isArray(decks)?decks.map(d=>[d?.id,d]):[]);
    for(const [k,value] of Object.entries(entries)){
      const kind=scope(k,uid);
      if(!kind)old[k]=value;
      let id=kind?k:"library", v=value;
      if(k.startsWith(prefix+":")){
        const tag=k.slice(prefix.length+1);
        if(/^migrationFromV(41|57|59|60|61|77BlankStudy)$/.test(tag)||tag==="lastMode"||tag==="activeDeckId"){
          ui[k]=value;continue;
        }
        if(tag.startsWith("autosave:draft:")){
          const d=parse(value),deck=byId.get(d?.deckId);
          if(d?.format==="word-roulette-form-draft"&&d.version===1&&typeof d.title==="string"&&typeof d.data==="string"){
            const identical=deck&&d.data===deck.words&&d.title===(deck.title==="無題の問題集"?"":deck.title)&&d.direction===deck.direction&&String(d.questionCount)===String(deck.questionCount);
            if((!d.deckId&&!d.title&&!d.data&&d.direction==="forward"&&d.questionCount==="all")||identical){ui[k]=value;continue;}
            const {savedAt,...draft}=d;v=JSON.stringify(draft);
          }
        }
      }
      if(!groups.has(id))groups.set(id,{values:{},semantic:{}});
      const group=groups.get(id);group.values[k]=value;group.semantic[k]=v;
    }
    return {groups,old,ui};
  }
  async function describe(entries,uid,prefix,hash){
    const part=classify(entries,uid,prefix);
    const hashes=Object.fromEntries(await Promise.all(Array.from(part.groups,async ([k,g])=>[k,await hash(sorted(g.semantic))])));
    return {...part,hashes};
  }
  // Per-domain three-way comparison. Never mix conflicting edits to the same domain.
  function reconcile(local,remote,base,uid){
    const out={},conflicts=[];
    let useRemoteUI=false;
    const keys=new Set([...Object.keys(base||{}),...local.groups.keys(),...remote.groups.keys()]);
    for(const key of keys){
      const a=local.hashes[key],b=remote.hashes[key],before=base?.[key];
      let src;
      if(a===b)src=local;
      else if(a===before)src=remote;
      else if(b===before)src=local;
      else if(scope(key,uid)==="lesson"&&a&&b){
        // Lesson completion is monotonic in renewal22804.js.
        src=parse(local.groups.get(key).values[key]).revision>=parse(remote.groups.get(key).values[key]).revision?local:remote;
      }else{conflicts.push(key);continue;}
      if(key==="library")useRemoteUI=src===remote;
      Object.assign(out,src.groups.get(key)?.values);
    }
    if(conflicts.length)return {conflicts};
    Object.assign(out,useRemoteUI?remote.ui:local.ui);
    return {entries:out};
  }
  const api=Object.freeze({scope,validate,describe,reconcile});
  if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.ManakuruSync235=api;
})(globalThis);
