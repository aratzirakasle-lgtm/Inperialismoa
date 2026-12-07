// Exclusively classroom PDF, slide 55: map caption "MOROCCO POLITICAL 1912"
// and the two protectorate labels. No question dates the protectorates to 1906.
export const PROTECTORATES=Object.freeze([
 {id:"iparra",number:4,label:"1912ko mapan, zein protektoratu ageri da Marokoren iparraldean?",answer:"espainiarra",options:["frantsesa","espainiarra"]},
 {id:"hedadura",number:5,label:"1912ko mapan, zein protektoratuk hartzen du hedadurarik handiena Marokon?",answer:"frantsesa",options:["espainiarra","frantsesa"]}
]);
export const PROTECTORATE_LABELS=Object.freeze({frantsesa:"Marokoko Protektoratu Frantsesa",espainiarra:"Marokoko Protektoratu Espainiarra"});
export const emptyProtectorates=()=>({iparra:"",hedadura:""});
export function cleanProtectorates(input){return Object.fromEntries(PROTECTORATES.map(q=>[q.id,q.options.includes(input?.[q.id])?input[q.id]:""]))}
export function readyProtectorates(input){const s=cleanProtectorates(input);return PROTECTORATES.every(q=>!!s[q.id])}
export function checkProtectorates(input){const s=cleanProtectorates(input);return PROTECTORATES.every(q=>s[q.id]===q.answer)}
