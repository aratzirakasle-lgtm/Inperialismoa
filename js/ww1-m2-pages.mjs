// Each row holds a prompt, the choices in display order and the answer index.
// Coordinates are percentages of the original illustration, independent of screen size.
export const chapters = [
  [
    'Lubakien labirintoa',
    '1915',
    'Krokisa',
    'Frontea ia ez da mugitzen. Atzo marraztutako bihurgune bera ikusten dut gaur ere.',
  ],
  [
    'Lubakietako egunerokoa',
    '1915–1916',
    'Etxerako gutuna',
    'Ez dakit ama lasaituko dudan. Gaur, behintzat, benetan nola bizi garen idatzi diot.',
  ],
  [
    'Verdun eta Somme: higadura',
    '1916',
    'Bi egunkari-zati',
    'Bi albisteak elkarren ondoan itsatsi ditut. Zenbat denbora gehiago iraun dezake honek?',
  ],
  [
    'Gerra mundu osora',
    '1916',
    'Atlasa',
    'Munduko mapa tolestu dut. Gutun-azal berri bat dago mahai gainean. 1917ko urtarrila.',
  ],
];
export const pages = [
  {
    title: 'Lur azpiko mundua',
    pdf: '68–69',
    art: 'lubakia',
    alt: 'Lubakiaren ebakidura, babeslekuak eta kanpoko eremua',
    voice:
      'Reimsen piezak marrazten nituen tailerrean. Orain, bizi naizen lur zati hau marraztu dut. Zer izen jarri txoko bakoitzari?',
    source:
      '68. orrialdeko marrazkia. Konparatu 69. orrialdeko ebakidurarekin. Soldaduek hilabeteak eman zituzten lurrean irekitako pasabide luze eta estuetan.',
    extra: 'krokisa',
    pins: [
      [19, 78],
      [73, 65],
      [32, 20],
      [81, 9],
    ],
    bank: ['Inorena ez den lurra', 'Lubakia', 'Lurrazpiko babeslekua', 'Alanbre arantzaduna'],
    rows: [
      ['Lurraren azpiko gela estalia', 2],
      ['Soldaduak dauden pasabidea', 1],
      ['Burdin hari kiribilduak', 3],
      ['Bi lerroen arteko eremu irekia', 0],
    ],
  },
  {
    title: 'Zergatik gelditu da frontea?',
    pdf: '68–69',
    art: 'krokisa',
    alt: '69. orrialdeko krokisa, lurrazpiko gela eta drainatzea',
    voice: 'Euria hasi da. Oinen azpian ura dabil. Marrazkiaren ertzean hitz bat idatzi dut: drainatzea.',
    source:
      'Lubakiak milaka kilometrotan hedatu ziren. Defentsarako gaitasuna erasorako gaitasuna baino handiagoa zen. Bi aldeei kosta zitzaien aurrera egitea.',
    task: 'Lotu krokiseko elementuak beren eginkizunekin. Ondoren, osatu azalpena.',
    rows: [
      ['Lurrazpiko babeslekuaren eginkizun nagusia', ['Etsaiaren aurrerapena oztopatu', 'Soldaduei babesa eskaini'], 1],
      ['Drainatzea', ['Lubakiko ura kanporatu', 'Lurrazpian babesa eskaini'], 0],
      ['Zerk zaildu zuen aurrera egitea?', ['Eraso-gaitasun handiagoak', 'Defentsa-gaitasun handiagoak'], 1],
      ['Horren ondorioz…', ['fronteak egonkortu ziren', 'fronteak azkar mugitu ziren'], 0],
    ],
  },
  {
    title: 'Bi txosten, urtebeteko aldea',
    pdf: '65, 68',
    art: 'belgika-1914',
    alt: 'Soldadu alemaniarrak eta gurdiak Belgikan, 1914',
    voice:
      'Treneko txartela aurkitu dut poltsikoan. Orduan egunetan neurtzen genuen bidea. Orain hilabeteak daramatzagu toki berean.',
    source:
      'A · 1914. Belgikan barrena abiatu ziren alemaniarrak. Marnen geldiarazi zituzten.\nB · 1915. Lerroak ia aldatu gabe daude. Soldaduek hilabeteak daramatzate lubakietan.\nBi txostenak ikasmaterialetik moldatu ditugu. Argazkia: alemaniarrak Belgikan, 1914 (Bain News Service; Library of Congress, ggbain.17980; domeinu publikoa).',
    task: 'Sailkatu hiru oharrak eta aukeratu bi txostenek batera erakusten duten aldaketa.',
    rows: [
      ['Belgikako aurrerapena', ['A · Mugimendua', 'B · Posizioak'], 0],
      ['Lerro egonkorrak', ['A · Mugimendua', 'B · Posizioak'], 1],
      ['Marneko geldialdia', ['A · Mugimendua', 'B · Posizioak'], 0],
      ['Bi txostenen artean…', ['posizio-gerratik mugimendu-gerrara igaro ziren', 'mugimendu-gerratik posizio-gerrara igaro ziren'], 1],
    ],
  },
  {
    title: 'Motxilako bost ohar',
    pdf: '68–70',
    art: 'lubaki-ura-1915',
    alt: 'Soldaduak urez betetako lubaki batean, 1915eko abendua',
    voice:
      'Bost paper-zati gorde ditut motxilan. Etxera bidali aurretik, ohar bakoitzak zer kontatzen duen argitu nahi dut.',
    source:
      '«Baldintza gogorretan» bizi ziren hilabete luzez. Jeanen bost oharrak fikziozko adibideak dira. Argazki historikoa: urez betetako lubakia, 1915eko abendua (Agence Rol, 46024; Gallica / Bibliothèque nationale de France; domeinu publikoa). Ez da Jeanen irudia.',
    bank: ['Beldurra', 'Lokatza', 'Bakardadea', 'Hotza', 'Atseden falta'],
    rows: [
      ['Ez dut hatzetan berorik sentitzen.', 3],
      ['Bota bakoitzean lur bustia daramat itsatsita.', 1],
      ['Begiak itxi orduko esnatu naute.', 4],
      ['Aspaldian ez dut etxekoen berririk.', 2],
      ['Zarata bakoitzak bihotza bizkortzen dit.', 0],
    ],
  },
  {
    title: 'Gorputzean eta gogoan',
    pdf: '68–70',
    art: 'lubaki-bizitza-1916',
    alt: '164. infanteria-erregimentuko soldaduak Verdun inguruko lubaki batean, 1916ko uztaila',
    voice: 'Gaur gutuna hirutan hasi dut. Nekeak ez dit lerro bat zuzen idazten uzten.',
    source:
      'Jeanen ohar asmatuak: «Lo gutxi egin dut. Oinetakoak lokatzetan hondoratzen zaizkit. Geldirik nagoenean hotzak dardarka jartzen nau. Gutunik gabe, etxekoen falta sumatzen dut. Zaratek urduri jartzen naute.» Argazki historikoa: 164. infanteria-erregimentua, Verdun ingurua, 1916ko uztaila (Agence Rol, 47413; Gallica / Bibliothèque nationale de France; domeinu publikoa).',
    task: 'Jeanen oharren arabera, lotu esperientziak ondorioekin. Bereizi haren bizipena eta soldadu guztiei buruzko baieztapena.',
    rows: [
      ['Hotza eta lokatza', ['Herrimina eta urduritasuna', 'Dardara eta ibiltzeko zailtasuna'], 1],
      ['Lo gutxi', ['Herrimina', 'Nekea'], 1],
      ['Bakardadea eta beldurra', ['Herrimina eta urduritasuna', 'Dardara eta ibiltzeko zailtasuna'], 0],
      ['Zer ondoriozta dezakegu oharretatik?', ['Soldadu guztiek bizipen berdinak izan zituzten.', 'Jeanen bizipenek baldintza gogorrak erakusten dituzte.'], 1],
    ],
  },
  {
    title: 'Reimsera bidali gabeko gutuna',
    pdf: '68–70',
    art: 'lubaki-bizitza-1916',
    alt: 'Soldaduak Verdun inguruko lubaki batean, 1916ko uztaila; testuinguruko argazkia',
    letter: true,
    voice: 'Ama maitea, ez dakit noiz iritsiko zaizun gutun hau. Gogoan dut oraindik agurrean esan nizuna…',
    source:
      '1915–1916ko gutuna fikzioa da. Jeanek aurreko egunkarian idatzi zuen: «Ez dakit zer dugun zain hemendik aurrera.» Erich Maria Remarqueren «Berririk ez mendebaldeko frontean» gerraosteko eleberria da (1928an atalka argitaratua, 1929an liburu gisa). Ez zen Jeanen motxilan egon. Argazkia testuinguru historikorako da, ez Jeanena: Agence Rol, 47413, 1916ko uztaila; Gallica / Bibliothèque nationale de France; domeinu publikoa.',
    task: 'Osatu gutuna Jeanen aurreko oharren eta gogoeten arabera. Azken lerroan, artxiboko oharra hautatu.',
    rows: [
      ['Denbora', ['Egun batzuk daramatzat lubakian.', 'Hilabeteak daramatzat lubakian.'], 1],
      ['Egunero', ['Lo gutxi egiten dut eta nekatuta nago.', 'Lo nahikoa egiten dut, baina nekatuta nago.'], 0],
      ['Agurra', ['Laster itzuliko naizela ziur nago. Zuen Jean.', 'Ez dakit noiz itzuliko naizen. Zuen Jean.'], 1],
      ['Remarque · 1928', ['Gerraosteko eleberria', 'Gerra garaiko lekukotasuna'], 0],
    ],
  },
  {
    title: 'Bi berri Frantziatik',
    pdf: '71',
    art: 'frantzia-g3',
    alt: 'Somme Amiens inguruan eta Verdun Reimsetik ekialdera; kokapen-mapa didaktikoa',
    pins: [
      [45.07, 47.38],
      [80.19, 70.12],
    ],
    voice:
      'Bi egunkari-zati iritsi zaizkit. Ez nintzen bi guduetan egon. Mapan bilatu ditut albisteetako lekuak.',
    source:
      'Mendebaldeko frontea hausteko bi saiakera izan ziren 1916an. Alemaniarrek Verdungo erasoaldia hasi zuten. Britainiarrek protagonismo handia izan zuten Sommen, frantziarrekin batera.',
    bank: ['Verdun', 'Somme'],
    rows: [
      ['Amiens inguruan', 1],
      ['Reimsetik ekialdera', 0],
      ['Bi guduen urtea', ['1915', '1916'], 1],
      ['Alemaniarren ekimena', ['Verdun', 'Somme'], 0],
      ['Britainiarren ekimena', ['Verdun', 'Somme'], 1],
    ],
  },
  {
    title: 'Bi argazkiren atzean',
    pdf: '71',
    art: 'verdun',
    extra: 'somme',
    alt: 'Soldaduak Verdun inguruko lubakietan, 1916ko uztaila',
    voice:
      'Alde batean guduaren iraupena azpimarratu dut. Bestean, giza galerak. Mapan, berriz, marra ia ez da aldatu.',
    source:
      'A · Verdun. Mendebaldeko fronteko gudurik luzeena.\nB · Somme. Giza galera izugarriak. PDFak gudurik odoltsuena dela dio; milioi bat inguruko kopurua baja guztiei dagokie, ez hildakoei soilik.\nC · Bi guduetan emaitza eskasak lortu zituzten eta milaka pertsona hil ziren.\nVerdun: soldaduak eskualdeko lubakietan, 1916ko uztaila (Agence Rol, 47402; Gallica / Bibliothèque nationale de France; Wikimedia Commons, domeinu publikoa). Lubakiaren kokaleku zehatza ez dago dokumentatuta. Somme: Cheshire erregimentuko soldaduak, Ovillers-la-Boisselle, 1916ko uztaila (IWM Q 3990; Wikimedia Commons, domeinu publikoa). Titularrak eta PDFko mapa dira ariketaren oinarria.',
    task: 'Ireki bi albisteak. Lotu titularrak PDFko guduekin eta bereizi emaitza eta giza kostua.',
    rows: [
      ['Mendebaldeko fronteko gudurik luzeena', ['Somme', 'Verdun'], 1],
      ['PDFaren arabera, gudurik odoltsuena', ['Somme', 'Verdun'], 0],
      ['Lurraldean lortutakoa', ['Frontea haustea', 'Emaitza eskasa'], 1],
      ['Pertsonengan izandako eragina', ['Galera larriak', 'Galera mugatuak'], 0],
    ],
  },
  {
    title: 'Higaduraren azalpena',
    pdf: '71',
    art: 'somme',
    alt: 'Cheshire erregimentuko soldaduak Sommeko lubaki batean, Ovillers-la-Boisselle, 1916ko uztaila',
    voice:
      'Zenbat orri beharko ditut urte hau kontatzeko? Hiru esaldi gorde nahi ditut, albisteek diotena ahaztu ez dadin.',
    source:
      'A · Helburua. Mendebaldeko lerroa hausteko bi saiakera.\nB · Balantzea. Emaitza eskasak.\nC · Giza kostua. Milaka hildako. Somme: Cheshire erregimentuko soldaduak, Ovillers-la-Boisselle, 1916ko uztaila (IWM Q 3990; Wikimedia Commons, domeinu publikoa).',
    task: 'Lotu guduen asmoa, benetako emaitza eta giza kostua, higadura azaltzeko.',
    bank: [
      'Milaka lagun hil ziren.',
      'Gutxi lortu zuten.',
      'Frontea hautsi nahi zuten.',
      'Frontea erabat hautsi zuten.',
    ],
    rows: [
      ['Asmoa', 2],
      ['Benetako emaitza', 1],
      ['Giza ondorioa', 0],
    ],
  },
  {
    title: 'Atlaseko albisteak',
    pdf: '72',
    art: 'atlas',
    alt: 'Munduko mapa fisikoa, muga politikorik gabe. Mediterraneo ekialdea, Afrika eta Asia, eta Ekialde Hurbila.',
    pins: [
      [56.93, 35.72],
      [54.98, 60.29],
      [61.54, 42.93],
    ],
    voice:
      'Babeslekuko mahaian atlasa ireki dut. Gure lerroa ez da mugitu, baina gero eta urrunagotik datoz albisteak.',
    source:
      'Gallipolin (1915–1916), britainiarrek eta haien aliatuek Dardaneloak kontrolatu nahi izan zituzten, Bosfororako bidea irekitzeko eta Otomandar Inperioa (PDFko Turkia) isolatzeko. Porrot egin zuten. Afrikan eta Asian, aliatuek Alemaniaren koloniei eraso zieten; PDFak britainiarrak eta japoniarrak nabarmentzen ditu, hurrenez hurren. Ekialde Hurbilean, arabiar nazionalistek aliatuei lagundu zieten otomandarren lurraldeak okupatzen.',
    bank: ['Afrika eta Asia', 'Ekialde Hurbila', 'Mediterraneoa'],
    rows: [
      ['Gallipoli eta itsasarteak', 2],
      ['Alemaniaren koloniak', 0],
      ['Arabiar nazionalisten laguntza', 1],
      ['Otomandar Inperioa (Turkia) isolatzeko saiakera', ['Porrota', 'Garaipena'], 0],
      ['PDFak Afrikan eta Asian aipatzen dituen potentziak', ['Japonia eta Britainia', 'Britainia eta Japonia'], 1],
    ],
  },
  {
    title: 'Ipar itsasoko hariak',
    pdf: '73',
    art: 'itsasoa-g3',
    extra: 'jutlandia',
    alt: 'Ipar itsasoko kokapen-mapa didaktikoa; Jutlandiako gudua Danimarkaren mendebaldean',
    voice:
      'Itsasoa ez da ikusten hemendik. Hala ere, itsasoko merkataritza eteten bada, nola iritsiko dira behar ditugun gauzak?',
    source:
      'Jutlandiako gudua Ipar itsasoan gertatu zen. Britainiarren ontzidiak lehendik ezarritako blokeoa mantendu zuen, Alemaniaren merkataritza eta hornikuntza oztopatzeko. Alemaniak itsaspekoak erabili zituen merkataritza-ontziei erasotzeko. Bereizi bi kontzeptuak (73. orrialdea).',
    task: 'Irakurri mapa eta albistea. Osatu blokeoaren ondorioen katea.',
    rows: [
      ['Jutlandia', ['Ipar itsasoa', 'Mediterraneoa'], 0],
      ['Blokeoa ezarri zuen ontzidia', ['Britainiarra', 'Alemaniarra'], 0],
      ['Blokeoaren eragina Alemanian', ['Hornikuntza erraztu', 'Hornikuntza zaildu'], 1],
      [
        'Britainiarren blokeoaren helburua',
        ['Alemaniaren merkataritza oztopatzea.', 'Otomandar Inperioa isolatzea.'],
        0,
      ],
    ],
  },
  {
    title: '1916ko azken orria',
    pdf: '68, 71–73',
    art: 'jutlandia',
    alt: 'Jutlandiako itsas guduaren irudikapena',
    voice:
      'Koadernoa ixteko unea da. Tren hartan, Gabonetarako etxean izango nintzela uste nuen. Zergatik jarraitzen dugu hemen?',
    source:
      '68 · Fronte nagusiak egonkortu ziren.\n71 · Verdunen eta Sommen emaitzak eskasak izan ziren, galerak handiak.\n72 · Borrokak beste eremu batzuetara zabaldu ziren.\n73 · Blokeoak hornikuntza eragotzi nahi zuen.',
    task: 'Aukeratu lau pasarteak Jeanen urte amaierako txostena osatzeko.',
    rows: [
      ['Europan', ['Fronte nagusiak egonkortu dira.', 'Fronte nagusiak azkar mugitu dira.'], 0],
      ['Beste eskualdeetan', ['Gerra hedatu egin da.', 'Gerra Europara mugatu da.'], 0],
      ['Higadura', ['Galera handiak, emaitza txikiak.', 'Galera handiak, frontea hautsita.'], 0],
      ['Britainiarren blokeoa', ['Britainia Handiko merkataritza oztopatu du.', 'Alemaniaren merkataritza oztopatu du.'], 1],
    ],
  },
];
export const solution = (p) => p.rows.map((row) => row.at(-1));
export const valid = (p, a) =>
  Array.isArray(a) && a.length === p.rows.length && solution(p).every((v, i) => a[i] === v);
