
(()=>{
  "use strict";
  const data=window.MANAKURU_MANATAN_PREPOSITION_DATA;
  const button=document.getElementById("manatanPrepositionAddButton");
  const status=document.getElementById("manatanPrepositionCopyStatus");
  const preview=document.getElementById("manatanPrepositionPreview");
  if(!data||!Array.isArray(data.entries)||!button||!status||!preview)return;
  const copyMapKey=`${STORAGE_PREFIX}:officialMaterialCopies`;
  const deckTitle="マナ単｜前置詞 第1編（中学基本）";
  const text=value=>String(value??"");
  const pairs=data.entries.map(entry=>[text(entry.question).trim(),text(entry.answer).trim()]);
  const words=pairs.map(pair=>`${pair[0]}\t${pair[1]}`).join("\n");

  function readMap(){
    try{const parsed=JSON.parse(localStorage.getItem(copyMapKey)||"{}");return parsed&&typeof parsed==="object"&&!Array.isArray(parsed)?parsed:{ };}
    catch(_error){return {};}
  }
  function findExisting(){
    const mappedId=text(readMap()[data.id]);
    if(mappedId){const found=deckLibrary.find(deck=>deck.id===mappedId);if(found)return found;}
    return deckLibrary.find(deck=>deck.title===deckTitle&&deck.words===words)||null;
  }
  function updateState(){
    const existing=findExisting();
    if(existing){button.textContent="追加済みの問題集を開いて学習";status.textContent=`「${existing.title}」が自分の問題集にあります。押すと続きから学習できます。`;}
    else{button.textContent="自分の問題集に追加して学習";status.textContent="日本語から答える30問と、英文の空欄補充30問の合計60問です。";}
  }
  function renderPreview(){
    preview.replaceChildren();
    const expressions=data.entries.slice(0,30);
    expressions.forEach((entry,index)=>{
      const item=document.createElement("span");item.className="preposition-expression-chip";
      const num=document.createElement("small");num.textContent=String(index+1).padStart(2,"0");
      const word=document.createElement("strong");word.textContent=text(entry.answer);
      item.append(num,word);preview.appendChild(item);
    });
  }
  const previewDetails=preview.closest("details");
  previewDetails?.addEventListener("toggle",()=>{if(previewDetails.open&&preview.dataset.rendered!=="true"){renderPreview();preview.dataset.rendered="true";}});
  function addOrOpen(){
    if(button.disabled)return;
    const existing=findExisting();
    if(existing){openDeck(existing,true);return;}
    if(storageRecoveryRequired){alert(storageLoadWarning||"保存データの読み込みに問題があるため、問題集を追加できません。先にデータ管理でバックアップを確認してください。");return;}
    if(data.entries.length!==60||pairs.some(pair=>!pair[0]||!pair[1])||new Set(data.entries.slice(0,30).map(entry=>text(entry.answer).toLowerCase())).size!==30){
      alert("前置詞の教材データに不備があるため、追加できませんでした。ページを再読み込みしてください。");return;
    }
    const now=Date.now();
    const answerPoints={};
    pairs.forEach((pair,index)=>{
      const key=`${pair[0]}\u0000${pair[1]}`;
      answerPoints[key]=index<30?"形式①：日本語の意味から対応する前置詞を答える問題です。":"形式②：英文の空欄に入る前置詞を答える問題です。";
    });
    const deck={
      id:makeDeckId(),title:deckTitle,words,direction:"forward",questionCount:"all",testDate:"",
      spacedReviewEnabled:true,spacedReviewPausedAt:0,hints:{},answerPoints,redParts:{},redSheetPrintEdits:{},
      folder:"マナ単",archived:false,sortOrder:getNewDeckSortOrder("マナ単"),createdAt:now,updatedAt:now
    };
    button.disabled=true;
    deckLibrary.push(deck);
    if(!libraryFolders.some(name=>name.toLocaleLowerCase("ja-JP")==="マナ単"))libraryFolders.push("マナ単");
    if(!saveDeckLibrary()){
      deckLibrary=deckLibrary.filter(item=>item.id!==deck.id);button.disabled=false;
      status.textContent="保存できませんでした。保存領域を確認してから、もう一度お試しください。";return;
    }
    try{const mapping=readMap();mapping[data.id]=deck.id;localStorage.setItem(copyMapKey,JSON.stringify(mapping));}
    catch(error){console.warn("公式教材コピーの管理情報を保存できませんでした。",error);}
    updateState();openDeck(deck,true);button.disabled=false;
  }
  button.addEventListener("click",addOrOpen);
  if(data.entries.length!==60||data.expressionCount!==30){
    status.textContent="前置詞の教材データを読み込めませんでした。ページを再読み込みしてください。";button.disabled=true;return;
  }
  updateState();
})();
