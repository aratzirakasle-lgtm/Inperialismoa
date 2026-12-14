import test from 'node:test';
import {mergeWarMission2Notebook} from '../js/ww1-m2-draft-merge.mjs';
function check(ok,msg){if(!ok)throw Error(msg)}
const pages=[{rows:[['A',['0','1'],0],['B',['0','1'],0],['C',0],['D',1]]}];
const draft=(row,done=0)=>({answers:[row],done});
test('Independent notebook fields merge',()=>{
 const b=draft([null,null,null,null]),l=draft([0,null,null,null]),r=draft([null,1,null,null]);
 check(JSON.stringify(mergeWarMission2Notebook(b,l,r,pages))===JSON.stringify(draft([0,1,null,null])),'Combine choices');
});
test('Incompatible edits never merge',()=>{
 const b=draft([null,null,null,null]);
 check(mergeWarMission2Notebook(b,draft([0,null,null,null]),draft([1,null,null,null]),pages)===null,'Same field');
 check(mergeWarMission2Notebook(b,draft([null,null,1,null]),draft([null,null,null,1]),pages)===null,'Duplicate bank card');
 check(mergeWarMission2Notebook(b,draft([0,0,0,1],1),b,pages)===null,'No merge of progression');
});
