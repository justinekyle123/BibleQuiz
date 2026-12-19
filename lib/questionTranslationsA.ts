import type { QuestionTranslation } from './i18n';

export const TRANSLATIONS_A: Record<string, { tl: QuestionTranslation; ceb: QuestionTranslation }> = {
  // === Old Testament (ot-01 to ot-18) ===
  'ot-01': {
    tl: {
      question: 'Sa aling araw ng paglikha nilikha ng Diyos ang araw, buwan, at mga bituin?',
      options: ['Ikalawang araw', 'Ikatlong araw', 'Ikaapat na araw', 'Ikalimang araw'],
      explanation: 'Inilagay ng Diyos ang mas malaki at mas maliit na tanglaw at ang mga bituin sa kalangitan sa ikaapat na araw.',
    },
    ceb: {
      question: 'Sa unsang adlaw sa paglalang gibuhat sa Dios ang adlaw, bulan, ug mga bitoon?',
      options: ['Ikaduhang adlaw', 'Ikatulong adlaw', 'Ikaupat nga adlaw', 'Ikalimang adlaw'],
      explanation: 'Gibutang sa Dios ang dagko ug gagmay nga kahayag ug ang mga bitoon sa kalangitan sa ikaupat nga adlaw.',
    },
  },
  'ot-02': {
    tl: {
      question: 'Aling ibon ang pinalipad ni Noe na bumalik na may dahon ng olibo sa tuka nito?',
      options: ['Uwak', 'Kalapati', 'Maya', 'Agila'],
      explanation: 'Bumalik ang kalapati sa gabi na may dalang sariwang dahon ng olibo, tanda na humuhupa na ang tubig.',
    },
    ceb: {
      question: 'Unsang langgam ang gibuhian ni Noe nga mibalik nga nagdala og dahon sa olibo sa iyang sungo?',
      options: ['Uwak', 'Salampati', 'Goryon', 'Agila'],
      explanation: 'Mibalik ang salampati sa gabii nga nagdala og preskong dahon sa olibo, nagpakita nga miubos na ang tubig.',
    },
  },
  'ot-03': {
    tl: {
      question: 'Sino ang namuno sa mga Israelita sa pagtawid sa Dagat na Pula palabas ng Ehipto?',
      options: ['Josue', 'Aaron', 'Moises', 'Caleb'],
      explanation: 'Iniunat ni Moises ang kanyang kamay sa dagat at tumawid ang mga Israelita sa tuyong lupa.',
    },
    ceb: {
      question: 'Kinsa ang nangulo sa mga Israelinhon sa pagtabok sa Dagat nga Pula gikan sa Ehipto?',
      options: ['Josue', 'Aaron', 'Moises', 'Caleb'],
      explanation: 'Gituy-od ni Moises ang iyang kamot ibabaw sa dagat ug mitabok ang mga Israelinhon sa uga nga yuta.',
    },
  },
  'ot-04': {
    tl: {
      question: 'Ano ang pangalan ng toreng sinubukang itayo ng mga tao upang umabot sa langit?',
      options: ['Tore ng Babel', 'Tore ng Siloam', 'Tore ng Peniel', 'Tore ng Siquem'],
      explanation: 'Ginulo ng Panginoon ang kanilang wika roon, kaya ito tinawag na Babel.',
    },
    ceb: {
      question: 'Unsa ang ngalan sa tore nga gisulayan pagtukod sa mga tawo aron makaabot sa langit?',
      options: ['Tore sa Babel', 'Tore sa Siloam', 'Tore sa Peniel', 'Tore sa Siquem'],
      explanation: 'Gilibog sa Ginoo ang ilang pinulongan didto, busa gitawag kini og Babel.',
    },
  },
  'ot-05': {
    tl: {
      question: 'Aling kapatid ni Jose ang pinaiwan sa Ehipto hanggang sa dalhin doon si Benjamin?',
      options: ['Ruben', 'Simeon', 'Levi', 'Juda'],
      explanation: 'Ipinatali ni Jose si Simeon sa harap ng kanyang mga kapatid bilang garantiya ng kanilang pagbabalik kasama si Benjamin.',
    },
    ceb: {
      question: 'Kinsa sa mga igsoon ni Jose ang gipabilin sa Ehipto hangtod madala si Benjamin?',
      options: ['Ruben', 'Simeon', 'Levi', 'Juda'],
      explanation: 'Gipagapos ni Jose si Simeon atubangan sa iyang mga igsoon isip pasalig sa ilang pagbalik uban ni Benjamin.',
    },
  },
  'ot-06': {
    tl: {
      question: 'Ilang taon nagpagala-gala ang mga Israelita sa ilang bago pumasok sa Canaan?',
      options: ['20 taon', '33 taon', '40 taon', '70 taon'],
      explanation: 'Nagpagala-gala sila nang apatnapung taon—isang taon para sa bawat isa sa apatnapung araw na pagtiktik ng mga espiya.',
    },
    ceb: {
      question: 'Pila ka tuig naglibot-suroy ang mga Israelinhon sa kamingawan sa wala pa mosulod sa Canaan?',
      options: ['20 ka tuig', '33 ka tuig', '40 ka tuig', '70 ka tuig'],
      explanation: 'Naglibot-suroy sila sulod sa kwarenta ka tuig—usa ka tuig alang sa matag usa sa kwarenta ka adlaw sa pagsusi sa yuta.',
    },
  },
  'ot-07': {
    tl: {
      question: 'Ano ang bagong pangalang ibinigay ni Jacob sa lugar kung saan siya nanaginip ng hagdang umaabot sa langit?',
      options: ['Hebron', 'Bethel', 'Gilgal', 'Silo'],
      explanation: 'Tinawag ni Jacob ang lugar na Bethel, na nangangahulugang “bahay ng Diyos.”',
    },
    ceb: {
      question: 'Unsay giilis ni Jacob nga ngalan sa dapit diin siya nagdamgo og hagdanan padulong sa langit?',
      options: ['Hebron', 'Bethel', 'Gilgal', 'Silo'],
      explanation: 'Gitawag ni Jacob ang dapit og Bethel, nga nagkahulugan og “balay sa Dios.”',
    },
  },
  'ot-08': {
    tl: {
      question: 'Ilang araw at gabi umulan noong panahon ng malaking baha?',
      options: ['7 araw', '12 araw', '40 araw', '100 araw'],
      explanation: 'Umulan sa lupa nang apatnapung araw at apatnapung gabi.',
    },
    ceb: {
      question: 'Pila ka adlaw ug gabii nag-ulan panahon sa dakong baha?',
      options: ['7 ka adlaw', '12 ka adlaw', '40 ka adlaw', '100 ka adlaw'],
      explanation: 'Nag-ulan sa yuta sulod sa kwarenta ka adlaw ug kwarenta ka gabii.',
    },
  },
  'ot-09': {
    tl: {
      question: 'Sino ang biyenang babae na pinangakuan ni Ruth ng, “Saan ka man pumunta, pupunta ako”?',
      options: ['Ana', 'Noemi', 'Orpa', 'Abigail'],
      explanation: 'Pinili ni Ruth na manatiling tapat kay Noemi at bumalik kasama niya sa Betlehem.',
    },
    ceb: {
      question: 'Kinsa ang ugangan nga babaye nga gisaaran ni Ruth, “Bisan asa ka moadto, moadto ako”?',
      options: ['Ana', 'Noemi', 'Orpa', 'Abigail'],
      explanation: 'Gipili ni Ruth nga magpabiling matinud-anon kang Noemi ug mouban kaniya balik sa Betlehem.',
    },
  },
  'ot-10': {
    tl: {
      question: 'Aling lungsod ang gumuho ang pader matapos itong paikutan ng hukbo ni Josue nang pitong araw?',
      options: ['Ai', 'Jerico', 'Gabaon', 'Hazor'],
      explanation: 'Sa ikapitong araw, pagkatapos ng pitong pag-ikot at paghihip ng trumpeta, gumuho ang pader ng Jerico.',
    },
    ceb: {
      question: 'Unsang siyudad ang natumba ang paril human kini gilakwan sa kasundalohan ni Josue sulod sa pito ka adlaw?',
      options: ['Ai', 'Jerico', 'Gabaon', 'Hazor'],
      explanation: 'Sa ikapitong adlaw, human sa pito ka paglibot ug pagpatingog sa trompeta, nahugno ang paril sa Jerico.',
    },
  },
  'ot-11': {
    tl: {
      question: 'Anong tanda ang inilagay ng Diyos sa langit bilang pangakong hindi na Niya lilipulin ng baha ang buong lupa?',
      options: ['Isang maliwanag na bituin', 'Isang bahaghari', 'Isang pilak na ulap', 'Isang kidlat'],
      explanation: 'Inilagay ng Diyos ang bahaghari sa mga ulap bilang paalala ng Kanyang tipan kay Noe at sa lahat ng nilalang.',
    },
    ceb: {
      question: 'Unsang ilhanan ang gibutang sa Dios sa langit isip saad nga dili na Niya lunopan ang tibuok yuta?',
      options: ['Usa ka hayag nga bitoon', 'Usa ka balangaw', 'Usa ka pilak nga panganod', 'Usa ka kilat'],
      explanation: 'Gibutang sa Dios ang balangaw sa panganod isip pahinumdom sa Iyang kasabotan kang Noe ug sa tanang binuhat.',
    },
  },
  'ot-12': {
    tl: {
      question: 'Aling kapatid na babae ni Moises ang nagbantay sa kanyang basket sa mga tambo sa tabi ng Ilog Nilo?',
      options: ['Miriam', 'Zipora', 'Debora', 'Raquel'],
      explanation: 'Tumayo si Miriam sa malayo at nag-alok na humanap ng tagapag-alaga nang matagpuan ng anak ni Faraon ang sanggol na si Moises.',
    },
    ceb: {
      question: 'Kinsa nga igsoong babaye ni Moises ang nagbantay sa iyang basket sa mga tangbo sa daplin sa Suba sa Nilo?',
      options: ['Miriam', 'Zipora', 'Debora', 'Raquel'],
      explanation: 'Nagbarog si Miriam sa layo ug mitanyag nga mangita og mag-aayuma dihang nakit-an sa anak ni Faraon ang bata nga si Moises.',
    },
  },
  'ot-13': {
    tl: {
      question: 'Sa aling bundok inihanda ni Abraham si Isaac upang ialay bago nagbigay ang Diyos ng tupang lalaki?',
      options: ['Bundok Sinai', 'Bundok Moriah', 'Bundok Hermon', 'Bundok Ararat'],
      explanation: 'Sinabihan ng Diyos si Abraham na pumunta sa lupain ng Moriah at naglaan Siya ng tupang sumabit sa dawagan.',
    },
    ceb: {
      question: 'Sa unsang bukid giandam ni Abraham si Isaac aron ihalad sa wala pa maghatag ang Dios og laking karnero?',
      options: ['Bukid Sinai', 'Bukid Moriah', 'Bukid Hermon', 'Bukid Ararat'],
      explanation: 'Gisugo sa Dios si Abraham nga moadto sa dapit sa Moriah ug nagtagana og laking karnero nga nasangit sa kalibonan.',
    },
  },
  'ot-14': {
    tl: {
      question: 'Anong matamis na pagkaing parang tinapay ang ibinuhos ng Diyos mula sa langit para sa Israel sa ilang?',
      options: ['Manna', 'Sebadang walang lebadura', 'Pulot-pukyutan', 'Igos'],
      explanation: 'Tinawag ng mga Israelita ang maputing butil na “manna,” na lasang manipis na tinapay na may pulot.',
    },
    ceb: {
      question: 'Unsang tam-is nga pagkaon nga sama sa pan ang gipaulan sa Dios gikan sa langit alang sa Israel sa kamingawan?',
      options: ['Manna', 'Sebada nga walay patubo', 'Udlot sa dugos', 'Igos'],
      explanation: 'Gitawag sa mga Israelinhon ang puting mumho nga “manna,” nga lasa og tinapay nga sinagolan og dugos.',
    },
  },
  'ot-15': {
    tl: {
      question: 'Ilang sundalo ang natira kay Gideon upang talunin ang mga Midianita matapos bawasan ng Diyos ang kanyang hukbo?',
      options: ['120', '300', '700', '1,000'],
      explanation: 'Tanging 300 lalaki ang uminom gamit ang kanilang kamay, upang malaman ng Israel na ang tagumpay ay mula sa Diyos.',
    },
    ceb: {
      question: 'Pila ka sundalo ang nahabilin kang Gideon aron pildihon ang mga Midianhon human gipagamay sa Dios ang iyang kasundalohan?',
      options: ['120', '300', '700', '1,000'],
      explanation: '300 lang ka tawo ang miinom gamit ang ilang kamot, aron mahibal-an sa Israel nga ang kadaogan gikan sa Dios.',
    },
  },
  'ot-16': {
    tl: {
      question: 'Ano ang lihim sa pambihirang pisikal na lakas ni Samson?',
      options: ['Mahiwagang singsing', 'Ang kanyang hindi ginupit na buhok', 'Banal na espada', 'Gintong sinturon'],
      explanation: 'Bilang Nazireo na itinalaga sa Diyos mula pagkasilang, hindi kailanman ginupit ang buhok ni Samson.',
    },
    ceb: {
      question: 'Unsa ang sekreto sa talagsaong pisikal nga kusog ni Samson?',
      options: ['Mahiwagang singsing', 'Ang iyang buhok nga wala matupi', 'Sagrado nga espada', 'Bulawang bakos'],
      explanation: 'Isip usa ka Nazireo nga gihalad sa Dios sukad sa pagkatawo, wala gayod matupihi ang buhok ni Samson.',
    },
  },
  'ot-17': {
    tl: {
      question: 'Aling matapang na reynang Hudyo ang nagbuwis ng buhay sa paglapit sa hari ng Persia nang hindi iniimbitahan?',
      options: ['Esther', 'Vashti', 'Ruth', 'Ana'],
      explanation: 'Nag-ayuno si Reyna Esther at sinabing, “Kung ako ay mamamatay, mamatay ako,” at nailigtas ang kanyang bayan.',
    },
    ceb: {
      question: 'Kinsa nga maisogong raynang Hudiyo ang milahutay bisan delikado sa iyang kinabuhi pinaagi sa pagduol sa hari sa Persia nga walay imbitasyon?',
      options: ['Esther', 'Vashti', 'Ruth', 'Ana'],
      explanation: 'Nagpuasa si Rayna Esther ug miingon, “Kon mamatay ako, mamatay ako,” ug naluwas ang iyang katawhan.',
    },
  },
  'ot-18': {
    tl: {
      question: 'Sino ang namuno sa muling pagtatayo ng sirang pader ng Jerusalem sa loob lamang ng limampu’t dalawang araw?',
      options: ['Ezra', 'Nehemias', 'Zerubabel', 'Hagai'],
      explanation: 'Sa kabila ng mga pagtutol, inorganisa ni Nehemias ang mga pamilya at natapos ang pader sa loob ng 52 araw.',
    },
    ceb: {
      question: 'Kinsa ang nangulo sa pagtukod pag-usab sa naguba nga paril sa Jerusalem sulod lamang sa singkwenta’y dos ka adlaw?',
      options: ['Ezra', 'Nehemias', 'Zerubabel', 'Hagai'],
      explanation: 'Bisan pa sa mga pagsupak, giorganisar ni Nehemias ang mga pamilya ug nahuman ang paril sulod sa 52 ka adlaw.',
    },
  },

  // === Prophets & Kings (pk-01 to pk-16) ===
  'pk-01': {
    tl: {
      question: 'Ilang makikinis na bato ang pinulot ni David sa batis bago harapin si Goliath?',
      options: ['Tatlo', 'Lima', 'Pito', 'Labindalawa'],
      explanation: 'Pumili si David ng limang makikinis na bato mula sa batis at inilagay sa kanyang supot ng pastol.',
    },
    ceb: {
      question: 'Pila ka hamis nga bato ang gipunit ni David sa sapa sa wala pa makigsangka kang Goliath?',
      options: ['Tulo', 'Lima', 'Pito', 'Napulo’g duha'],
      explanation: 'Mipili si David og lima ka hamis nga bato gikan sa sapa ug gisulod sa iyang bag sa magbalantay.',
    },
  },
  'pk-02': {
    tl: {
      question: 'Aling propeta ang nilamon ng malaking isda matapos tumakas patungong Tarsis?',
      options: ['Mikas', 'Jonas', 'Nahum', 'Amos'],
      explanation: 'Nanatili si Jonas nang tatlong araw at tatlong gabi sa tiyan ng isda bago pumunta sa Nineve.',
    },
    ceb: {
      question: 'Kinsa nga propeta ang gilamoy sa dakong isda human milayas padulong sa Tarsis?',
      options: ['Mikas', 'Jonas', 'Nahum', 'Amos'],
      explanation: 'Nagpabilin si Jonas sulod sa tulo ka adlaw ug tulo ka gabii sa tiyan sa isda sa wala pa moadto sa Nineve.',
    },
  },
  'pk-03': {
    tl: {
      question: 'Aling hari ng Israel ang humingi sa Diyos ng karunungan sa halip na kayamanan o mahabang buhay?',
      options: ['Saul', 'David', 'Solomon', 'Ezekias'],
      explanation: 'Natutuwa ang Diyos sa hiling ni Solomon para sa pusong may pang-unawa at biniyayaan siya ng karunungan at kayamanan.',
    },
    ceb: {
      question: 'Kinsa nga hari sa Israel ang nangayo sa Dios og kaalam imbes nga bahandi o taas nga kinabuhi?',
      options: ['Saul', 'David', 'Solomon', 'Ezekias'],
      explanation: 'Nahimuot ang Dios sa pangayo ni Solomon alang sa masinabtanong kasingkasing ug gibless siya og kaalam ug bahandi.',
    },
  },
  'pk-04': {
    tl: {
      question: 'Sa aling bundok hinamon ni Elias ang mga propeta ni Baal?',
      options: ['Bundok Sinai', 'Bundok Carmelo', 'Bundok Tabor', 'Bundok Nebo'],
      explanation: 'Sa Bundok Carmelo, bumaba ang apoy mula sa Panginoon at tinupok ang basang handog ni Elias.',
    },
    ceb: {
      question: 'Sa unsang bukid gihagit ni Elias ang mga propeta ni Baal?',
      options: ['Bukid Sinai', 'Bukid Carmelo', 'Bukid Tabor', 'Bukid Nebo'],
      explanation: 'Sa Bukid Carmelo, mikunsad ang kalayo gikan sa Ginoo ug gilamoy ang basa nga halad ni Elias.',
    },
  },
  'pk-05': {
    tl: {
      question: 'Aling hari ang nanaginip ng higanteng rebulto na gawa sa ginto, pilak, tanso, bakal, at luwad?',
      options: ['Ciro', 'Dario', 'Nabucodonosor', 'Belsazar'],
      explanation: 'Ipinaliwanag ni Daniel ang panaginip ni Haring Nabucodonosor na sumasagisag sa magkakasunod na kaharian.',
    },
    ceb: {
      question: 'Kinsa nga hari ang nagdamgo og dako nga estatwa nga gama sa bulawan, pilak, tumbaga, puthaw, ug yutang kulonon?',
      options: ['Ciro', 'Dario', 'Nabucodonosor', 'Belsazar'],
      explanation: 'Gipasabot ni Daniel ang damgo ni Haring Nabucodonosor isip mga sunod-sunod nga gingharian.',
    },
  },
  'pk-06': {
    tl: {
      question: 'Aling propeta ang nakakita ng pangitain ng lambak ng mga tuyong buto na muling nabuhay?',
      options: ['Isaias', 'Jeremias', 'Ezekiel', 'Zacarias'],
      explanation: 'Hiningahan ng Diyos ng buhay ang mga buto sa pangitain ni Ezekiel upang ipangako ang panunumbalik ng Israel.',
    },
    ceb: {
      question: 'Kinsa nga propeta ang nakakita og panan-awon sa walog sa uga nga mga bukog nga nabuhi pag-usab?',
      options: ['Isaias', 'Jeremias', 'Ezekiel', 'Zacarias'],
      explanation: 'Gihuyopan sa Dios og kinabuhi ang mga bukog sa panan-awon ni Ezekiel aron isaad ang pagpasig-uli sa Israel.',
    },
  },
  'pk-07': {
    tl: {
      question: 'Sino ang naging hari ng Juda sa edad na walong taon lamang at muling natuklasan ang Aklat ng Kautusan?',
      options: ['Joas', 'Josias', 'Asa', 'Jehoshaphat'],
      explanation: 'Pinunit ni Haring Josias ang kanyang damit nang marinig ang Aklat ng Kautusan at pinangunahan ang pagbabago.',
    },
    ceb: {
      question: 'Kinsa ang nahimong hari sa Juda sa edad nga walo lang ka tuig ug nakadiskobre pag-usab sa Basahon sa Balaod?',
      options: ['Joas', 'Josias', 'Asa', 'Jehoshaphat'],
      explanation: 'Gigisi ni Haring Josias ang iyang bisti sa pagkabati sa Basahon sa Balaod ug nangulo sa pagbag-o.',
    },
  },
  'pk-08': {
    tl: {
      question: 'Sino ang pumalit kay propetang Elias at humiling ng dobleng bahagi ng kanyang espiritu?',
      options: ['Eliseo', 'Obadias', 'Micaias', 'Gehazi'],
      explanation: 'Pinulot ni Eliseo ang balabal ni Elias matapos kunin si Elias sa isang ipuipo.',
    },
    ceb: {
      question: 'Kinsa ang mipuli kang propeta Elias ug nangayo og doble nga bahin sa iyang espiritu?',
      options: ['Eliseo', 'Obadias', 'Micaias', 'Gehazi'],
      explanation: 'Gipunit ni Eliseo ang kupo ni Elias human gidala si Elias pataas sa alimpulos.',
    },
  },
  'pk-09': {
    tl: {
      question: 'Aling batang lalaki ang nakarinig ng pagtawag ng Diyos sa kanyang pangalan habang naglilingkod sa paring si Eli?',
      options: ['Samuel', 'David', 'Josias', 'Isaias'],
      explanation: 'Tinuruan ni Eli si Samuel na sumagot ng, “Magsalita ka, Panginoon, sapagkat nakikinig ang iyong lingkod.”',
    },
    ceb: {
      question: 'Kinsa nga batang lalaki ang nakabati sa Dios nga nagtawag sa iyang ngalan samtang nag-alagad ubos kang Eli?',
      options: ['Samuel', 'David', 'Josias', 'Isaias'],
      explanation: 'Gitudloan ni Eli si Samuel sa pagtubag, “Sulti, Ginoo, kay namati ang imong sulugoon.”',
    },
  },
  'pk-10': {
    tl: {
      question: 'Sino ang pinakaunang haring pinahiran ng langis upang mamuno sa Israel?',
      options: ['David', 'Saul', 'Solomon', 'Rehoboam'],
      explanation: 'Ibinuhos ni propetang Samuel ang langis sa ulo ni Saul at pinahiran siya bilang unang hari ng Israel.',
    },
    ceb: {
      question: 'Kinsa ang labing unang hari nga gidihogan aron maghari sa Israel?',
      options: ['David', 'Saul', 'Solomon', 'Rehoboam'],
      explanation: 'Gibuboan ni propeta Samuel og lana ang ulo ni Saul ug gidihogan siya isip unang hari sa Israel.',
    },
  },
  'pk-11': {
    tl: {
      question: 'Aling propeta ang humarap kay Haring David gamit ang kwento tungkol sa mayaman at tupa ng mahirap?',
      options: ['Gad', 'Natan', 'Ahias', 'Elias'],
      explanation: 'Ikinuwento ni Natan ang talinghaga at pagkatapos ay sinabi kay David, “Ikaw ang taong iyon!”',
    },
    ceb: {
      question: 'Kinsa nga propeta ang miatubang kang Haring David gamit ang sugilanon sa adunahan ug sa kordero sa kabus?',
      options: ['Gad', 'Natan', 'Ahias', 'Elias'],
      explanation: 'Gisulti ni Natan ang sambingay ug dayon miingon kang David, “Ikaw kana nga tawo!”',
    },
  },
  'pk-12': {
    tl: {
      question: 'Aling dayuhang reyna ang naglakbay sa Jerusalem na may dalang pabango at ginto upang subukin si Solomon?',
      options: ['Reyna ng Sheba', 'Reyna ng Ehipto', 'Reyna ng Tiro', 'Reyna Candace'],
      explanation: 'Namangha ang Reyna ng Sheba sa karunungan ni Solomon at sa kariktan ng kanyang palasyo.',
    },
    ceb: {
      question: 'Kinsa nga langyawng rayna ang miadto sa Jerusalem dala ang mga panakot ug bulawan aron sulayan si Solomon?',
      options: ['Rayna sa Sheba', 'Rayna sa Ehipto', 'Rayna sa Tiro', 'Rayna Candace'],
      explanation: 'Nahingangha ang Rayna sa Sheba sa kaalam ni Solomon ug sa katahom sa iyang palasyo.',
    },
  },
  'pk-13': {
    tl: {
      question: 'Saan itinapon ng mga opisyal ni Haring Dario si Daniel dahil sa pananalangin sa Diyos?',
      options: ['Maapoy na hurno', 'Yungib ng mga leon', 'Malalim na balon', 'Madilim na kuweba'],
      explanation: 'Nagpadala ang Diyos ng anghel upang isara ang bibig ng mga leon, at lumabas si Daniel nang walang pinsala.',
    },
    ceb: {
      question: 'Asa gilabay sa mga opisyal ni Haring Dario si Daniel tungod sa iyang pag-ampo sa Dios?',
      options: ['Nagdilaab nga hurno', 'Langub sa mga leon', 'Lawom nga atabay', 'Ngitngit nga langub'],
      explanation: 'Nagpadala ang Dios og anghel aron itak-om ang baba sa mga leon, ug nakagawas si Daniel nga wala maunsa.',
    },
  },
  'pk-14': {
    tl: {
      question: 'Sino ang tatlong magkaibigan na itinapon sa naglalagablab na hurno ni Nabucodonosor?',
      options: [
        'Sadrac, Mesac, at Abednego',
        'Pedro, Santiago, at Juan',
        'Ruben, Simeon, at Levi',
        'Elifaz, Bildad, at Zofar',
      ],
      explanation: 'Isang ikaapat na anyo ang naglakad kasama nila sa apoy, at ni isang buhok nila ay hindi nasunog.',
    },
    ceb: {
      question: 'Kinsa ang tulo ka higala nga gilabay sa nagdilaab nga hurno ni Nabucodonosor?',
      options: [
        'Sadrac, Mesac, ug Abednego',
        'Pedro, Santiago, ug Juan',
        'Ruben, Simeon, ug Levi',
        'Elifaz, Bildad, ug Zofar',
      ],
      explanation: 'Usa ka ikaupat ka dagway ang naglakaw uban kanila sa kalayo, ug walay bisan usa ka buhok nga nasunog.',
    },
  },
  'pk-15': {
    tl: {
      question: 'Sa pangitain ni Isaias ng trono ng Panginoon, ano ang dumampi sa kanyang labi upang linisin siya?',
      options: ['Isang patak ng langis', 'Isang bagang uling', 'Isang tasa ng tubig', 'Isang gintong balahibo'],
      explanation: 'Isang serafin ang lumipad kay Isaias na may dalang bagang uling mula sa altar at sinabing naalis na ang kanyang kasalanan.',
    },
    ceb: {
      question: 'Sa panan-awon ni Isaias sa trono sa Ginoo, unsay midapat sa iyang ngabil aron hinloan siya?',
      options: ['Usa ka tulo sa lana', 'Usa ka nagbaga nga uling', 'Usa ka tasa sa tubig', 'Usa ka bulawang balhibo'],
      explanation: 'Usa ka serapin ang milupad ngadto kang Isaias nga nagdala og bagang uling gikan sa halaran ug miingon nga napapas na ang iyang sala.',
    },
  },
  'pk-16': {
    tl: {
      question: 'Aling propeta ang kilala bilang “lumuluhang propeta” dahil sa pagtangis sa nalalapit na pagbagsak ng Jerusalem?',
      options: ['Oseas', 'Jeremias', 'Amos', 'Malakias'],
      explanation: 'Matapat na nagbabala si Jeremias sa Juda nang maraming dekada at lumuha nang husto sa kalungkutan ng lungsod.',
    },
    ceb: {
      question: 'Kinsa nga propeta ang nailhang “naghilak nga propeta” tungod sa pagbangotan sa pagkapukan sa Jerusalem?',
      options: ['Oseas', 'Jeremias', 'Amos', 'Malakias'],
      explanation: 'Matinud-anong nagpasidaan si Jeremias sa Juda sulod sa daghang dekada ug naghilak alang sa kasubo sa siyudad.',
    },
  },

  // === Psalms & Wisdom (pw-01 to pw-12) ===
  'pw-01': {
    tl: {
      question: 'Aling Awit ang nagsisimula sa “Ang Panginoon ang aking pastol, hindi ako magkukulang”?',
      options: ['Awit 1', 'Awit 23', 'Awit 91', 'Awit 121'],
      explanation: 'Ang Awit 23, na isinulat ni David, ay isa sa pinakakilalang awit ng pagtitiwala at kaaliwan.',
    },
    ceb: {
      question: 'Unsang Salmo ang nagsugod sa “Ang Ginoo mao ang akong magbalantay, wala akoy makulang”?',
      options: ['Salmo 1', 'Salmo 23', 'Salmo 91', 'Salmo 121'],
      explanation: 'Ang Salmo 23, nga gisulat ni David, mao ang usa sa labing iladong awit sa pagsalig ug kahupayan.',
    },
  },
  'pw-02': {
    tl: {
      question: 'Ayon sa Kawikaan, ano ang “simula ng karunungan”?',
      options: ['Kasipagan', 'Katahimikan', 'Ang pagkatakot sa Panginoon', 'Pagbabasa ng mga balumbon'],
      explanation: '“Ang pagkatakot sa Panginoon ay simula ng karunungan, at ang pagkakilala sa Banal ay pang-unawa.”',
    },
    ceb: {
      question: 'Sumala sa Panultihon, unsa ang “sinugdanan sa kaalam”?',
      options: ['Pagkugi', 'Kahilom', 'Ang pagkahadlok sa Ginoo', 'Pagbasa sa mga linukot'],
      explanation: '“Ang pagkahadlok sa Ginoo mao ang sinugdanan sa kaalam, ug ang pagkaila sa Balaan mao ang pagsabot.”',
    },
  },
  'pw-03': {
    tl: {
      question: 'Aling Awit ang pinakamahabang kabanata sa buong Bibliya?',
      options: ['Awit 19', 'Awit 78', 'Awit 119', 'Awit 150'],
      explanation: 'Ang Awit 119 ay may 176 na talata na nakaayos bilang akrostiko na nagdiriwang sa salita ng Diyos.',
    },
    ceb: {
      question: 'Unsang Salmo ang kinatas-ang kapitulo sa tibuok Bibliya?',
      options: ['Salmo 19', 'Salmo 78', 'Salmo 119', 'Salmo 150'],
      explanation: 'Ang Salmo 119 adunay 176 ka bersikulo nga gihan-ay aron sa pagdayeg sa pulong sa Dios.',
    },
  },
  'pw-04': {
    tl: {
      question: 'Sa Awit 119:105, ang salita ng Diyos ay inihahambing sa ilawan sa aking mga paa at ano pa?',
      options: ['Kalasag sa aking bisig', 'Liwanag sa aking landas', 'Bandila sa itaas ko', 'Bukal sa disyerto'],
      explanation: '“Ang iyong salita ay ilawan sa aking mga paa, at liwanag sa aking landas.”',
    },
    ceb: {
      question: 'Sa Salmo 119:105, ang pulong sa Dios gipakasama sa suga sa akong tiil ug unsa pa?',
      options: ['Taming sa akong bukton', 'Kahayag sa akong agianan', 'Bandila sa akong ibabaw', 'Tubod sa desyerto'],
      explanation: '“Ang imong pulong maoy lampara sa akong tiil, ug kahayag sa akong agianan.”',
    },
  },
  'pw-05': {
    tl: {
      question: 'Aling aklat ng karunungan ang nagsasabing, “May panahon para sa lahat ng bagay, at takdang oras sa bawat gawain”?',
      options: ['Job', 'Kawikaan', 'Eclesiastes', 'Awit ng mga Awit'],
      explanation: 'Ipinapakita ng Eclesiastes 3 ang ritmo ng mga panahon sa ilalim ng langit.',
    },
    ceb: {
      question: 'Unsang basahon sa kaalam ang nag-ingon, “May panahon alang sa tanang butang, ug takna alang sa matag buhat”?',
      options: ['Job', 'Panultihon', 'Ecclesiastes', 'Awit sa mga Awit'],
      explanation: 'Gipamalandong sa Ecclesiastes 3 ang han-ay sa mga panahon ilalom sa langit.',
    },
  },
  'pw-06': {
    tl: {
      question: 'Aling Awit ang pinakamaikling kabanata sa Bibliya na may dalawang talata lamang?',
      options: ['Awit 100', 'Awit 117', 'Awit 131', 'Awit 133'],
      explanation: 'Tinatawag ng Awit 117 ang lahat ng bansa at bayan upang purihin ang Panginoon sa Kanyang dakilang pag-ibig.',
    },
    ceb: {
      question: 'Unsang Salmo ang pinakamubo nga kapitulo sa Bibliya nga adunay duha lang ka bersikulo?',
      options: ['Salmo 100', 'Salmo 117', 'Salmo 131', 'Salmo 133'],
      explanation: 'Giawhag sa Salmo 117 ang tanang kanasoran sa pagdayeg sa Ginoo tungod sa Iyang dakong gugma.',
    },
  },
  'pw-07': {
    tl: {
      question: 'Buuin ang tanyag na talatang ito: “Magtiwala ka sa Panginoon nang buong puso at huwag kang manalig sa sarili mong ___.”',
      options: ['Lakas', 'Pang-unawa', 'Kayamanan', 'Mga kaibigan'],
      explanation: 'Itinuturo ng Kawikaan 3:5-6 na magtiwala nang lubos sa Diyos upang ituwid Niya ang ating mga landas.',
    },
    ceb: {
      question: 'Kompletuha kining iladong bersikulo: “Salig sa Ginoo sa bug-os mong kasingkasing ug ayaw pagsalig sa imong kaugalingong ___.”',
      options: ['Kusog', 'Salabotan', 'Bahandi', 'Mga higala'],
      explanation: 'Gitudlo sa Panultihon 3:5-6 nga mosalig kita sa Dios sa hingpit aron tul-iron Niya ang atong dalan.',
    },
  },
  'pw-08': {
    tl: {
      question: 'Ayon sa Kawikaan 15:1, ano ang nagpapawi ng poot?',
      options: ['Mahinahong sagot', 'Malakas na sigaw', 'Mabilis na pagtakas', 'Mahigpit na babala'],
      explanation: '“Ang mahinahong sagot ay nagpapawi ng poot, ngunit ang masakit na salita ay nagpapagalit.”',
    },
    ceb: {
      question: 'Sumala sa Panultihon 15:1, unsa ang makapawala sa kasuko?',
      options: ['Malumong tubag', 'Kusog nga singgit', 'Daliang pag-ikyas', 'Strikto nga pasidaan'],
      explanation: '“Ang malumong tubag makapahupay sa kasuko, apan ang sakit nga pulong makapagawas sa kalagot.”',
    },
  },
  'pw-09': {
    tl: {
      question: 'Sa Awit 46:10, ano ang sinasabi ng Diyos na gawin ng Kanyang bayan upang malaman nilang Siya ay Diyos?',
      options: ['Umakyat sa bundok', 'Tumahimik / Maging payapa', 'Magtayo ng altar', 'Humiyaw sa tambuli'],
      explanation: '“Tumahimik kayo at alamin na Ako ay Diyos; Ako’y itataas sa gitna ng mga bansa.”',
    },
    ceb: {
      question: 'Sa Salmo 46:10, unsay giingon sa Dios nga buhaton sa Iyang katawhan aron maila nga Siya ang Dios?',
      options: ['Saka sa bukid', 'Hilom / Pagmalinawon', 'Pagtukod og halaran', 'Pagpatingog sa budyong'],
      explanation: '“Paghilom kamo, ug ilha nga Ako ang Dios; Ako pagabayawon taliwala sa mga nasud.”',
    },
  },
  'pw-10': {
    tl: {
      question: 'Sa Awit 1, saan inihahambing ang taong nagagalak sa kautusan ng Diyos?',
      options: ['Lumilipad na agila', 'Punong nakatanim sa tabi ng daloy ng tubig', 'Lungsod sa ibabaw ng burol', 'Barko sa daungan'],
      explanation: 'Ang ganitong tao ay namumunga sa takdang panahon at ang kanyang dahon ay hindi nalalanta.',
    },
    ceb: {
      question: 'Sa Salmo 1, asa gipakasama ang tawo nga malipayon sa balaod sa Dios?',
      options: ['Agila nga naglupad', 'Kahoy nga gitanom daplin sa sapa', 'Siyudad ibabaw sa bungtod', 'Barko sa pantalan'],
      explanation: 'Ang maong tawo mamunga sa iyang panahon ug ang iyang dahon dili malaya.',
    },
  },
  'pw-11': {
    tl: {
      question: 'Aling Awit ang nagdiriwang na tayo ay “kahanga-hanga at kamangha-manghang nilikha”?',
      options: ['Awit 51', 'Awit 103', 'Awit 139', 'Awit 145'],
      explanation: 'Pinupuri ni David ang Diyos dahil kilala Niya tayo nang lubusan bago pa man tayo ipanganak.',
    },
    ceb: {
      question: 'Unsang Salmo ang nagsaulog nga kita “katingalahan ug matahom nga gibuhat”?',
      options: ['Salmo 51', 'Salmo 103', 'Salmo 139', 'Salmo 145'],
      explanation: 'Gidayeg ni David ang Dios tungod kay nakaila Siya kanato pag-ayo bisan sa wala pa kita matawo.',
    },
  },
  'pw-12': {
    tl: {
      question: 'Ayon sa Eclesiastes 4:12, anong uri ng lubid ang hindi madaling maputol?',
      options: ['Lubid na seda', 'Lubid na dalawang hibla', 'Lubid na tatlong hibla', 'Tinirintas na tali'],
      explanation: 'Binibigyang-diin ng guro ang lakas ng pagkakaisa at mabuting pagsasamahan.',
    },
    ceb: {
      question: 'Sumala sa Ecclesiastes 4:12, unsang klase sa pisi ang dili dali maputol?',
      options: ['Pisi nga seda', 'Pisi nga duha ka lubid', 'Pisi nga tulo ka lubid', 'Linubid nga pisi'],
      explanation: 'Gipakita sa magtutudlo ang kusog sa panaghiusa ug maayong panag-uban.',
    },
  },
};
