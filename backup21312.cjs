const fs=require('fs'),assert=require('assert'),vm=require('vm');
const s=fs.readFileSync('index.html','utf8');
const code=s.slice(s.indexOf('function summarizeBackup21312('),s.indexOf('let backupInspectOnly21312='));
const ctx={validateFullBackup:p=>p.valid===true,blankStudyBackupCount:()=>2};vm.createContext(ctx);vm.runInContext(code,ctx);
const p={valid:true,decks:[{words:'a\tb\n\n c\td\r\n'}],version:6,pendingDrafts:{a:'x'},exportedAt:0};
const result=ctx.summarizeBackup21312(p);assert(result.includes('1個（2問）'));assert(result.includes('2件'));assert(result.includes('入力下書き：1件'));assert(result.includes('不明'));assert.throws(()=>ctx.summarizeBackup21312({valid:false}));assert(s.includes('if(inspectOnly){'));assert(s.includes('}else{\n        restoreFullBackup(payload);'));console.log('7 assertions passed (summary helper with stub validator and source routing checks)');
