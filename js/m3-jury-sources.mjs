export const sourceArt = id => './assets/m3-jury/iturriak/' + ({E18:18,E19:19,P20:20,P21:21,P22:22}[id] || id) + '.webp';

// Transcripción del texto principal visible. Los mapas de las diapositivas están en el visor ampliable.
export const TRANSCRIPT = {
  E18: '3.1 Berlingo Konferentzia (1884–85). Potentzia nagusiek ia Afrika kontinente osoa banatu zuten euren artean. Helburua: hedapen kolonialak sortutako gatazkak eta tirabirak konpontzea. Lurralde bateko itsasertza kontrolatzen zuten potentziak lurraldearen barnealdearen gaineko agintea izango zutea.',
  E19: '3.2 Fachodako gatazka (1898). Frantzia eta Britainia Handiaren arteko interes-gatazkak tirabirak sortu (sarritan gatazka armatuak sortzeko zorian). Beren kolonia afrikarrak lotuko zituen trenbide bat eraiki nahi eta talka egin Sudanen. Frantziar tropak erretiratu eta britainiarrek iparraldea eta hegoaldeko lurralde afrikarrak menderatu.',
  E20U: 'Britainia Handia. Inperiorik handiena: India (Asian) eta Suezko kanala eta Egiptoren jabe. Helburua: IPARRALDETIK-HEGOALDERA.',
  E20F: 'Frantzia. Aljeria eta Tunisia konkistatu, Marokoko protektoratua sortu eta Asian Indotxina konkistatu. Helburua: EKIALDETIK-MENDEBALDERA.',
  E20D: 'Alemania. Berandu sartu hedapen inperialistan (Hego-mendebaldeko Afrika eta Kamerun, Ekialdeko Afrika).',
  E21I: 'Italia. Berandu heldu hedapen inperialistara (Libia, Eritrea eta Somalia).',
  E21B: 'Belgika. Kongoa lortu Afrikan Leopoldo II.arekin.',
  E21P: 'Portugal. Cabo Verde, Ginea Bissau, Angola eta Mozambike jaso.',
  E21S: 'Espainia. Maroko protektoratua, Sahara Espainiarra eta Ekuatore Ginea.',
  E22R: 'Errusia. Siberia hartu, Himalaiara eta Indiara zabaldu eta Txinako lurraldeetara heldu.',
  E22U: 'Estatu Batuak. Filipinak eta Puerto Rico okupatu eta Kuba kontrolatu (1898an gerra Espainiarekin).',
  E22J: 'Japonia. Txinaren eta Errusiaren aurka Formosa eta Korea anexionatu eta Mantxurian protektoratua sortu.',
};

// Full original teaching slides, for claims that compare multiple countries.
TRANSCRIPT.P20 = [TRANSCRIPT.E20U,TRANSCRIPT.E20F,TRANSCRIPT.E20D].join(' ');
TRANSCRIPT.P21 = [TRANSCRIPT.E21I,TRANSCRIPT.E21B,TRANSCRIPT.E21P,TRANSCRIPT.E21S].join(' ');
TRANSCRIPT.P22 = [TRANSCRIPT.E22R,TRANSCRIPT.E22U,TRANSCRIPT.E22J].join(' ');
