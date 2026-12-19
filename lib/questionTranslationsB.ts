import type { QuestionTranslation } from './i18n';

export const TRANSLATIONS_B: Record<string, { tl: QuestionTranslation; ceb: QuestionTranslation }> = {
  // === Gospels (gp-01 to gp-15) ===
  'gp-01': {
    tl: {
      question: 'Sa aling bayan ipinanganak si Jesus?',
      options: ['Nazaret', 'Capernaum', 'Betlehem', 'Jerusalem'],
      explanation: 'Naglakbay sina Jose at Maria patungong Betlehem sa Judea, kung saan ipinanganak si Jesus.',
    },
    ceb: {
      question: 'Sa unsang lungsod natawo si Jesus?',
      options: ['Nazaret', 'Capernaum', 'Betlehem', 'Jerusalem'],
      explanation: 'Mipanaw sila si Jose ug Maria ngadto sa Betlehem sa Judea, diin natawo si Jesus.',
    },
  },
  'gp-02': {
    tl: {
      question: 'Aling alagad ang maniningil ng buwis bago siya tinawag ni Jesus?',
      options: ['Andres', 'Mateo', 'Tomas', 'Felipe'],
      explanation: 'Nakita ni Jesus si Mateo na nakaupo sa singilan ng buwis at sinabi, “Sumunod ka sa Akin.”',
    },
    ceb: {
      question: 'Kinsa nga disipulo ang maniningil og buhis sa wala pa siya gitawag ni Jesus?',
      options: ['Andres', 'Mateo', 'Tomas', 'Felipe'],
      explanation: 'Nakita ni Jesus si Mateo nga naglingkod sa singilanan sa buhis ug miingon, “Sunod kanako.”',
    },
  },
  'gp-03': {
    tl: {
      question: 'Sa aling ilog binautismuhan si Jesus ni Juan Bautista?',
      options: ['Ilog Nilo', 'Ilog Eufrates', 'Ilog Jordan', 'Ilog Kison'],
      explanation: 'Nagmula si Jesus sa Nazaret sa Galilea at binautismuhan ni Juan sa Ilog Jordan.',
    },
    ceb: {
      question: 'Sa unsang suba gibautismohan si Jesus ni Juan nga Magbabautismo?',
      options: ['Suba sa Nilo', 'Suba sa Eufrates', 'Suba sa Jordan', 'Suba sa Kison'],
      explanation: 'Miabot si Jesus gikan sa Nazaret sa Galilea ug gibautismohan ni Juan sa Jordan.',
    },
  },
  'gp-04': {
    tl: {
      question: 'Sino ang umakyat sa puno ng sikomoro sa Jerico upang makita lamang si Jesus na dumaraan?',
      options: ['Nicodemo', 'Zaqueo', 'Bartimeo', 'Lazaro'],
      explanation: 'Dahil siya ay pandak, umakyat si Zaqueo sa puno ng sikomoro upang makita si Jesus.',
    },
    ceb: {
      question: 'Kinsa ang misaka sa kahoyng sikomoro sa Jerico aron lang makita si Jesus nga molabay?',
      options: ['Nicodemo', 'Zaqueo', 'Bartimeo', 'Lazaro'],
      explanation: 'Tungod kay mubo siya, misaka si Zaqueo sa kahoyng sikomoro aron makita si Jesus.',
    },
  },
  'gp-05': {
    tl: {
      question: 'Aling Ebanghelyo ang nagsisimula sa “Sa pasimula ay naroon na ang Salita”?',
      options: ['Mateo', 'Marcos', 'Lucas', 'Juan'],
      explanation: 'Ang Ebanghelyo ni Juan ay nagsisimula sa isang pambungad na sumasalamin sa Genesis 1.',
    },
    ceb: {
      question: 'Unsang Ebanghelyo ang nagsugod sa “Sa sinugdanan mao na ang Pulong”?',
      options: ['Mateo', 'Marcos', 'Lucas', 'Juan'],
      explanation: 'Ang Ebanghelyo ni Juan nagsugod sa pasiuna nga nagpahinumdom sa Genesis 1.',
    },
  },
  'gp-06': {
    tl: {
      question: 'Aling manggagamot ang sumulat ng parehong isang Ebanghelyo at ang Aklat ng Mga Gawa?',
      options: ['Marcos', 'Lucas', 'Silas', 'Apolos'],
      explanation: 'Inihandog ni Lucas ang parehong kanyang Ebanghelyo at ang Mga Gawa ng mga Apostol kay Teofilo.',
    },
    ceb: {
      question: 'Kinsa nga doktor ang nagsulat sa usa ka Ebanghelyo ug sa Basahon sa Mga Buhat?',
      options: ['Marcos', 'Lucas', 'Silas', 'Apolos'],
      explanation: 'Gihalad ni Lucas ang iyang Ebanghelyo ug ang Mga Buhat sa mga Apostoles ngadto kang Teofilo.',
    },
  },
  'gp-07': {
    tl: {
      question: 'Sa Sermon sa Bundok, sino ang tinawag ni Jesus na “ilaw ng sanlibutan”?',
      options: ['Mga anghel', 'Ang Kanyang mga tagasunod', 'Ang templo', 'Ang mga bituin'],
      explanation: '“Kayo ang ilaw ng sanlibutan. Ang lungsod na nakatayo sa ibabaw ng burol ay hindi maitatago.”',
    },
    ceb: {
      question: 'Sa Wali sa Bukid, kinsa ang gitawag ni Jesus nga “kahayag sa kalibotan”?',
      options: ['Mga anghel', 'Ang Iyang mga sumusunod', 'Ang templo', 'Ang mga bitoon'],
      explanation: '“Kamo ang kahayag sa kalibotan. Ang siyudad nga nahimutang sa ibabaw sa bungtod dili matago.”',
    },
  },
  'gp-08': {
    tl: {
      question: 'Aling tatlong regalo ang dinala ng mga Pantas sa batang si Jesus?',
      options: [
        'Pilak, seda, at langis',
        'Ginto, kamangyan, at mira',
        'Ginto, pabango, at sedro',
        'Rubi, insenso, at lino',
      ],
      explanation: 'Binuksan ng mga Pantas ang kanilang mga kayamanan at inihandog ang ginto, kamangyan, at mira.',
    },
    ceb: {
      question: 'Unsang tulo ka gasa ang gidala sa mga Mago ngadto sa batang si Jesus?',
      options: [
        'Pilak, seda, ug lana',
        'Bulawan, insenso, ug mira',
        'Bulawan, panakot, ug sedro',
        'Rubi, insenso, ug lino',
      ],
      explanation: 'Giablihan sa mga Mago ang ilang mga bahandi ug gihatag ang bulawan, insenso, ug mira.',
    },
  },
  'gp-09': {
    tl: {
      question: 'Aling anghel ang nagpakita kay Maria upang ibalita na ipanganganak niya si Jesus?',
      options: ['Miguel', 'Gabriel', 'Rafael', 'Uriel'],
      explanation: 'Isinugo ng Diyos ang anghel na si Gabriel sa Nazaret upang batiin si Maria at ibalita ang pagdating ng Mesiyas.',
    },
    ceb: {
      question: 'Kinsa nga anghel ang mipakita kang Maria aron ipahibalo nga manganak siya kang Jesus?',
      options: ['Miguel', 'Gabriel', 'Rafael', 'Uriel'],
      explanation: 'Gipadala sa Dios ang anghel nga si Gabriel sa Nazaret aron pagtimbaya kang Maria ug ipahibalo ang Mesiyas.',
    },
  },
  'gp-10': {
    tl: {
      question: 'Ilang araw nag-ayuno si Jesus sa ilang bago Siya tinukso?',
      options: ['7 araw', '14 araw', '30 araw', '40 araw'],
      explanation: 'Pagkatapos ng apatnapung araw at apatnapung gabi ng pag-aayuno, napaglabanan ni Jesus ang bawat tukso gamit ang Kasulatan.',
    },
    ceb: {
      question: 'Pila ka adlaw nagpuasa si Jesus sa kamingawan sa wala pa Siya tintala?',
      options: ['7 ka adlaw', '14 ka adlaw', '30 ka adlaw', '40 ka adlaw'],
      explanation: 'Human sa kwarenta ka adlaw ug gabii nga pagpuasa, gibuntog ni Jesus ang matag tintasyon pinaagi sa Kasulatan.',
    },
  },
  'gp-11': {
    tl: {
      question: 'Anong hayop ang sinakyan ni Jesus papasok sa Jerusalem noong Linggo ng Palaspas?',
      options: ['Puting kabayong panlaban', 'Isang batang asno', 'Isang kamelyo', 'Kabayong pankarwahe'],
      explanation: 'Tinupad ni Jesus ang propesiya ni Zacarias nang pumasok Siya sa Jerusalem nang mapagpakumbaba sakay ng asno.',
    },
    ceb: {
      question: 'Unsang mananap ang gisakyan ni Jesus pagsulod sa Jerusalem sa Domingo sa Lukay?',
      options: ['Puti nga kabayo', 'Usa ka batan-ong asno', 'Usa ka kamelyo', 'Kabayo sa karwahe'],
      explanation: 'Gituman ni Jesus ang tagna ni Zacarias pinaagi sa mapainubsanong pagsulod sa Jerusalem sakay sa asno.',
    },
  },
  'gp-12': {
    tl: {
      question: 'Sa anong edad natagpuan nina Maria at Jose si Jesus na nagtuturo at nagtatanong sa templo?',
      options: ['8 taong gulang', '10 taong gulang', '12 taong gulang', '16 taong gulang'],
      explanation: 'Sa edad na labindalawa, pinamangha ni Jesus ang mga guro sa templo sa Kanyang pang-unawa at mga sagot.',
    },
    ceb: {
      question: 'Pila ang panuigon ni Jesus dihang nakit-an Siya nila ni Maria ug Jose sa templo nga nagtudlo ug nangutana?',
      options: ['8 ka tuig', '10 ka tuig', '12 ka tuig', '16 ka tuig'],
      explanation: 'Sa edad nga dose, gipahingangha ni Jesus ang mga magtutudlo sa templo sa Iyang pagsabot ug mga tubag.',
    },
  },
  'gp-13': {
    tl: {
      question: 'Aling Pariseo ang bumisita kay Jesus sa gabi at narinig Niyang ituro, “Kailangan kayong ipanganak na muli”?',
      options: ['Gamaliel', 'Nicodemo', 'Caifas', 'Jose ng Arimatea'],
      explanation: 'Dumating si Nicodemo sa gabi upang magtanong, na humantong sa tanyag na mensahe ng Juan 3:16.',
    },
    ceb: {
      question: 'Kinsa nga Pariseo ang miduaw kang Jesus sa gabii ug nakabati nga Siya mitudlo, “Kinahanglan matawo kamo pag-usab”?',
      options: ['Gamaliel', 'Nicodemo', 'Caifas', 'Jose sa Arimatea'],
      explanation: 'Miabot si Nicodemo sa gabii aron mangutana, nga misangpot sa iladong mensahe sa Juan 3:16.',
    },
  },
  'gp-14': {
    tl: {
      question: 'Aling alagad ang unang tumangging maniwala na nabuhay si Jesus hangga’t hindi niya nakikita ang marka ng pako?',
      options: ['Tomas', 'Judas Tadeo', 'Bartolome', 'Simon'],
      explanation: 'Nang magpakita muli si Jesus, ipinahayag ni Tomas, “Panginoon ko at Diyos ko!”',
    },
    ceb: {
      question: 'Kinsa nga disipulo ang una nga wala motuo nga nabanhaw si Jesus hangtod iyang nakita ang agi sa lansang?',
      options: ['Tomas', 'Judas Tadeo', 'Bartolome', 'Simon'],
      explanation: 'Dihang mipakita pag-usab si Jesus, mituaw si Tomas, “Ginoo ko ug Dios ko!”',
    },
  },
  'gp-15': {
    tl: {
      question: 'Sino ang dalawang tauhan mula sa Lumang Tipan na nagpakita kasama si Jesus noong Pagbabagong-anyo?',
      options: ['Abraham at David', 'Moises at Elias', 'Noe at Isaias', 'Josue at Samuel'],
      explanation: 'Nagpakita sina Moises at Elias na nakikipag-usap kay Jesus, kumakatawan sa Kautusan at mga Propeta.',
    },
    ceb: {
      question: 'Kinsa ang duha ka tawo gikan sa Daang Tugon nga mipakita uban ni Jesus sa Pagkausab sa Dagway?',
      options: ['Abraham ug David', 'Moises ug Elias', 'Noe ug Isaias', 'Josue ug Samuel'],
      explanation: 'Mipakita sila si Moises ug Elias nga nakigsulti kang Jesus, nagrepresentar sa Balaod ug sa mga Propeta.',
    },
  },

  // === Parables (pb-01 to pb-12) ===
  'pb-01': {
    tl: {
      question: 'Sa Talinghaga ng Mabuting Samaritano, sinong manlalakbay ang huminto upang tulungan ang sugatang lalaki?',
      options: ['Isang pari', 'Isang Levita', 'Isang Samaritano', 'Isang bantay na Romano'],
      explanation: 'Naawa ang isang Samaritano, tinalian ang kanyang mga sugat, at binayaran ang kanyang pangangalaga sa isang bahay-tuluyan.',
    },
    ceb: {
      question: 'Sa Sambingay sa Maayong Samaritano, kinsa nga magpapanaw ang mihunong aron tabangan ang samdang tawo?',
      options: ['Usa ka pari', 'Usa ka Levita', 'Usa ka Samaritano', 'Usa ka guwardiyang Romano'],
      explanation: 'Naluoy ang usa ka Samaritano, gibugkosan ang iyang mga samad, ug gibayran ang iyang pag-atiman sa balay-abotanan.',
    },
  },
  'pb-02': {
    tl: {
      question: 'Ilang tupa ang iniwan ng pastol upang hanapin ang isang nawawalang tupa?',
      options: ['49', '70', '99', '100'],
      explanation: 'Iniwan niya ang siyamnapu’t siyam sa parang at naghanap hanggang sa matagpuan ang nawala.',
    },
    ceb: {
      question: 'Pila ka karnero ang gibiyaan sa magbalantay aron pangitaon ang usa ka nawalang karnero?',
      options: ['49', '70', '99', '100'],
      explanation: 'Gibiyaan niya ang nubenta’y nueve sa hawan ug nangita hangtod makit-an ang nawala.',
    },
  },
  'pb-03': {
    tl: {
      question: 'Sa Talinghaga ng Manghahasik, aling lupa ang namunga ng sandaan, animnapu, o tatlumpung ulit?',
      options: ['Ang daan', 'Mabatong lupa', 'Sa gitna ng mga tinik', 'Mabuting lupa'],
      explanation: 'Ang binhing nahulog sa mabuting lupa ay kumakatawan sa taong nakikinig at nakauunawa sa salita.',
    },
    ceb: {
      question: 'Sa Sambingay sa Magpupugas, unsang yuta ang namunga og usa ka gatos, kan-uman, o katloan ka pilo?',
      options: ['Ang dalan', 'Batoong yuta', 'Taliwala sa mga tunok', 'Maayong yuta'],
      explanation: 'Ang binhi nga nahulog sa maayong yuta nagrepresentar sa tawo nga mamati ug makasabot sa pulong.',
    },
  },
  'pb-04': {
    tl: {
      question: 'Aling maliit na binhi ang inihambing ni Jesus sa kaharian ng langit na lumalaki bilang malaking puno?',
      options: ['Buto ng igos', 'Buto ng mustasa', 'Butil ng trigo', 'Buto ng sebada'],
      explanation: 'Bagama’t maliit ang buto ng mustasa, paglaki nito ay nagiging puno na dinadapuan ng mga ibon.',
    },
    ceb: {
      question: 'Unsang gamayng liso ang gipakasama ni Jesus sa gingharian sa langit nga motubo ngadto sa dakong kahoy?',
      options: ['Liso sa igos', 'Liso sa mustasa', 'Lugasi sa trigo', 'Liso sa sebada'],
      explanation: 'Bisan gamay ang liso sa mustasa, kon motubo na kini mahimong kahoy nga batogan sa mga langgam.',
    },
  },
  'pb-05': {
    tl: {
      question: 'Sa Talinghaga ng mga Talento, ilang supot ng ginto ang ibinigay sa unang alipin?',
      options: ['Tatlo', 'Lima', 'Pito', 'Sampu'],
      explanation: 'Ipinagkatiwala ng panginoon ang limang supot sa isa, dalawa sa isa pa, at isa sa huli.',
    },
    ceb: {
      question: 'Sa Sambingay sa mga Talento, pila ka supot sa bulawan ang gihatag sa unang sulugoon?',
      options: ['Tulo', 'Lima', 'Pito', 'Napulo'],
      explanation: 'Gisalig sa agalon ang lima ka supot sa usa, duha sa lain, ug usa sa katapusan.',
    },
  },
  'pb-06': {
    tl: {
      question: 'Ano ang isinuot ng ama sa daliri ng nagbalik niyang alibughang anak?',
      options: ['Baryang tanso', 'Singsing na pantatak', 'Selyong bakal', 'Gintong tali'],
      explanation: 'Nagpakuha ang ama ng pinakamagandang balabal, singsing para sa daliri, at sandalyas para sa mga paa.',
    },
    ceb: {
      question: 'Unsa ang gisul-ob sa amahan sa tudlo sa iyang mibalik nga anak nga mausikon?',
      options: ['Sensilyo nga tumbaga', 'Singsing nga pantatak', 'Selyo nga puthaw', 'Bulawang pisi'],
      explanation: 'Gipakuha sa amahan ang labing nindot nga bisti, singsing sa tudlo, ug sandalyas alang sa tiil.',
    },
  },
  'pb-07': {
    tl: {
      question: 'Sa talinghaga ni Jesus, saan itinayo ng matalinong tao ang kanyang bahay upang makatagal sa bagyo?',
      options: ['Siksik na buhangin', 'Matibay na bato', 'Luwad sa ilog', 'Kahoy na tukod'],
      explanation: 'Ang bawat nakikinig sa mga salita ni Jesus at nagsasagawa nito ay tulad ng matalinong nagtayo sa bato.',
    },
    ceb: {
      question: 'Sa sambingay ni Jesus, asa gitukod sa maalamong tawo ang iyang balay aron makabarog sa bagyo?',
      options: ['Pinugos nga balas', 'Lig-ong bato', 'Lapok sa suba', 'Kahoyng poste'],
      explanation: 'Ang matag usa nga mamati sa mga pulong ni Jesus ug motuman niini sama sa maalamong nagtukod sa bato.',
    },
  },
  'pb-08': {
    tl: {
      question: 'Ilang baryang pilak ang pag-aari ng babae bago mawala ang isa sa kanyang bahay?',
      options: ['Lima', 'Pito', 'Sampu', 'Labindalawa'],
      explanation: 'Nagsindi siya ng ilaw, nagwalis nang maigi, at nagdiwang kasama ang mga kapitbahay nang mahanap ang ikasampung barya.',
    },
    ceb: {
      question: 'Pila ka salapi nga pilak ang gipanag-iya sa babaye sa wala pa mawala ang usa sa iyang balay?',
      options: ['Lima', 'Pito', 'Napulo', 'Napulo’g duha'],
      explanation: 'Nagsiga siya og suga, nanilhig og maayo, ug naglipay uban sa mga silingan dihang nakit-an ang ikapulong salapi.',
    },
  },
  'pb-09': {
    tl: {
      question: 'Sa Talinghaga ng Sampung Dalaga, ano ang ekstrang dala ng limang matatalino?',
      options: ['Harina', 'Langis para sa ilawan', 'Tubig', 'Panggatong'],
      explanation: 'Nagdala ng ekstrang langis sa lalagyan ang matatalino upang manatiling may sindi ang kanilang ilawan.',
    },
    ceb: {
      question: 'Sa Sambingay sa Napulo ka Dalaga, unsa ang ekstrang gidala sa lima ka maalamon?',
      options: ['Harina', 'Lana alang sa lampara', 'Tubig', 'Kahoyng sugnod'],
      explanation: 'Nagdala og ekstrang lana ang mga maalamon aron magpabiling nagsiga ang ilang mga lampara.',
    },
  },
  'pb-10': {
    tl: {
      question: 'Ano ang binili ng isang mangangalakal matapos ipagbili ang lahat ng kanyang ari-arian sa Mateo 13?',
      options: ['Gintong korona', 'Perlas na napakahalaga', 'Taniman ng olibo', 'Magandang ubasan'],
      explanation: 'Inihambing ni Jesus ang walang kapantay na halaga ng kaharian ng Diyos sa pagkatagpo ng isang natatanging perlas.',
    },
    ceb: {
      question: 'Unsa ang gipalit sa usa ka negosyante human ibaligya ang tanan niyang kabtangan sa Mateo 13?',
      options: ['Bulawang korona', 'Perlas nga bililhon kaayo', 'Tamnanan sa olibo', 'Nindot nga parasan'],
      explanation: 'Gipakasama ni Jesus ang bililhong kantidad sa gingharian sa Dios sa pagkakaplag sa usa ka talagsaong perlas.',
    },
  },
  'pb-11': {
    tl: {
      question: 'Sa Talinghaga ng Pariseo at Maniningil ng Buwis, ano ang ipinanalangin ng maniningil ng buwis?',
      options: [
        '“Panginoon, gantimpalaan Mo ang pag-aayuno ko.”',
        '“Diyos, mahabag Ka sa akin, na isang makasalanan.”',
        '“Pagpalain Mo nang sampung ulit ang negosyo ko.”',
        '“Gawin Mo akong mas dakila sa aking kapwa.”',
      ],
      explanation: 'Itinuro ni Jesus na ang mapagpakumbabang maniningil ng buwis ang umuwing pinawalang-sala sa harap ng Diyos.',
    },
    ceb: {
      question: 'Sa Sambingay sa Pariseo ug Maniningil og Buhis, unsay giampo sa maniningil og buhis?',
      options: [
        '“Ginoo, gantihi ang akong pagpuasa.”',
        '“Dios, kaloy-i ako nga usa ka makasasala.”',
        '“Panalangini og napulo ka pilo ang akong negosyo.”',
        '“Himoa akong mas labaw sa akong silingan.”',
      ],
      explanation: 'Gitudlo ni Jesus nga ang mapainubsanong maniningil og buhis mipauli nga gipakamatarong atubangan sa Dios.',
    },
  },
  'pb-12': {
    tl: {
      question: 'Sa Talinghaga ng Mayamang Hangal, ano ang planong gibain at palakihin ng mayamang lalaki?',
      options: ['Kanyang mga palasyo', 'Kanyang mga kamalig', 'Kanyang mga barko', 'Pader ng lungsod'],
      explanation: 'Nagbabala si Jesus laban sa pag-iimpok ng kayamanan para sa sarili lamang nang hindi nagiging mayaman sa Diyos.',
    },
    ceb: {
      question: 'Sa Sambingay sa Adunahang Buang-buang, unsay giplano sa adunahan nga gub-on ug padak-on?',
      options: ['Ang iyang mga palasyo', 'Ang iyang mga kamalig', 'Ang iyang mga barko', 'Mga paril sa siyudad'],
      explanation: 'Nagpasidaan si Jesus batok sa pagtigom og bahandi alang lang sa kaugalingon nga dili adunahan sa Dios.',
    },
  },

  // === Miracles (mr-01 to mr-12) ===
  'mr-01': {
    tl: {
      question: 'Saan ginawa ni Jesus ang Kanyang unang nakatalang himala ng paggawa ng alak mula sa tubig?',
      options: ['Nazaret', 'Cana', 'Betania', 'Magdala'],
      explanation: 'Sa isang kasalan sa Cana ng Galilea, ipinakita ni Jesus ang Kanyang kaluwalhatian sa unang tandang ito.',
    },
    ceb: {
      question: 'Diin gihimo ni Jesus ang Iyang unang narekord nga milagro sa paghimo sa tubig nga bino?',
      options: ['Nazaret', 'Cana', 'Betania', 'Magdala'],
      explanation: 'Sa usa ka kasal sa Cana sa Galilea, gipakita ni Jesus ang Iyang himaya pinaagi niining unang ilhanan.',
    },
  },
  'mr-02': {
    tl: {
      question: 'Ilang tinapay at isda ang nagpakain sa limang libong lalaki?',
      options: ['5 tinapay, 2 isda', '7 tinapay, 3 isda', '4 tinapay, 4 isda', '3 tinapay, 5 isda'],
      explanation: 'Nagbahagi ang isang bata ng limang tinapay at dalawang maliit na isda, at labindalawang basket ang natira.',
    },
    ceb: {
      question: 'Pila ka pan ug isda ang nakapakaon sa lima ka libo ka lalaki?',
      options: ['5 ka pan, 2 ka isda', '7 ka pan, 3 ka isda', '4 ka pan, 4 ka isda', '3 ka pan, 5 ka isda'],
      explanation: 'Usa ka bata ang mipaambit og lima ka pan ug duha ka gamayng isda, ug dose ka bukag ang sobra.',
    },
  },
  'mr-03': {
    tl: {
      question: 'Aling alagad ang naglakad sa tubig patungo kay Jesus bago siya nagsimulang lumubog?',
      options: ['Juan', 'Pedro', 'Santiago', 'Andres'],
      explanation: 'Bumaba si Pedro sa bangka, naglakad patungo kay Jesus, ngunit sumigaw nang matakot sa hangin.',
    },
    ceb: {
      question: 'Kinsa nga disipulo ang milakaw sa tubig padulong kang Jesus sa wala pa mosugod pagkaunlod?',
      options: ['Juan', 'Pedro', 'Santiago', 'Andres'],
      explanation: 'Mikanaog si Pedro sa sakayan, milakaw padulong kang Jesus, ug misinggit dihang nahadlok sa hangin.',
    },
  },
  'mr-04': {
    tl: {
      question: 'Ilang araw nang nasa libingan si Lazaro nang siya ay buhayin ni Jesus?',
      options: ['Dalawang araw', 'Tatlong araw', 'Apat na araw', 'Pitong araw'],
      explanation: 'Apat na araw nang nasa libingan si Lazaro bago tumawag si Jesus, “Lazaro, lumabas ka!”',
    },
    ceb: {
      question: 'Pila na ka adlaw si Lazaro sa lubnganan dihang gibanhaw siya ni Jesus?',
      options: ['Duha ka adlaw', 'Tulo ka adlaw', 'Upat ka adlaw', 'Pito ka adlaw'],
      explanation: 'Upat na ka adlaw si Lazaro sa lubnganan sa wala pa motawag si Jesus, “Lazaro, gawas!”',
    },
  },
  'mr-05': {
    tl: {
      question: 'Sa sampung ketongin na pinagaling ni Jesus, ilan ang bumalik upang magpasalamat sa Kanya?',
      options: ['Isa', 'Dalawa', 'Tatlo', 'Lima'],
      explanation: 'Tanging isa—isang Samaritano—ang bumalik, nagpupuri sa Diyos at nagpatirapa sa paanan ni Jesus.',
    },
    ceb: {
      question: 'Sa napulo ka sanlahon nga giayo ni Jesus, pila ang mibalik aron magpasalamat Kaniya?',
      options: ['Usa', 'Duha', 'Tulo', 'Lima'],
      explanation: 'Usa ra—usa ka Samaritano—ang mibalik nga nagdayeg sa Dios ug mihapa sa tiilan ni Jesus.',
    },
  },
  'mr-06': {
    tl: {
      question: 'Sa aling bahagi ng bahay ibinaba ng apat na kaibigan ang paralitiko upang maabot si Jesus?',
      options: ['Bintana sa gilid', 'Tarangkahan ng looban', 'Ang bubong', 'Pintuan sa silong'],
      explanation: 'Binutas nila ang bubong sa itaas ni Jesus at ibinaba ang higaan ng lalaking paralitiko.',
    },
    ceb: {
      question: 'Sa unsang bahin sa balay gipaubos sa upat ka higala ang paralisadong tawo aron makaabot kang Jesus?',
      options: ['Bintana sa kilid', 'Ganghaan sa hawanan', 'Ang atop', 'Pultahan sa silong'],
      explanation: 'Gibangag nila ang atop ibabaw kang Jesus ug gitunton ang higdaanan sa tawo.',
    },
  },
  'mr-07': {
    tl: {
      question: 'Ano ang sinabi ni Jesus upang patigilin ang malakas na bagyo sa Dagat ng Galilea?',
      options: ['“Gumising at magliwanag”', '“Tumahimik! Tumigil ka!”', '“Huwag nang matakot”', '“Sumunod sa hangin”'],
      explanation: 'Nang sawayin ni Jesus ang hangin at alon, biglang tumahimik ito at namangha ang mga alagad.',
    },
    ceb: {
      question: 'Unsay gisulti ni Jesus aron pakalmahon ang kusog nga bagyo sa Dagat sa Galilea?',
      options: ['“Bangon ug sidlak”', '“Hilom! Linaw!”', '“Ayaw na kahadlok”', '“Sunod sa hangin”'],
      explanation: 'Dihang gibadlong ni Jesus ang hangin ug balod, milinaw kini dayon ug nahingangha ang mga disipulo.',
    },
  },
  'mr-08': {
    tl: {
      question: 'Ano ang pangalan ng bulag na pulubi sa Jerico na pinagaling ni Jesus matapos sumigaw ng awa?',
      options: ['Bartimeo', 'Lazaro', 'Zaqueo', 'Malco'],
      explanation: 'Sinabi ni Jesus kay Bartimeo, “Humayo ka, pinagaling ka ng iyong pananampalataya,” at agad siyang nakakita.',
    },
    ceb: {
      question: 'Unsay ngalan sa buta nga makililimos sa Jerico nga giayo ni Jesus human misinggit og kaluoy?',
      options: ['Bartimeo', 'Lazaro', 'Zaqueo', 'Malco'],
      explanation: 'Miingon si Jesus kang Bartimeo, “Lakat, giayo ka sa imong pagtuo,” ug diha-diha nakakita siya.',
    },
  },
  'mr-09': {
    tl: {
      question: 'Ilang isda ang nasa lambat ng mga alagad nang sabihan sila ni Jesus na ihagis sa kanan pagkatapos ng Kanyang pagkabuhay?',
      options: ['77', '100', '153', '200'],
      explanation: 'Kahit may 153 malalaking isda sa loob, hindi napunit ang lambat ng mga alagad.',
    },
    ceb: {
      question: 'Pila ka isda ang sulod sa pukot sa mga disipulo dihang gisugo sila ni Jesus nga itaktak sa tuo human sa pagkabanhaw?',
      options: ['77', '100', '153', '200'],
      explanation: 'Bisan adunay 153 ka dagkong isda sa sulod, wala magisi ang pukot sa mga disipulo.',
    },
  },
  'mr-10': {
    tl: {
      question: 'Saan sinabihan ni Jesus ang lalaking ipinanganak na bulag na hugasan ang putik sa kanyang mga mata?',
      options: ['Ilog Jordan', 'Tipunan ng Siloam', 'Tipunan ng Betesda', 'Dagat ng Galilea'],
      explanation: 'Pumunta ang lalaki, naghugas sa Tipunan ng Siloam, at umuwing nakakakita na.',
    },
    ceb: {
      question: 'Asa gisugo ni Jesus ang tawo nga natawong buta nga manghilam-os sa lapok sa iyang mata?',
      options: ['Suba sa Jordan', 'Linaw sa Siloam', 'Linaw sa Betesda', 'Dagat sa Galilea'],
      explanation: 'Miadto ang tawo, nanghilam-os sa Linaw sa Siloam, ug mipauli nga nakakita na.',
    },
  },
  'mr-11': {
    tl: {
      question: 'Kaninong anak na babae ang binuhay ni Jesus sa pagsasabing, “Talitha koum” (“Ineng, bumangon ka”)?',
      options: ['Cornelio', 'Jairo', 'Nicodemo', 'Ang senturyon'],
      explanation: 'Nagmakaawa si Jairo, isang pinuno ng sinagoga, para sa kanyang labindalawang-taong-gulang na anak at ibinalik ni Jesus ang buhay nito.',
    },
    ceb: {
      question: 'Kang kinsang anak nga babaye ang gibanhaw ni Jesus sa pag-ingon, “Talitha koum” (“Inday, bangon”)?',
      options: ['Cornelio', 'Jairo', 'Nicodemo', 'Ang kapitan'],
      explanation: 'Nagpakiluoy si Jairo, usa ka pangulo sa sinagoga, alang sa iyang dose-anyos nga anak ug giuli ni Jesus ang iyang kinabuhi.',
    },
  },
  'mr-12': {
    tl: {
      question: 'Saan natagpuan ni Pedro ang barya upang bayaran ang buwis sa templo para kay Jesus at sa kanyang sarili?',
      options: ['Sa ilalim ng patag na bato', 'Sa bibig ng isang isda', 'Sa loob ng lambat', 'Sa dalampasigan'],
      explanation: 'Tinagubilinan ni Jesus si Pedro na maghagis ng pamingwit at buksan ang bibig ng unang isdang mahuli.',
    },
    ceb: {
      question: 'Diin nakit-an ni Pedro ang salapi aron ibayad sa buhis sa templo alang kang Jesus ug sa iyang kaugalingon?',
      options: ['Ilalom sa lapad nga bato', 'Sulod sa baba sa isda', 'Sulod sa iyang pukot', 'Sa baybayon'],
      explanation: 'Gisugo ni Jesus si Pedro nga mamingwit ug ablihan ang baba sa unang isda nga madakpan.',
    },
  },

  // === New Testament (nt-01 to nt-15) ===
  'nt-01': {
    tl: {
      question: 'Sino ang Romanong senturyon na naniwala dahil sa pagbisita ni Pedro sa Mga Gawa 10?',
      options: ['Julio', 'Cornelio', 'Claudio', 'Felix'],
      explanation: 'Si Cornelio, isang maka-Diyos na senturyon sa Cesarea, ang naging unang Hentil na nakatalang naniwala sa Mga Gawa.',
    },
    ceb: {
      question: 'Kinsa ang Romanong kapitan nga nakabig pinaagi sa pagduaw ni Pedro sa Mga Buhat 10?',
      options: ['Julio', 'Cornelio', 'Claudio', 'Felix'],
      explanation: 'Si Cornelio, usa ka relihiyosong kapitan sa Cesarea, ang nahimong unang Hentil nga narekord nga nakabig sa Mga Buhat.',
    },
  },
  'nt-02': {
    tl: {
      question: 'Sa daan patungo sa aling lungsod nakaranas si Saulo ng nakasisilaw na liwanag at narinig si Jesus?',
      options: ['Antioquia', 'Corinto', 'Damasco', 'Efeso'],
      explanation: 'Habang papalapit si Saulo sa Damasco, kumislap ang liwanag mula sa langit at binago ang kanyang buhay.',
    },
    ceb: {
      question: 'Sa dalan padulong sa unsang siyudad nasugatan ni Saulo ang makasilaw nga kahayag ug nadungog si Jesus?',
      options: ['Antioquia', 'Corinto', 'Damasco', 'Efeso'],
      explanation: 'Samtang nagkaduol si Saulo sa Damasco, mikidlap ang kahayag gikan sa langit ug nausab ang iyang kinabuhi.',
    },
  },
  'nt-03': {
    tl: {
      question: 'Aling aklat sa Bibliya ang naglilista ng siyam na katangiang tinatawag na “bunga ng Espiritu”?',
      options: ['Roma', 'Galacia', 'Efeso', 'Colosas'],
      explanation: 'Pag-ibig, kagalakan, kapayapaan, pagtitiyaga, kabaitan, kabutihan, katapatan, kahinahunan, at pagpipigil sa sarili.',
    },
    ceb: {
      question: 'Unsang basahon sa Bibliya ang naglista sa siyam ka hiyas nga gitawag og “bunga sa Espiritu”?',
      options: ['Roma', 'Galacia', 'Efeso', 'Colosas'],
      explanation: 'Gugma, kalipay, kalinaw, pagkamapailubon, kalulot, kaayo, pagkamatinud-anon, kaaghop, ug pagpugong sa kaugalingon.',
    },
  },
  'nt-04': {
    tl: {
      question: 'Sino ang sumama kay Pablo sa pag-awit ng mga himno sa hatinggabi sa loob ng bilangguan sa Filipos?',
      options: ['Bernabe', 'Silas', 'Timoteo', 'Tito'],
      explanation: 'Nanalangin at umawit sina Pablo at Silas nang biglang yumanig ang lupa at bumukas ang mga pinto ng bilangguan.',
    },
    ceb: {
      question: 'Kinsa ang kauban ni Pablo sa pagkanta og mga himno sa tungang gabii sulod sa prisohan sa Filipos?',
      options: ['Bernabe', 'Silas', 'Timoteo', 'Tito'],
      explanation: 'Nag-ampo ug nagkanta sila si Pablo ug Silas dihang mikurog ang yuta ug naabli ang mga pultahan sa prisohan.',
    },
  },
  'nt-05': {
    tl: {
      question: 'Sa aling isla naninirahan si Juan nang matanggap niya ang mga pangitaing nakatala sa Pahayag?',
      options: ['Chipre', 'Creta', 'Malta', 'Patmos'],
      explanation: 'Isinulat ni Juan na nasa isla siya ng Patmos dahil sa salita ng Diyos.',
    },
    ceb: {
      question: 'Sa unsang isla nagpuyo si Juan dihang nadawat niya ang mga panan-awon nga nasulat sa Pinadayag?',
      options: ['Chipre', 'Creta', 'Malta', 'Patmos'],
      explanation: 'Gisulat ni Juan nga didto siya sa isla sa Patmos tungod sa pulong sa Dios.',
    },
  },
  'nt-06': {
    tl: {
      question: 'Aling kabanata sa 1 Corinto ang tanyag na tinatawag na “Kabanata ng Pag-ibig”?',
      options: ['Kabanata 12', 'Kabanata 13', 'Kabanata 15', 'Kabanata 16'],
      explanation: '“Kaya’t nananatili ang tatlong ito: pananampalataya, pag-asa at pag-ibig. Ngunit ang pinakadakila sa mga ito ay pag-ibig.”',
    },
    ceb: {
      question: 'Unsang kapitulo sa 1 Corinto ang iladong gitawag og “Kapitulo sa Gugma”?',
      options: ['Kapitulo 12', 'Kapitulo 13', 'Kapitulo 15', 'Kapitulo 16'],
      explanation: '“Ug karon magpabilin kining tulo: pagtuo, paglaum ug gugma. Apan ang labing dako niini mao ang gugma.”',
    },
  },
  'nt-07': {
    tl: {
      question: 'Aling sulat sa Bagong Tipan ang isinulat alang sa tumakas na aliping nagngangalang Onesimo?',
      options: ['Tito', 'Filemon', 'Judas', '2 Juan'],
      explanation: 'Hinimok ni Pablo si Filemon na tanggapin muli si Onesimo “hindi na bilang alipin, kundi bilang minamahal na kapatid.”',
    },
    ceb: {
      question: 'Unsang sulat sa Bag-ong Tugon ang gisulat alang sa milayas nga ulipon nga si Onesimo?',
      options: ['Tito', 'Filemon', 'Judas', '2 Juan'],
      explanation: 'Giawhag ni Pablo si Filemon nga dawaton pag-usab si Onesimo “dili na isip ulipon, kondili isip minahal nga igsoon.”',
    },
  },
  'nt-08': {
    tl: {
      question: 'Aling kapistahan sa Bagong Tipan ang nagtanda ng pagbuhos ng Espiritu Santo sa Mga Gawa 2?',
      options: ['Paskuwa', 'Pentecostes', 'Purim', 'Mga Tabernakulo'],
      explanation: 'Sa araw ng Pentecostes, napuspos ng Espiritu Santo ang mga mananampalataya sa Jerusalem.',
    },
    ceb: {
      question: 'Unsang pista sa Bag-ong Tugon ang nagtimaan sa pagbubo sa Espiritu Santo sa Mga Buhat 2?',
      options: ['Paskuwa', 'Pentecostes', 'Purim', 'Mga Tabernakulo'],
      explanation: 'Sa adlaw sa Pentecostes, napuno sa Espiritu Santo ang mga magtutuo sa Jerusalem.',
    },
  },
  'nt-09': {
    tl: {
      question: 'Sino ang unang Kristiyanong martir na binato matapos tapat na magpatotoo tungkol kay Jesus sa Mga Gawa 7?',
      options: ['Esteban', 'Santiago', 'Felipe', 'Bernabe'],
      explanation: 'Puno ng Espiritu Santo, tumingala si Esteban sa langit at nanalangin ng kapatawaran para sa mga nagparatang sa kanya.',
    },
    ceb: {
      question: 'Kinsa ang unang Kristohanong martir nga gibato human matinud-anong nagsaksi mahitungod kang Jesus sa Mga Buhat 7?',
      options: ['Esteban', 'Santiago', 'Felipe', 'Bernabe'],
      explanation: 'Puno sa Espiritu Santo, mihangad si Esteban sa langit ug nag-ampo og pasaylo alang sa nagpasangil kaniya.',
    },
  },
  'nt-10': {
    tl: {
      question: 'Aling aklat ang nagsasabi sa mga mananampalataya, “Magagawa ko ang lahat ng ito sa pamamagitan Niya na nagbibigay sa akin ng lakas”?',
      options: ['Roma', 'Filipos', 'Hebreo', '1 Pedro'],
      explanation: 'Isinulat ni Pablo ang Filipos 4:13 habang ipinapaliwanag kung paano nagbibigay si Cristo ng kasiyahan sa bawat kalagayan.',
    },
    ceb: {
      question: 'Unsang basahon ang nag-ingon, “Mahimo ko ang tanan pinaagi Kaniya nga naghatag kanako og kusog”?',
      options: ['Roma', 'Filipos', 'Hebreo', '1 Pedro'],
      explanation: 'Gisulat ni Pablo ang Filipos 4:13 samtang nagpasabot kon giunsa paghatag ni Cristo og katagbawan sa matag kahimtang.',
    },
  },
  'nt-11': {
    tl: {
      question: 'Aling sulat ang naglalarawan sa pagsusuot ng “buong baluti ng Diyos” kabilang ang kalasag ng pananampalataya?',
      options: ['Galacia', 'Efeso', 'Colosas', '2 Timoteo'],
      explanation: 'Hinihikayat ni Pablo ang mga mananampalataya na isuot ang katotohanan, katuwiran, kapayapaan, pananampalataya, kaligtasan, at salita ng Diyos.',
    },
    ceb: {
      question: 'Unsang sulat ang naghubit sa pagsul-ob sa “tibuok hinagiban sa Dios” apil ang taming sa pagtuo?',
      options: ['Galacia', 'Efeso', 'Colosas', '2 Timoteo'],
      explanation: 'Giawhag ni Pablo ang mga magtutuo nga isul-ob ang kamatuoran, pagkamatarong, kalinaw, pagtuo, kaluwasan, ug pulong sa Dios.',
    },
  },
  'nt-12': {
    tl: {
      question: 'Aling kabanata sa Hebreo ang madalas tawaging “Bulwagan ng Pananampalataya”?',
      options: ['Hebreo 4', 'Hebreo 8', 'Hebreo 11', 'Hebreo 13'],
      explanation: 'Ipinagdiriwang ng Hebreo 11 ang mga bayani ng pananampalataya mula kina Abel at Noe hanggang kina Abraham, Moises, at Rahab.',
    },
    ceb: {
      question: 'Unsang kapitulo sa Hebreo ang sagad gitawag og “Hawanan sa Pagtuo”?',
      options: ['Hebreo 4', 'Hebreo 8', 'Hebreo 11', 'Hebreo 13'],
      explanation: 'Gisaulog sa Hebreo 11 ang mga bayani sa pagtuo gikan kang Abel ug Noe hangtod kang Abraham, Moises, ug Rahab.',
    },
  },
  'nt-13': {
    tl: {
      question: 'Sino ang babae sa Joppe na kilala sa paggawa ng mga damit at binuhay ni Pedro?',
      options: ['Priscila', 'Lidia', 'Tabita (Dorcas)', 'Febe'],
      explanation: 'Kilala sa paggawa ng mabuti at pagtulong sa mahihirap, binuhay si Tabita (Dorcas) matapos manalangin si Pedro.',
    },
    ceb: {
      question: 'Kinsa ang babaye sa Jope nga ilado sa paghimog mga bisti ug gibanhaw ni Pedro?',
      options: ['Priscila', 'Lidia', 'Tabita (Dorcas)', 'Febe'],
      explanation: 'Ilado sa paghimog maayo ug pagtabang sa kabus, gibanhaw si Tabita (Dorcas) human nag-ampo si Pedro.',
    },
  },
  'nt-14': {
    tl: {
      question: 'Sino ang napili sa palabunutan sa Mga Gawa 1 upang pumalit kay Judas Iscariote sa labindalawang apostol?',
      options: ['Bernabe', 'Matias', 'Justo', 'Silas'],
      explanation: 'Matapos manalangin ng patnubay, nagpalabunutan ang mga mananampalataya at naidagdag si Matias sa labing-isa.',
    },
    ceb: {
      question: 'Kinsa ang napili pinaagi sa ripa sa Mga Buhat 1 aron mopuli kang Judas Iscariote sa dose ka apostoles?',
      options: ['Bernabe', 'Matias', 'Justo', 'Silas'],
      explanation: 'Human nag-ampo alang sa giya, nagripa ang mga magtutuo ug gidugang si Matias sa onse.',
    },
  },
  'nt-15': {
    tl: {
      question: 'Aling negosyante ng telang kulay ube mula sa Tiatira ang unang nakatalang naniwala sa Europa sa Mga Gawa 16?',
      options: ['Lidia', 'Cloe', 'Eunice', 'Loida'],
      explanation: 'Binuksan ng Panginoon ang puso ni Lidia sa Filipos upang tumugon sa mensahe ni Pablo at tinanggap ang kanyang grupo.',
    },
    ceb: {
      question: 'Kinsa nga negosyante og panapton nga ube gikan sa Tiatira ang unang narekord nga nakabig sa Europa sa Mga Buhat 16?',
      options: ['Lidia', 'Cloe', 'Eunice', 'Loida'],
      explanation: 'Giablihan sa Ginoo ang kasingkasing ni Lidia sa Filipos aron modawat sa mensahe ni Pablo ug giabiabi ang iyang grupo.',
    },
  },
};
