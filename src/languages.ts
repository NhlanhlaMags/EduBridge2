// Language Map for 11 official South African languages
export const languages: { 
  [key: string]: { 
    name: string; 
    welcome: string; 
    statusNormal: string; 
    statusWarning: string; 
    statusCritical: string; 
  } 
} = {
  en: {
    name: "English",
    welcome: "Dear Parent",
    statusNormal: "Thank you for informing the school about {student}'s absence. We have recorded it in our system.",
    statusWarning: "Thank you for informing us. We note that {student} has now missed {count} days of school this term. We are monitoring their attendance closely to ensure they don't fall behind.",
    statusCritical: "We acknowledge your message. However, {student} has now missed {count} days. This is an urgent educational concern. A formal school meeting will be scheduled."
  },
  zu: {
    name: "isiZulu",
    welcome: "Mzali Othandekayo",
    statusNormal: "Siyabonga ngokusazisa ngokungabikho kuka-{student} esikoleni. Sikubhalisile lokhu ohlelweni lwethu.",
    statusWarning: "Siyabonga ngokusazisa. Phawula ukuthi u-{student} uselahlekelwe yizinsuku ezingu-{count} kuleli themu. Sizoqapha ukubakhona kwakhe.",
    statusCritical: "Siyawubona umlayezo wakho. Nokho, u-{student} uselahlekelwe yizinsuku ezingu-{count}. Lokhu kuphuthumayo. Kuzohlelwa umhlangano wasesikoleni maduzane."
  },
  xh: {
    name: "isiXhosa",
    welcome: "Mzali Othandekayo",
    statusNormal: "Enkosi ngokusazisa ngokungabikho kuka-{student} esikoleni. Sikubhalisile oku kwisistim yethu.",
    statusWarning: "Enkosi ngokusazisa. Siphawula ukuba u-{student} ngoku uphose iintsuku ezi-{count} kule kota. Sijonga ukubakho kwakhe ukunqanda ukushiyeka.",
    statusCritical: "Siyawuqonda umyalezo wakho. Kodwa, u-{student} uphose iintsuku ezi-{count}. Le yinto engxamisekileyo kakhulu. Kuzocwangciswa intlanganiso yomzali nesikolo."
  },
  st: {
    name: "Sesotho",
    welcome: "Motswadi ya Ratehang",
    statusNormal: "Re leboha ho re tsebisa ka ho se be teng ha {student}. Re ho ngotse sena moralong wa rona.",
    statusWarning: "Re leboha ho re tsebisa. Hlokomela hore {student} o fetilwe ke matsatsi a {count} kotareng ena. Re mofungula ka hloko hore a se ke a sala morao.",
    statusCritical: "Re fumane molaetsa wa gago. Leha ho le jalo, {student} o fetiwe ke matsatsi a {count}. Sena se a tshwenya haholo. Kopano ya semmuso ya sekolo e tla lokiswa."
  },
  tn: {
    name: "Setswana",
    welcome: "Motsadi yo o Rategang",
    statusNormal: "Re a go leboga go re itsise ka go se nne gone ga ga {student}. Re kwadile se mo tsamaisong ya rona.",
    statusWarning: "Re a go leboga go re itsise. Ela tlhoko gore {student} o tlhokile go tla matsatsi a le {count} mo kgatong eno. Re tla mo kganela go sala morago.",
    statusCritical: "Re amogetse molaetsa wa gago. Le fa go ntse jalo, {student} o tlhokile go tla matsatsi a le {count}. Se se tlhobaetsa thata. Re tla go bitsa mo phuthegong ya sekolo."
  },
  af: {
    name: "Afrikaans",
    welcome: "Beste Ouer",
    statusNormal: "Baie dankie dat u die skool in kennis gestel het van {student} se afwesigheid. Ons het dit in ons stelsel aangeteken.",
    statusWarning: "Dankie dat u ons in kennis stel. Ons merk op dat {student} nou al {count} dae skool misgeloop het hierdie kwartaal. Ons monitor hul bywoning fyn om te verseker hulle val nie agter nie.",
    statusCritical: "Ons erken u boodskap. {student} het egter nou al {count} dae gemis. Dit is 'n dringende akademiese bekommernis. 'n Formele skoolvergadering sal geskeduleer word."
  },
  ss: {
    name: "siSwati",
    welcome: "Mzali Lotsandzekako",
    statusNormal: "Siyabonga ngokusatisa ngekungabikhona kwaka-{student}. Sikutse wekugcina eluhlelweni lwetfu.",
    statusWarning: "Siyabonga ngokusatisa. Naka kutsi {student} usaphutselwe ngulamalanga langu-{count} kulelikota. Siyabuka.",
    statusCritical: "Siyawubona umlayeto wakho. Kodvwa, {student} usaphutselwe ngulamalanga langu-{count}. Loku kuyadzabukisa. Kuzohlelwa umhlangano wetfu."
  },
  nso: {
    name: "Sepedi",
    welcome: "Motswadi yo a Rategago",
    statusNormal: "Re a go leboga go re tsebiša ka go se be gona ga {student}. Re fositše taba ye lenaneong la rena.",
    statusWarning: "Re a go leboga go re tsebiša. Hlokomela gore {student} o fositše matsatsi a {count} kotareng ye. Re tlo beila leihlo ka hloko go thibela go šala morago.",
    statusCritical: "Re amogetse molaetša wa gago. Le ge go le bjalo, {student} o fositše matsatsi a {count}. Taba ye e a tshwenya kudu. Kopano ya sekolo ya semmušo e tlo beakanywa."
  },
  ts: {
    name: "Xitsonga",
    welcome: "Mutswari wa Rirhandzu",
    statusNormal: "Ha ku nkensa hi ku hi tivisa ku pfumaleka ka {student}. Hi tsarile leswi eka endlelo ra hina.",
    statusWarning: "Ha ku nkensa hi ku hi tivisa. Xiya leswaku {student} u lahlekeriwe hi masiku ya {count} kuta leri. Hi langutile swinene.",
    statusCritical: "Hi yi vonile hungu ra wena. Kambe, {student} u lahlekeriwe hi masiku ya {count}. Leswi swi fanerile ku lulamisiwa hi xihatla. Ku ta hleriwa nhlangano."
  },
  ve: {
    name: "Tshivenda",
    welcome: "Mubebi a weaho",
    statusNormal: "Ndi a livhuha u ri thalusa nga ha u sa vha hone ha {student}. Ri re na u nwala thuthuheni dzashu.",
    statusWarning: "Ndi a livhuha u ri thalusa. Sedzani uri {student} o xela maduvha a {count} kotara ino. Ri do sedza.",
    statusCritical: "Ri tanganedza mulaedza wanu. Fhedzi, {student} o xela maduvha a {count}. Hezwi zwi a vhilahelisa vhukuma. Ri do vhona muvhigo wa phuthego ya tshikolo."
  },
  nr: {
    name: "isiNdebele",
    welcome: "Mzali Othembekileko",
    statusNormal: "Siyathokoza ngokusazisa ngokungabikho kwaka-{student}. Sikubhalisile lokhu kuhlelo lwethu.",
    statusWarning: "Siyathokoza ngokusazisa. Phawula ukuthi u-{student} uselahlekelwe amalanga angu-{count} kuleli themu. Siyagadela kakhulu.",
    statusCritical: "Siyawubona umlayezo wakho. Nokho, u-{student} uselahlekelwe amalanga angu-{count}. Lokhu kuyarhabula khulu. Kuzohlelwa umhlangano wasesikoleni."
  }
};
