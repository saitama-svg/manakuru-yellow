
(()=>{
  "use strict";
  const data=window.MANAKURU_MANATAN_IDIOMS;
  const root=document.getElementById("manatanIdiomsChapterList");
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
      const format=entry.format==="meaning-to-expression"?"形式①：日本語の意味から英語の熟語・表現を答える問題です。":"形式②：英文の空欄に入る熟語・表現を答える問題です。";
      const note=text(entry.sourceNote).trim();
      answerPoints[key]=note?`${format}\n${note}`:format;
    });
    return {pairs,answerPoints,words:pairs.map(pair=>`${pair[0]}\t${pair[1]}`).join("\n")};
  }
  function deckTitle(chapter){return `マナ単｜${chapter.title}`;}
  function findExisting(chapter){
    const mapped=text(readMap()[chapter.id]);
    if(mapped){const found=deckLibrary.find(deck=>deck.id===mapped);if(found)return found;}
    const payload=payloadFor(chapter),title=deckTitle(chapter);
    return deckLibrary.find(deck=>deck.title===title&&deck.words===payload.words)||null;
  }
  function updateState(chapter,button,status){
    const existing=findExisting(chapter);
    if(existing){button.textContent="追加済みの問題集を開いて学習";status.textContent=`「${existing.title}」が自分の問題集にあります。押すと続きから学習できます。`;}
    else{button.textContent="自分の問題集に追加して学習";status.textContent=`日本語から英語${chapter.expressionCount}問と、英文の空欄補充${chapter.expressionCount}問を収録しています。`;}
  }
  function addOrOpen(chapter,button,status){
    if(button.disabled)return;
    const existing=findExisting(chapter);
    if(existing){openDeck(existing,true);return;}
    if(storageRecoveryRequired){alert(storageLoadWarning||"保存データの読み込みに問題があるため、問題集を追加できません。先にデータ管理でバックアップを確認してください。");return;}
    const payload=payloadFor(chapter);
    if(!Array.isArray(chapter.entries)||chapter.entries.length!==chapter.questionCount||chapter.entries.some(entry=>!text(entry.question).trim()||!text(entry.answer).trim())||payload.pairs.length!==chapter.expressionCount*2){
      alert("英熟語の教材データに不備があるため、追加できませんでした。ページを再読み込みしてください。");return;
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
    const details=document.createElement("details");details.className="preposition-chapter-group manatan-idiom-chapter";details.id=`official-${chapter.id}`;
    const summary=document.createElement("summary");summary.className="preposition-chapter-summary";
    const titleWrap=document.createElement("span");
    const title=document.createElement("strong");title.textContent=chapter.title.replace(/^英熟語 /,"");
    const sub=document.createElement("small");sub.textContent=`${chapter.level}・${chapter.expressionCount}表現／${chapter.questionCount}問`;
    titleWrap.append(title,sub);
    const count=document.createElement("span");count.className="preposition-chapter-count";count.textContent=`${chapter.questionCount}問`;
    const chevron=document.createElement("span");chevron.className="preposition-chapter-chevron";chevron.setAttribute("aria-hidden","true");chevron.textContent="＋";
    summary.append(titleWrap,count,chevron);
    const body=document.createElement("div");body.className="preposition-chapter-body";
    const description=document.createElement("p");description.className="official-series-description";description.textContent=chapter.description;
    const metadata=document.createElement("div");metadata.className="official-series-metadata";
    [`日本語→英語 ${chapter.expressionCount}問`,`空欄補充 ${chapter.expressionCount}問`,chapter.target].filter(Boolean).forEach(value=>{const tag=document.createElement("span");tag.textContent=value;metadata.appendChild(tag);});
    body.append(description,metadata);

    const previewDetails=document.createElement("details");previewDetails.className="preposition-preview-details";
    const previewSummary=document.createElement("summary");previewSummary.textContent=`収録表現を確認（${chapter.expressionCount}種類）`;
    const preview=document.createElement("div");preview.className="preposition-expression-list";
    previewDetails.append(previewSummary,preview);
    previewDetails.addEventListener("toggle",()=>{
      if(!previewDetails.open||preview.dataset.rendered==="true")return;
      chapter.expressions.forEach((expression,index)=>{
        const chip=document.createElement("span");chip.className="preposition-expression-chip";
        const number=document.createElement("small");number.textContent=String(index+1).padStart(2,"0");
        const word=document.createElement("strong");word.textContent=text(expression.term);
        const meaning=document.createElement("small");meaning.className="manatan-idiom-expression-meaning";meaning.textContent=text(expression.meaning);
        chip.append(number,word,meaning);preview.appendChild(chip);
      });
      preview.dataset.rendered="true";
    });
    body.appendChild(previewDetails);

    if(Array.isArray(chapter.notes)&&chapter.notes.length){
      const noteDetails=document.createElement("details");noteDetails.className="preposition-preview-details manatan-idiom-notes";
      const noteSummary=document.createElement("summary");noteSummary.textContent=`重要ポイント（${chapter.notes.length}項目）`;
      const noteList=document.createElement("div");noteList.className="manatan-idiom-notes-list";
      chapter.notes.forEach(note=>{
        const item=document.createElement("div");item.className="manatan-idiom-note-item";
        if(note.title){const heading=document.createElement("strong");heading.textContent=note.title;item.appendChild(heading);}
        const content=document.createElement("p");content.textContent=note.text;item.appendChild(content);noteList.appendChild(item);
      });
      noteDetails.append(noteSummary,noteList);body.appendChild(noteDetails);
    }

    const actions=document.createElement("div");actions.className="manatan-material-actions";
    const button=document.createElement("button");button.type="button";button.className="action main manatan-add-button";
    const status=document.createElement("p");status.className="manatan-copy-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
    button.addEventListener("click",()=>addOrOpen(chapter,button,status));actions.append(button,status);
    const protection=document.createElement("p");protection.className="manatan-protection-note";protection.textContent="公式教材の原本は変更されません。追加されるのは自分用のコピーで、コピー後は自分で編集できます。";
    body.append(actions,protection);details.append(summary,body);root.appendChild(details);updateState(chapter,button,status);
  }
  const totalQuestions=data.chapters.reduce((sum,chapter)=>sum+Number(chapter.questionCount||0),0);
  const totalExpressions=data.chapters.reduce((sum,chapter)=>sum+Number(chapter.expressionCount||0),0);
  if(data.chapters.length!==6||totalQuestions!==304||totalExpressions!==152||data.chapters.some(chapter=>!Array.isArray(chapter.entries)||chapter.entries.length!==chapter.questionCount||chapter.entries.length!==chapter.expressionCount*2||!Array.isArray(chapter.expressions)||chapter.expressions.length!==chapter.expressionCount)){
    const error=document.createElement("p");error.className="manatan-copy-status";error.textContent="英熟語シリーズの教材データを読み込めませんでした。ページを再読み込みしてください。";root.appendChild(error);return;
  }
  data.chapters.forEach(renderChapter);
})();
