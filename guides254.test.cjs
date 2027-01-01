const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path');
const root=p.join(__dirname,'..'),read=f=>fs.readFileSync(p.join(root,f),'utf8');
const data=JSON.parse(read('guides254.js').split('const films = ')[1].split(';')[0]);
for(const [id,n,sec] of [['basic',18,174],['observatory',10,116],['course',8,96]]){
  test(id+' chapter times and navigation',()=>{
    const clock=s=>new Date(1000*s).toISOString().slice(11,23);
    const f=data[id], list=f.chapters;
    a.equal(list.length,n);a.equal(list[0][0],0);a.equal(f.duration,sec);
    a.ok(read('index.html').includes('id="'+f.btn+'"'));
    a.ok(fs.statSync(p.join(root,'media/'+id+'254.mp4')).size>1000000);
    const cues=read('media/'+id+'254.vtt').trim().split(/\n\n/).slice(1);
    a.equal(cues.length,n);
    list.forEach(([start,title],i)=>{
      const end=list[i+1]?.[0]??sec;a.ok(end>start);
      a.equal(cues[i],clock(start)+' --> '+clock(end)+'\n'+title)
    })
  })
}
test('videos excluded from service worker install',()=>{
  a.doesNotMatch(read('sw.js'),/\.mp4/);
  a.match(read('index.html'),/preload="none" id="film254"/)
})
