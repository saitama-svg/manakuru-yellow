const {test}=require('node:test');const assert=require('node:assert/strict');const {duplicates,remove}=require('../registration-tools.js');
test('exact duplicates only',()=>assert.deepEqual(duplicates('Q\tA\nQ\tB\nQ\tA'),[2]));
test('invalid lines retained',()=>assert.equal(remove('Q\tA\r\nQ\tA\r\ninvalid\r\nQ\t'),'Q\tA\ninvalid\nQ\t'));
test('trim matches parser',()=>assert.deepEqual(duplicates(' Q\t A \nQ\tA'),[1]));
