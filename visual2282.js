// Self-contained explanatory diagrams. All labels are plain SVG text.
window.ManakuruVisual2282=function(host,course,unit){
 const k=course.slice(9),n=Number(unit.slice(5));
 const NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');
 const ink='#20395b',blue='#2756cb',teal='#007465',gold='#ffd83d';
 s.setAttribute('viewBox','0 0 300 150');s.setAttribute('role','img');
 function shape(tag,props){const e=document.createElementNS(NS,tag);for(const [a,b] of Object.entries(props))e.setAttribute(a,b);s.append(e);return e}
 const path=(d,stroke=ink,fill='none',width=2.3)=>shape('path',{d,stroke,fill,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'});
 const circle=(cx,cy,r,fill=gold,stroke=ink)=>shape('circle',{cx,cy,r,fill,stroke,'stroke-width':2});
 const label=(x,y,t,fill=ink,size=14)=>shape('text',{x,y,fill,'font-weight':700,'font-size':size,'text-anchor':'middle'}).textContent=t;
 const axes=(x,y)=>path('M18 '+y+'H282 M'+x+' 8V142','#96a9bf','none',1.3);
 function curve(x0,x1,f,color=blue){let d='';for(let x=x0;x<=x1;x++)d+=(x===x0?'M':'L')+x+' '+f(x).toFixed(2);path(d,color,'none',3)}
 let desc;
 if(k==='tri'&&n<=4){
  desc='直角三角形の斜辺・隣辺・対辺';const a=n===3;
  path('M42 119H218V17Z',ink,'#e4edff');path('M205 119V106H218');path('M83 119Q83 108 77 99',teal);
  label(101,111,a?'30°':'θ',teal);label(127,55,a?'2':'斜辺');label(130,139,a?'√3':'隣辺',blue);label(242,76,a?'1':'対辺',teal);
  path('M42 119H218',blue,'none',4);path('M218 119V17',teal,'none',4);
 }else if(k==='tri'&&n===10){
  desc='外接円と三角形。辺aの向かいは角A、Oから頂点までが半径R。';
  circle(150,76,60,'#f5faff',blue);
  path('M98.04 106L150 16L201.96 106Z',ink,'#dce9ff');
  path('M98.04 106H201.96',blue,'none',4);
  path('M150 76L150 16',teal);circle(150,76,3);
  label(151,93,'O');label(165,52,'R',teal);label(132,14,'A');label(78,111,'C');label(222,111,'B');label(150,123,'a',blue);
 }else if(k==='tri'&&n===12){
  desc='例題の図。Aが30°、ACが8、BCが5。Cを中心とする円と半直線の交点が2つあり、Bを置ける位置は2通り。';
  circle(147,65,62.5,'#e3efff',blue);
  path('M60.4 115H277 M60.4 115L147 65');
  path('M109.5 115L147 65L184.5 115',teal,'none',3);
  path('M147 65V115h8v-8h-8',ink,'none',1.4);
  for(const x of [109.5,184.5])circle(x,115,4);
  label(43,120,'A');label(147,52,'C');label(110,136,'B₁');label(185,136,'B₂');
  label(100,82,'8');label(155,94,'4',ink,11);label(177,82,'5',teal);label(251,32,'例題の図',blue,13);
 }else if(k==='tri'&&(n===9||n===11)){
  desc='三角形ABCの辺と角の対応';path('M40 122L117 25L260 122Z',ink,'#e8edff');
  if(n===9)path('M117 25V122H130V109H117',teal);
  label(29,131,'C');label(117,18,'A');label(272,130,'B');label(62,65,'b');label(200,63,'c');label(150,141,'a',blue);path('M40 122H260',blue,'none',4);
 }else if(k==='tri'&&[13,14,15,23,24].includes(n)){
  desc='周期的な波の概形';axes(28,75);
  if(n===13){
   desc='青はsin、緑はcos。cosはsinより4分の1周期早く山に達する。';
   curve(28,272,x=>75-42*Math.sin((x-28)*Math.PI/122));
   curve(28,272,x=>75-42*Math.cos((x-28)*Math.PI/122),teal);
   label(50,24,'cos',teal);label(93,24,'sin',blue);label(144,66,'π');label(277,96,'2π');
  }else if(n===15){
   desc='y＝3 sin(4x)＋2の波。0から2πの間で4回繰り返し、中心線は2。';
   path('M28 75H272',teal,'none',1.5).setAttribute('stroke-dasharray','3 4');
   curve(28,272,x=>75-40*Math.sin((x-28)*Math.PI/30.5));label(15,65,'2',teal);label(28,136,'0');label(150,136,'π');label(271,136,'2π');
   label(150,23,'3 sin(4x) ＋ 2');
  }else if(n===14){
   for(const x of [89,211])path('M'+x+' 9v132',teal,'none',1.5).setAttribute('stroke-dasharray','4 4');
   for(const [a,b] of [[28,76],[102,198],[224,272]])curve(a,b,x=>75-22*Math.tan((x-28)*Math.PI/122));
   label(89,145,'π/2');label(211,145,'3π/2');
  }else{
   curve(28,272,x=>75+47*(n===24?Math.cos((x-28)*Math.PI/122):(n===23?1:-1)*Math.sin((x-28)*Math.PI/122)));
   label(150,100,n===24?'6分':'π');label(265,100,n===24?'12分':'2π');
   if(n===24){circle(28,122,4);circle(150,28,4)}
  }
 }else if(k==='tri'){
  desc='回転角と単位円上の点の座標';
  const angle=({5:-60,8:210,20:30,22:60}[n]||45)*Math.PI/180;
  axes(119,75);circle(119,75,59,'none',ink);
  const x=119+59*Math.cos(angle),y=75-59*Math.sin(angle);
  path('M119 75H'+x,blue,'none',4);path('M'+x+' 75V'+y,teal,'none',4);path('M119 75L'+x+' '+y);
  circle(x,y,5);label(237,49,'x = cos θ',blue);label(237,73,'y = sin θ',teal);label(237,97,'半径 1');
  if([20,22].includes(n)){path('M'+(238-x)+' '+y+'H'+x,teal);circle(238-x,y,5)}
 }else if(k==='prob'&&n===1){
  desc='4個の玉を一つずつ区別した図';for(let i=0;i<4;i++){
   circle(53+i*64,72,26,i===3?'#c7dfff':'#ffdbe3',i===3?blue:'#993249');
   label(53+i*64,77,i===3?'青1':'赤'+(i+1));
  }
 }else if(k==='prob'&&n===5){
  desc='十の位と一の位の制約';for(const [x,title,vals] of [[90,'十の位','1・2・3'],[210,'一の位','0・2']]){
   shape('rect',{x:x-50,y:26,width:100,height:94,rx:12,fill:'#dbe8ff'});label(x,58,title);label(x,94,vals,teal,18)
  }
 }else if(k==='prob'&&[11,12].includes(n)){
  desc='どの位置を選ぶかの例';
  if(n===11){for(let i=0;i<7;i++){circle(33+i*39,70,16,[0,3,5].includes(i)?gold:'white');label(33+i*39,75,String.fromCharCode(65+i))}label(150,115,'7人から3人を選ぶ例')}
  else{for(let i=0;i<4;i++){circle(57+i*62,70,21,i%2?'#ccdeff':gold);label(57+i*62,76,i%2?'2':'x',ink,20)}label(150,120,'x を取る場所を2つ選ぶ例')}
 }else if(k==='prob'&&[17,18,19].includes(n)){
  desc='値と分布の関係';
  if(n===17){for(let i=0;i<4;i++){circle(57+i*62,70,22,i===3?gold:'white');label(57+i*62,76,i===3?'5点':'1点')}label(150,118,'起こりやすさを個数で表す')}
  if(n===18){path('M30 77H270');for(const [x,v] of [[50,2],[150,5],[250,8]]){circle(x,77,6,v===5?gold:'#c8ddff');label(x,105,v)}label(150,54,'平均')}
  if(n===19){let a=.7**20;path('M20 122H280');for(let i=0;i<=20;i++){shape('rect',{x:25+i*12,y:122-a*530,width:9,height:a*530,fill:i===6?teal:blue});a*=(20-i)/(i+1)*3/7}label(150,142,'成功回数ごとの確率')}
 }else if(k==='prob'&&[3,8].includes(n)){
  desc='さいころの出目を区別した36マスの表';for(let i=1;i<=6;i++){
   label(32+18*i,17,i,blue,12);label(30,18*i+18,i,'#bf3b4e',12);
   for(let j=1;j<=6;j++)shape('rect',{x:24+18*i,y:6+18*j,width:16,height:16,rx:3,fill:(n===3?i+j===5:i*j%2===1)?gold:'#dbe6fa'});
  }
  label(220,66,n===3?'和が5':'積が奇数');label(220,92,'全36通り',blue);
 }else if(k==='prob'&&(n===13||n===14)){
  desc=n===13?'物語だけ8人、両方4人、図鑑だけ5人、どちらも借りず3人':'眼鏡かつ読書好き8人、眼鏡だけ4人、読書好きだけ8人、どちらにも当てはまらない人10人';
  const rows=n===13?[['','図鑑あり','なし','計'],['物語あり',4,8,12],['なし',5,3,8],['計',9,11,20]]:[['','読書好き','それ以外','計'],['眼鏡あり',8,4,12],['なし',8,10,18],['計',16,14,30]];
  rows.forEach((row,i)=>row.forEach((v,j)=>{
   const x=6+j*72,y=9+i*33;
   shape('rect',{x,y,width:70,height:31,rx:4,fill:i===1&&j===1?gold:(!i||!j?'#dbe6fa':i===3||j===3?'#d7f4ec':'white')});
   label(x+35,y+20,v,ink,13)
  }));
 }else if(k==='prob'&&(n===7||n===15)){
  desc='2つの事象と重なり';circle(110,73,56,'#ccdcff',blue);circle(190,73,56,'#b8efdf99',teal);
  path('M150 33.81A56 56 0 0 1 150 112.19A56 56 0 0 1 150 33.81',ink,gold,1);
  label(97,78,'A',blue,19);label(203,78,'B',teal,19);label(150,78,'6');label(96,101,'2, 4',blue);label(204,101,'3',teal);
 }else if(k==='prob'&&n===20){
  desc='正規分布の平均から右に1.5標準偏差までの面積';const f=x=>126-105*Math.exp(-0.5*((x-150)/38)**2);
  for(let x=150;x<207;x++)path('M'+x+' 126V'+f(x),gold,'none',1.4);
  curve(18,282,f);path('M18 126H282M150 126V21M207 126V92');label(150,143,'60');label(207,143,'72');
 }else if(k==='prob'&&[2,4,6,9,10,16].includes(n)){
  desc='樹形図の例';const count=n===2?3:2;
  for(let j=0;j<2;j++){
   const y=40+70*j;path('M49 75L135 '+y);for(let i=0;i<count;i++){
    const v=y+24*(i-(count-1)/2);
    path('M135 '+y+'L217 '+v,teal);
    label(238,v+5,n===2?['黒','白','青'][i]:n===4?['赤','白'][i]:n===6?['表','裏'][i]:n===16?['発芽','不発'][i]:String(i+1));
   }circle(135,y,15);label(135,y+5,n===4?['赤','白'][j]:n===6?['表','裏'][j]:n===16?['発芽','不発'][j]:['A','B'][j]);
  }circle(49,75,7);if(![2,4].includes(n))label(57,143,[6,16].includes(n)?'最初の2回':'分岐の例',teal,12);
 }else if(k==='mid'&&[1,2,3,4,5,17].includes(n)){
  const lines={1:['72 ＝ 2 × 2 × 2 × 3 × 3','(2 × 2) × (3 × 3) × 2'],2:['(x ＋ a)(x ＋ b)','x² ＋ ax ＋ bx ＋ ab'],3:['1　3　5　7　9','となりの奇数まで ＋2'],4:['全部ペンなら 80 × 9 円','1個交換すると ＋40円'],5:['縦 × 横 ＝ 40','横 − 縦 ＝ 3'],17:['奇数　1・3・5','偶数　2・4']}[n];
  desc=lines.join('、');shape('rect',{x:18,y:22,width:264,height:106,rx:12,fill:'#e2edff'});
  label(150,62,lines[0],blue,17);label(150,100,lines[1],teal,17);
 }else if(k==='mid'&&[6,7,8,19,20].includes(n)){
  desc='座標平面上のグラフの概形';
  if(n===8||n===19){const d=n===8?1:-1,h=n===8?22:126;axes(150,h);curve(49,251,x=>h+d*(x-150)**2/100);circle(150,h,4);if(n===19){path('M150 126H230V62',teal);circle(230,62,4);label(242,58,'P');label(230,143,'H');label(139,143,'O')}}
  else if(n===7){axes(35,132);path('M35 132L259 20',teal);path('M35 96L259 28.8',blue);circle(215,42,5);label(198,24,'追いつく')}
  else if(n===6){axes(89,121);path('M71 121L125 13',blue);circle(89,85,4);circle(77,109,4);circle(125,13,4);label(66,80,'(0,3)');label(49,106,'A');label(143,19,'B')}
  else {axes(35,132);path('M35 112L235 12',blue);circle(35,112,4);circle(235,12,4);label(21,110,'2');label(251,17,'12');label(235,147,'20秒')}
 }else if(k==='mid'&&n===10){
  desc='同じ半径の2円と垂直二等分線';circle(110,75,60,'none',blue);circle(190,75,60,'none',teal);
  path('M110 75H190M150 10V140');circle(150,30.28,4);circle(150,119.72,4);
  label(98,80,'A');label(202,80,'B');label(136,31,'P');label(136,125,'Q');
 }else if(k==='mid'&&n===9){
  desc='直角三角形の底辺2t、高さ3t。縦と横の両方が時間に比例する。';
  path('M110 120V12L182 120Z',ink,'#dce9ff');path('M110 109h11v11',teal);
  label(146,140,'2t',blue);label(88,70,'3t',teal);
 }else if(k==='mid'&&(n===11||n===13)){
  desc='三角形の高さと底辺';const x=150;
  path('M56 124L'+x+' 24L244 124Z',ink,'#dae5ff');path('M'+x+' 24V124h12v-12h-12',teal);
  if(n===13){path('M112.4 64H187.6',blue,'none',3);label(207,63,'2',blue);label(261,127,'5',ink)}
  if(n===11){label(150,17,'A');label(44,134,'B');label(256,134,'C');label(150,142,'M')}
 }else if(k==='mid'&&n===12){
  desc='平行四辺形の対角線';path('M90 25H263L210 125H37Z',ink,'#e0ebff');path('M90 25L210 125',blue);path('M263 25L37 125',teal);circle(150,75,4);label(150,67,'O');
  label(80,20,'A');label(275,25,'B');label(220,138,'C');label(26,130,'D');
 }else if(k==='mid'&&n===14){
  desc='同じ弧を見る中心角と円周角';circle(150,75,60,'#f1f6ff');
  path('M97.02 103.17L150 15L202.98 103.17',blue);path('M97.02 103.17L150 75L202.98 103.17',teal);label(150,68,'O');label(132,18,'P');label(84,108,'A');label(216,108,'B');
 }else if(k==='mid'&&n===15){
  desc='直方体の底面と空間の対角線';path('M54 51H193V132H54ZM54 51L109 16H248L193 51M248 16V97L193 132M54 132L109 97H248M109 97V16');
  path('M54 132L248 97V16',teal,'none',3);path('M54 132L248 16',blue,'none',3);
 }else if(k==='mid'&&n===16){
  desc='最小値2、第1四分位数5、中央値9、第3四分位数13、最大値20の箱ひげ図';path('M24 77H276M24 62V92M276 62V92');
  path('M66 48H178V106H66Z',blue,'#dce9ff');path('M122 48V106',teal,'none',4);label(24,117,'2');label(66,117,'5');label(122,34,'9');label(178,117,'13');label(276,117,'20');
 }else if(k==='mid'&&n===18){
  desc='1辺を共有する正方形3個';for(let i=0;i<3;i++)path('M'+(51+66*i)+' 110v-66h66v66h-66',i===1?teal:blue,'none',5);
  for(let x=51;x<=249;x+=66)for(const y of [44,110])circle(x,y,5);
 }
 if(!desc)return;
 s.setAttribute('aria-label',desc);host.append(s);
};
