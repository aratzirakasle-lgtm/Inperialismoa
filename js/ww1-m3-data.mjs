// Documents are didactic reconstructions. Dates use the Gregorian calendar.
export const photos = [
 'Emakumeak Petrogradoko kale elurtuetan, bandera baten atzean',
 'Ontzi bat Frantziako portuan, langileak zamak lehorreratzen ari direla',
 'Élise jostuna, uniforme urdin bat josten',
 'Emakumeak lantegiko makinetan lanean',
 'Bidaiariak Ekialdeko Europako geltoki batean',
 'Alemaniar presoak Amiens inguruan, ilaran',
 'Compiègneko treneko mahai luzea eta aulki hutsak',
 'Lubaki huts bat, lokatzez betea',
 'Reimsko bizilagunak hondatutako etxeen artean'
]
export const scenes = [
 'Jean aterpean, lanpararen ondoan. Gutun-azal itxi bat du aurrean.',
 'Jean telegrama bat irakurtzen. Mahai gainean karpeta, koadernoa eta egunkariak daude.',
 'Jean mapari eusten. Atzean, portua eta hornigaiak.',
 'Jean gutun bat irakurtzen, jostunen argazkien ondoan.',
 'Jean bi mapa alderatzen, konpasa eskuan.',
 'Jean behatokian. Ekaitza dator zelaietara.',
 'Operadoreak azken telegrama eman dio Jeani.',
 'Jean aterpetik kanpo, egunkaria itxi eta gutuna gorde ondoren.'
]
export const chapters = [
 {
 title:'Ekialdeko frontearen gainbehera',date:'1917ko abendua',pic:0,
 objects:[['Karpeta',44,78],['Koadernoa',66,68],['Prentsa',87,78]],
 voice:'Bi albiste, hiri bera. Lehenengoan tsarra ageri da. Bigarrenean, Lenin. Zer gertatu da bien artean?',
 sources:[
 ['Petrogradoko kronika','Neguan ogia falta zen, eta gerraz nazkatuta zegoen jendea. Martxoaren 8an, Emakumeen Nazioarteko Egunean, ehungintzako langileak kalera atera ziren. Grebak zabaldu ziren. Martxoaren 15ean tsarrak abdikatu egin zuen. Behin-behineko gobernuak gerran jarraitu zuen.'],
 ['Bi egutegi','Frantzian egutegi gregoriotarra darabilgu. Errusian egutegi juliotarra erabiltzen dute. Bi egutegien artean 13 eguneko aldea dago. Gure martxoaren 8a hango otsailaren 23a da, eta azaroaren 7a, urriaren 25a. Hortik datoz Otsaileko eta Urriko iraultzen izenak.'],
 ['Errusiatik iritsitako telegrama','Azaroaren 7an boltxebikeek behin-behineko gobernua kendu zuten boteretik. Leninen gobernuak bakea eskatu du. Abenduan armistizioa adostu dute ekialdean. Oraindik ez dakigu bake-baldintzak zein izango diren.']],
 memory:2,close:'Ekialdeko isiltasunak kezkatzen nau. Zer ekarriko digu guri?',
 phases:[
 ['Petrogradotik iritsitako albisteak','order','Artxibatu bost albisteak, zaharrenetik berrienera.',[
 'Boltxebikeek boterea hartu dute','Ogi eskasia eta gerrarekiko nekea','Tsarrak abdikatu du','Ekialdean su-etena adostu dute','Emakume langileek grebari ekin diote'],[1,4,2,0,3]],
 ['Iraultzaren arrazoiak eta ondorioak','link','Lotu koadernoko ohar bakoitza dagokion ondorioarekin.',[
 'Ogi faltak eta gerra luzeak','Martxoko matxinadak','Boltxebikeen garaipenak','Abenduko su-etenak'],[3,0,2,1],['tsarraren agintea amaitu zuen','ekialdeko borrokak eten zituen','bakea eskatu zuen gobernua ekarri zuen','protestak piztu zituzten','behin betiko bakea bermatu zuen']],
 ['Jeanen egoera-txostena','write','Osatu txostena. Bereizi martxoan nekiena eta abenduan oraindik ez dakidana.',[
 ['Martxoko kronika','Tsarrik gabe ere, gerran jarraitu du Errusiak.','Gobernu berriak berehala eten ditu borrokak.'],
 ['Abenduko telegrama','Bake-ituna sinatu dute dagoeneko.','Su-etena adostu dute, bakea negoziatzeko.'],
 ['Fronteen arteko oreka','Alemaniak presio txikiagoa izan dezake ekialdean.','Alemaniak gero eta indar gehiago beharko ditu ekialdean.']],[0,1,0]]
 ]},
 {
 title:'Ozeanoaz bestaldeko laguntza',date:'1917ko abendua',pic:1,
 objects:[['Atlasa',48,73],['Kutxak',89,39],['Txostenak',86,90]],
 voice:'Ozeanoaren beste aldetik dator ontzia. Zer dakar sotoan? Eta zenbat lagun datoz ontzigainean?',
 sources:[
 ['Itsasoko kronika · 1916','Britainiarrek Alemaniako merkataritza oztopatu zuten itsas blokeoaren bidez. Alemaniako urpeko ontziek merkataritza ontziei eraso zieten. Orduan, AEBak ez ziren oraindik gerran sartu.'],
 ['Portuko albistea · 1917','Apirilaren 6an Ameriketako Estatu Batuek gerra deklaratu zioten Alemaniari. Aliatuen alde sartu ziren. Lehen soldadu estatubatuarrak ekainean iritsi ziren Frantziara. Laguntza pixkanaka handitu zen.'],
 ['Hornigaien zerrenda','Ontzian irin zakuak eta oihal fardoak datoz, jateko eta janzteko. Beste zerrenda batean soldaduak eta osasun langileak ageri dira. Batzuek hornidura hobetu dute eta besteek langile eta soldadu kopurua handitu dute.'],
 ['Atlasaren aurkibidea','Washington AEBetan dago, Atlantikoaren mendebaldean. Londres Britainia Handian dago, Mantxako kanalaren iparraldean. Parisera iristeko, kanala hegoalderantz zeharkatu behar da, Frantziara.']],
 memory:2,close:'Ekialdetik albiste ilunak datoz. Itsasotik, berriz, laguntza. Beharbada, gerrak beste norabide bat hartuko du.',
 phases:[
 ['Atlantikoaren beste aldean','ocean','Kokatu hiru herrialdeak mapan. Ondoren, sailkatu bi albisteak AEBak gerran noiz sartu ziren kontuan hartuta.',['Washington','Londres','Paris','Britainiarren itsas blokeoa hasi da','Soldadu estatubatuarrak Frantziara iritsi dira'],[1,2,0,3,4],['Frantzia','AEBak','Britainia Handia','Sartu aurretik','Sartu ondoren']],
 ['Hornigaiak eta soldaduak','sort','Banatu zamak eta bidaiariak. Artxibatu ondorio bakoitza dagokion zerrendan.',['Irin zakuak','Soldadu estatubatuarrak','Osasun langileak','Oihal fardoak','Uniformeak egiteko lehengai gehiago','Zaurituak artatzeko jende gehiago'],[0,1,1,0,0,1],['Baliabide materialak','Giza baliabideak']],
 ['Gerraren norabidea aldatzen ari da','write','Alderatu bi urteetako txostenak eta gehitu ekialdeko albistea.',[
 ['1916 · Itsasoan','AEBek soldaduak bidali dituzte dagoeneko.','Itsasoko gerrak hornidura oztopatu du.'],
 ['1917 · Portuan','Baliabideak eta soldaduak iristen hasi dira.','Salgaiak soilik iristen dira oraindik.'],
 ['1917 · Bi fronteak','Errusiak eta AEBek aldi berean indartu dituzte aliatuak.','Ekialdeko presioa ahuldu egin da, baina AEBen laguntza handitzen ari da.']],[1,0,1]]
 ]},
 {
 title:'Etxetik iritsitako gutunak',date:'1918ko otsaila',pic:2,
 objects:[['Argazkiak',74,63],['Gutuna',33,58],['Luma',91,83]],
 voice:'Berehala ezagutu dut Éliseren letra. Reimsen, nik motorrak desmuntatzen nituen bitartean, hark josteko makina konpontzen zuen.',
 sources:[
 ['Éliseren gutuna · Reims','Jean maitea, gaur neuk erakutsi diot lankide berriari makina nola hariztatu. Gizon asko frontetik itzuli gabe daudenez, gero eta emakume gehiago ari gara tailerrean. Uniformeak garaiz bidali ditugu. Baina zergatik kobratzen dugu gutxiago? Bihar arduradunarekin hitz egingo dugu denok batera. Gerra amaitzean neure tailerra ireki nahi dut. Besarkada bat, Élise.'],
 ['Soldata · Frantzia, 1915','Uztailaren 10eko legeak gutxieneko ordainsaria finkatzeko bidea ezarri zuen etxean jantziak egiten zituzten emakumeentzat. Neurria ez zen langile guztientzat. Lanean aritzeak ez zuen berez eskubide-berdintasuna ekarri.'],
 ['Lantegitik kalera','Emakume askok gerra aurretik ere egiten zuten lan. Gerran, sektore batzuetan ardura berriak hartu eta ekoizpenari eutsi zioten. Petrogradon, 1917ko martxoan, emakumeek ogia eta bakea eskatu zituzten kalean.']],
 memory:0,close:'Gutuna tolestu dut. Atzealdean ere bizitza hankaz gora jarri zaie. Éliseren tailerra ikusi nahi nuke egunen batean.',
 phases:[
 ['Emakumeak gerra garaian','sort','Sailkatu argazkiak eta agiriak erakusten duten gaiaren arabera.',['Uniformeak josten','1915eko legea','Petrogradoko martxa','Lantegiko makinak','Soldata-aldeak'],[0,1,2,0,1],['Industria-lana','Lan-baldintzak','Mobilizazio politikoa']],
 ['Gizartea eraldatzen ari da','link','Lotu Éliseren hitzak erakusten duten aldaketarekin.',['«Gizon asko frontetik itzuli gabe»','«Neuk erakutsi diot»','«Garaiz bidali ditugu»','«Hitz egingo dugu denok batera»'],[2,3,0,1],['Ekoizpenari eustea','Eskubideak taldean eskatzea','Lanpostu hutsak betetzeko beharra','Ardura berriak hartzea','Soldata-berdintasuna lortzea']],
 ['Etxerako erantzuna','write','Idatzi erantzuna Éliseren gutunean eta agirietan oinarrituta.',[
 ['Élise maitea,','Zuek eutsi diozue tailerreko lanari.','Gizonak itzuli arte tailerra itxita egongo dela ulertu dut.'],
 ['Zuen soldatak','1915eko legeak denoi soldata bera bermatu zizuen.','Etxeko jostunen legeak ez du zuen arazoa konpondu.'],
 ['Etorkizuna','Zuen ahotsa entzun dezaten elkartu zarete. Zorte on tailerrarekin!','Badirudi lanpostua lortzearekin batera eskubide guztiak eskuratu dituzuela.']],[0,1,0]]
 ]},
 {
 title:'Brest-Litovskeko ituna',date:'1918ko martxoa',pic:4,
 objects:[['Telegrama',78,78],['Bi mapak',48,78],['Egunkaria',91,79]],
 voice:'Abenduko telegrama atera dut egunkaritik. Orduan behin-behinekoa zen isiltasunak badu orain sinadura.',
 sources:[
 ['Brest-Litovskeko itunari buruzko albistea','1918ko martxoaren 3an Errusia sobietarrak eta Erdialdeko Potentziek bakea sinatu dute. Alemania, Austria-Hungaria, Otomandar Inperioa eta Bulgaria daude mahaiaren beste aldean. Leninek gerra utzi nahi zuen, barne-erreformei ekiteko.'],
 ['Atlasaren aurkibidea','Varsovia Polonian dago, Vilnius Lituanian eta Minsk Bielorrusian. 1914an hirurak Errusiar Inperioaren barruan zeuden. Gerrako okupazioek eta itunak egoera aldatu zuten. Errusiak Poloniako lurraldeen, Lituaniaren eta Bielorrusiako zati baten gaineko agintea galdu zuen. Eskualdeak kokatzeko erabili hiriak.'],
 ['Mendebaldeko albistea','Ekialdean borrokak etenda, Alemaniak soldaduak mendebaldera bidal zitzakeen. Lekualdaketak ituna sinatu aurretik hasi ziren. Hori ondorio militarra izan zen.']],
 memory:0,close:'Bi mapa ditut aurrean. Ekialdeko frontea itxi da. Zer gertatuko da orain gurean?',
 phases:[
 ['Errusia gerratik atera da','order','Jarri agirien laburpenak denboraren lerroan. Utzi kanpoan sinatzaileak edo helburua nahasten dituen agiria.',['Errusia sobietarrak eta Erdialdeko Potentziek bakea sinatu dute martxoaren 3an','Leninen gobernuak bakea eskatu du barne-erreformei ekiteko','Errusiak eta Frantziak bakea sinatu dute martxoaren 3an','Boltxebikeek boterea hartu dute azaroan','Abenduan armistizioa adostu dute'],[3,1,4,0]],
 ['Ekialdeko mapa aldatzen ari da','east','Alderatu bi garaiak. Kokatu eskualdeak hirien laguntzaz, eta hautatu itunaren ondorioa.',['Varsovia','Vilnius','Minsk','Itunaren ondorioa'],[2,0,1,4],['Lituania','Bielorrusia','Polonia','Alemaniak hiru eskualdeak osorik bereganatu zituen','Errusiak hainbat lurralderen gaineko agintea galdu zuen']],
 ['Ondorioak mendebaldeko frontean','link','Bereizi helburua, akordioa eta ondorio militarra. Lotu bakoitza egunkariko ohar batekin.',['Leninen helburu politikoa','1917ko abenduko erabakia','1918ko martxoko ituna','Alemaniarentzat zabaldutako aukera'],[3,1,0,2],['Errusiak bakea sinatu du','Borrokak eten dituzte ekialdean','Tropak mendebaldera eramatea','Barne-erreformei ekitea','Mendebaldean bakea sinatzea']]
 ]},
 {
 title:'Azken erasoaldiak',date:'1918ko iraila',pic:5,
 objects:[['Mapa',55,78],['Argazkiak',78,84],['Txostena',31,75]],
 voice:'Bi urtez ia marra bera kopiatu dut mapan. Gaur, ordea, ez dut lehengo marra aurkitzen.',
 sources:[
 ['1916 · Lubakietako koadernoa','Verdunen eta Sommen hilabeteak eman zituzten borrokan. Galera handiak izan arren, frontea oso gutxi mugitu zen. Irudi honetan lur bera ikusten da lubaki batetik bestera.'],
 ['1918 · Udaberria','Ekialdeko su-etenaren ondoren Alemaniak tropak mendebaldera eraman zituen. Martxoan erasoaldiari ekin zion Frantziako iparraldean. Hasieran aurrera egin zuen, baina ez zuen garaipen erabakigarririk lortu. Indarrak ahitu zitzaizkion.'],
 ['Amiensko egoera-txostena','Udan aliatuek aurrea hartu zuten. Abuztuaren 8an Amiens inguruan aurrera egin zuten, tankeak eta hegazkinak ere erabilita. Preso alemaniarren irudiak iritsi dira. Aliatuek AEBetatik gero eta baliabide gehiago jasotzen zituzten. Aldiz, alemaniarrek gero eta zailago zuten galdutako indarrak ordezkatzea.']],
 memory:2,close:'Aspaldiko partez, frontea mugitzen ari da. Agian ez dago hain urrun etxera itzultzeko eguna.',
 phases:[
 ['Frontea berriro mugimenduan','order','Aztertu mapako hiru geruzak. Ordenatu albisteak negutik udara.',['Aliatuak aurrera abiatu dira Amiens inguruan','Alemaniak erasoaldiari ekin dio Frantzian','Alemaniak ekialdetik tropak ekarri ditu'],[2,1,0]],
 ['1916tik 1918ra','sort','Alderatu argazkiak. Lotu behaketa bakoitza hura jasotzen duen txostenarekin.',['Aurrerapen urria Sommen','AEBetatik iritsitako errefortzuak','Tankeak eta hegazkinak Amiensen','Verdungo higadura','Alemaniarren udaberriko erasoaldia'],[0,1,1,0,1],['1916 · Lubakiak','1918 · Fronte mugikorra']],
 ['Inperio zentralen ahultzea','write','Azaldu zergatik egin zitzaien gero eta zailagoa eustea. Bereizi argazkiak erakusten duena eta ondoriozta daitekeena.',[
 ['Udaberriko txostena','Erasoaldiak gerra erabaki zuen.','Aurrera egin arren, indarrak ahitu zitzaizkien.'],
 ['Amiensko argazkia','Presoak ageri dira, baina ez du frogatzen gerra amaitu denik.','Presoak ageri dira, beraz, bake-ituna sinatu dute.'],
 ['Baliabideen oreka','Bi aldeek erraztasun bera zuten galerak ordezkatzeko.','Aliatuek errefortzuak zituzten bitartean, alemaniarren erresistentzia ahultzen ari zen.']],[1,0,1]]
 ]},
 {
 title:'Isiltasuna: armistizioa',date:'1918ko azaroaren 11',pic:6,
 objects:[['Telegramak',60,47],['Trena',89,69],['Egunkaria',87,89]],
 voice:'Operadoreak papera luzatu dit. Bi aldiz irakurri dut. Gero, entzuten geratu naiz.',
 sources:[
 ['Sinaduren erregistroa · 1918','Irailaren 29an Bulgariak armistizioa sinatu zuen Salonikan. Urriaren 30ean Otomandar Inperioak Mudrosen sinatu zuen. Azaroaren 3an Austria-Hungariak Villa Giustin sinatu zuen, eta biharamunean sartu zen indarrean akordioa.'],
 ['Armistizioaren telegrama','Gaur, azaroaren 11n, Alemaniako eta aliatuen ordezkariek goizaldean sinatu dute armistizioa, Compiègneko basoko tren bagoi batean. Mendebaldeko frontean 11:00etan sartu da indarrean. Borrokak eten dira.'],
 ['Bakearen zain','Armistizioak borrokak geldiarazteko baldintzak finkatzen ditu. Behin betiko bake-ituna negoziatzeko dago oraindik. Ez dakigu noiz itzuliko garen etxera, ezta zer aurkituko dugun ere.']],
 memory:1,close:'Egunkaria ixteko ordua da. Éliseren gutuna azken orrien artean gordeko dut.',
 phases:[
 ['Azken telegramak','order','Sailkatu telegramak sinadura-egunaren arabera, zaharrenetik berrienera. Kontuz indarrean sartzeko egunarekin.',['Alemania · Compiègne','Otomandar Inperioa · Mudros','Bulgaria · Salonika','Austria-Hungaria · Villa Giusti'],[2,1,3,0]],
 ['Compiègneko armistizioa','sort','Aztertu bagoiaren irudia eta telegrama. Artxibatu oharrak dagokien tokian.',['Azaroaren 11ko bilera bagoian','Behin betiko mugak adostea','Mendebaldeko borrokak etetea','Alemaniaren eta aliatuen sinadurak','Bake-ituna negoziatzea'],[0,2,1,0,2],['Sinadura','Indarrean sartzea','Egiteko dagoena']],
 ['Egunkariaren azken orrialdea','write','Osatu azken orria Jeanen ahotsez. Gorde leku bat etorkizunari buruzko gogoetarako.',[
 ['Gaur','Gure frontean borrokak amaitu dira.','Gaur erabaki dituzte bake baldintza guztiak.'],
 ['Bihar','Orain ez dago ezer negoziatzeko.','Bakea nola antolatu erabaki beharko dute.'],
 ['Reims','Badakit etxea lehen bezala aurkituko dudala.','Etxera itzuli nahi dut, baina ez dakit zer aurkituko dudan.']],[0,1,1]]
 ]}
]
export const phases = chapters.flatMap(c=>c.phases)
export function valid(i,a){
 return Array.isArray(a) && a.length===phases[i][4].length &&
  phases[i][4].every((v,k)=>a[k]===v)
}

// Short observations for the back of each print. These accompany the source
// dossier and are never used as answer keys.
export const prints = [
 ['Ogiaren zain','Emakumeak ilaran, Petrogradoko kale elurtu batean.','Zenbat ordu eman dituzte zain? Irudiak ezin digu esan. Kronikan bilatu dut zergatik atera ziren kalera.'],
 ['Batzarra','Langileak areto batean bilduta.','Tsarra joan eta gero ere, soldaduak ez ziren etxera itzuli. Martxoko berriak berriz irakurri behar ditut.'],
 ['Hariaren beste muturrean','Telegrafoa eta paperezko zinta.','Hitz gutxi sartzen dira paper-zerrenda honetan. Bereizi egin behar ditut dakidana eta susmatzen dudana.'],
 ['Atlantikoa','Lurrunontzi bat olatu artean.','Itsasoa zeharkatu aurretik ere, ontzi hauen menpe geunden. Zer aldatu zen apirilean?'],
 ['Kaia','Portuko langileak kutxak deskargatzen.','Kai berean bi zerrenda osatzen dituzte. Batean, zer iritsi den idazten dute. Bestean, nor.'],
 ['Lehorreratzea','Soldadu estatubatuarrak portuan.','Ez dira denak egun berean iritsi. Zer gertatu da bitartean ekialdean?'],
 ['Josteko makina','Élise josteko makinaren ondoan.','«Jean, gogoan duzu nola trabatzen zen gurpila? Orain begiak itxita ere konpon dezaket».'],
 ['Lankideak','Élise eta lankideak tailerrean hizketan.','«Bakarka joaten bagara, banan-banan emango digute ezezkoa. Elkarrekin joatea erabaki dugu».'],
 ['Éliseren mahaia','Élise etxean gutuna idazten.','«Zer iruditzen zaizu nire asmoa? Neure tailerreko atean nire izena ikusi nahi dut».'],
 ['Negoziazioak','Ordezkariak mahai luze baten inguruan.','Nork sinatu du? Albistearen goiburuan Alemania ageri da, baina ez zegoen bakarrik.'],
 ['Vilnius','Vilniusko teilatuak elurretan.','Hiri bat aurkitu dut bi mapetan. Leku berean dago, haren gaineko agintea aldatu bada ere.'],
 ['Geltokia','Soldaduak tren batean, neguan.','Ekialdean borrokak eten zirenean hasi ziren trenak mendebaldera iristen. Noren asmoa zen hori?'],
 ['Amiens','Amiensko katedrala urrunean.','Katedralaren silueta ezagutu dut. Paisaia, ordea, ia ezezaguna zait.'],
 ['Lubakiak','Oholak eta lokatza 1916ko lubaki batean.','Bi urte lehenagoko orria bilatu dut. Orduan, hilabeteak igarota ere, ia toki berean geunden.'],
 ['Atsedenaldia','Alemaniar presoak bide bazterrean eserita.','Presoak ikusten ditut. Irudi bakar honek zenbat esan diezadake gerra osoaz?'],
 ['Telegrafo bulegoa','Emakumeak mezuak jasotzen telegrafo bulego batean.','Mezua gaur jaso izanak ez du esan nahi akordioa gaur sinatu denik.'],
 ['Compiègne','Egurrezko bagoia basoko trenbidean.','Bagoian zer erabaki duten jakiteko, telegrama irakurri dut. Eta bihar zer?'],
 ['Isiltasuna','Egunsentia, zuhaitz hautsien eta mitxoletaren artean.','Hainbeste aldiz irudikatu dut une hau… Eta orain ez dakit nola hasi azken orria.']
]
export const places=['Komunikazio gela','Atlantikoko portua','Aterpea','Mapa gela','Behatokia','Telegrafo bulegoa']
export const relics=[
 ['Telegrafoa','Puntu eta marra laburren bidez igortzen dira mezuak. Paperezko zinta estuan, hitz gutxitan, mundu oso bat kabitzen da.'],
 ['Itsasontzia','Kaitik begiratuta ontziak berdinak dirudite. Argazki soil batek ez digu esaten zer daramaten barruan.'],
 ['Hari gorria','Élisek bidali dit. Nire berokiko botoia josteko gorde dut. Hark ere hari horixe erabiltzen du tailerrean.'],
 ['Iparrorratza','Orratzak iparra adierazten du. Mapa hauetan, eskuinaldean dago ekialdea, eta ezkerraldean mendebaldea.'],
 ['Prismatikoak','Urrutikoa gerturatzen dute. Baina ezin dut hemendik ikusi zer gertatzen den beste fronteetan.'],
 ['Telegrafoa','Goiz osoan jo du. Orain isildu denean ohartu naiz zenbateko zarata egiten zuen.']
]
