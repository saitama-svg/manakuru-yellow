const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const s=fs.readFileSync('index.html','utf8');
const fn=vm.runInNewContext('('+s.slice(s.indexOf('function libraryDeckMatchesQuery('),s.indexOf('function renderLibraryFolderControls(')).trim()+')');
const d={title:'英語 ＡＢＣ',folder:'期末',words:'apple\tりんご'};
assert(fn(d,'abc りんご'));assert(fn(d,'期末　APPLE'));assert(!fn(d,'abc banana'));assert(fn(d,''));assert(fn(d,'ＡＢＣ'));
console.log('5 search assertions passed');
