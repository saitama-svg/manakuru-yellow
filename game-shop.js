/* v192 | 試着は一時状態。保存できるのは所持品の無料装備のみ。 */
(function(root){
  'use strict';
  const products=[
    ["shop-yellow-t1","title","余白の住人","N",30,"黄色",{"seriesKey":"yellow","colors":["#FFD83D","#FF9556","#29203D"],"prefix":"余白の","suffix":"住人","durationMs":0}],
    ["shop-yellow-t2","title","朝を綴る製本家","R",120,"黄色",{"seriesKey":"yellow","colors":["#FFD83D","#FF9556","#29203D"],"prefix":"朝を綴る","suffix":"製本家","durationMs":0}],
    ["shop-yellow-t3","title","ひだまりの紙飛行士","SR",300,"黄色",{"seriesKey":"yellow","colors":["#FFD83D","#FF9556","#29203D"],"prefix":"ひだまりの","suffix":"紙飛行士","durationMs":0}],
    ["shop-yellow-pop","correctFx","紙片のジャンプ","R",180,"黄色",{"seriesKey":"yellow","colors":["#FFD83D","#FF9556","#29203D"],"durationMs":180}],
    ["shop-yellow-theme","theme","レモンの製本室","SR",350,"黄色",{"seriesKey":"yellow","colors":["#FFD83D","#FF9556","#29203D"],"durationMs":0,"surface":"#FFF9E6","ink":"#29203D"}],
    ["shop-fauna-t1","title","木漏れ日の手紙屋","N",40,"動物",{"seriesKey":"fauna","colors":["#FFCF8F","#EF807A","#232745"],"prefix":"木漏れ日の","suffix":"手紙屋","durationMs":0}],
    ["shop-fauna-t2","title","真夜中の郵便屋","R",150,"動物",{"seriesKey":"fauna","colors":["#FFCF8F","#EF807A","#232745"],"prefix":"真夜中の","suffix":"郵便屋","durationMs":0}],
    ["shop-fauna-t3","title","森を渡る風読み","SR",280,"動物",{"seriesKey":"fauna","colors":["#FFCF8F","#EF807A","#232745"],"prefix":"森を渡る","suffix":"風読み","durationMs":0}],
    ["shop-fauna-stamp","correctFx","ぽんと肉球","R",200,"動物",{"seriesKey":"fauna","colors":["#FFCF8F","#EF807A","#232745"],"durationMs":160}],
    ["shop-fauna-theme","theme","森の便箋","SR",400,"動物",{"seriesKey":"fauna","colors":["#FFCF8F","#EF807A","#232745"],"durationMs":0,"surface":"#FFF5EC","ink":"#232745"}],
    ["shop-element-t1","title","雨粒の細工師","N",50,"元素",{"seriesKey":"element","colors":["#FFB56A","#62DFE0","#132F44"],"prefix":"雨粒の","suffix":"細工師","durationMs":0}],
    ["shop-element-t2","title","風待ちの帆船長","R",120,"元素",{"seriesKey":"element","colors":["#FFB56A","#62DFE0","#132F44"],"prefix":"風待ちの","suffix":"帆船長","durationMs":0}],
    ["shop-element-t3","title","雷雲を運ぶ鍛冶師","SR",350,"元素",{"seriesKey":"element","colors":["#FFB56A","#62DFE0","#132F44"],"prefix":"雷雲を運ぶ","suffix":"鍛冶師","durationMs":0}],
    ["shop-element-ripple","correctFx","一滴の波紋","SR",300,"元素",{"seriesKey":"element","colors":["#FFB56A","#62DFE0","#132F44"],"durationMs":210}],
    ["shop-element-theme","theme","晴雨計","SSR",500,"元素",{"seriesKey":"element","colors":["#FFB56A","#62DFE0","#132F44"],"durationMs":0,"surface":"#ECF9FA","ink":"#132F44"}],
    ["shop-space-t1","title","宵空の記録係","N",30,"宇宙",{"seriesKey":"space","colors":["#FFE294","#9DB9FF","#181939"],"prefix":"宵空の","suffix":"記録係","durationMs":0}],
    ["shop-space-t2","title","星砂の航海士","R",160,"宇宙",{"seriesKey":"space","colors":["#FFE294","#9DB9FF","#181939"],"prefix":"星砂の","suffix":"航海士","durationMs":0}],
    ["shop-space-t3","title","夜を測る天文官","SR",400,"宇宙",{"seriesKey":"space","colors":["#FFE294","#9DB9FF","#181939"],"prefix":"夜を測る","suffix":"天文官","durationMs":0}],
    ["shop-space-join","correctFx","三点の星座","SR",350,"宇宙",{"seriesKey":"space","colors":["#FFE294","#9DB9FF","#181939"],"durationMs":220}],
    ["shop-space-theme","theme","深夜の観測室","SSR",650,"宇宙",{"seriesKey":"space","colors":["#FFE294","#9DB9FF","#181939"],"durationMs":0,"surface":"#F0F4FF","ink":"#181939"}],
    ["shop-royal-t1","title","石畳の鍵番","N",50,"王宮",{"seriesKey":"royal","colors":["#FFD382","#F78296","#391F39"],"prefix":"石畳の","suffix":"鍵番","durationMs":0}],
    ["shop-royal-t2","title","夕鐘の楽長","R",150,"王宮",{"seriesKey":"royal","colors":["#FFD382","#F78296","#391F39"],"prefix":"夕鐘の","suffix":"楽長","durationMs":0}],
    ["shop-royal-t3","title","黄昏を告げる宮廷詩人","SR",350,"王宮",{"seriesKey":"royal","colors":["#FFD382","#F78296","#391F39"],"prefix":"黄昏を告げる","suffix":"宮廷詩人","durationMs":0}],
    ["shop-royal-chime","correctFx","鐘のひと振り","SR",400,"王宮",{"seriesKey":"royal","colors":["#FFD382","#F78296","#391F39"],"durationMs":200}],
    ["shop-royal-theme","theme","紅茶色の謁見室","SSR",750,"王宮",{"seriesKey":"royal","colors":["#FFD382","#F78296","#391F39"],"durationMs":0,"surface":"#FFF6E9","ink":"#391F39"}],
    ["shop-wa-t1","title","川風の折り手","N",40,"和風",{"seriesKey":"wa","colors":["#FFE2AD","#FF8B79","#192F47"],"prefix":"川風の","suffix":"折り手","durationMs":0}],
    ["shop-wa-t2","title","宵祭りの笛吹き","R",140,"和風",{"seriesKey":"wa","colors":["#FFE2AD","#FF8B79","#192F47"],"prefix":"宵祭りの","suffix":"笛吹き","durationMs":0}],
    ["shop-wa-t3","title","水面を照らす灯守","SR",280,"和風",{"seriesKey":"wa","colors":["#FFE2AD","#FF8B79","#192F47"],"prefix":"水面を照らす","suffix":"灯守","durationMs":0}],
    ["shop-wa-flutter","correctFx","ひらり短冊","R",200,"和風",{"seriesKey":"wa","colors":["#FFE2AD","#FF8B79","#192F47"],"durationMs":180}],
    ["shop-wa-theme","theme","夕涼み","SR",400,"和風",{"seriesKey":"wa","colors":["#FFE2AD","#FF8B79","#192F47"],"durationMs":0,"surface":"#F1F8FA","ink":"#192F47"}],
    ["shop-cyber-t1","title","始発の乗客","N",30,"サイバー",{"seriesKey":"cyber","colors":["#6DF6E1","#B4A4FF","#101F39"],"prefix":"始発の","suffix":"乗客","durationMs":0}],
    ["shop-cyber-t2","title","高架の信号手","R",150,"サイバー",{"seriesKey":"cyber","colors":["#6DF6E1","#B4A4FF","#101F39"],"prefix":"高架の","suffix":"信号手","durationMs":0}],
    ["shop-cyber-t3","title","零時を越える機関士","SR",320,"サイバー",{"seriesKey":"cyber","colors":["#6DF6E1","#B4A4FF","#101F39"],"prefix":"零時を越える","suffix":"機関士","durationMs":0}],
    ["shop-cyber-signal","correctFx","通過信号","SR",250,"サイバー",{"seriesKey":"cyber","colors":["#6DF6E1","#B4A4FF","#101F39"],"durationMs":150}],
    ["shop-cyber-theme","theme","ミント急行","SSR",600,"サイバー",{"seriesKey":"cyber","colors":["#6DF6E1","#B4A4FF","#101F39"],"durationMs":0,"surface":"#EDF6FB","ink":"#101F39"}],
    ["shop-fable-t1","title","木の根の店主","N",40,"幻想",{"seriesKey":"fable","colors":["#96F1BB","#E6BAFF","#143739"],"prefix":"木の根の","suffix":"店主","durationMs":0}],
    ["shop-fable-t2","title","星苔の採集家","R",130,"幻想",{"seriesKey":"fable","colors":["#96F1BB","#E6BAFF","#143739"],"prefix":"星苔の","suffix":"採集家","durationMs":0}],
    ["shop-fable-t3","title","道なき森の地図師","SR",330,"幻想",{"seriesKey":"fable","colors":["#96F1BB","#E6BAFF","#143739"],"prefix":"道なき森の","suffix":"地図師","durationMs":0}],
    ["shop-fable-sprout","correctFx","ふた葉の合図","SR",300,"幻想",{"seriesKey":"fable","colors":["#96F1BB","#E6BAFF","#143739"],"durationMs":210}],
    ["shop-fable-theme","theme","木陰の地図帳","SSR",550,"幻想",{"seriesKey":"fable","colors":["#96F1BB","#E6BAFF","#143739"],"durationMs":0,"surface":"#F1F9EE","ink":"#143739"}],
    ["shop-study-t1","title","窓際の本の虫","N",30,"学問",{"seriesKey":"study","colors":["#FFD296","#87CCF2","#1F3451"],"prefix":"窓際の","suffix":"本の虫","durationMs":0}],
    ["shop-study-t2","title","青インクの筆記係","R",100,"学問",{"seriesKey":"study","colors":["#FFD296","#87CCF2","#1F3451"],"prefix":"青インクの","suffix":"筆記係","durationMs":0}],
    ["shop-study-t3","title","水上の図書委員","SR",260,"学問",{"seriesKey":"study","colors":["#FFD296","#87CCF2","#1F3451"],"prefix":"水上の","suffix":"図書委員","durationMs":0}],
    ["shop-study-tick","correctFx","添削の一筆","R",150,"学問",{"seriesKey":"study","colors":["#FFD296","#87CCF2","#1F3451"],"durationMs":140}],
    ["shop-study-theme","theme","方眼の午後","SR",300,"学問",{"seriesKey":"study","colors":["#FFD296","#87CCF2","#1F3451"],"durationMs":0,"surface":"#F5F8FB","ink":"#1F3451"}],
    ["shop-crystal-t1","title","潮騒の拾い手","N",40,"結晶",{"seriesKey":"crystal","colors":["#97F5FE","#C9B3FF","#20284B"],"prefix":"潮騒の","suffix":"拾い手","durationMs":0}],
    ["shop-crystal-t2","title","氷海の潜水士","R",160,"結晶",{"seriesKey":"crystal","colors":["#97F5FE","#C9B3FF","#20284B"],"prefix":"氷海の","suffix":"潜水士","durationMs":0}],
    ["shop-crystal-t3","title","光を分ける研磨師","SR",350,"結晶",{"seriesKey":"crystal","colors":["#97F5FE","#C9B3FF","#20284B"],"prefix":"光を分ける","suffix":"研磨師","durationMs":0}],
    ["shop-crystal-split","correctFx","小さな分光","SR",380,"結晶",{"seriesKey":"crystal","colors":["#97F5FE","#C9B3FF","#20284B"],"durationMs":190}],
    ["shop-crystal-theme","theme","極夜のプリズム","SSR",700,"結晶",{"seriesKey":"crystal","colors":["#97F5FE","#C9B3FF","#20284B"],"durationMs":0,"surface":"#F0F4FF","ink":"#20284B"}],
    ["shop-wa-river","background","灯り流し","SSR",700,"和風"],
    ["shop-study-library","background","海に浮かぶ大書庫","LR",2100,"学問"],
    ["shop-crystal-cave","background","潮鳴りの晶洞","SSR",780,"結晶"],
    ["shop-royal-ruby","nameDecor","紅玉の留め具","SSR",600,"王宮"],
    ["shop-space-track","nameDecor","軌道の下線","R",180,"宇宙"],
    ["shop-fable-vine","nameDecor","双葉の飾り罫","R",180,"幻想"],
    ["shop-yellow-pencil","icon","ひとくち鉛筆","N",40,"黄色"],
    ["shop-yellow-tab","icon","しおり鳥","R",100,"黄色"],
    ["shop-yellow-honey","icon","蜂蜜インク","SR",280,"黄色"],
    ["shop-yellow-plane","icon","夜明けの紙機","SSR",550,"黄色"],
    ["shop-yellow-lion","icon","日輪の紙獅子","UR",1250,"黄色"],
    ["shop-yellow-stitch","frame","糸綴じの輪","R",100,"黄色"],
    ["shop-yellow-ticket","frame","半券のアーチ","SR",300,"黄色"],
    ["shop-yellow-press","frame","千頁の太陽","LR",2100,"黄色"],
    ["shop-yellow-desk","background","朝七時の机","R",180,"黄色"],
    ["shop-yellow-city","background","紙の街の夜明け","SSR",650,"黄色"],
    ["shop-yellow-clip","nameDecor","角のクリップ","N",80,"黄色"],
    ["shop-yellow-foil","nameDecor","箔押しの余白","SSR",500,"黄色"],
    ["shop-fauna-paw","icon","足あと切手","N",60,"動物"],
    ["shop-fauna-bun","icon","封筒うさぎ","R",150,"動物"],
    ["shop-fauna-otter","icon","川便のラッコ","SR",320,"動物"],
    ["fox","icon","月夜の白狐","SSR",650,"動物"],
    ["shop-fauna-owl","icon","星便のミミズク","UR",1100,"動物"],
    ["shop-fauna-nest","frame","小枝の巣","R",120,"動物"],
    ["shop-fauna-tail","frame","しっぽの便り","SR",350,"動物"],
    ["shop-fauna-post","frame","月下の郵印","SSR",750,"動物"],
    ["shop-fauna-box","background","木のうろポスト","R",190,"動物"],
    ["shop-fauna-flight","background","雲の上の配達路","SSR",700,"動物"],
    ["shop-fauna-whisk","nameDecor","ひげの消印","R",100,"動物"],
    ["shop-fauna-ear","nameDecor","うさぎの伝言","SR",320,"動物"],
    ["shop-element-drop","icon","逆さしずく","N",50,"元素"],
    ["shop-element-spark","icon","炉の子","R",120,"元素"],
    ["shop-element-whirl","icon","風の巻貝","SR",260,"元素"],
    ["shop-element-storm","icon","雲のランプ","SSR",580,"元素"],
    ["shop-element-forge","icon","火山の心臓","UR",1400,"元素"],
    ["shop-element-mist","frame","霧の導管","R",130,"元素"],
    ["shop-element-gale","frame","風向計の輪","SR",350,"元素"],
    ["sun","frame","太陽の紋章","SSR",700,"元素"],
    ["shop-element-pool","background","雨を集める庭","R",180,"元素"],
    ["shop-element-kiln","background","雲を焼く炉","SSR",800,"元素"],
    ["shop-element-vapor","nameDecor","湯気の括弧","R",150,"元素"],
    ["shop-space-scope","icon","ポケット望遠鏡","N",60,"宇宙"],
    ["shop-space-dust","icon","星砂の小瓶","R",160,"宇宙"],
    ["orbit","icon","環の惑星","SR",300,"宇宙"],
    ["quill","icon","流星の羽根","SR",350,"宇宙"],
    ["shop-space-eclipse","icon","金環の渡り鳥","LR",2200,"宇宙"],
    ["shop-space-axis","frame","子午線の輪","R",120,"宇宙"],
    ["shop-space-arc","frame","連星の軌道","SR",380,"宇宙"],
    ["shop-space-lens","frame","大天球儀","UR",1200,"宇宙"],
    ["shop-space-hill","background","星待ちの丘","R",190,"宇宙"],
    ["violet","background","紫紺の天文台","SR",400,"宇宙"],
    ["shop-royal-key","icon","回廊の鍵","N",60,"王宮"],
    ["shop-royal-seal","icon","薔薇の封蝋","R",140,"王宮"],
    ["shop-royal-bell","icon","銀鐘の塔","SR",280,"王宮"],
    ["shop-royal-clock","icon","真夜中の振り子","SSR",650,"王宮"],
    ["crown","icon","星王の冠","UR",1200,"王宮"],
    ["shop-royal-braid","frame","儀礼の組紐","R",120,"王宮"],
    ["shop-royal-arch","frame","尖塔の窓","SR",380,"王宮"],
    ["shop-royal-gate","frame","時の凱旋門","LR",2300,"王宮"],
    ["shop-royal-court","background","白石の中庭","R",190,"王宮"],
    ["ember","background","夕映えの塔","SSR",750,"王宮"],
    ["shop-royal-sash","nameDecor","式典のたすき","R",200,"王宮"],
    ["swan","icon","折り鶴","N",60,"和風"],
    ["shop-wa-fan","icon","青波の扇","R",150,"和風"],
    ["shop-wa-bell","icon","朝顔の風鈴","SR",300,"和風"],
    ["shop-wa-koi","icon","錦のぼり","SSR",650,"和風"],
    ["shop-wa-drum","icon","雲間の祭太鼓","UR",1100,"和風"],
    ["shop-wa-cord","frame","結びの輪","R",120,"和風"],
    ["shop-wa-tide","frame","潮の丸窓","SR",320,"和風"],
    ["shop-wa-lantern","frame","宵の灯籠","SSR",750,"和風"],
    ["shop-wa-bridge","background","風の小橋","R",180,"和風"],
    ["shop-wa-paper","nameDecor","ちぎり和紙","R",130,"和風"],
    ["shop-wa-knot","nameDecor","水引の花","SR",380,"和風"],
    ["shop-cyber-chip","icon","改札チップ","N",50,"サイバー"],
    ["shop-cyber-bot","icon","車掌ロボ","R",120,"サイバー"],
    ["shop-cyber-rail","icon","磁力の切替器","SR",330,"サイバー"],
    ["shop-cyber-train","icon","彗星特急","SSR",700,"サイバー"],
    ["shop-cyber-loop","icon","無限軌道の機関車","LR",2000,"サイバー"],
    ["shop-cyber-port","frame","接続ポート","R",100,"サイバー"],
    ["shop-cyber-network","frame","路線図の光輪","SR",350,"サイバー"],
    ["shop-cyber-switch","frame","分岐する環状線","UR",1300,"サイバー"],
    ["shop-cyber-roof","background","高架下のホーム","R",170,"サイバー"],
    ["shop-cyber-terminus","background","空中終着駅","SSR",600,"サイバー"],
    ["shop-cyber-cursor","nameDecor","発車カーソル","R",100,"サイバー"],
    ["shop-cyber-wire","nameDecor","複線ネオン","SR",400,"サイバー"],
    ["shop-fable-leaf","icon","迷子の若葉","N",60,"幻想"],
    ["shop-fable-mushroom","icon","灯り茸","R",150,"幻想"],
    ["shop-fable-map","icon","寄り道の巻物","SR",300,"幻想"],
    ["shop-fable-moth","icon","地図喰い蛾","SSR",600,"幻想"],
    ["shop-fable-deer","icon","道しるべの鹿","UR",1300,"幻想"],
    ["shop-fable-ivy","frame","若蔓の輪","R",100,"幻想"],
    ["lotus","frame","花の輪舞","R",200,"幻想"],
    ["shop-fable-root","frame","根の門","SSR",780,"幻想"],
    ["shop-fable-path","background","道草の小径","R",180,"幻想"],
    ["grove","background","翡翠の森","UR",1000,"幻想"],
    ["shop-study-nib","icon","青インクのペン先","N",40,"学問"],
    ["shop-study-rule","icon","雲を測る三角定規","R",100,"学問"],
    ["shop-study-flask","icon","夕空のフラスコ","SR",270,"学問"],
    ["shop-study-compass","icon","弧を描く両脚器","SSR",520,"学問"],
    ["shop-study-shelf","icon","自走式の書架","UR",1200,"学問"],
    ["shop-study-margin","frame","青罫の見返し","R",100,"学問"],
    ["shop-study-protractor","frame","分度器の半月","SR",300,"学問"],
    ["shop-study-orrery","frame","可動書架の窓","SSR",650,"学問"],
    ["shop-study-seat","background","水辺の閲覧席","R",170,"学問"],
    ["shop-study-index","nameDecor","索引ラベル","R",120,"学問"],
    ["shop-crystal-salt","icon","潮のかけら","N",60,"結晶"],
    ["gem","icon","深海の結晶","R",180,"結晶"],
    ["shop-crystal-shell","icon","真珠の測深器","SR",320,"結晶"],
    ["shop-crystal-jelly","icon","水晶のクラゲ","SSR",680,"結晶"],
    ["shop-crystal-whale","icon","海晶のクジラ","LR",2400,"結晶"],
    ["shop-crystal-bead","frame","さざ波の数珠","R",130,"結晶"],
    ["ice","frame","氷晶の環","SR",400,"結晶"],
    ["shop-crystal-prism","frame","虹を割る鉱脈","UR",1200,"結晶"],
    ["shop-crystal-shore","background","ガラスの磯","R",190,"結晶"],
    ["shop-crystal-facet","nameDecor","切子の両端","R",170,"結晶"]
  ].map(([id,type,name,rank,price,series,meta])=>({id,type,name,rank,price,series,...meta}));
  const accents={"黄色":"#FFD83D","動物":"#FFCF8F","元素":"#FFB56A","宇宙":"#FFE294","王宮":"#FFD382","和風":"#FFE2AD","サイバー":"#6DF6E1","幻想":"#96F1BB","学問":"#FFD296","結晶":"#97F5FE"};
  const series=Object.keys(accents);
  const ranks=['N','R','SR','SSR','UR','LR','EX'];
  // JST calendar recommendations, never a purchase restriction or price change.
  function featured(now=Date.now()){
    const date=new Date(now+9*3600000), day=Math.floor((now+9*3600000)/86400000), month=date.getUTCMonth();
    const seasonalSeries=['和風','結晶','幻想','動物','学問','元素','和風','宇宙','学問','幻想','王宮','結晶'][month];
    const seasonal=products.filter(x=>x.series===seasonalSeries);
    const daily=Array.from({length:6},(_,i)=>products[((day*7+i*27)%products.length+products.length)%products.length]);
    return {daily,seasonal,month:month+1};
  }
  function catalog(list,filters={},favorites=[],owned=[]){
    const q=String(filters.q||'').normalize('NFKC').toLowerCase().trim();
    const result=list.filter(x=>(!filters.category||filters.category==='all'||x.type===filters.category)&&(!filters.rank||x.rank===filters.rank)&&(!filters.series||x.series===filters.series)&&(!q||[x.name,x.series,x.rank,types[x.type]||'',x.series==='幻想'?'ファンタジー':x.series==='黄色'?'YELLOW':''].some(v=>v.normalize('NFKC').toLowerCase().includes(q)))&&(!filters.favorite||favorites.includes(x.id))&&(!filters.ownership||(filters.ownership==='owned')===owned.includes(x.id)));
    if(filters.sort==='price')result.sort((a,b)=>a.price-b.price);
    if(filters.sort==='priceDesc')result.sort((a,b)=>b.price-a.price);
    if(filters.sort==='rank')result.sort((a,b)=>ranks.indexOf(b.rank)-ranks.indexOf(a.rank));
    return result;
  }
  const starters=[['star','icon','導きの星'],['moon','icon','月のゆりかご'],['book','icon','知識の書'],['gold','frame','黄金の翼'],['silver','frame','銀の月桂樹'],['blue','frame','蒼の結晶'],['night','background','星降る天文台'],['dawn','background','黎明の空'],['forest','background','月明かりの森']].map(([id,type,name])=>({id,type,name,rank:'N',price:0,series:'初期装備'}));
  const all=[...products,...starters];
  const find=id=>all.find(x=>x.id===id);
  // Collection rewards are derived display-only badges, never wallet credits.
  function collectionProgress(owned=[]){
    const ids=new Set(owned);
    return series.map(name=>{const items=products.filter(x=>x.series===name), count=items.filter(x=>ids.has(x.id)).length;return {name,count,total:items.length,complete:count===items.length};});
  }
  function goalProgress(id,owned=[],balance=null){
    const item=products.find(x=>x.id===id);if(!item)return null;
    return {item,owned:owned.includes(id),remaining: Number.isSafeInteger(balance)&&balance>=0?Math.max(0,item.price*10-balance)/10:null};
  }
  function equipStarter(raw,draft){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('invalid profile');
    const next={...raw};
    for(const [type,id] of Object.entries(draft)){if(!starters.some(x=>x.type===type&&x.id===id))throw Error('not owned');next[type]=id;}
    return next;
  }
  function equipOwned(raw,draft,owned,ending=''){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('invalid profile');
    const next={...raw}, gear={...(raw.shopGear||{})};
    for(const [type,id] of Object.entries(draft)){
      if(!all.some(x=>x.id===id&&x.type===type)||!owned.includes(id))throw Error('not owned');
      if(starters.some(x=>x.id===id)){next[type]=id;delete gear[type];}
      else gear[type]=id;
      if(type==='title'){const end=ending||id;if(!products.some(x=>x.id===end&&x.type==='title')||!owned.includes(end))throw Error('not owned');gear.titleEnd=end;}
    }
    if(Object.keys(gear).length)next.shopGear=gear;else delete next.shopGear;return next;
  }
  const verified=new Map();
  function savedGear(raw,owner){const ids=owner===root?.ManakuruStars?.owner()?verified.get(owner)||[]:[];const gear={};for(const [k,id] of Object.entries(raw?.shopGear||{})){if(ids.includes(id)&&products.some(x=>x.id===id&&x.type===(k==='titleEnd'?'title':k)))gear[k]=id;}return gear;}
  const types={all:'すべて',icon:'アイコン',frame:'フレーム',background:'背景',nameDecor:'名前装飾',title:'称号',correctFx:'正解演出',theme:'テーマ'};
  const scenes=root?.ManakuruScenes;
  const colors={N:'#dfebff',R:'#8ef3c3',SR:'#84dfff',SSR:'#deb0ff',UR:'#ffda71',LR:'#ffb8a7',EX:'#fff9cc'};
  function toggle(draft,id){
    const item=find(id);
    if(!item)return draft;
    const next={...draft};
    if(next[item.type]===id)delete next[item.type];else next[item.type]=id;
    return next;
  }
  if(typeof module!=='undefined')module.exports={products,toggle,catalog,starters,equipStarter,equipOwned,featured,collectionProgress,goalProgress};
  if(!root)return;
  // Construct the artwork only when the shop opens.
  let artwork;
  const svg=s=>`<svg viewBox="-57 -57 114 114" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
  const landscape=(id,animate=false)=>scenes.scenery(id,animate)||`<span class="ys-land" data-scene="${id}"></span>`;
  const nameplate=(id,content)=>`<span class="ys-nameplate">${scenes.trim(id)}${content}</span>`;
  const backing='<circle r="39" fill="url(#gp-ink)"/>';
  const border=id=>artwork.frames[id]?backing+artwork.frames[id]:root.ManakuruGameProfile.rim(id);
  const marks={
    yellow:'<path d="M18 -27l6 -15 11 11-7 11zM34 -13l8 -8 4 11-9 4z"/>',
    fauna:'<path d="M24 13q8 -22 17 -4q8 13 -6 10q-17 5 -11 -6"/><g><circle cx="21" cy="1" r="3"/><circle cx="28" cy="-6" r="4"/><circle cx="37" cy="-7" r="4"/><circle cx="45" cy="-1" r="3"/></g>',
    element:'<ellipse cy="29" rx="17" ry="4"/><ellipse cy="29" rx="37" ry="10" fill="none" stroke="currentColor" stroke-width="3"/>',
    space:'<path d="M13 -30L30 -18L41 -41" fill="none" stroke="currentColor" stroke-width="3"/><g><circle cx="13" cy="-30" r="4"/><circle cx="30" cy="-18" r="4"/><circle cx="41" cy="-41" r="5"/></g>',
    royal:'<path d="M-27 -14Q-35 0 -27 14M-36 -21Q-48 0 -36 21M27 -14Q35 0 27 14M36 -21Q48 0 36 21" stroke="currentColor" stroke-width="5" fill="none"/>',
    wa:'<path d="M24 -25h10l-2 32h-9z"/><path d="M40 -10h8l-3 33h-8z"/>',
    cyber:'<path d="M-36 25h21v7h-21z"/><path d="M-10 25h21v7h-21z"/><path d="M16 25h21v7h-21z"/>',
    fable:'<path d="M30 35l-3 -15" stroke="currentColor" stroke-width="4"/><path d="M28 25Q7 24 8 6Q26 6 28 25M28 25Q27 4 47 4Q46 22 28 25"/>',
    study:'<path d="M-33 31Q0 20 33 25M-24 37Q0 32 21 33" stroke="#87cdff" stroke-width="4" fill="none"/>',
    crystal:'<path d="M21 4h10" stroke="white" stroke-width="4"/><path d="M30 4l16 -15" stroke="#87deff" stroke-width="5"/><path d="M30 4l16 13" stroke="#d7aaff" stroke-width="5"/>'
  };
  const effect=(x,play=false)=>svg(`<circle r="49" fill="#0a1c38"/><path d="M-16 0l10 11 20 -23" stroke="#a1ffda" stroke-width="8" fill="none"/><g class="ys-mark ys-${x.seriesKey} ${play?'ys-play':''}" style="--speed:${x.durationMs}ms;color:${x.colors[0]}" fill="currentColor">${marks[x.seriesKey]}</g>`);
  const label=(x,end=x)=>`<span class="ys-label" style="--tip:${x.colors[0]};--edge:${end.colors[1]}">${x.prefix}<em>${end.suffix}</em></span>`;
  function tile(x){
    if(x.type==='correctFx')return effect(x);
    if(x.type==='title')return svg(`<path d="M-45 0H45" stroke="${x.colors[1]}" stroke-width="2"/><g fill="${x.colors[0]}" transform="translate(-32 0)">${[0,1,2].map(i=>`<path transform="translate(${32*i} 0) scale(${i+1===Number(x.id.slice(-1))?1:.42})" d="M0 -24Q4 -5 18 0Q4 5 0 24Q-4 5 -18 0Q-4 -5 0 -24"/>`).join('')}</g>`);
    return svg(`<rect x="-48" y="-37" width="96" height="74" rx="12" fill="${x.surface}"/><path d="M-33 -21H-5M-33 -7H21" stroke="${x.ink}" stroke-width="6"/><circle cx="31" cy="-21" r="8" fill="${x.colors[1]}"/><rect x="-34" y="9" width="68" height="16" rx="7" fill="${x.colors[0]}"/>`);
  }
  const art=x=>x.seriesKey?tile(x):x.type==='nameDecor'?nameplate(x.id,'<span>マナクル</span>'):x.type==='background'?landscape(x.id):svg(x.type==='frame'?border(x.id):'<g transform="scale(1.45)">'+(artwork.icons[x.id]||root.ManakuruGameProfile.icons[x.id])+'</g>');
  function render(parent){
    const gp=root.ManakuruGameProfile,host=document.createElement('section');
    parent.append(host);host.className='ys-panel';
    if(!root.ManakuruShopArt||!scenes){
      host.textContent='ショップの素材を読み込めませんでした。通信環境を確認して再読み込みしてください。';
      return;
    }
    artwork=artwork||root.ManakuruShopArt.create();
    let expanded=false,zoom=false,sample='マナクル';
    let ending='',draft={},base,preview=true,page=0,category='all',available,owner=null,favorites=[],filters={},storageError=false;
    let owned=starters.map(x=>x.id), shopBalance=null, shopBusy=false, shopEpoch=0; let inventory=false, notice="", shelf="all", goal="", collectionOpen=false;
    async function shopRequest(item=null){
      const current=owner, token=++shopEpoch; if(!current?.startsWith("user:")||shopBusy)return;
      const uid=current.slice(5); shopBusy=true; draw();
      try { const api=root.MANAKURU_GET_SUPABASE_CLIENT?.(); const session=await api.auth.getSession(); if(session.error||session.data?.session?.user?.id!==uid||token!==shopEpoch||current!==root.ManakuruStars.owner())throw Error();
        const {data,error}=await api.rpc("manakuru_shop_v193",{p_owner:uid,p_item:item});
        if(token!==shopEpoch||current!==root.ManakuruStars.owner())return;
        if(error||data?.owner!==uid||!Number.isSafeInteger(data.balance)||data.balance<0||!Array.isArray(data.owned)||data.owned.some(id=>!products.some(x=>x.id===id)))throw Error();
        owned=[...starters.map(x=>x.id),...data.owned]; verified.set(current,data.owned); refreshStudy(); shopBalance=data.balance; readBase();
        if(item){notice=({purchased:"購入しました。",owned:"購入済みです。",insufficient:"正式MCが不足しています。"})[data.status]||"購入結果を確認してください。"; root.ManakuruWallet?.refresh?.();}
      }catch{if(token===shopEpoch){verified.delete(current);refreshStudy();owned=starters.map(x=>x.id);shopBalance=null;readBase();notice="購入状況を確認できません。再取得してください。";}}finally{if(token===shopEpoch&&current===root.ManakuruStars.owner()){shopBusy=false;draw();}}
    }
    const favKey=()=> 'manakuru.shop.favorites.v1.'+owner;
    const goalKey=()=>"manakuru.shop.goal.v1."+owner;
    function readGoal(){try{const id=localStorage.getItem(goalKey());return products.some(x=>x.id===id)?id:"";}catch{return "";}}
    function readFav(){try{const a=JSON.parse(localStorage.getItem(favKey()));return Array.isArray(a)?[...new Set(a.filter(x=>find(x)))]:[];}catch{return [];}}
    function load(){
      sample='マナクル';zoom=false;
      const nextOwner=root.ManakuruStars.owner();
      if(owner!==nextOwner){verified.clear();shopEpoch++;shopBusy=false;shopBalance=null;owned=starters.map(x=>x.id);expanded=false;owner=nextOwner;filters={};category='all';page=0;inventory=false;shelf='all';notice='';collectionOpen=false;}
      goal=owner?readGoal():"";favorites=owner?readFav():[];storageError=false;notice='';
      ending='';draft={};preview=true;
      readBase();
      draw(); if(owner?.startsWith("user:")&&!shopBusy)shopRequest();
    }
    function readBase(){
      try{if(!owner)throw Error();const raw=JSON.parse(localStorage.getItem('manakuru.game.profile.v1.'+owner));if(raw!==null&&(!raw||typeof raw!=='object'||Array.isArray(raw)))throw Error();base={...gp.normalize(raw),...savedGear(raw,owner)};available=true;}
      catch{base=gp.normalize(null);available=false;}
    }
    const btn=(act,html,props='')=>`<button type="button" data-ys="${act}" ${props}>${html}</button>`;
    function draw(activated){
      host.className='ys-panel'+(zoom?' ys-large':'');
      const picks=featured(); const shown=inventory?all.filter(x=>owned.includes(x.id)):shelf==='daily'?picks.daily:shelf==='seasonal'?picks.seasonal:products;
      const items=catalog(shown,{...filters,category},favorites,owned),pages=Math.max(1,Math.ceil(items.length/6));page=Math.max(0,Math.min(page,pages-1));
      const opts=(values,current)=>values.map(([v,l])=>`<option value="${v}" ${v===current?'selected':''}>${l}</option>`).join('');
      const esc=v=>String(v||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      const chosen=Object.values(draft).map(find),wear=preview?{...base,...draft}:base;
      const title=find(wear.title),theme=find(wear.theme),correct=find(wear.correctFx);
      if(draft.title&&ending&&ending!==draft.title)chosen.push(find(ending));
      if(theme)host.className+=' ys-themed';
      host.setAttribute?.('style',theme?`--paper:${theme.surface};--print:${theme.ink};--tint:${theme.colors[1]};--round:${[4,18,10,22,5,8,2,16,0,12][series.indexOf(theme.series)]}px`:'');
      const mix=draft.title&&preview&&title&&zoom?`<label class="ys-mix">称号の後半 <select data-filter="ending">${opts(products.filter(x=>x.type==='title'&&(!inventory||owned.includes(x.id))).map(x=>[x.id,x.suffix+(x===title?'（元の称号）':'')]),ending||title.id)}</select></label>`:'';
      const replay=correct?btn('replay',effect(correct,activated===correct.id||activated==='replay'),'class="ys-replay" aria-label="正解演出を再生"'):'';
      // Only a deliberate try-on plays the short highlight, never filtering or paging.
      const light=activated&&preview&&Object.values(wear).includes(activated)&&artwork.lights[activated];
      const fx=light?'<g class="ys-flash ys-'+find(activated).rank+'">'+light+'</g>':'';
      const image=svg(border(wear.frame||base.frame)+(artwork.icons[wear.icon]||gp.icons[wear.icon]||artwork.icons[base.icon]||gp.icons[base.icon])+fx);
      const detailsActive=!!(filters.rank||filters.ownership||filters.sort);
      const tally=filters.series?filters.series+' '+shown.filter(x=>x.series===filters.series).length+'点':inventory?'所持品 '+owned.length+'点':'全'+shown.length+'点';
      const namePreview=wear.nameDecor?nameplate(wear.nameDecor,`<input aria-label="試着用の名前（保存されません）" maxlength="24" value="${esc(sample)}" placeholder="名前を入力" data-sample="true" autocomplete="off" spellcheck="false">`):'';
      const sum=chosen.reduce((n,x)=>n+x.price,0);
      const target=goalProgress(goal,owned,shopBalance), confirmed=shopBalance!==null;
      const collection=collectionProgress(owned);
      const collectionHtml=`<section class="ys-goals"><div class="ys-goal-head"><b>収集ノート</b>${btn('collection',collectionOpen?'閉じる':'シリーズを見る','aria-expanded="'+collectionOpen+'"')}</div>${target?`<div class="ys-goal-line"><span>目標：${esc(target.item.name)} · ${target.owned?'所持済み':target.remaining===null?'残高確認後に表示':target.remaining===0?'購入可能':'あと '+target.remaining.toLocaleString('ja-JP')+' MC'}</span>${btn('goal-clear','解除')}</div>`:'<small>商品を試着して目標に設定できます。</small>'}${collectionOpen?`<small>${confirmed?'完成したシリーズには収集記念章が表示されます。':'ログインして所持品を取得すると収集状況を確認できます。'}</small><div class="ys-series-grid">${collection.map(c=>`<div><b>${c.name}</b><span>${confirmed?c.count+' / '+c.total:'未確認'} ${confirmed&&c.complete?'✦ 収集記念章':''}</span>${confirmed?`<progress max="${c.total}" value="${c.count}" aria-label="${c.name}の収集状況"></progress>`:''}</div>`).join('')}</div>`:''}</section>`;
      host.innerHTML=gp.defs+artwork.defs+`<header><div><small>YELLOW　✦　BOUTIQUE</small><h3>星空の商店街</h3></div><span>${shopBalance!==null?'正式 '+(shopBalance/10).toLocaleString('ja-JP')+' MC':inventory?'所持品':'試着・ログインで購入'}</span></header>
      <div class="ys-shop"><div class="ys-tabs">${btn('inventory',inventory?'ショップへ':'所持品 '+owned.length+'点')}${inventory?Object.keys(types).filter(k=>k==='all'||all.some(x=>x.type===k&&owned.includes(x.id))).map(k=>btn(k,types[k],'aria-pressed="'+(k===category)+'"')).join(''):`<select aria-label="商品カテゴリ" data-filter="category">${opts(Object.entries(types),category)}</select>${['title','correctFx','theme'].map(k=>btn(k,types[k],'aria-pressed="'+(k===category)+'"')).join('')}`}</div>
      ${inventory?'':`<div class="ys-tabs" aria-label="特集">${[['all','全商品'],['daily','今日のおすすめ'],['seasonal',picks.month+'月の特集']].map(([k,l])=>btn('shelf-'+k,l,'aria-pressed="'+(shelf===k)+'"')).join('')}</div><small class="ys-feature-note">特集の商品は全商品からいつでも購入できます。価格は共通です。</small>`}
      ${collectionHtml}
      <div class="ys-filter">
        <input aria-label="商品検索" type="search" data-filter="q" placeholder="商品を検索" value="${esc(filters.q)}">
        <select aria-label="シリーズ" data-filter="series">${opts([['','全シリーズ'],...[...new Set(inventory?['初期装備',...series]:series)].map(r=>[r,r])],filters.series||'')}</select>
        ${btn('options','条件'+(detailsActive?' ●':'')+(expanded?' ▴':' ▾'),'aria-label="レアリティ・所持状況・並べ替え" aria-expanded="'+expanded+'"')}
        ${btn('favorites','★','aria-label="お気に入りのみ" aria-pressed="'+!!filters.favorite+'"')}
        ${btn('clear','解除','aria-label="検索と絞り込みを解除"')}
      </div>
      <div class="ys-filter ys-details" ${expanded?'':'hidden'}>
        <select aria-label="レアリティ" data-filter="rank">${opts([['','全レア'],...ranks.map(r=>[r,r])],filters.rank||'')}</select>
        <select aria-label="所持状況" data-filter="ownership">${opts([['','所持状況'],['owned','所持済み'],['unowned','未所持']],filters.ownership||'')}</select>
        <select aria-label="並べ替え" data-filter="sort">${opts([['','標準順'],['price','価格↑'],['priceDesc','価格↓'],['rank','レア順']],filters.sort||'')}</select>
      </div>
      <div class="ys-collection" role="status">${tally} · お気に入り ${favorites.length}点</div>
      <div class="ys-products">${items.length?items.slice(page*6,page*6+6).map(x=>'<div class="ys-item">'+btn(x.id,`
        <i>${x.rank}</i>${art(x)}<div><b>${x.name}</b><span>${!owned.includes(x.id)?x.price.toLocaleString('ja-JP')+' MC':'所持済み'+(base[x.type]===x.id?' · 装備中':'')}</span></div>`,
        `style="--ink:${colors[x.rank]};--accent:${accents[x.series]||'#9abdee'}" data-grade="${x.rank}" title="${x.name}（${x.series}）" aria-pressed="${draft[x.type]===x.id}"`)+btn('fav-'+x.id,favorites.includes(x.id)?'★':'☆',`class="ys-fav" aria-label="${x.name}のお気に入り" aria-pressed="${favorites.includes(x.id)}" ${owner?'':'disabled'}`)+'</div>').join(''):'<p class="ys-empty">該当する商品がありません。条件を変更してください。</p>'}</div>
      <div class="ys-nav">${btn('prev','‹','aria-label="前のページ" '+(page?'':'disabled'))}<span>${page+1} / ${pages}　·　${items.length}点</span>${btn('next','›','aria-label="次のページ" '+(page+1<pages?'':'disabled'))}</div></div>
      <aside><div class="ys-window">${landscape(wear.background||base.background,!!activated&&activated===wear.background)}${image}${replay}<div aria-live="polite">${title?label(title,find(draft.title&&preview?ending:base.titleEnd)||title):''}${namePreview}
      ${namePreview||title?'':'<small>'+(preview&&chosen.length?'試着中':available?'現在の装備':'初期装備')+'</small>'}
      <strong>${preview&&chosen.length?!zoom&&chosen.length>1?(find(activated)||chosen[chosen.length-1]).name+' ほか'+(chosen.length-1)+'点':chosen.map(x=>x.name).join(' · '):'商品を選んで試着'}</strong>
      <span>${preview&&chosen.length?inventory?'所持済み装備':'合計 '+sum.toLocaleString('ja-JP')+' MC':inventory?'所持品を組み合わせ可能':'7種類を組み合わせ可能'}</span>${mix}</div></div>
      <div class="ys-actions">${btn('compare',preview?'元と比較':'試着に戻る',chosen.length?'':'disabled')}${btn('reset','リセット',chosen.length?'':'disabled')}${btn('zoom',zoom?'一覧へ':'拡大','aria-pressed="'+zoom+'"')}${!inventory?chosen.filter(x=>!owned.includes(x.id)).map(x=>btn('goal-'+x.id,goal===x.id?'目標設定済み':'目標：'+x.name,owner?'':'disabled')).join('')+btn('refresh','残高確認',shopBusy?'disabled':'')+chosen.filter(x=>!owned.includes(x.id)).map(x=>btn('buy-'+x.id,'購入 '+x.name+' '+x.price+' MC',shopBusy||shopBalance===null||shopBalance<x.price*10?'disabled':'')).join(''):''}${inventory?btn('equip','装備を保存',available&&chosen.length&&chosen.every(x=>owned.includes(x.id))&&!shopBusy?'':'disabled'):''}</div></aside>
      <footer role="status" class="${storageError||notice?'ys-message':''}">${storageError?'お気に入りを保存できませんでした。':notice|| (inventory?'所持品の装備をこの端末に保存できます。テーマ・正解演出は商店街内で表示します。':mix?'別の称号の後半を選ぶと、2点分を合計します。':correct?'✓ をタップで再生。音は鳴りません。':title?'「拡大」で称号の後半を変更できます。':namePreview?'名前をタップして試着用の文字を変更できます。保存されません。':'もう一度選ぶと外せます。試着は保存されず、MCも減りません。')}</footer>`;
    }
    host.onclick=e=>{
      const b=e.target.closest('[data-ys]');if(!b||b.disabled)return;
      if(owner!==root.ManakuruStars.owner()){load();return;}
      const a=b.dataset.ys;
      if(a==='collection'){collectionOpen=!collectionOpen;draw();return;}
      if(a.startsWith('goal-')){const id=a.slice(5);if(owner&&(id==='clear'||products.some(x=>x.id===id))){try{if(id==='clear')localStorage.removeItem(goalKey());else localStorage.setItem(goalKey(),id);goal=id==='clear'?'':id;notice='目標を更新しました。';}catch{notice='目標を保存できませんでした。';}}draw();return;}
      if(a==='refresh'){shopRequest();return;}
      if(a.startsWith('buy-')){const x=find(a.slice(4));if(!shopBusy&&shopBalance!==null&&x&&!owned.includes(x.id)&&shopBalance>=x.price*10&&root.confirm(x.name+' を '+x.price+' MC で購入しますか？'))shopRequest(x.id);return;}
      if(a==='replay'){draw(a);host.querySelector('.ys-replay')?.focus({preventScroll:true});return;}
      if(a==='reset'||a==='inventory'||find(a)?.type==='title')ending='';
      if(a.startsWith('shelf-')&&!inventory){shelf=a.slice(6);filters={};category='all';page=0;}
      else if(a==='zoom'){zoom=!zoom;}
      else if(a==='options'){expanded=!expanded;}
      else if(a==='inventory'){sample='マナクル';zoom=false;expanded=false;inventory=!inventory;shelf='all';storageError=false;filters={};category='all';page=0;draft={};notice='';preview=true;}
      else if(a==='equip'){try{if(!available||!owner||owner!==root.ManakuruStars.owner())throw Error();const key='manakuru.game.profile.v1.'+owner;const raw=JSON.parse(localStorage.getItem(key));const next=equipOwned(raw===null?{}:raw,draft,owned,ending);localStorage.setItem(key,JSON.stringify(next));refreshStudy();readBase();draft={};ending='';notice='装備を保存しました。';}catch{notice='保存できませんでした。元の装備を保持しています。';}}
      else if(a.startsWith('fav-')){const id=a.slice(4);if(owner&&owner===root.ManakuruStars.owner()&&find(id)){const next=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];try{localStorage.setItem(favKey(),JSON.stringify(next));favorites=next;storageError=false;}catch{storageError=true;}}}
      else if(a==='favorites'){filters.favorite=!filters.favorite;page=0;}
      else if(a==='clear'){expanded=false;filters={};category='all';page=0;}
      else if(Object.prototype.hasOwnProperty.call(types,a)){category=a;page=0;}
      else if(a==='prev'||a==='next')page+=a==='prev'?-1:1;
      else if(a==='compare')preview=!preview;
      else{notice='';if(a==='reset')sample='マナクル';draft=a==='reset'?{}:toggle(draft,a);preview=true;}
      draw(a);
      if(!e.detail)(host.querySelector('[data-ys="'+a+'"]:enabled')||host.querySelector('.ys-products button')||host.querySelector('[data-filter=q]')).focus({preventScroll:true});
    };
    host.onchange=e=>{const k=e.target.dataset.filter;if(!k)return;
      if(owner!==root.ManakuruStars.owner()){load();return;}
      const v=e.target.value;
      if(k==='ending'){if(!draft.title||find(v)?.type!=='title'||(inventory&&!owned.includes(v)))return;ending=v;}
      else{if(k==='category')category=v;else filters[k]=v;page=0;}
      draw();host.querySelector(`[data-filter="${k}"]`)?.focus();};
    host.oninput=e=>{
      if(e.target.dataset.sample){sample=e.target.value.slice(0,24);return;}
      if(e.target.dataset.filter!=='q'||e.isComposing)return;const pos=e.target.selectionStart;filters.q=e.target.value;page=0;draw();const input=host.querySelector('[data-filter=q]');input.focus();input.setSelectionRange(pos,pos);};
    host.addEventListener('keydown',e=>{if(e.target.dataset.sample&&e.key==='Enter'&&!e.isComposing){e.preventDefault();e.target.blur();}});
    host.addEventListener('compositionend',e=>{if(e.target.dataset.filter==='q'){filters.q=e.target.value;page=0;draw();host.querySelector('[data-filter=q]').focus();}});
    const sync=e=>{if(owner!==root.ManakuruStars.owner())load();else if(e.key===goalKey()){goal=readGoal();draw();}else if(e.key===favKey()){favorites=readFav();draw();}else if(!e.key||e.key==='manakuru.game.profile.v1.'+root.ManakuruStars.owner())load();};
    root.addEventListener('manakuru-stars-changed',load);root.addEventListener('storage',sync);
    load();
    return ()=>{shopEpoch++;root.removeEventListener('manakuru-stars-changed',load);root.removeEventListener('storage',sync);};
  }
  // Apply only server-verified, account-scoped equipment; never preview state.
  function studyGear(){
    try{const owner=root.ManakuruStars.owner();if(!owner?.startsWith('user:'))return {};return savedGear(JSON.parse(localStorage.getItem('manakuru.game.profile.v1.'+owner)),owner);}catch{return {};}
  }
  function refreshStudy(){
    const card=root.document?.getElementById('display');if(!card)return;
    const theme=find(studyGear().theme);
    for(const key of ['--shop-study-paper','--shop-study-ink','--shop-study-accent'])card.style.removeProperty(key);
    card.classList.toggle('shop-study-themed',!!theme);
    if(theme){card.style.setProperty('--shop-study-paper',theme.surface);card.style.setProperty('--shop-study-ink',theme.ink);card.style.setProperty('--shop-study-accent',theme.colors[1]);}
  }
  let fxTimer;
  function studyCorrect(){
    try{const card=document.getElementById('display'),fx=find(studyGear().correctFx);if(!card||!fx||root.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      card.querySelector('.shop-study-fx')?.remove();clearTimeout(fxTimer);
      const node=document.createElement('span');node.className='shop-study-fx';node.setAttribute('aria-hidden','true');node.innerHTML=effect(fx,true);card.append(node);fxTimer=setTimeout(()=>node.remove(),Math.min(700,fx.durationMs+180));
    }catch{}
  }
  function clearStudy(){root.document?.querySelector('#display .shop-study-fx')?.remove();refreshStudy();}
  if(root.document){
  root.addEventListener('manakuru-stars-changed',refreshStudy);
  root.addEventListener('storage',clearStudy);
  root.addEventListener('manakuru-auth-state-changed',()=>{verified.clear();clearStudy();});
  root.addEventListener('DOMContentLoaded',refreshStudy);
  }
  root.ManakuruShop=Object.freeze({render,savedGear,refreshStudy,studyCorrect,profileArt(raw,owner){const g=savedGear(raw,owner);if(!Object.keys(g).length)return null;artwork=artwork||root.ManakuruShopArt.create();const gp=root.ManakuruGameProfile,b=gp.normalize(raw);return {crest:artwork.defs+svg(border(g.frame||b.frame)+(artwork.icons[g.icon]||gp.icons[b.icon])),background:g.background?landscape(g.background):null,name:g.background?find(g.background).name:null,title:g.title?find(g.title).prefix+find(g.titleEnd||g.title).suffix:null};}});
})(typeof window==='undefined'?null:window);
