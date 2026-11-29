// Test-only synthetic choices, not the historical answer key.
export const fragments={cause:'trade',withdrawal:'both',result:'none'};
export function fakePhase(d,p){
 if(p===0)return ['red_axis','blue_axis'].some(k=>d[k]?.country==='fr'&&JSON.stringify(d[k]?.points)===JSON.stringify(['E','W']))&&['red_axis','blue_axis'].some(k=>d[k]?.country==='uk'&&JSON.stringify(d[k]?.points)===JSON.stringify(['N','S']));
 if(p===1)return d.region==='cameroon'&&d.year==='1914';
 return Object.entries(fragments).every(([k,v])=>d['answer_'+k]===v);
}
