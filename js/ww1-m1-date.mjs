// Day first unless a four-digit year leads. Never infer the historical year.
export function normalizeDate(value){
 const raw=String(value??"").trim();
 const m=raw.match(/^(\d{1,2}|\d{4})[ ./-]+(\d{1,2})[ ./-]+(\d{1,2}|\d{4})$/);
 if(!m)return raw;
 const [y,d]=m[1].length===4?[m[1],m[3]]:[m[3],m[1]];
 if(y.length===1||d.length>2)return raw;
 return [y.length===2?"19"+y:y,m[2].padStart(2,"0"),d.padStart(2,"0")].join("-");
}
