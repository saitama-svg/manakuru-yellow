const {test}=require('node:test');const assert=require('node:assert/strict');const {matches}=require('../nav-finder.js');
test('Japanese and multiple terms',()=>{assert(matches('復習 期限','今日の復習 期限超過'));assert(!matches('復習 印刷','今日の復習 期限'));});
test('normalizes width and case',()=>assert(matches('ＵＲＬ','url 共有')));
