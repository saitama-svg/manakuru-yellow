const {test}=require('node:test'),a=require('node:assert/strict');
const {outfit,place,suggest}=require('../game-profile.js');
const {catalog}=require('../game-catalog.js');
const [one,two,three,four]=catalog;
const items=catalog.slice(0,4);
const blank={title:['',''],badges:['','','']};

test('existing profiles work without writing or changing old fields',()=>{
  const raw={icon:'moon',frame:'gold',stars:'0',extra:5};
  const snapshot=JSON.stringify(raw);
  a.deepEqual(outfit(raw,items),blank);
  a.equal(JSON.stringify(raw),snapshot);
});
test('titles require two earned sources, badges keep three unique slots',()=>{
  a.deepEqual(outfit({title:[one.id,'locked'],badges:[two.id,two.id,'fake',one.id]},items),
    {title:['',''],badges:[two.id,'','']});
  a.deepEqual(outfit({title:{},badges:2},items),blank);
  a.deepEqual(outfit({title:[one.id,two.id],badges:[four.id,three.id,two.id,one.id]},items),
    {title:[one.id,two.id],badges:[four.id,three.id,two.id]});
});
test('draft swaps the same badge, can clear one slot and leaves storage untouched',()=>{
  const saved={title:[one.id,two.id],badges:[one.id,two.id,three.id]};
  const d=outfit(saved,items);
  place(d.badges,0,three.id);place(d.badges,1,'');
  a.deepEqual(d.badges,[three.id,'',one.id]);
  a.deepEqual(saved.badges,[one.id,two.id,three.id]);
  a.deepEqual(suggest(d,four),{title:[four.id,four.id],badges:[three.id,four.id,one.id]});
});
test('trying on a title never displaces a badge from a full profile',()=>{
  const d=outfit({badges:[one.id,two.id,three.id]},items);
  suggest(d,four);
  a.deepEqual(d.badges,[one.id,two.id,three.id]);
  a.deepEqual(outfit(d,[]),blank);
});
test('all catalog title pairs work independently of badge slots',()=>{
  for(const x of catalog)for(const y of catalog){
    const d=outfit({title:[x.id,y.id]},[x,y]);
    a.deepEqual(d.title,[x.id,y.id]);
  }
});
