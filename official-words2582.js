
(()=>{
  "use strict";
  const official=window.MANAKURU_MANATAN_OFFICIAL_DATA;
  const root=document.getElementById("officialMaterialsSection");
  const list=document.getElementById("manatanBatchCards");
  if(!root||!list||!official||!Array.isArray(official.batches))return;
  const copyMapKey=`${STORAGE_PREFIX}:officialMaterialCopies`;
  const text=value=>String(value??"");
  const POS_LABELS={"動詞":"動詞","名詞":"名詞","形容詞":"形容詞","副詞":"副詞","前置詞":"前置詞","接続詞":"接続詞"};

  function makeDeckPayload(batchData){
    const pairs=[];
    const answerPoints={};
    for(const entry of batchData.entries){
      const word=text(entry.word).trim();
      const pos=POS_LABELS[entry.part_of_speech]||text(entry.part_of_speech).trim()||"品詞";
      const meaning=`（${pos}）${text(entry.meaning_ja).trim()}`;
      if(!word||!meaning)continue;
      pairs.push([word,meaning]);
      const key=`${word}\u0000${meaning}`;
      answerPoints[key]=`例文：${text(entry.example_en).trim()}\n和訳：${text(entry.example_ja).trim()}`;
    }
    return {pairs,words:pairs.map(pair=>`${pair[0]}\t${pair[1]}`).join("\n"),answerPoints};
  }

  function readCopyMap(){
    try{
      const parsed=JSON.parse(localStorage.getItem(copyMapKey)||"{}");
      return parsed&&typeof parsed==="object"&&!Array.isArray(parsed)?parsed:{};
    }catch(_error){return {};}
  }
  function findExistingCopy(batchData){
    const mapping=readCopyMap();
    const mappedId=text(mapping[batchData.id]);
    if(mappedId){const found=deckLibrary.find(deck=>deck.id===mappedId);if(found)return found;}
    const payload=makeDeckPayload(batchData);
    const title=`マナ単｜${batchData.levelTitle} ${batchData.rangeLabel.replace("–","-")}`;
    return deckLibrary.find(deck=>deck.title===title&&deck.words===payload.words)||null;
  }
  function safeId(value){return text(value).replace(/[^a-zA-Z0-9_-]/g,"-");}
  function renderPreview(target,batchData){
    target.replaceChildren();
    for(const entry of batchData.entries){
      const row=document.createElement("div");row.className="manatan-preview-row";
      const number=document.createElement("span");number.className="manatan-preview-number";number.textContent=String(entry.number).padStart(3,"0");
      const word=document.createElement("strong");word.className="manatan-preview-word";word.textContent=text(entry.word);
      const meaning=document.createElement("span");meaning.className="manatan-preview-meaning";meaning.textContent=`${text(entry.part_of_speech)}｜${text(entry.meaning_ja)}`;
      row.append(number,word,meaning);target.appendChild(row);
    }
  }
  function renderCopyState(batchData,button,status){
    const existing=findExistingCopy(batchData);
    if(existing){
      button.textContent="追加済みのコピーを開いて学習";
      status.textContent=`「${existing.title}」が自分の問題集にあります。押すと続きから学習できます。`;
    }else{
      button.textContent="自分の問題集に追加して学習";
      status.textContent="追加すると、一問一答・カード学習・模擬テストなど既存の学習機能を利用できます。";
    }
  }
  function addOrOpenCopy(batchData,button,status){
    if(button.disabled)return;
    const existing=findExistingCopy(batchData);
    if(existing){openDeck(existing,true);return;}
    if(storageRecoveryRequired){alert(storageLoadWarning||"保存データの読み込みに問題があるため、問題集を追加できません。先にデータ管理でバックアップを確認してください。");return;}
    if(!Array.isArray(batchData.entries)||batchData.entries.length!==100){
      alert("マナ単の教材データを正しく読み込めませんでした。ページを再読み込みしてください。");return;
    }
    const payload=makeDeckPayload(batchData);
    if(payload.pairs.length!==100){alert("単語データに不備があるため、問題集を追加できませんでした。");return;}
    const now=Date.now();
    const deck={
      id:makeDeckId(),
      title:`マナ単｜${batchData.levelTitle} ${batchData.rangeLabel.replace("–","-")}`,
      words:payload.words,
      direction:"forward",questionCount:"all",testDate:"",
      spacedReviewEnabled:true,spacedReviewPausedAt:0,hints:{},
      answerPoints:payload.answerPoints,redParts:{},redSheetPrintEdits:{},
      folder:"マナ単",archived:false,sortOrder:getNewDeckSortOrder("マナ単"),
      createdAt:now,updatedAt:now
    };
    button.disabled=true;
    deckLibrary.push(deck);
    if(!libraryFolders.some(name=>name.toLocaleLowerCase("ja-JP")==="マナ単"))libraryFolders.push("マナ単");
    const saved=saveDeckLibrary();
    if(!saved){
      deckLibrary=deckLibrary.filter(item=>item.id!==deck.id);button.disabled=false;
      status.textContent="保存できませんでした。保存領域を確認してから、もう一度お試しください。";return;
    }
    try{const mapping=readCopyMap();mapping[batchData.id]=deck.id;localStorage.setItem(copyMapKey,JSON.stringify(mapping));}
    catch(error){console.warn("公式教材コピーの管理情報を保存できませんでした。",error);}
    renderCopyState(batchData,button,status);
    openDeck(deck,true);
    button.disabled=false;
  }
  function renderBatch(batchData,index){
    const card=document.createElement("article");card.className="manatan-material-card manatan-batch-card";card.dataset.manatanBatch=batchData.id;
    const top=document.createElement("div");top.className="manatan-material-topline";
    const kicker=document.createElement("span");kicker.className="manatan-series-kicker";kicker.textContent=`マナクル公式英単語シリーズ｜${batchData.batch}`;
    const badge=document.createElement("span");badge.className="manatan-new-badge";badge.textContent=batchData.batch;
    top.append(kicker,badge);
    const main=document.createElement("div");main.className="manatan-material-main";
    const logo=document.createElement("div");logo.className="manatan-logo";logo.setAttribute("aria-hidden","true");logo.textContent="単";
    const copy=document.createElement("div");copy.className="manatan-material-copy";
    const heading=document.createElement("h4");heading.id=`manatanTitle-${safeId(batchData.id)}`;heading.textContent=batchData.levelTitle;
    const subtitle=document.createElement("p");subtitle.className="manatan-material-subtitle";subtitle.textContent=`高校英語 先取り英単語｜${batchData.rangeLabel}`;
    const description=document.createElement("p");description.className="manatan-material-description";description.textContent=`${batchData.batch}・全100語。重要度と学習段階に合わせて選定した単語を収録しています。`;
    const meta=document.createElement("div");meta.className="manatan-material-meta";
    for(const value of [batchData.levelTitle,batchData.rangeLabel,"全100語"]){const chip=document.createElement("span");chip.textContent=value;meta.appendChild(chip);}
    copy.append(heading,subtitle,description,meta);main.append(logo,copy);
    const details=document.createElement("details");details.className="manatan-preview-details";
    const summary=document.createElement("summary");summary.textContent="収録単語を確認する（100語）";
    const note=document.createElement("div");note.className="manatan-preview-note";note.textContent="英単語・品詞・主な意味の一覧です。例文は学習用コピーの答えを表示したときに確認できます。";
    const preview=document.createElement("div");preview.className="manatan-vocab-preview";
    details.append(summary,note,preview);
    details.addEventListener("toggle",()=>{if(details.open&&details.dataset.rendered!=="true"){renderPreview(preview,batchData);details.dataset.rendered="true";}});
    const actions=document.createElement("div");actions.className="manatan-material-actions";
    const button=document.createElement("button");button.type="button";button.className="action main manatan-add-button";button.textContent="自分の問題集に追加して学習";
    const status=document.createElement("p");status.className="manatan-copy-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
    button.addEventListener("click",()=>addOrOpenCopy(batchData,button,status));
    actions.append(button,status);
    const protection=document.createElement("div");protection.className="manatan-protection-note";protection.textContent="公式教材の原本は変更されません。追加されるのは自分用のコピーで、コピー後は自分で編集できます。";
    card.setAttribute("aria-labelledby",heading.id);
    card.append(top,main,details,actions,protection);
    renderCopyState(batchData,button,status);
    list.appendChild(card);
  }
  if(official.batches.length!==5||official.batches.some(batch=>!Array.isArray(batch.entries)||batch.entries.length!==100)){
    const error=document.createElement("p");error.className="manatan-copy-status";error.textContent="マナ単の教材データを読み込めませんでした。ページを再読み込みしてください。";list.appendChild(error);return;
  }
  official.batches.forEach(renderBatch);
})();
