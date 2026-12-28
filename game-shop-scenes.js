/* v191 | Two 1024x1536 sheets, two columns by five rows. Coordinates inset to avoid bleeding. */
(function(root){
  'use strict';
  const sheets=['./shop-scenes-0.webp','./shop-scenes-1.webp'];
  const scenes=['shop-yellow-desk','shop-yellow-city','shop-fauna-box','shop-fauna-flight',
    'shop-element-pool','shop-element-kiln','shop-space-hill','violet','shop-royal-court','ember',
    'shop-wa-bridge','shop-wa-river','shop-cyber-roof','shop-cyber-terminus','shop-fable-path','grove',
    'shop-study-seat','shop-study-library','shop-crystal-shore','shop-crystal-cave'];
  function scenery(id,animate=false){
    const index=scenes.indexOf(id);
    if(index<0)return '';
    const x=index%2*512+5,y=Math.round((Math.floor(index/2)%5)*307.2)+5;
    // In narrow cards retain the subject (e.g. the clock on the right), not the empty centre.
    const align=['xMin','xMid','xMax','xMax','xMid','xMax','xMin','xMax','xMin','xMax',
      'xMin','xMax','xMid','xMax','xMax','xMax','xMax','xMax','xMin','xMid'][index];
    const spots=id==='grove'?[[299,162],[347,136],[391,168]]:id==='shop-study-library'?[[320,112],[348,93],[379,98]]:[];
    const effects=animate?spots.map(([u,v],n)=>`<g transform="translate(${x+u} ${y+v})"><g class="ys-shimmer" style="--i:${n}"><circle r="12" fill="#fff199" opacity=".22"/><circle r="4" fill="#fffdda"/></g></g>`).join(''):'';
    return `<span class="ys-land ys-paint"><svg class="ys-scene" width="100%" height="100%" viewBox="${x} ${y} 502 297" preserveAspectRatio="${align}YMid slice" aria-hidden="true"><image href="${sheets[Math.floor(index/10)]}" width="1024" height="1536"/>${effects}</svg></span>`;
  }
  // Text remains in the DOM. Only the two ends and bottom rule are decorated.
  const line=(d,c,w=1.5)=>`<path fill="none" stroke="${c}" stroke-width="${w}" d="${d}"/>`;
  const shape=(d,c)=>`<path d="${d}" fill="${c}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const both=s=>s+'<g transform="translate(180) scale(-1 1)">'+s+'</g>';
  const gold='#ffda77',ivory='#fff5d8',ruby='#ff6456',ice='#8be7ff',mint='#6affdd',pink='#ffb0c4';
  const ends={
    'shop-yellow-clip':shape('M3 4H25L4 24Z','#ffdf43')+shape('M4 24L13 13 19 21Z','#e28325')+line('M16 33H159',gold)+line('M5 35L15 31',ivory,2),
    'shop-yellow-foil':both(line('M19 3H3V34H27M21 7H7V30H19',gold))+line('M25 34H155',gold)+dot(162,33,4,ruby)+line('M162 33L170 30M162 33L167 37',ruby,2),
    'shop-fauna-whisk':line('M4 10L21 15M2 19H19M5 28L21 23',ivory,2.4)+'<ellipse cx="164" cy="19" rx="10" ry="13" fill="none" stroke="#ff8072" stroke-width="2.4" transform="rotate(30 164 19)"/>'+line('M157 20L171 14M156 25L170 19',ruby,2),
    'shop-fauna-ear':shape('M4 26Q-2 5 6 2Q13 1 11 24Q15 6 22 11Q27 16 16 28Z',ivory)+line('M7 8L8 19M18 15L15 21',pink,3)+line('M126 33h6m5 0h6m5 0h6m5 0h6m5 0h6',pink,2),
    'shop-element-vapor':both(line('M16 3C-2 12 20 19 7 31M23 9C14 15 25 20 15 26',ice,2))+shape('M7 23Q-2 36 7 36Q15 36 7 23Z','#ff994f'),
    'shop-space-track':'<ellipse cx="90" cy="29" rx="78" ry="4" fill="none" stroke="#95baff" stroke-width="1.4" transform="rotate(-2 90 29)"/>'+dot(13,31,4,gold)+dot(168,26,3,ivory)+shape('M160 6L162 13 169 15 162 17 160 24 158 17 151 15 158 13Z',gold),
    'shop-royal-sash':shape('M2 3H23L15 34 10 26 4 33Z','#d32e52')+shape('M2 3L18 14 23 3Z',ruby)+line('M4 4L18 14',gold,2)+'<path d="M20 33H176" stroke="#ffd783" stroke-width="2" stroke-dasharray="4 3"/>',
    'shop-royal-ruby':both(shape('M12 2L22 19 12 36 2 19Z',gold)+shape('M12 7L18 19 12 31 6 19Z','#d62147')+shape('M12 7V20H6Z','#ffb3b3')+line('M22 6H54M22 32H54M25 29H41',gold)),
    'shop-wa-paper':shape('M2 25L15 28 65 26 110 28 151 25 174 28 167 36 99 33 73 35 28 32 4 35Z','#537fbe')+line('M5 34L28 31 72 34 100 32 125 33',ivory,1)+shape('M155 6L174 4 176 23 157 25Z','#e8543e')+line('M162 9L163 21M170 10L160 13M168 12L169 19',ivory,1.3),
    'shop-wa-knot':line('M13 22C-7 5 18 1 14 22C32-6 36 27 14 22C28 39-5 34 14 22L25 33H169',ruby,2.6)+line('M7 28C-1 15 24 5 22 20Q19 28 9 22L23 30H175',gold,2)+dot(14,21,3,ivory),
    'shop-cyber-cursor':line('M3 8L12 19 3 30M13 8L22 19 13 30',mint,3)+line('M157 26H174',mint,4),
    'shop-cyber-wire':line('M4 20H15L25 34H150L160 25H175',mint,2)+line('M4 33H15L25 29H148L159 34H169','#c9b2ff',2)+dot(174,25,3,ivory)+dot(5,20,3,mint),
    'shop-fable-vine':line('M22 33C-5 29 5 5 14 13C25 24 1 27 8 16M22 33H150Q165 33 165 15','#a6e694',2)+shape('M164 24Q143 22 148 9Q163 8 164 24M164 20Q162 3 177 5Q179 18 164 20','#91e983')+dot(14,14,3,'#f3bdff'),
    'shop-study-index':shape('M4 4H20V32L12 26 4 32Z','#55affe')+line('M8 9H16M8 14H14M159 28H174M156 33H170',ivory,2),
    'shop-crystal-facet':both(shape('M12 3L23 18 12 34 1 18Z',ice)+shape('M12 3V18H1Z','#ffffff')+shape('M12 18L23 18 12 34Z','#9479f6'))+line('M12 34H168',ice)
  };
  function trim(id){
    if(!Object.prototype.hasOwnProperty.call(ends,id))return '';
    return '<svg class="ys-trim" viewBox="0 0 180 38" preserveAspectRatio="none" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+ends[id]+'</svg>';
  }
  const api={scenes,scenery,trim,decorIds:Object.keys(ends)};
  if(typeof module!=='undefined')module.exports=api;
  if(root)root.ManakuruScenes=api;
})(typeof window==='undefined'?null:window);
