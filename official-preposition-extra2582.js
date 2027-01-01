
(()=>{
  "use strict";
  const data=window.MANAKURU_MANATAN_PREPOSITION_EXTENSIONS;
  const root=document.getElementById("manatanPrepositionExtensionList");
  if(!data||!Array.isArray(data.chapters)||!root)return;
  const copyMapKey=`${STORAGE_PREFIX}:officialMaterialCopies`;
  const text=value=>String(value??"");
  function readMap(){
    try{const parsed=JSON.parse(localStorage.getItem(copyMapKey)||"{}");return parsed&&typeof parsed==="object"&&!Array.isArray(parsed)?parsed:{};}
    catch(_error){return {};}
  }
  function payloadFor(chapter){
    const pairs=chapter.entries.map(entry=>[text(entry.question).trim(),text(entry.answer).trim()]);
    const answerPoints={};
    chapter.entries.forEach((entry,index)=>{
      const pair=pairs[index],key=`${pair[0]}\u0000${pair[1]}`;
      const formatNote=entry.format==="meaning-to-expression"?"形式①：日本語の意味から英語の表現を答える問題です。":"形式②：英文の空欄に入る表現を答える問題です。";
      const detail=text(entry.answerPoint).trim();
      answerPoints[key]=detail?`${formatNote}\n${detail}`:formatNote;
    });
    return {pairs,answerPoints,words:pairs.map(pair=>`${pair[0]}\t${pair[1]}`).join("\n")};
  }
  function deckTitle(chapter){return `マナ単｜${chapter.title}`;}
  function findExisting(chapter){
    const mappedId=text(readMap()[chapter.id]);
    if(mappedId){const mapped=deckLibrary.find(deck=>deck.id===mappedId);if(mapped)return mapped;}
    const payload=payloadFor(chapter),title=deckTitle(chapter);
    return deckLibrary.find(deck=>deck.title===title&&deck.words===payload.words)||null;
  }
  function updateState(chapter,button,status){
    const existing=findExisting(chapter);
    if(existing){button.textContent="追加済みの問題集を開いて学習";status.textContent=`「${existing.title}」が自分の問題集にあります。押すと続きから学習できます。`;}
    else{button.textContent="自分の問題集に追加して学習";status.textContent=`日本語から答える${chapter.expressionCount}問と、英文の空欄補充${chapter.expressionCount}問を収録しています。`;}
  }
  function addOrOpen(chapter,button,status){
    if(button.disabled)return;
    const existing=findExisting(chapter);
    if(existing){openDeck(existing,true);return;}
    if(storageRecoveryRequired){alert(storageLoadWarning||"保存データの読み込みに問題があるため、問題集を追加できません。先にデータ管理でバックアップを確認してください。");return;}
    const payload=payloadFor(chapter);
    if(!Array.isArray(chapter.entries)||chapter.entries.length!==chapter.questionCount||payload.pairs.some(pair=>!pair[0]||!pair[1])||new Set(chapter.entries.slice(0,chapter.expressionCount).map(entry=>text(entry.answer).toLocaleLowerCase("en-US"))).size!==chapter.expressionCount){
      alert("前置詞の教材データに不備があるため、追加できませんでした。ページを再読み込みしてください。");return;
    }
    const now=Date.now();
    const deck={id:makeDeckId(),title:deckTitle(chapter),words:payload.words,direction:"forward",questionCount:"all",testDate:"",spacedReviewEnabled:true,spacedReviewPausedAt:0,hints:{},answerPoints:payload.answerPoints,redParts:{},redSheetPrintEdits:{},folder:"マナ単",archived:false,sortOrder:getNewDeckSortOrder("マナ単"),createdAt:now,updatedAt:now};
    button.disabled=true;deckLibrary.push(deck);
    if(!libraryFolders.some(name=>name.toLocaleLowerCase("ja-JP")==="マナ単"))libraryFolders.push("マナ単");
    if(!saveDeckLibrary()){
      deckLibrary=deckLibrary.filter(item=>item.id!==deck.id);button.disabled=false;
      status.textContent="保存できませんでした。保存領域を確認してから、もう一度お試しください。";return;
    }
    try{const mapping=readMap();mapping[chapter.id]=deck.id;localStorage.setItem(copyMapKey,JSON.stringify(mapping));}
    catch(error){console.warn("公式教材コピーの管理情報を保存できませんでした。",error);}
    updateState(chapter,button,status);openDeck(deck,true);button.disabled=false;
  }
  function renderChapter(chapter){
    const details=document.createElement("details");details.className="preposition-chapter-group";details.id=`official-${chapter.id}`;
    const summary=document.createElement("summary");summary.className="preposition-chapter-summary";
    const titleWrap=document.createElement("span");
    const title=document.createElement("strong");title.textContent=chapter.title.replace(/^前置詞 /,"");
    const sub=document.createElement("small");sub.textContent=`${chapter.expressionCount}種類・日本語→英語 ${chapter.expressionCount}問／空欄補充 ${chapter.expressionCount}問`;
    titleWrap.append(title,sub);
    const count=document.createElement("span");count.className="preposition-chapter-count";count.textContent=`${chapter.questionCount}問`;
    const chevron=document.createElement("span");chevron.className="preposition-chapter-chevron";chevron.setAttribute("aria-hidden","true");chevron.textContent="＋";
    summary.append(titleWrap,count,chevron);
    const body=document.createElement("div");body.className="preposition-chapter-body";
    const description=document.createElement("p");description.className="official-series-description";description.textContent=chapter.description;
    const metadata=document.createElement("div");metadata.className="official-series-metadata";
    const groupNames=[...new Set(chapter.expressions.map(item=>item.group).filter(Boolean))];
    if(groupNames.length){groupNames.forEach(name=>{const tag=document.createElement("span");tag.textContent=name;metadata.appendChild(tag);});}
    else{const tag=document.createElement("span");tag.textContent=`前置詞 ${chapter.expressionCount}種類`;metadata.appendChild(tag);}
    body.append(description,metadata);
    const previewDetails=document.createElement("details");previewDetails.className="preposition-preview-details";
    const previewSummary=document.createElement("summary");previewSummary.textContent=`収録する表現を確認（${chapter.expressionCount}種類）`;
    const preview=document.createElement("div");preview.className="preposition-expression-list";
    previewDetails.append(previewSummary,preview);
    previewDetails.addEventListener("toggle",()=>{
      if(!previewDetails.open||preview.dataset.rendered==="true")return;
      chapter.expressions.forEach((expression,index)=>{
        const chip=document.createElement("span");chip.className="preposition-expression-chip";
        const number=document.createElement("small");number.textContent=String(index+1).padStart(2,"0");
        const word=document.createElement("strong");word.textContent=text(expression.term);
        chip.append(number,word);
        if(expression.group){const group=document.createElement("small");group.className="preposition-expression-group-label";group.textContent=expression.group;chip.append(group);}
        preview.appendChild(chip);
      });
      preview.dataset.rendered="true";
    });
    const actions=document.createElement("div");actions.className="manatan-material-actions";
    const button=document.createElement("button");button.type="button";button.className="action main manatan-add-button";
    const status=document.createElement("p");status.className="manatan-copy-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
    button.addEventListener("click",()=>addOrOpen(chapter,button,status));
    actions.append(button,status);
    const protection=document.createElement("p");protection.className="manatan-protection-note";protection.textContent="公式教材の原本は変更されません。追加されるのは自分用のコピーで、コピー後は自分で編集できます。";
    body.append(previewDetails,actions,protection);details.append(summary,body);root.appendChild(details);
    updateState(chapter,button,status);
  }
  if(data.chapters.length!==2||data.chapters.some(chapter=>!Array.isArray(chapter.entries)||chapter.entries.length!==chapter.questionCount||chapter.entries.length!==chapter.expressionCount*2||!Array.isArray(chapter.expressions)||chapter.expressions.length!==chapter.expressionCount)){
    const error=document.createElement("p");error.className="manatan-copy-status";error.textContent="前置詞 第2・3編の教材データを読み込めませんでした。ページを再読み込みしてください。";root.appendChild(error);return;
  }
  data.chapters.forEach(renderChapter);
})();
