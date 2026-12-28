/* v190 • Original miniature SVG artwork for the boutique.
   Shared palette, no network or storage. Each drawing has its own silhouette.
   Origin at centre. Icons fit a radius of 35, rims occupy the outer annulus. */
(function(root) {
  'use strict';
  function create(){
    const palette={
      gold:['fffde1','ffda60','dc791b','ffda71'],ivory:['ffffff','fff1bf','d49752','fff8de'],
      pearl:['ffffff','e4f4ff','8caadb','e8f7ff'],water:['dfffff','59e9ff','2364da','91edff'],
      mint:['ecffdf','65f2ce','139e94','4bffed'],red:['ffe1a8','ff7363','b81d52','ff8299'],
      pink:['fff8ff','ffb8d3','db5da0','ffc4d8'],violet:['fff6ff','c3a2ff','693dc6','bd91ff'],
      brass:['ffefa0','e59b5d','974427','ffb858'],wood:['ffe1a3','cb874f','783d33','eea16a'],
      night:['6783a4','293f67','0e1536','254270'],jade:['edffb6','94ee86','208c72','55e2a3'],
      fire:['fffccc','ffba32','f44922','cf2859'],sea:['adfffb','38b4da','264092','426bba']
    };
    const defs='<svg class="gp-defs" aria-hidden="true" width="0" height="0"><defs>'+
      Object.entries(palette).map(([k,stops])=>'<linearGradient id="ys-'+k+'" x1="15%" y1="0%" x2="65%" y2="100%">'+stops.map((s,i)=>'<stop offset="'+[0,.4,.84,1][i]+'" stop-color="#'+s+'"/>').join('')+'</linearGradient>').join('')+'</defs></svg>';
    const [G,I,S,B,T,R,P,V,A,W,N,J,F,U]=Object.keys(palette).map(k=>'url(#ys-'+k+')');
    const d='#101935',w='#fffcee',y='#ffde72',a='#90501d',b='#3773bb',r='#d63350',t='#7dfff0',v='#c6aeff',z='none';
    const paint=(f,s,l)=>' fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+l+'"':'');
    const path=(q,f,s,l=1)=>'<path d="'+q+'"'+paint(f,s,l)+'/>';
    const line=(q,s=w,l=1.5)=>path(q,z,s,l);
    const oval=(x,h,rx,ry,f,s,l=1)=>'<ellipse cx="'+x+'" cy="'+h+'" rx="'+rx+'" ry="'+ry+'"'+paint(f,s,l)+'/>';
    const dot=(x,h,rad,f,s,l=1)=>oval(x,h,rad,rad,f,s,l);
    const box=(x,h,xx,hh,c,f,s,l=1)=>'<rect x="'+x+'" y="'+h+'" width="'+xx+'" height="'+hh+'" rx="'+c+'"'+paint(f,s,l)+'/>';
    const group=(transform,body)=>'<g transform="'+transform+'">'+body+'</g>';
    const rot=(n,body)=>group('rotate('+n+')',body), scale=(n,body)=>group('scale('+n+')',body);
    const at=(x,h,body)=>group('translate('+x+' '+h+')',body);
    const both=body=>body+group('scale(-1 1)',body);
    const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const around=(n,body,offset=0)=>repeat(n,i=>rot(i*360/n+offset,typeof body==='function'?body(i):body));
    const glint=(x,h,size=4,c=w)=>at(x,h,scale(size/10,path('M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10',c)));
    const eye=(x,h,rad=2.5)=>dot(x,h,rad,d)+dot(x-.6,h-.8,rad*.36,w);
    const gem=(x,h,n,c=B)=>at(x,h,scale(n/5,path('M0-6L5 0 0 6-5 0Z',c,w,.55)+path('M0-6V0H-5Z',w)+path('M0 0H5L0 6Z','#15134d66')));
    const tinyBook=path('M-17-5Q-9-9 0-3Q9-9 17-5L17 5Q8 2 0 8Q-8 2-17 5Z',I,a)+line('M0-3V7',a,1);
    const envelope=box(-16,-9,32,18,2,I,'#87452e')+line('M-15-8L0 3 15-8','#ad6230')+dot(0,2,4,R)+glint(-1,1,2);
    const icons={},frames={},lights={};
    const icon=(id,body,k=1)=>{icons[id]=scale(+(k*.98).toFixed(4),body)};
    const frame=(id,body)=>{frames[id]=body};
    const ring=(rad,f,l=2)=>dot(0,0,rad,z,f,l);
    const rim=(f,g=w)=>ring(42,d,7)+ring(42,f,5)+ring(39,g,.9)+ring(45,g,.9);
    const rays=(n,h1,h2,col,width=1,start=0)=>around(n,line('M0-'+h1+'V-'+h2,col,width),start);
    const shine=(id,points)=>{lights[id]=points.map(([x,h,size],i)=>'<g class="ys-glint" style="--phase:'+i+'">'+glint(x,h,size||7)+dot(x,h,1.6,'#fff')+'</g>').join('')};
    // 光の製本所
    icon('shop-yellow-pencil',rot(39,box(-10,-28,20,47,3,G,a)+box(-10,-29,20,11,3,R,w)+path('M-10 16L0 32 10 16 4 13 0 16-4 13Z',I,a)+path('M-4 26L0 33 4 26Z',N)+box(-10,-20,20,7,1,S,d)+line('M-5-12V12',w,2)+line('M5-12V12',a,2))+glint(20,5,5));
    icon('shop-yellow-tab',path('M-30-20L-7-10 0 7 5-12 29-21 23 9 5 14-7 26-8 13-25 8Z',G,w)+path('M-30-20L-8 12-25 8ZM29-21L5 14 23 9Z',F)+path('M-20-9Q-9-11 0-1 9-11 20-9L13 6 0 10-13 6Z',I)+path('M0 0L6 6 0 13-6 6Z',R)+both(eye(8,-2,2)),.93);
    icon('shop-yellow-honey',rot(-13,box(-11,-29,22,12,3,W,a)+box(-13,-20,26,5,2,G)+path('M-10-15L-23-6V18L-16 25H16L23 18V-6L10-15Z','#ffedaf55',w,2)+path('M-20-1Q-12-6 0-1T20 0V16L14 22H-14L-20 16Z',F,y)+line('M-15 13V0L-7-7',w,3)+glint(5,9,11)+glint(14,4,4)+dot(6,17,1.6,y)));
    icon('shop-yellow-plane',path('M-33 1L24-24 12 29-5 11-16 19-15 7Z',I,w)+path('M-15 7L24-24-5 11-16 19Z',N)+path('M-5 11L24-24-1 15Z',F)+path('M12 29L24-24-3 11Z',G)+line('M-13 15Q-32 20-24 8T-12 2',y,2)+glint(0,-20,5));
    icon('shop-yellow-lion',around(14,path('M-8-26L0-35 8-26 5-13H-5Z',G,y,.6)+path('M0-35L8-26 5-13 0-18Z','#b64b17'))+both(dot(16,-12,7,I)+dot(16,-12,4,R))+path('M-18-9L-9-18H9L18-9 16 9 6 20H-6L-16 9Z',G,a)+both(path('M2 1L14-4 11 3 6 5Z',d)+oval(5,11,7,6,I))+path('M-6 6H6L0 12Z',d)+at(0,-9,scale(.51,tinyBook)));
    shine('shop-yellow-lion',[[-24,-14],[0,-27],[24,-14]]);
    // 月の郵便局
    const paw=path('M-13 8Q-13 3-5-2Q0-6 5-2Q17 6 12 12Q9 15 0 12Q-12 16-13 8Z',R)+both(oval(5,-11,4,5,R)+rot(22,oval(13,-9,3.5,4.6,R)));
    icon('shop-fauna-paw',rot(-13,box(-22,-23,44,46,2,I)+repeat(6,i=>dot(-17+i*7,23,3,I))+box(-18,-19,36,37,3,P,r)+paw+line('M6 18Q20 19 26 6M12 21Q25 20 28 12',N,2)));
    icon('shop-fauna-bun',oval(-9,-16,7,17,S,w)+oval(-9,-17,3.4,12,P)+path('M5-9Q4-31 16-29Q27-27 25-15Q22-9 16-20L14-9Z',S,w)+oval(0,0,21,17,S)+both(eye(9,-2)+oval(14,4,4,2,P))+path('M-3 1H3L0 4Z',r)+at(0,17,envelope)+both(oval(15,14,5,6,S,w)));
    icon('shop-fauna-otter',path('M-27 11Q-2 18 10 9Q23 22 7 29Q-12 35-25 19Q-14 24-7 23Z',W)+oval(3,9,17,20,W)+both(dot(15,-20,6,W)+dot(15,-20,3,P))+oval(0,-10,22,16,W)+oval(0,-6,15,10,I)+both(eye(9,-11,2.8)+line('M10-4L20-6M10-2L17 1',w,1))+oval(0,-7,4,3,d)+rot(8,box(-11,4,24,17,2,G,a)+line('M1 4V20M-10 11H12',r,2))+both(oval(13,10,5,7,A))+line('M-27 17Q-14 31 0 25M12 25Q20 23 24 18',t,2));
    icon('fox',path('M-29-29L-9-16H9L29-29L25-1L31 8L16 15L0 30L-16 15L-31 8L-25-1Z',S,w)+both(path('M25-22L13-14 22-6Z',R)+path('M22-3Q9-1 7 8Q17 8 22-3',d)+line('M23 5L12 11M20 11L15 14',r,2))+path('M0 26L-12-12 0-3 12-12Z',w)+gem(0,-9,5,R)+path('M-5 17H5L0 22Z',d),.84);
    icon('shop-fauna-owl',path('M-26-22L-5-15H5L26-22 21-5Q31 23 0 30Q-31 23-21-5Z',W,y)+both(oval(10,-1,12,14,I)+dot(10,-1,7,A)+eye(10,-1,4))+path('M-5 5L0 13 5 5Z',F)+path('M-21-18L0-9 21-18 0-3Z',A)+dot(11,0,11,'#56c4e455',G,2.5)+line('M21 3Q31 14 15 22M5 3Q9-2 16 6',y,1.4)+at(-2,19,scale(.67,envelope))+glint(17,-8));
    shine('shop-fauna-owl',[[3,6],[11,-2],[18,-7]]);
    // 天気の工房
    icon('shop-element-drop',path('M0-33C-4-19-25-7-22 10C-20 37 20 37 22 10C25-7 4-19 0-33Z',B,w)+path('M-15 4Q-14 16-5 13Q4 24 10 12Q17 13 16 4Z',w)+line('M-16-2L-10-11',w,3)+glint(12,-3,4));
    icon('shop-element-spark',path('M-13-16Q-15-2-6-10Q2-17-3-32Q14-24 14-8L21-14Q35 19 0 25Q-30 22-19-3Z',F,y)+path('M0-10Q-27 14 0 22Q20 16 0-10Z',I)+both(eye(5,7,2))+path('M-22 18L-9 15 0 20 13 15 22 20 13 27H-14Z',N,w));
    icon('shop-element-whirl',path('M-30 6Q-25-27 3-26Q25-24 22 0Q17 26-6 17L-25 14Z',T,w)+line('M-26 5C-17-25 16-21 14-2S-9 13-6 0Q-4-6 4-3',w,4)+path('M-30 6Q-20-1-4 13L-6 23Q-21 9-30 6',S)+line('M-4 19Q4 27 19 16M9 10Q20 11 28 0M8 26L19 21',t,2));
    icon('shop-element-storm',dot(0,-25,7,z,G,3)+path('M-10-16Q-37 12-12 23H12Q37 12 10-16Z',U,w,1.5)+box(-13,-20,26,6,2,G)+box(-15,21,30,6,3,G)+path('M-17 1Q-18-6-11-6Q-6-17 6-10Q10-8 11-5Q21-4 15 3H-13Z',S)+path('M-2 0H8L1 8H7L-8 21-4 11H-10Z',F,y)+glint(-15,10,4));
    icon('shop-element-forge',path('M0-32L24-18 32 3 15 27-10 31-31 8-21-20Z',N,F,2)+path('M0-32L-7-14-21-20ZM24-18L15-3 32 3ZM-31 8L-11 6-10 31Z','#657491')+path('M0-32L2-14 11-4 24-18 16-1 30 4 12 5 5 14 15 27 1 19-10 31-5 12-18 7-31 8-14 1-21-20-5-11Z',F)+gem(0,2,10,I)+line('M-23 18Q-4 26 25 8',y,2));
    shine('shop-element-forge',[[-6,18],[2,0],[0,-18]]);
    // 紫紺の観測線
    icon('shop-space-scope',rot(-35,box(-29,-6,24,12,2,A)+box(-21,-10,19,20,2,N,y)+box(-7,-13,28,26,3,N,y)+box(-8,-13,5,26,1,G)+box(17,-15,8,30,2,G)+oval(25,0,6,14,B,y,2)+line('M22 1L25-7M1-7H13',w,2)+box(-31,-8,5,16,2,G))+glint(-14,-20,7)+glint(18,12));
    const jar=box(-10,-32,20,13,2,W)+path('M-10-18V-12A22 22 0 1 0 10-12V-18Z',U,w,1.4)+box(-13,-21,26,5,2,G);
    icon('shop-space-dust',jar+path('M-19 10Q-8 18 19 7A19 19 0 0 1-19 10',G)+line('M-15 2L-11-5',w,3)+glint(-5,7,7,y)+glint(6,3,6)+glint(0,-6,4,y)+path('M8-20L23-24 18-15 26-8 10-13Z',N,S));
    icon('orbit',rot(-26,oval(0,0,35,10,z,A,3)+dot(0,0,24,B,w)+line('M-22-8Q0 0 22-8M-19 13Q0 20 19 13',w,3)+line('M-35 0A35 10 0 0 0 35 0',G,5)+dot(24,-20,4,I)+glint(-15,-16,5)),.94);
    icon('quill',path('M-17 19Q-25-23 26-29L19-9L7-3L16-4L6 9L-4 10L0 13Z',G,w)+line('M-23 27L19-22',w,3)+path('M-17 12L-12-6L-9 3ZM-6 6L10-2-1 6Z',a)+glint(-20,-12,6)+glint(16,12,5),.9);
    icon('shop-space-eclipse',dot(0,-2,24,d,G,4)+dot(0,-2,21,z,w,.7)+path('M-33-8L-13-3-22-20-6-11 1-3 16-16 32-12 15-8 5 9 13 24-2 17-16 26-9 9-19 2Z',S,w)+path('M-22-20L0 5-6-11ZM0 5L16-16 32-12 15-8Z',G)+path('M-2 17L0 3-9 10-16 26Z','#5e7db3')+glint(19,15,8));
    shine('shop-space-eclipse',[[1,22],[14,18],[23,5]]);
    // 黄昏の時計宮
    icon('shop-royal-key',rot(38,path('M0-33Q-22-21-12-9L-4-5V29H9V23H4V18H13V11H4V-5Q25-16 0-33Z',G,w)+path('M0-26Q-16-13 0-10Q16-13 0-26Z',N)+box(-8,-5,16,5,1,A)+line('M-2 3V24',w,2)+gem(0,-17,4,R))+glint(16,-12,5));
    icon('shop-royal-seal',path('M-16 6L-21 25-12 21-8 31 0 12 9 30 12 19 21 23 15 6Z',G)+at(0,-6,around(9,dot(0,-16,8,R))+dot(0,0,20,R,y,1.4)+path('M-15-4L-6-12 6-11 15-4 9 6 0 12-9 7Z','#a3213e')+line('M-14-4L0 5 11-5M-7-9L-1-2 6-7 1-10M-4 9L1 13 8 8',y,2)));
    icon('shop-royal-bell',box(-19,-6,38,30,2,A,y)+path('M-13 22V5Q0-15 13 5V22Z',d)+path('M-24-6L0-29 24-6Z',R,y)+dot(0,-29,3,G)+dot(0,17,4,G)+path('M-11 15Q-7 12-7 5Q0-6 7 5Q7 12 11 15Z',S,w)+box(-22,22,44,4,1,G)+line('M-19-6H19M-13 0V17M13 0V17',y,1.4));
    icon('shop-royal-clock',at(0,-7,path('M0-26L23-13V12L0 25-23 12V-13Z',G,w)+dot(0,0,19,N,a)+rays(12,14,17,y,2)+line('M-8-6L0 0 8-10',w,3)+dot(0,0,3,G))+line('M0 12V23',y,3)+gem(0,23,8,R));
    icon('crown',path('M-28-16L-13-4 0-26 13-4 28-16 21 16H-21Z',G,w,1.5)+path('M-27-14L-12 10-21 13ZM27-14L12 10 21 13ZM0-24L7-2 0 7Z',a)+box(-22,15,44,6,2,G)+gem(0,2,9,R)+both(dot(27,-16,3,I)+dot(14,8,3,R))+dot(0,-27,3,I));
    shine('crown',[[-6,8],[0,2],[5,-4]]);
    // 風待ちの川縁
    icon('swan',path('M-34-17L-3-5 24-28 14 6 29 13 6 15-6 27-11 9-27-3Z',S,w)+path('M-34-17L-11 9 4 11ZM-6 27L4 11 24-28Z',B)+path('M4 11L14 6 25 12Z',G)+line('M-3-5L4 11',w),.89);
    icon('shop-wa-fan',path('M-33-4Q0-43 33-4L0 24Z',U,w)+both(repeat(3,i=>line('M0 23L'+(i*11)+' '+(-22+i*i*2),y,1.6)))+repeat(3,i=>at((i-1)*14,-4+(i===1?-6:0),line('M-7 5A7 7 0 0 1 7 5M-4 5A4 4 0 0 1 4 5',w,1.7)))+dot(0,23,4,R,y));
    icon('shop-wa-bell',line('M0-32V16',y,2)+path('M-21 0Q-22-24 0-24Q22-24 21 0Z',B,w)+oval(0,0,21,4,U,w)+at(3,-12,around(5,oval(0,-4,4,5,P,w,.7))+dot(0,0,3,I))+line('M-15-7L-12-14',w,3)+path('M-4 9L6 6 19 26 7 31Z',R,y)+dot(11,20,2,w)+dot(0,5,3,G),.95);
    icon('shop-wa-koi',path('M-5 17Q-31-3-5-24Q10-36 23-21Q34-5 15 3Q1 7-1 17L13 25 1 26-11 32Z',S,w)+path('M-8-18Q-22-11-13 4L-3 0 3-10ZM-6 16L-15 27-2 25 9 21Z',R)+dot(10,-18,8,R)+eye(18,-11)+path('M-2 1Q-22 21-22 7Z',G)+line('M-9 9Q-1 7 4 1M11-2Q6-5 5-10',r)+line('M-29-1Q-29 14-19 18M27 6L20 14',t,2));
    icon('shop-wa-drum',path('M-17 5L-9-30M17 5L9-30',z,y,4)+dot(0,2,25,R,y,2)+at(0,2,around(12,dot(0,-21,1.65,G))+dot(0,0,17,I,a)+around(3,path('M0-13Q14-8 7 1Q0 5 1-3Q2-7 0-13',R)))+both(path('M13 18Q12 12 20 12Q24 4 28 12Q35 12 32 18Z',S)),.95);
    shine('shop-wa-drum',[[-21,2],[-18,-9],[-10,-16]]);
    // 零時の環状線
    icon('shop-cyber-chip',rot(-22,path('M-25-17H15L25-7V17H-25Z',U,t,2)+path('M-25-9H17L25-1H-25Z',N)+line('M-21 6H-1L5 0H18M-21 12H4L10 6H18',t,2.5)+dot(17,7,5,V,w)+box(-20,-15,8,4,1,G)));
    icon('shop-cyber-bot',box(-29,-6,58,18,5,V)+box(-24,-17,48,38,12,S,t)+box(-20,-8,40,20,8,N)+both(box(6,-3,5,10,2.5,T))+path('M-21-16L-25-23 0-28 25-23 21-16Z',N,t)+box(-17,-17,34,5,2,B)+gem(0,-21,4,G)+line('M-4 16H4',b,2));
    const cube=path('M0-15L14-7V8L0 16-14 8V-7Z',V,w)+path('M0 0L14-7V8L0 16Z','#5538a5')+path('M0 0L14-7 0-15-14-7Z','#e8ddff');
    icon('shop-cyber-rail',both(line('M4 30V14L22-4V-22M10 29V17L28-1V-13',t,2.7))+at(0,-8,cube)+line('M-4 12H4',w,2));
    icon('shop-cyber-train',path('M-30 15Q-10-8 6-24L24-15 31 0 6 21-26 23Z',S,t)+path('M-21 8L4-16 15-11 0 6Z',N)+path('M0 17L27-7 30 2 7 21-27 23Z',U)+line('M-23 13L-16 13M-5 12H2',t,3)+line('M-30-1L-13-19M-20-20L-14-26',v,2),.9);
    icon('shop-cyber-loop',line('M0 0C-41-51-41 52 0 0S41 52 0 0',V,7)+line('M0 0C-41-51-41 52 0 0S41 52 0 0',t,2)+path('M-19 14L-12-10 2-23 20-17 17 6-6 28-22 24Z',U,t)+path('M-12-10L3-22 19-17 5-7Z',S)+box(-12,-5,14,10,2,N)+path('M6-3L17-13 17-6 6 4ZM5 8L16-2 16 4 4 14Z',N)+path('M-20 16L2 18-7 26-21 22Z',V)+line('M-13 11H-2M10 4L15 0',w,2)+glint(-21,14));
    shine('shop-cyber-loop',[[14,-8],[9,-3],[-6,1]]);
    // 翡翠の地図店
    icon('shop-fable-leaf',path('M-18 19Q-34-15 22-25Q31 22-18 19Z',J,w)+line('M-24 25L10-12M-9 9L-10-8M-2 2L13 2',w,2.5)+rot(30,oval(7,-18,3,4,d)+dot(7,-12,1.7,d))+glint(-19,-8),.98);
    icon('shop-fable-mushroom',path('M-10-1L-16 21Q-2 32 16 22L9-3Z',I,w)+path('M-29 2Q-18-31 3-29Q18-27 30 1Q11 11-29 2Z',V,w)+oval(-10,-10,6,5,I)+dot(3,-20,4,P)+dot(14,-7,4,G)+path('M-7 25V16A7 7 0 0 1 7 16V25Z',W,a)+dot(3,18,1.6,y)+glint(-22,-9,5));
    icon('shop-fable-map',rot(19,box(-21,-19,42,40,3,I,a)+box(-24,-22,48,8,4,W,y)+box(-24,15,48,8,4,W,y)+line('M-15 11Q0 0-6-4T14-6','#178269',2.5)+path('M8-7Q9-19 18-11Q16-3 8-7M8-7Q7 3 16 1Q16-6 8-7',J)+dot(-14,10,3,R)+glint(-14,-8,4,r)));
    icon('shop-fable-moth',both(path('M0 5Q12-23 31-14L24 3 13 6Q26 24 9 26L0 9Z',V,w)+path('M4 2L26-11 19 1ZM4 9L14 13 9 21Z',T)+line('M2-5Q6-18 14-23M9 5Q16 3 21 4',y,1.6)+dot(18,-5,3,N,y))+oval(0,4,4,13,G)+gem(0,-6,5,I));
    icon('shop-fable-deer',both(line('M4-1L13-13 12-28M13-13L23-18 23-22M12-21L6-26',G,3)+path('M8 0Q20-12 26-6Q20 5 9 6Z',J,w))+path('M-13 0L-4-6 13-3 12 9 19 15 12 23 2 20-10 29-6 13Z',W,y)+path('M-2 4L9 11 17 15 12 22 3 17Z',I)+eye(6,6)+dot(17,15,3,d)+line('M-23-17V0',y)+box(-28,-4,10,12,3,G,w)+glint(-23,1,6));
    shine('shop-fable-deer',[[-23,-2],[-23,2,10]]);
    // 水上の図書館
    icon('shop-study-nib',path('M-12-25H12L18-9 0 18-18-9Z',S,y,1.7)+path('M-11-22L-8-8 0 16-17-9Z',U)+box(-13,-29,26,6,1,G)+dot(0,-7,4,N)+line('M0-7V17',d,2)+path('M0 17Q-12 30 0 33Q12 30 0 17',B,w)+glint(11,-20,5));
    const cloud=path('M-14 5Q-16-2-8-3Q-3-15 6-6Q12-8 12-2Q19-1 15 5Z',S);
    icon('shop-study-rule',path('M-21-25L27 21H-21ZM-11-2V12H4Z',B,w,2)+repeat(6,i=>line('M'+(-16+i*6)+' 20v-'+(i%2?3:6),d,1.2))+at(10,-12,cloud));
    icon('shop-study-flask',path('M-9-25H9V-9L25 17Q26 22 20 23H-20Q-26 22-25 17L-9-9Z',U,w,2)+path('M-14 2Q-8-2 2 2T14 2L24 18Q23 22 19 22H-19Q-25 22-23 18Z',F)+path('M-21 13Q-8 17 0 14T20 13L24 19H-24Z',B)+dot(1,-8,4,z,t,1.6)+box(-12,-29,24,6,2,I)+line('M-16 12L-10 3',w,2)+glint(10,8,4));
    icon('shop-study-compass',line('M-24 17Q0 38 24 17M-17 14H17',B,3)+both(path('M0-22L7-17 24 23 15 17 0-6Z',G,w))+box(-3,-32,6,11,2,I)+dot(0,-16,9,A,y)+dot(0,-16,5,N)+line('M-14 4H14',w,2)+box(-4,0,8,8,2,B));
    icon('shop-study-shelf',path('M-28 13H29L14 25H-15Z',A,y)+box(-22,-6,44,20,2,W,y)+repeat(7,i=>box(-19+i*5.6,-4+i%3*2,5,16-i%3*2,1,[B,R,J,I][i%4],a,.7))+line('M0-30V-3',y,2)+at(0,-18,scale(1.25,tinyBook))+at(0,-8,tinyBook)+line('M-20 26Q-10 21 0 26T20 26',t,2));
    shine('shop-study-shelf',[[-16,-23],[0,-20],[16,-23]]);
    // 潮の標本室
    icon('shop-crystal-salt',at(0,-15,cube)+at(13,7,cube)+at(-12,10,cube.replaceAll(V,B).replace('#5538a5',b).replace('#e8ddff',w))+glint(-14,-5,6));
    icon('gem',path('M0-32L23-13 20 14 0 31-20 14-23-13Z',B,w)+path('M0-32L10-8H-10ZM-20 14L-10-8 0 31ZM23-13L10-8 20 14Z',S)+path('M-10-8H10L0 31Z',U)+path('M-10-8H10L0 4Z',t)+glint(-9,-8,6));
    icon('shop-crystal-shell',path('M0 15Q-39-2-26-13Q-21-24-12-22Q-1-35 10-23Q25-25 24-13Q39-3 0 15Z',B,w)+both(line('M0 12L11-21M2 13L23-10',w,1.7))+dot(0,6,14,V,w)+glint(-5,0,7)+path('M-29 9Q0 20 29 9L16 22 0 28-16 22Z',S,t)+both(line('M8 16L6 22M16 15L14 19',b,2)));
    icon('shop-crystal-jelly',both(path('M-18-3L-10 15-16 23-21 9Z',V,w)+path('M-15-24L-9-9-26 1Z',S))+path('M-5 0L5 0 8 20 0 34-6 19Z',T,w)+path('M-27 1L-21-15-8-25H9L23-14 27 1 16 7 0 3-14 7Z',B,w)+path('M-27 1L-7-25-11-6 9-25 15-4 23-14 16 7 0 3-14 7Z','#ffffff70')+line('M-10-6L0 3 15-4',w)+glint(-8,-15,6));
    icon('shop-crystal-whale',path('M-32 3Q-25-17-3-10Q10-8 17-3L18-22 26-14 33-16Q33-3 22 1Q12 23-9 21Q-30 20-32 3Z',U,w)+path('M-30 9Q-7 16 18 3Q5 21-10 21Q-27 20-30 9Z',S)+path('M-4 2L11 7-3 13Z',V,t)+path('M18-22L25-7 33-16 25-1Z',T)+eye(-19,3)+gem(-15,-13,6,V)+gem(-6,-18,10,T)+gem(4,-11,7,B)+line('M-18 22Q-10 27 4 24T24 13',t,2),.93);
    shine('shop-crystal-whale',[[-15,-15],[-5,-24],[4,-14]]);
    // Transparent rings. The preview supplies the dark backing disc separately.
    const bead=(n,rad,col,start=0)=>around(n,dot(0,-rad,1.4,col),start);
    const leaf=path('M0-41Q-11-41-12-51Q-1-51 0-41Z',J,t,.65)+line('M0-41L-9-48','#28836d',1);
    const braid=(f,g)=>around(12,path('M0-42Q5-50 12-44T22-38',z,f,4)+path('M0-42Q6-37 11-40T22-38',z,g,3));
    const wax=at(0,46.5,dot(0,0,8.7,R,y)+dot(0,0,6,z,y)+glint(0,0,5,y));
    frame('shop-yellow-stitch',rim(N,y)+around(4,line('M-13-42Q0-41 13-42',y,4),22)+at(-31,31,dot(0,0,6,G)+line('M-2 2L-10 4M0 3V12',y,2)));
    frame('shop-yellow-ticket',ring(44,G,9)+rim(I,a)+around(17,dot(0,-46,1.7,d),2)+rot(-15,at(0,46,box(-21,-6,42,12,2,F,w)+box(-16,-8,34,11,2,I,a)+line('M-9-6V1M10-6V1',a,1.5)+glint(0,-3,5,a))));
    frame('shop-yellow-press',around(32,path('M-3-40L-4-50 0-55 4-49 3-40Z',G,y,.6)+path('M0-55L3-47 0-42Z',I))+rim(G,a)+bead(24,40,w)+at(0,45,box(-12,-6,24,12,1,R,y)+tinyBook));
    shine('shop-yellow-press',[[0,-51],[-27,-43],[27,-43]]);
    frame('shop-fauna-nest',ring(43,W,6)+around(5,line('M-33-29Q-9-54 25-36','#f3be75',3)+rot(26,leaf))+rot(210,path('M-13-40Q-5-54 16-50L6-43 2-45 0-42Z',S,w)+line('M-16-40L11-48',b)));
    const tail=path('M-4 43Q-41 53-51 9Q-55-17-34-31Q-45-8-40 10Q-35 35-4 43Z',A,I)+line('M-49 0L-39-4M-50 9L-40 3M-46 19L-38 12M-40 29L-34 20','#6e3842',4);
    frame('shop-fauna-tail',ring(41,G,3)+tail+group('scale(-1 1)',tail.replace(A,S).replace('#6e3842','#9cb3dc'))+wax);
    frame('shop-fauna-post',rim(A,I)+ring(49,G,1)+both(repeat(3,i=>at(0,i*5-6,line('M38-4Q41-10 46-4T54-4',y,2))))+path('M5-54A8 8 0 1 0 9-41Q-5-41 5-54Z',I,y)+glint(-14,-44,6)+wax);
    frame('shop-element-mist',ring(44,U,6)+ring(46,t,1)+ring(41,w,1.2)+both(line('M30-36Q51-15 44 12M24 42L31 36',t,2))+path('M0 38Q-15 54 0 55Q15 54 0 38Z',B,w)+glint(-2,49,4));
    frame('shop-element-gale',rim(T,t)+around(4,i=>path('M-4-39L0-'+(50+i*1.6)+' 7-41 0-44Z',I,w)+rot(35,path('M-9-40L9-52 3-40Z',A,y)))+bead(12,39,t));
    frame('sun',around(16,path('M0-55L6-43 0-38-6-43Z',G,y,.6)+path('M0-55V-39L-5-43Z',I))+rim(G,w)+bead(32,38.6,y));
    const orbit=rot(-26,oval(0,0,54,39,z,B,2));
    frame('shop-space-axis',ring(42,A,4)+ring(40,y,1)+orbit+around(2,gem(0,-45,5,G)+rays(1,48,54,w,2)+both(rot(9,line('M0-41V-47',y)))));
    frame('shop-space-arc',ring(40,U,3)+orbit+rot(56,oval(0,0,54,39,z,G,2))+dot(-44,21,6,I,w)+dot(28,37,5,F,w)+glint(-38,-23,6)+glint(15,-39));
    frame('shop-space-lens',rim(U,y)+ring(50,A,2)+rays(12,47,53,y,2)+orbit+rot(49,oval(0,0,54,39,z,G,2))+rot(93,oval(0,0,54,40,z,S,1.5))+dot(-28,-41,4,I)+path('M-5 40H5L14 53H-14Z',G,w)+gem(0,47,5,B));
    shine('shop-space-lens',[[-44,-25],[-25,-44],[0,-50],[25,-44]]);
    frame('shop-royal-braid',ring(42,A,5)+braid(y,r)+path('M0 39L-8 54 0 52 8 54Z',R,y)+dot(0,43,5,G));
    const tower=path('M-43-26L-37-37-32-26V-23L-39-9-44-4Z',G,I)+path('M-44-26L-37-38-30-26Z',R,y)+line('M-39-23V-16M-35-23V-20',a,1.5);
    frame('shop-royal-arch',rim(A,y)+both(path('M0-54L-34-31-40-18V21L-38 26V-19Q-28-38 0-41Z',G,w)+box(-44,-10,6,27,1,G)+box(-46,13,11,5,1,I))+gem(0,-46,7,R)+bead(10,39,y));
    frame('shop-royal-gate',rim(G,y)+ring(49,A,2)+both(tower+path('M-40 8L-48 11-33 39-21 44Z',A,y)+line('M-41 17L-31 35M-36 19L-26 37',y,1.4))+at(0,-46.5,dot(0,0,8.8,G,w)+dot(0,0,8,N,y)+line('M-4-3L0 0V-6',w,2))+at(0,46,box(-14,-5,28,9,2,G)+gem(0,0,6,R)));
    shine('shop-royal-gate',[[-35,26],[35,26],[-36,-28],[36,-28],[0,-46]]);
    frame('shop-wa-cord',ring(42,N,5)+ring(40,S,1)+ring(45,B,1.5)+rot(40,at(0,44,both(line('M0 0C-20-17-23 10 0 0L-9 9',w,3))+dot(0,0,5,R,y))));
    const wave=path('M-11 43Q0 32 11 43L8 48H-8Z',U)+line('M-10 44Q0 32 10 44M-7 45Q0 36 7 45M-4 46Q0 40 4 46',w,1.3);
    frame('shop-wa-tide',rim(U,w)+repeat(7,i=>rot(i*23-69,wave))+repeat(6,i=>rot(i*23-57.5,at(0,6,wave)))+path('M-34-27Q0-56 34-27Q0-65-34-27',I));
    const lantern=box(-3,-55,6,17,1,N,y)+box(-6,-52,12,12,5,R,y)+line('M0-51V-41',y,1.7);
    frame('shop-wa-lantern',rim(N,y)+repeat(5,i=>rot(i*28-56,lantern))+both(box(-45,-16,6,34,1,N,y)+line('M-12 46H-2M-17 49H-6M-7 52H-3',y,2)));
    const socket=path('M-18-44H18L44-18V18L18 44H-18L-44 18V-18Z',z,T,4);
    frame('shop-cyber-port',socket+ring(39,U,2)+around(4,line('M-15-49H4M10-49H14',t,3))+rot(117,box(-7,-53,14,12,1,N,t)+both(box(-5,-55,3,9,0,G))));
    frame('shop-cyber-network',ring(42,T,3)+rot(23,socket.replace(T,V))+around(3,dot(0,-44,5,N,w,2)+rot(46,box(-4,-50,8,8,1,V,w))));
    frame('shop-cyber-switch',ring(40,V,3)+ring(48,B,3)+around(2,line('M-37 31L-49 11V-12L-36-32M36-16L39-34 45-23',t,3))+rot(39,box(-12,-52,24,14,4,N,t)+line('M-8-40V-48H8V-40',v,3))+around(3,dot(0,-49,3,w),8));
    shine('shop-cyber-switch',[[0,-48],[17,-44],[31,-36]]);
    frame('shop-fable-ivy',ring(41,J,4)+around(2,line('M-34-25Q-33-41-19-43C-4-46-14-56-19-50Q-21-47-17-47','#bdffa6',2),60)+rot(136,leaf+group('scale(-1 1)',leaf)));
    frame('lotus',around(12,path('M0-41Q-16-52-5-53L0-49 5-53Q16-52 0-41',P,w,.7)+dot(0,-46,2,I))+rim(P,w)+bead(24,39,w));
    frame('shop-fable-root',rim(W,y)+both(path('M0-49Q-37-53-45-12Q-52 15-23 41L-6 44Q-51 23-37-14Q-29-38 0-40Z',W,y)+rot(-35,leaf)+rot(-61,leaf)+rot(-105,leaf))+path('M-16 51L-8 39H8L16 51Z',J)+line('M-9 43H9M-12 47H12','#276355',2)+gem(0,-46,6,T));
    frame('shop-study-margin',ring(43,I,9)+ring(40,U,1.4)+ring(45,B,1.4)+rays(40,39,47,b,.8)+repeat(3,i=>rot(i*20-110,dot(0,-43,4,N,t))));
    frame('shop-study-protractor',ring(40,N,4)+path('M-50 0A50 50 0 0 1 50 0H39A39 39 0 0 0-39 0Z',B,w)+repeat(25,i=>rot(i*7.5-90,line('M0-49V-'+(i%3?45:40),d,1.2)))+repeat(17,i=>rot(i*10+100,line('M0-43V-39',y,1.5))));
    frame('shop-study-orrery',rim(A,w)+both(repeat(8,i=>rot(i*13+45,box(-4,-50+i%3*2,8,11-i%3*2,1,[R,B,J,I][i%4],y,.7)+line('M-2-42H2',a,1))))+box(-22,-47,44,6,2,G)+both(dot(15,43,6,N,y,2)+dot(15,43,2,I))+line('M-24 47H24',y,2));
    frame('shop-crystal-bead',ring(43,B,2)+around(24,i=>gem(0,-44,5.2,i%2?S:B))+gem(0,46,7,B));
    frame('ice',around(8,path('M0-55L7-45 3-38H-3L-7-45ZM11-46L15-40 10-39Z',B,w)+path('M0-55V-39L-6-45Z',S))+rim(B,t)+bead(24,39,w));
    frame('shop-crystal-prism',ring(42,B,4)+ring(48,V,2)+around(6,gem(0,-45,6,S),15)+rot(45,path('M0-55L12-38H-12Z',T,w)+path('M0-55L4-40H-9Z',V)+line('M-23-47H0L17-43',w,1.8)+line('M4-47L20-48',v,2)));
    shine('shop-crystal-prism',[[24,-40],[33,-32],[44,-21]]);
    return {icons,frames,lights,defs};
  }
  if(typeof module!=='undefined')module.exports={create};
  if(root)root.ManakuruShopArt={create};
})(typeof window==='undefined'?null:window);
