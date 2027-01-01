
(()=>{
  "use strict";
  const root=document.getElementById("officialMaterialsSection"),bar=document.getElementById("officialMaterialsBulkBar");
  if(!root||!bar)return;
  const countEl=document.getElementById("officialMaterialsSelectedCount"),textEl=document.getElementById("officialMaterialsSelectedText");
  const addButton=bar.querySelector('[data-official-bulk-action="add"]');
  const mapKey=`${STORAGE_PREFIX}:officialMaterialCopies`,selected=new Set(),specs=[];
  const text=value=>String(value??"");
  const posLabels={"動詞":"動詞","名詞":"名詞","形容詞":"形容詞","副詞":"副詞","前置詞":"前置詞","接続詞":"接続詞"};
  function readMap(){try{const x=JSON.parse(localStorage.getItem(mapKey)||"{}");return x&&typeof x==="object"&&!Array.isArray(x)?x:{};}catch(_e){return {};}}
  function makeSpec(id,title,pairs,answerPoints,card,folder="マナ単",tags=null){
    const source=Array.isArray(pairs)?pairs:[];
    const valid=source.map((pair,index)=>({pair:[text(pair?.[0]).trim(),text(pair?.[1]).trim()],index})).filter(item=>item.pair[0]&&item.pair[1]);
    if(id&&valid.length&&card)specs.push({id,title,words:valid.map(item=>`${item.pair[0]}\t${item.pair[1]}`).join("\n"),answerPoints:answerPoints||{},card,folder,tags:Array.isArray(tags)?valid.map(item=>normalizeTagList(tags[item.index]||[])):null});
  }
  const official=window.MANAKURU_MANATAN_OFFICIAL_DATA;
  if(Array.isArray(official?.batches))for(const batch of official.batches){
    const card=[...root.querySelectorAll("[data-manatan-batch]")].find(node=>node.dataset.manatanBatch===batch.id);
    const pairs=[],answerPoints={};
    for(const entry of batch.entries||[]){
      const word=text(entry.word).trim(),pos=posLabels[entry.part_of_speech]||text(entry.part_of_speech).trim()||"品詞";
      const meaning=`（${pos}）${text(entry.meaning_ja).trim()}`;
      if(!word||!meaning)continue;pairs.push([word,meaning]);
      answerPoints[`${word}\u0000${meaning}`]=`例文：${text(entry.example_en).trim()}\n和訳：${text(entry.example_ja).trim()}`;
    }
    makeSpec(batch.id,`マナ単｜${batch.levelTitle} ${text(batch.rangeLabel).replace("–","-")}`,pairs,answerPoints,card);
  }
  const pre1=window.MANAKURU_MANATAN_PREPOSITION_DATA;
  if(pre1?.id&&Array.isArray(pre1.entries)){
    const pairs=pre1.entries.map(entry=>[entry.question,entry.answer]),answerPoints={};
    pairs.forEach((pair,index)=>{answerPoints[`${text(pair[0]).trim()}\u0000${text(pair[1]).trim()}`]=index<30?"形式①：日本語の意味から対応する前置詞を答える問題です。":"形式②：英文の空欄に入る前置詞を答える問題です。";});
    makeSpec(pre1.id,"マナ単｜前置詞 第1編（中学基本）",pairs,answerPoints,document.getElementById("manatanPrepositionChapter1"));
  }
  const extensions=window.MANAKURU_MANATAN_PREPOSITION_EXTENSIONS;
  if(Array.isArray(extensions?.chapters))for(const chapter of extensions.chapters){
    const pairs=(chapter.entries||[]).map(entry=>[entry.question,entry.answer]),answerPoints={};
    (chapter.entries||[]).forEach(entry=>{
      const question=text(entry.question).trim(),answer=text(entry.answer).trim(),key=`${question}\u0000${answer}`;
      const format=entry.format==="meaning-to-expression"?"形式①：日本語の意味から英語の表現を答える問題です。":"形式②：英文の空欄に入る表現を答える問題です。";
      const detail=text(entry.answerPoint).trim();answerPoints[key]=detail?`${format}\n${detail}`:format;
    });
    makeSpec(chapter.id,`マナ単｜${chapter.title}`,pairs,answerPoints,document.getElementById(`official-${chapter.id}`));
  }
  const idioms=window.MANAKURU_MANATAN_IDIOMS;
  if(Array.isArray(idioms?.chapters))for(const chapter of idioms.chapters){
    const pairs=(chapter.entries||[]).map(entry=>[entry.question,entry.answer]),answerPoints={};
    (chapter.entries||[]).forEach(entry=>{
      const question=text(entry.question).trim(),answer=text(entry.answer).trim(),key=`${question}\u0000${answer}`;
      const format=entry.format==="meaning-to-expression"?"形式①：日本語の意味から英語の熟語・表現を答える問題です。":"形式②：英文の空欄に入る熟語・表現を答える問題です。";
      const detail=text(entry.sourceNote).trim();answerPoints[key]=detail?`${format}\n${detail}`:format;
    });
    makeSpec(chapter.id,`マナ単｜${chapter.title}`,pairs,answerPoints,document.getElementById(`official-${chapter.id}`));
  }
  const geography=window.MANAKURU_OFFICIAL_GEOGRAPHY_DATA;
  const geographyCard=document.getElementById("officialGeographyCard");
  const geographyButton=geographyCard?.querySelector("[data-geography-add]");
  if(geography?.id&&Array.isArray(geography.entries)){
    if(geography.entries.length===600&&geography.entries.every(entry=>text(entry.id).match(/^GEO\d{3}$/)&&text(entry.question).trim()&&text(entry.answer).trim())){
      const pairs=[],answerPoints={},geographyTags=[];
      const sectionTagByNumber=new Map((geography.sections||[]).map(section=>[Number(section.number),`大分野${Number(section.number)}：${text(section.title)}`]));
      const sectionCategoryCounts=new Map();
      for(const entry of geography.entries){
        const question=`${text(entry.id)}［${text(entry.difficulty)}］ ${text(entry.question).trim()}`;
        const answer=text(entry.answer).trim();
        pairs.push([question,answer]);
        answerPoints[`${question}\u0000${answer}`]=`問題ID：${text(entry.id)}\n難易度：${text(entry.difficulty)}\n大分野：${text(entry.section)}\n小分類：${text(entry.category)}`;
        const sectionNumber=Number(entry.sectionNumber||0);
        const sectionTag=sectionTagByNumber.get(sectionNumber)||`大分野：${text(entry.section)}`;
        const subcategoryTag=`小分類：${text(entry.category)}`;
        geographyTags.push([sectionTag,subcategoryTag]);
        const bucket=sectionCategoryCounts.get(sectionNumber)||new Map();
        bucket.set(text(entry.category),(bucket.get(text(entry.category))||0)+1);
        sectionCategoryCounts.set(sectionNumber,bucket);
      }
      // 公式教材カードにも大分野・小分類の対応を表示する。
      const sectionList=geographyCard?.querySelector("#geographyBreakdownList");
      if(sectionList&&Array.isArray(geography.sections)){
        sectionList.innerHTML="";
        geography.sections.forEach(section=>{
          const row=document.createElement("div");
          const strong=document.createElement("strong");strong.textContent=`${section.number}. ${section.title}`;
          const count=document.createElement("span");count.textContent=`${section.count}問`;
          row.append(strong,count);sectionList.appendChild(row);
        });
      }
      const subcategoryList=geographyCard?.querySelector("#geographySubcategoryList");
      if(subcategoryList&&Array.isArray(geography.sections)){
        subcategoryList.innerHTML="";
        geography.sections.forEach(section=>{
          const group=document.createElement("div");group.className="geography-subcategory-group";
          const heading=document.createElement("strong");heading.textContent=`${section.number}. ${section.title}`;group.appendChild(heading);
          const chips=document.createElement("div");chips.className="geography-subcategory-chips";
          for(const [category,count] of (sectionCategoryCounts.get(Number(section.number))||new Map())){
            const chip=document.createElement("span");chip.textContent=`${category}：${count}問`;chips.appendChild(chip);
          }
          group.appendChild(chips);subcategoryList.appendChild(group);
        });
      }
      makeSpec(geography.id,geography.deckTitle||"中学地理｜完全復習編（600問）",pairs,answerPoints,geographyCard,geography.folder||"中学地理",geographyTags);
    }else{
      const status=geographyCard?.querySelector(".manatan-copy-status");
      if(status)status.textContent="中学地理の問題データに不備があるため、追加できません。ページを再読み込みしてください。";
      if(geographyButton)geographyButton.disabled=true;
    }
  }
  const history=window.MANAKURU_OFFICIAL_HISTORY_DATA;
  const historyCard=document.getElementById("officialHistoryCard");
  const historyButton=historyCard?.querySelector("[data-history-add]");
  if(history?.id&&Array.isArray(history.entries)){
    const valid=history.entries.length===600&&history.entries.every(entry=>text(entry.id).match(/^HIS\d{3}$/)&&text(entry.question).trim()&&text(entry.answer).trim()&&text(entry.confirmationPoint).trim());
    if(valid){
      const pairs=[],answerPoints={},historyTags=[];
      const sectionTagByNumber=new Map((history.sections||[]).map(section=>[Number(section.number),`大分野${Number(section.number)}：${text(section.title)}`]));
      const categoryCounts=new Map();
      for(const entry of history.entries){
        // 問題画面には設問本文だけを登録。HIS番号・難易度・小分類は表示しない。
        const question=text(entry.question).trim();
        const answer=text(entry.answer).trim();
        pairs.push([question,answer]);
        answerPoints[`${question}\u0000${answer}`]=text(entry.confirmationPoint).trim();
        const sectionNumber=Number(entry.sectionNumber||0);
        const sectionTag=sectionTagByNumber.get(sectionNumber)||`大分野：${text(entry.section)}`;
        const subcategoryTag=`小分類：${text(entry.category)}（${sectionNumber}）`;
        const difficultyTag=`難易度：${text(entry.difficulty)}`;
        historyTags.push([sectionTag,subcategoryTag,difficultyTag]);
        const bucket=categoryCounts.get(sectionNumber)||new Map();
        bucket.set(text(entry.category),(bucket.get(text(entry.category))||0)+1);
        categoryCounts.set(sectionNumber,bucket);
      }
      const sectionList=historyCard?.querySelector("#historyBreakdownList");
      if(sectionList&&Array.isArray(history.sections)){
        sectionList.innerHTML="";
        history.sections.forEach(section=>{
          const row=document.createElement("div");
          const strong=document.createElement("strong");strong.textContent=`${section.number}. ${section.title}`;
          const count=document.createElement("span");count.textContent=`${section.count}問`;
          row.append(strong,count);sectionList.appendChild(row);
        });
      }
      const subcategoryList=historyCard?.querySelector("#historySubcategoryList");
      if(subcategoryList&&Array.isArray(history.sections)){
        subcategoryList.innerHTML="";
        history.sections.forEach(section=>{
          const group=document.createElement("div");group.className="geography-subcategory-group";
          const heading=document.createElement("strong");heading.textContent=`${section.number}. ${section.title}`;group.appendChild(heading);
          const chips=document.createElement("div");chips.className="geography-subcategory-chips";
          for(const [category,count] of (categoryCounts.get(Number(section.number))||new Map())){
            const chip=document.createElement("span");chip.textContent=`${category}：${count}問`;chips.appendChild(chip);
          }
          group.appendChild(chips);subcategoryList.appendChild(group);
        });
      }
      makeSpec(history.id,history.deckTitle||"中学歴史｜完全復習編（600問）",pairs,answerPoints,historyCard,history.folder||"中学歴史",historyTags);
    }else{
      const status=historyCard?.querySelector(".manatan-copy-status");
      if(status)status.textContent="中学歴史の問題データに不備があるため、追加できません。ページを再読み込みしてください。";
      if(historyButton)historyButton.disabled=true;
    }
  }
  function pairKeyFromLine(line){const tab=String(line||"").indexOf("\t");return tab<0?"":`${String(line).slice(0,tab).trim()}\u0000${String(line).slice(tab+1).trim()}`;}
  function attachSpecTags(spec,deck){
    if(!Array.isArray(spec.tags)||!deck?.id)return true;
    try{
      const sourceLines=String(spec.words||"").split(/\r?\n/).filter(line=>line.trim());
      const sourceTagMap=new Map(sourceLines.map((line,index)=>[pairKeyFromLine(line),normalizeTagList(spec.tags[index]||[])]));
      const targetLines=String(deck.words||"").split(/\r?\n/).filter(line=>line.trim());
      const key=getTagsStorageKey(deck.id);
      let parsed=null;try{parsed=JSON.parse(localStorage.getItem(key)||"null");}catch(_e){}
      const existingItems=Array.isArray(parsed)?parsed:(Array.isArray(parsed?.items)?parsed.items:[]);
      const merged=normalizeTagsArray(existingItems,targetLines.length);
      let changed=false;
      targetLines.forEach((line,index)=>{
        const wanted=sourceTagMap.get(pairKeyFromLine(line));
        if(!wanted?.length)return;
        const next=normalizeTagList([...merged[index],...wanted]);
        if(next.join("\u0000")!==merged[index].join("\u0000")){merged[index]=next;changed=true;}
      });
      if(!changed&&parsed)return true;
      const value=JSON.stringify({version:1,items:merged,savedAt:Date.now()});
      localStorage.setItem(key,value);
      return localStorage.getItem(key)===value;
    }catch(error){console.warn("公式教材の分野タグを保存できませんでした。",error);return false;}
  }
  function findExisting(spec,map){
    const mapped=text(map[spec.id]);if(mapped){const found=deckLibrary.find(deck=>deck.id===mapped);if(found)return found;}
    return deckLibrary.find(deck=>deck.title===spec.title&&deck.words===spec.words)||null;
  }
  function updateCard(spec,deck){
    const button=spec.card.querySelector(".manatan-add-button"),status=spec.card.querySelector(".manatan-copy-status");
    if(button)button.textContent="追加済みのコピーを開いて学習";
    if(status)status.textContent=`「${deck.title}」が自分の問題集にあります。押すと続きから学習できます。${Array.isArray(spec.tags)?" 大分野・小分類のタグも設定しています。":""}`;
    const label=spec.card.querySelector(".official-material-bulk-select");if(label){label.classList.add("is-added");label.title=`追加済み：「${deck.title}」`;}
  }
  function render(){
    if(countEl)countEl.textContent=String(selected.size);
    if(textEl)textEl.textContent=selected.size?`${selected.size}教材を選択中`:"教材を選択中";
    if(addButton)addButton.disabled=selected.size===0;
    specs.forEach(spec=>{const input=spec.card.querySelector('input[data-official-material-id]');if(input)input.checked=selected.has(spec.id);});
  }
  function addCheckbox(spec){
    const actions=spec.card.querySelector(".manatan-material-actions");if(!actions||actions.querySelector('input[data-official-material-id]'))return;
    const label=document.createElement("label");label.className="official-material-bulk-select";
    const input=document.createElement("input");input.type="checkbox";input.dataset.officialMaterialId=spec.id;
    const caption=document.createElement("span");caption.textContent="まとめて追加";label.append(input,caption);actions.insertBefore(label,actions.firstChild);
    const existing=findExisting(spec,readMap());if(existing){attachSpecTags(spec,existing);updateCard(spec,existing);}
  }
  specs.forEach(addCheckbox);
  root.addEventListener("change",event=>{
    const input=event.target.closest?.("input[data-official-material-id]");if(!input)return;
    if(input.checked)selected.add(input.dataset.officialMaterialId);else selected.delete(input.dataset.officialMaterialId);render();
  });
  function addSpecs(targets,openAfter=false){
    if(storageRecoveryRequired){alert(storageLoadWarning||"保存データの読み込みに問題があるため、公式問題集を追加できません。先にバックアップを確認してください。");return;}
    if(!targets.length)return;
    const mapping=readMap(),toAdd=[],already=[];
    const originalDecks=[...deckLibrary],originalFolders=[...libraryFolders];
    for(const spec of targets){
      const existing=findExisting(spec,mapping);if(existing){attachSpecTags(spec,existing);already.push({spec,deck:existing});mapping[spec.id]=existing.id;continue;}
      const folder=spec.folder||"マナ単",now=Date.now();
      const deck={id:makeDeckId(),title:safeDeckTitle(spec.title),words:spec.words,direction:"forward",questionCount:"all",testDate:"",spacedReviewEnabled:true,spacedReviewPausedAt:0,hints:{},answerPoints:spec.answerPoints,redParts:{},redSheetPrintEdits:{},folder,archived:false,sortOrder:getNewDeckSortOrder(folder),createdAt:now,updatedAt:now};
      deckLibrary.push(deck);toAdd.push({spec,deck});mapping[spec.id]=deck.id;
    }
    if(toAdd.length){
      for(const folder of new Set(toAdd.map(item=>item.spec.folder||"マナ単"))){if(!libraryFolders.some(name=>name.toLocaleLowerCase("ja-JP")===folder.toLocaleLowerCase("ja-JP")))libraryFolders.push(folder);}
      if(!saveDeckLibrary()){
        deckLibrary=originalDecks;libraryFolders=originalFolders;
        try{localStorage.setItem(DECK_LIBRARY_KEY,JSON.stringify(originalDecks));localStorage.setItem(LIBRARY_FOLDERS_KEY,JSON.stringify(originalFolders));}catch(_e){}
        if(textEl)textEl.textContent="保存に失敗しました。既存の問題集は変更していません。";return;
      }
    }
    try{localStorage.setItem(mapKey,JSON.stringify(mapping));}catch(error){console.warn("公式教材コピーの管理情報を保存できませんでした。",error);}
    const tagSaveFailures=[];
    toAdd.forEach(item=>{if(!attachSpecTags(item.spec,item.deck))tagSaveFailures.push(item.spec.title);updateCard(item.spec,item.deck);});
    already.forEach(item=>{if(!attachSpecTags(item.spec,item.deck))tagSaveFailures.push(item.spec.title);updateCard(item.spec,item.deck);});
    renderLibrary();
    if(openAfter){const target=(toAdd[0]||already[0])?.deck;if(target)openDeck(target,true);}
    const message=`追加完了：${toAdd.length}教材`+(already.length?`／追加済みのためスキップ：${already.length}教材`:"")+"。"+(tagSaveFailures.length?`分野タグの保存に失敗した教材があります：${tagSaveFailures.join("、")}。ブラウザの保存容量を確認してください。`:"")+(openAfter?"追加した問題集を開きました。":"現在使用中の問題集は切り替わりません。");
    selected.clear();render();if(textEl)textEl.textContent=message;if(countEl)countEl.textContent="0";
  }
  function addSelected(){addSpecs(specs.filter(spec=>selected.has(spec.id)));}
  bar.addEventListener("click",event=>{
    const button=event.target.closest?.("button[data-official-bulk-action]");if(!button)return;
    const action=button.dataset.officialBulkAction;
    if(action==="select-all")specs.forEach(spec=>selected.add(spec.id));
    else if(action==="clear")selected.clear();
    else if(action==="add")addSelected();
    render();
  });
  if(geography?.id){
    const spec=specs.find(item=>item.id===geography.id);
    if(spec&&geographyButton)geographyButton.addEventListener("click",()=>addSpecs([spec],true));
  }
  if(history?.id){
    const spec=specs.find(item=>item.id===history.id);
    if(spec&&historyButton)historyButton.addEventListener("click",()=>addSpecs([spec],true));
  }
  render();
})();
