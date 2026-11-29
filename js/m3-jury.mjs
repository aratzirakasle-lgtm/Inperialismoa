export const ERROR_GLOBAL = 'Ez da zuzena. Berrikusi erantzun guztiak eta saiatu berriro.';
export const EVIDENCE = {
  P20: {page:20,title:'Britainia Handiaren, Frantziaren eta Alemaniaren inperioak',full:true},
  P21: {page:21,title:'Italiaren, Belgikaren, Portugalen eta Espainiaren inperioak',full:true},
  P22: {page:22,title:'Errusiaren, Estatu Batuen eta Japoniaren inperioak',full:true},
  E18: {page:18,title:'Berlingo Konferentzia'},
  E19: {page:19,title:'Fachodako gatazka'},
  E20U: {page:20,title:'Britainia Handiaren espedientea'},
  E20F: {page:20,title:'Frantziaren espedientea'},
  E20D: {page:20,title:'Alemaniaren espedientea'},
  E21I: {page:21,title:'Italiaren espedientea'},
  E21B: {page:21,title:'Belgikaren espedientea'},
  E21P: {page:21,title:'Portugalen espedientea'},
  E21S: {page:21,title:'Espainiaren espedientea'},
  E22R: {page:22,title:'Errusiaren espedientea'},
  E22U: {page:22,title:'Estatu Batuen espedientea'},
  E22J: {page:22,title:'Japoniaren espedientea'},
};

export const CASES = [
  {
    id:'j1', title:'Berlingo Konferentzia', evidence:['E21P','E18','E19'], count:1,
    claim:'Berlingo Konferentziak gatazka kolonial guztiak amaitu zituen.',
    arguments:[
      ['j1-fachoda-lehen','Fachodako gatazka 1884 baino lehen gertatu zen.'],
      ['j1-kolonizazioa','Konferentziak kolonizazioa amaitu zuen.'],
      ['j1-tirabirak','Konferentziak tirabirak konpondu nahi zituen, baina 1898an Fachodako gatazka gertatu zen.'],
    ],
  },
  {
    id:'j2', title:'Fachodako gatazka', evidence:['E18','P20','E21I'], count:1,
    claim:'Fachodako gatazkan Britainia Handiaren eta Frantziaren hedapen-ardatzak elkarren aurka zeuden.',
    arguments:[
      ['j2-berdinak','Bi ardatzak berdinak ziren.'],
      ['j2-sudan','Britainiarren ardatza ipar–hego zen, frantsesena ekialde–mendebalde, eta Sudanen talka egin zuten.'],
      ['j2-alemania-italia','Gatazka Alemania eta Italia artean gertatu zen.'],
    ],
  },
  {
    id:'j3', title:'Alemaniako inperioa', evidence:['E20U','E21B','E20D'], count:1,
    claim:'Alemaniak berandu ekin zion hedapen inperialistari, eta Kamerun bere lurraldeetako bat zen.',
    arguments:[
      ['j3-hedapena','Alemania berandu sartu zen, eta Kamerun eta Afrikako beste eskualde batzuk kontrolatu zituen.'],
      ['j3-belgika','Kamerun Belgikaren lurraldea zen.'],
      ['j3-indotxina','Alemaniak Indotxina konkistatu zuen.'],
    ],
  },
  {
    id:'j4', title:'Belgika eta Portugal', evidence:['E20D','P21','E22J'], count:1,
    claim:'Belgikak Angola eta Mozambike zituen; Portugalek Kongo.',
    arguments:[
      ['j4-portugal-espainia','Kongok Portugal eta Espainia lotzen zituen.'],
      ['j4-italia','Angola eta Mozambike Italiarenak ziren.'],
      ['j4-kongo','Belgikak Kongo lortu zuen; Angola eta Mozambike Portugalenak ziren.'],
    ],
  },
  {
    id:'j5', title:'Munduko inperialismoa', evidence:['P22','E21B','E20D'], count:1,
    claim:'Hedapen inperialista ez zen Europako potentzien kontua soilik.',
    arguments:[
      ['j5-europa','Estatu Batuak eta Japonia Europako estatuak ziren.'],
      ['j5-pazifikoa','Estatu Batuek Filipinak eta Puerto Rico okupatu zituzten; Japoniak Formosa eta Korea anexionatu zituen.'],
      ['j5-hedapenik-ez','Bi herrialdeek ez zuten lurralde-hedapenik izan.'],
    ],
  },
  {
    id:'j6', title:'Kubaren auzia', evidence:['E21S','E22U','E22J'], count:1,
    claim:'Estatu Batuek Kuba anexionatu zuten 1898ko gerraren ondoren.',
    arguments:[
      ['j6-japonia','Kuba Japoniaren esku geratu zen.'],
      ['j6-kontrola','Apunteetan, Kuba kontrolatzea eta Filipinak eta Puerto Rico okupatzea bereizten dira.'],
      ['j6-gerrarik-ez','Estatu Batuek ez zuten Espainiaren aurkako gerrarik izan.'],
    ],
  },
];

export const fieldId = (item, kind) => item.id + '_' + kind;
export const TOTAL = CASES.length * 3;
const kinds = ['verdict','evidence','argument'];

export function normalizeDraft(value) {
  const fields = {};
  for (const item of CASES) {
    const [v,e,a] = kinds.map(kind => fieldId(item,kind));
    if (['egia','gezurra'].includes(value?.[v])) fields[v] = value[v];
    if (item.arguments.some(([id]) => id === value?.[a])) fields[a] = value[a];
    if (Array.isArray(value?.[e])) {
      const valid = [...new Set(value[e].filter(id => item.evidence.includes(id)))].sort();
      if (valid.length && valid.length <= item.count) fields[e] = valid;
    }
  }
  return fields;
}

export function caseProgress(draft,item) {
  return Number(Boolean(draft[fieldId(item,'verdict')])) +
    Number(draft[fieldId(item,'evidence')]?.length === item.count) +
    Number(Boolean(draft[fieldId(item,'argument')]));
}
export const progress = draft => CASES.reduce((total,item) => total + caseProgress(draft,item),0);
export const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);

export function editDraft(draft,item,kind,id) {
  if (!kinds.includes(kind)) return draft;
  const key = fieldId(item,kind);
  if (kind !== 'evidence') {
    if (!normalizeDraft({[key]:id})[key] || draft[key] === id) return draft;
    return {...draft,[key]:id};
  }
  // Preserve the existing one-element array transport format; choosing another source replaces it.
  if (!item.evidence.includes(id) || same(draft[key],[id])) return draft;
  return {...draft,[key]:[id]};
}

export function compareDrafts(original, local, remote) {
  const merged = {...remote};
  const conflicts = [];
  for (const key of new Set([...Object.keys(original),...Object.keys(local)])) {
    if (same(local[key],original[key])) continue;
    if (!same(remote[key],original[key]) && !same(local[key],remote[key])) conflicts.push(key);
    if (Object.hasOwn(local,key)) merged[key] = local[key];
    else delete merged[key];
  }
  return {merged,conflicts};
}
