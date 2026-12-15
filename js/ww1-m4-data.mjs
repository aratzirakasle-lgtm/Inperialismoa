// The indices are for immediate practice feedback. Only the server can award the seal.
export const episodes=[
 ['Itzulera','Reims · 1919','Trenetik jaitsi naiz. Etxerako bidea ezagutzen dut, baina nekez ezagutzen dut nire hiria. Zer beharko dugu berriro hasteko?','Kamera','Argazkiak ez du zorra erakusten. Horretarako, kontu-liburua ireki behar izan dut.'],
 ['Bakea negoziatzen','Reimseko zinema · 1919','Argiak itzali dira. Pantailan lau gizon agertu dira. Nork du hitza Parisen?','Film-bobina','Wilsonek bake iraunkorra nahi zuen. Parisen, garaileek beren interesak ere defendatu zituzten.'],
 ['Muga berriak','Mekanika-tailerra · 1919–1920','Tailerreko engranajeak garbitu ditut. Arrabolari eraginda, beste Europa bat agertu da.','Atlasa','Muga bat lekuz aldatzea erraza da paperean. Zer gertatuko zaie beste aldean bizi direnei?'],
 ['Nazioen Elkartea','Telefono-zentrala · 1920','Telefonistak erakutsi dit nola lotzen diren urruneko bi ahots. Eta norbaitek deia hartzen ez badu?','Telefonoa','Negoziazioaren bidez bakeari eusteko sortu da Elkartea. Baina hasieran hainbat estatu falta dira.'],
 ['Bakearen itzalak','Inprimategia · Gerraostea','Prentsako arrabola konpontzera etorri naiz. Alemaniako eta Italiako egunkariek oso bestelako bakea deskribatzen dute.','Egunkaria','Batzuek inposaketa salatu dute. Beste batzuek, berriz, garaipena osatu gabe geratu dela diote.'],
 ['Entzun gabeko ahotsak','Erakusketa · Reims','Élisek bere gutuna ekarri du. Erakusketan, erabakiak hartu zituztenen ondoan, entzun ez zituztenen ahotsak ere bildu nahi ditugu.','Taldeko argazkia','Gerra amaitu da. Berdintasunaren aldeko lana, ordea, ez.']
]
const shared=(labels,choices,key)=>labels.split('|').map((x,i)=>[x,choices,key[i]])
const states='Frantzia|Italia|Estatu Batuak|Britainia Handia'
const services='Nazioarteko Lan Erakundea|Nazioarteko Justizia Auzitegi Iraunkorra|Mandatuen sistema'
const voices='Japoniako ordezkaritza|Emakume aliatuen konferentzia|Panafrikar Kongresua'
const costs='Giza galerak|Kalte materialak|Zorpetzea'
const right='Frantzia|Nazioen Elkartea|Britainia Handia'
const facts='Gertakaria|Iritzia|Iragarpena|Ondorengo erabilera politikoa'
export const stages=[
 ['Hiriaren arrastoak','Bilatu sei aztarna. Aukeratu kamerarekin zer jaso nahi duzun eta atera argazkia.',[81,82,80],shared('Teilaturik gabeko etxea|Zauritutako beteranoa|Hondatutako zubia|Ospitaleko zaintza|Landu ezineko lurrak|Bankua · Maileguen agiria',costs,[1,0,1,0,1,2])],
 ['Hiria berreraiki','Ireki hiriko lau lan-eremuak. Erabaki zer egin behar den bakoitzean.',[81,82],shared('Bizilekua galdu duten familiak|Ezin da ibaia zeharkatu|Nekazariek ezin dute erein|Aurpegian zauri larriak dituzten pertsonak','Zubia konpondu|Arreta medikoa eskaini|Soroak berreskuratu|Etxebizitzak berreraiki',[3,0,2,1])],
 ['Gerraren kostua','Aldatu ikuspegia eta osatu hiriko kontu-liburuaren hiru orriak.',[81,82],[
 ['Giza galerak · «Gueules cassées»','Aurpegian zauri larriak zituzten beteranoak|Etxerik gabe geratutako familiak|Zorpetutako estatuak',0],
 ['Kalte materialak · Zer hondatu zen?','Soldatak eta maileguak|Etxeak, soroak eta azpiegiturak|Hitzarmenak eta mugak',1],
 ['Zorpetzea · Gerrako gastuak ordaintzeko','AEBek Europako estatuei maileguak eskatu zizkieten|Europak ez zuen krediturik behar izan|Europako estatuek AEBei maileguak eskatu zizkieten',2],
 ['Maileguen ondorioa Europan','Kanpo-zorra desagertu zen|Herrialdeak zorpetu egin ziren',1]]],
 ['Lau Handiak','Biratu bobina. Identifikatu lau ordezkariak eta osatu albistegiaren amaierako bi errotuluak.',[88,86,84],[
 ...shared('David Lloyd George|Woodrow Wilson|Georges Clemenceau|Vittorio Emanuele Orlando',states,[3,2,0,1]),
 ['Nork hartu zituen erabaki nagusiak?','Parte hartu zuten 27 estatuek, maila berean|Lau Handiek|Galtzaileek',1],
 ['Zer leku izan zuten galtzaileek?','Baldintzak onartu behar izan zituzten, negoziatu gabe|Betoa izan zuten|Baldintzak eurek ezarri zituzten',0]]],
 ['Hamalau fotograma','Mugitu film-zerrenda. Ezarri gaiaren ikurra Wilsonen proposamen bakoitzean.',[87,86],shared('Isilpeko itunak ezabatu|Nabigazio askea bermatu|Merkataritzako oztopoak kendu|Armak murriztu|Kolonien gaineko erreklamazioak berrikusi|Lurralde okupatuak hustu|Belgikako lurraldea lehengoratu|Alsazia eta Lorena Frantziari itzuli|Italiako mugak berrikusi|Austria-Hungariako herriak askatu|Balkanetatik erretiratu|Otomandar Inperioko herriei askatasuna eman|Polonia independentea izan|Nazioen Elkartea sortu','Diplomazia eta merkataritza|Armagabetzea|Lurraldeak eta herriak|Nazioarteko erakundea',[0,0,0,1,2,2,2,2,2,2,2,2,2,3])],
 ['Bi proiekzio','Doitu bi proiektoreak. Ezkerrean, Wilsonen programa. Eskuinean, garaileen helburuak.',[86,87,89],[
 ['Wilson · Bakea babesteko','Errusia bakartu|Nazioen Elkartea sortu|Alemania suspertzea eragotzi',1],
 ['Paris · Alemania','Suspertzea eragotzi|Muga guztiak bere horretan utzi',0],
 ['Wilson · Diplomazia','Isilpeko akordioak bultzatu|Isilpeko itunak ezabatu',1],
 ['Paris · Garaileak','Aginte osoa estatu bati eman|Botereen arteko oreka bilatu',1],
 ['Wilson · Polonia','Independentzia aitortu|Banaketari eutsi',0],
 ['Paris · Komunismoaren hedapena eragozteko','Errusia bakartu|Errusia garaileen artean sartu',0]]],
 ['Itunen engranajeak','Biratu bost diskoak, itun bakoitzaren parean dagokion herrialdea jarri arte.',[83,89,90],shared('Versailles|Saint-Germain-en-Laye|Trianon|Neuilly|Sèvres','Hungaria|Turkia|Alemania|Bulgaria|Austria',[2,4,0,3,1])],
 ['Inperioen ondoren','Mugitu arrabola bi mapak ikusteko. Ireki lurralde bakoitzaren leihoa eta grabatu gertatutako aldaketa.',[92,93,94],[
 ['Alsazia eta Lorena','Frantziara itzuli ziren|Poloniara igaro ziren',0],
 ['Polonia','Alemaniako lurraldeekin bakarrik eratu zen|Errusia, Austria eta Alemaniako lurraldeekin eratu zen berriro',1],
 ['Austria-Hungaria','Inperio bakarrak iraun zuen|Austria, Hungaria, Txekoslovakia eta Jugoslavia ageri dira eskeman',1],
 ['Transilvania','Errumaniara igaro zen|Austriara itzuli zen',0],
 ['Otomandar Inperioa · Ondorengo bilakaera','Inperioak bere horretan iraun zuen|Turkiako Errepublika sortu zen',1],
 ['Estatu berriak · Zein printzipio aipatzen da?','Autodeterminazioa|Isilpeko diplomazia',0]]],
 ['Noren administraziopean?','Aukeratu eremua eta ezarri administrazioaren zigilua. Bereizi administrazioa eta lurraldea bereganatzea.',[93,94,91],shared('Sarre|Danzig · Hiri librea|Siria|Irak|Palestina',right,[1,1,0,2,2])],
 ['Zentralita','Aukeratu beheko linea bat eta konektatu dagokion zerbitzuaren hargunera.',[91],shared('Lan-eskubideak eta justizia soziala|Kolonia ohien administrazioa|Estatuen arteko auziak eta aholku juridikoa',services,[0,2,1])],
 ['Dei bat dugu','Hartu hiru deiak. Irakurri mezua edo entzun, eta bideratu dagokion zerbitzura.',[91],shared('Bi estatuk ibai baten gaineko auzia dugu. Aholku juridikoa behar dugu.|Lantegiko langileon eskubideak babestu nahi ditugu.|Kolonia ohi baten administrazioaz ari gara, independentziarako bidean.',services,[1,0,2])],
 ['Aulki hutsak','Utzi hutsik hasieran parte hartu ez zuten estatuen aulkiak. Osatu erakundearen balantzea.',[91,86],[
 ...shared('Frantzia|Alemania|Estatu Batuak|Britainia Handia|Errusia|Italia','Bete|Hutsik utzi',[0,1,1,0,1,0]),
 ['Gatazken aurrean','Negoziatu, gerra saihesteko|Gerra deklaratu berehala',0],
 ['Hasierako absentziek…','arrakasta bermatu zuten|eraginkortasuna mugatu zuten',1]]],
 ['Inprimategiko akatsak','Zuzendu azpimarratutako hitzak. Sakatu testua berunezko tipoak aldatzeko eta prestatu inprimaketa.',[96,95],[
 ['Alemaniar askorentzat, Versaillesko Ituna','adostasun askea izan zen.|garaipena izan zen.|inposaketa izan zen.',2],
 ['Aliatuek gerraren erantzule egin zuten','Alemania.|Italia.|Japonia.',0],
 ['Alemaniak','ez zuen kalte-ordainik ordaindu behar.|kalte-ordain handiak ordaindu behar zituen.|kalte-ordainak jaso zituen.',1],
 ['Itunak Alemaniako armada','mugatu zuen.|handitu zuen.|bere horretan utzi zuen.',0],
 ['Renania','militarizatu zuten.|desmilitarizatu zuten.|Italiari eman zioten.',1]]],
 ['Bi egunkari, bi ikuspegi','Maketatu bi egunkarien azalak. Aukeratu izenburua, irudia eta azpititulua. Ondoren, eragin prentsari.',[96,97],[
 ...shared('Berlin · Izenburua|Erroma · Izenburua','Vittoria mutilata|Diktat',[1,0]),
 ...shared('Berlin · Irudia|Erroma · Irudia','Ordainak|Fiume',[0,1]),
 ...shared('Berlin · Azpititulua|Erroma · Azpititulua','Dalmazia eta Fiume, aginduak auzitan|Garaileek baldintzak ezarri dituzte',[1,0])]],
 ['Kazetariaren lupa','Markatu pasarte bakoitza dagokion tintaz. Bereizi garaiko ahotsak eta gerora gertatutakoa.',[96,97],shared('Alemaniari kalte-ordainak ezarri zizkioten.|Garaipena «elbarri» geratu zaigu, D’Annunzioren hitzetan.|Keynesen ustez, bake gogorregiak mendeku-gogoa piztuko zuen.|Mussolinik atsekabe hori faxismoa justifikatzeko baliatu zuen.|Gerora, Hitler eta alderdi nazia agertu ziren.',facts,[0,1,2,3,0]).concat([['Beste gerra bat','Saihestezina zen|Arriskua zegoen, baina ez zen ezinbestekoa',1]])],
 ['Hiru ahots','Ireki hiru argazkiak. Irakurri aldarrikapenak eta identifikatu hizlariak. Testuak birsorkuntzak dira.',[98,99,100,79,78],shared('Gure gobernuan parte hartu nahi dugu. Esklabotza eta bortxazko lana amaitu behar dira.|Arrazagatik edo nazionalitateagatik atzerritarrak bereizkeriaz ez tratatzeko printzipioa proposatu dugu.|Botoa, soldata-berdintasuna eta ezkontzean nazionalitateari lotutako eskubide berak aldarrikatzen ditugu.',voices,[2,0,1])],
 ['Bakearen museoa','Jarri erakusgaiak hiru beira-arasetan eta osatu azalpenak. Ireki erakusketa amaitutakoan.',[98,99,100,79],[
 ...shared('Du Bois · Hezkuntza, osasuna eta autogobernua|Sufragioa, laneko babesa, hezkuntza eta bakea|Arraza-berdintasuna eta migrazio-oztopoak kentzea',voices,[2,1,0]),
 ['Japonia · Erantzuna','Proposamena baztertu zuten|Proposamena onartu zuten',0],
 ['Emakume aliatuak · Parte-hartzea','Batzarreko ordezkari ofizialak ziren|Parisen bildu ziren, konferentzia ofizialetik kanpo',1],
 ['Panafrikar Kongresua · Alemaniak Afrikan izandako koloniak','Nazioen Elkartearen administrazioa proposatu zuten|Kolonialismoari eustea eskatu zuten',0]]],
 ['Etorkizunari gutuna','Bildu lau oroigarri. Osatu gerraosteko eskema eta, nahi baduzu, idatzi gutuna.',[85,83,58,61,68,71,76,77,91,92,95],[
 ...shared('I · 1914ko udako krisia|II · Posizio-gerra|III · Borroken amaiera|IV · Bakearen antolaketa','Lubakiak|Parisko Konferentzia|Sarajevoko atentatua|Compiègneko armistizioa',[2,0,3,1]),
 ['Muga berriak','Autodeterminazio-printzipioa|Isilpeko itunak',0],
 ['Gatazkak negoziatuz konpontzea','Londresko Ituna|Nazioen Elkartea',1],
 ['Bakearen aurkako erreakzioak','Diktat eta vittoria mutilata|Marne eta Somme',0]]]
]
export const keys=stages.map(s=>s[3].map(r=>r[2]))
