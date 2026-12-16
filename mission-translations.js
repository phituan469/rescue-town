import { ADDITIONAL_MISSIONS } from "./additional-missions.js";
// Keep mission IDs stable so language changes preserve all saved assignments.
export const SWEDISH_MISSIONS = {
  ...Object.fromEntries(
    ADDITIONAL_MISSIONS.map((mission) => [
      mission.id,
      [mission.svTitle, mission.steps[0].sv, mission.svEnding],
    ]),
  ),
  "kitten-tree": [
    "Kattungen i trädet",
    "Sätt ihop stegens delar.",
    "Kattungen är tryggt nere!",
  ],
  "duckling-home": [
    "Ankungarna kommer hem",
    "Led ankungen till sin familj.",
    "Ankfamiljen är tillsammans igen!",
  ],
  "puppy-gate": [
    "Valpens lilla grind",
    "Para ihop varje nyckel med låset i samma färg.",
    "Valpen kan komma ut och leka!",
  ],
  "bunny-island": [
    "Kaninen på ön",
    "Bygg en bro åt kaninen.",
    "Kaninen kan skutta hem!",
  ],
  "hedgehog-leaves": [
    "Vem gömmer sig i löven?",
    "Borsta bort löven med fingret.",
    "Hej, lilla igelkott!",
  ],
  "picnic-grill": [
    "En rökig picknick",
    "För slangen över de rökiga fläckarna.",
    "Nu kan picknicken fortsätta!",
  ],
  "muddy-engine": [
    "En lerig brandbil",
    "Gnugga bort alla leriga fläckar.",
    "Brandbilen är skinande ren!",
  ],
  "rooftop-teddy": [
    "Nallen på taket",
    "Bygg en stege för att nå nallen.",
    "Nallen är tillbaka för en kram!",
  ],
  "station-branches": [
    "Röj vid brandstationen",
    "Lägg de nedfallna grenarna i släpet.",
    "Räddningslaget kan köra ut!",
  ],
  "water-tank": [
    "Fyll vattentanken",
    "Koppla ihop slangändarna med samma färg.",
    "Tanken är full. Plask!",
  ],
  "bridge-repair": [
    "Den vingliga bron",
    "Sätt plankorna på plats i bron.",
    "Alla kan gå över bron!",
  ],
  "pothole-fix": [
    "En gropig liten väg",
    "Fyll varje hål i vägen.",
    "Nu blir det en mjuk åktur genom staden!",
  ],
  "playground-steps": [
    "Trappsteg till rutschkanan",
    "Lägg trappstegen på rätt plats.",
    "Dags att åka rutschkana!",
  ],
  "crane-blocks": [
    "Den flitiga lyftkranen",
    "Lyft varje kloss till byggplatsen.",
    "Titta på ditt nya hus!",
  ],
  "stream-channel": [
    "Låt bäcken rinna",
    "Borsta bort stenarna ur bäcken.",
    "Vattnet rinner igen!",
  ],
  "puppy-bath": [
    "Valpens bubbelbad",
    "Tvätta bort leran med fingret.",
    "En ren valp vill ha en kram!",
  ],
  "pony-brush": [
    "Den lurviga ponnyn",
    "Borsta bort tovorna ur ponnyns päls.",
    "Ponnyn mår jättebra!",
  ],
  "bunny-lunch": [
    "Lunch till Kaninen",
    "Ge morötterna till Kaninen.",
    "Knaprigt och gott. Tack!",
  ],
  "bear-bedtime": [
    "En mysig säng åt Björnen",
    "Ge Björnen en kudde, en filt och en nalle.",
    "Björnen har det varmt och mysigt!",
  ],
  "dino-bandage": [
    "Dinosauriens onda fot",
    "Sätt de färgglada plåstren på de onda ställena.",
    "Dinosaurien mår bättre!",
  ],
  "tow-car": [
    "Hjälp åt den lilla bilen",
    "Följ vägen och ta bilen hem.",
    "Den lilla bilen är hemma!",
  ],
  "bus-wheels": [
    "Hjul till bussen",
    "Sätt tillbaka hjulen på bussen.",
    "Bussen är redo. Tut tut!",
  ],
  "parcel-van": [
    "Viktiga paket",
    "Para ihop paketen med dörrarna i samma färg.",
    "Varje paket har kommit fram!",
  ],
  "railway-clear": [
    "Röj vid järnvägen",
    "Flytta stenarna till vagnen.",
    "Här kommer tåget!",
  ],
  "boat-dock": [
    "En båt kommer hem",
    "Styr båten mellan bojarna.",
    "Tryggt tillbaka vid den lilla bryggan!",
  ],
  "swing-seats": [
    "Laga de små gungorna",
    "Häng sitsarna i gungställningarna.",
    "Gungorna är redo för lek!",
  ],
  "leafy-slide": [
    "Löv på rutschkanan",
    "Sopa bort löven från rutschkanan.",
    "Jippi! Rutschkanan är fri!",
  ],
  "lost-balloons": [
    "Ballonger i träden",
    "Lägg ballongerna i picknickkorgen.",
    "Ballongerna är tillbaka!",
  ],
  "seesaw-build": [
    "En gungbräda åt vännerna",
    "Sätt ihop gungbrädans delar.",
    "Upp och ner med en vän!",
  ],
  "picnic-find": [
    "Den försvunna picknicken",
    "Hitta picknicksakerna som gömmer sig i buskarna.",
    "Nu blir det picknick!",
  ],
  "harbor-clean": [
    "En glad liten hamn",
    "Lägg skräpet som flyter i återvinningsbåten.",
    "Hamnen är fin och ren!",
  ],
  "turtle-sea": [
    "Sköldpaddans havsäventyr",
    "Följ snäckorna till vattnet.",
    "Sköldpaddan har nått havet!",
  ],
  "boat-crates": [
    "Lasta den lilla båten",
    "Para ihop lådorna med båtens platser i samma färg.",
    "Redo att segla med lasten!",
  ],
  "lighthouse-lights": [
    "Tänd fyren",
    "Sätt lamporna i hållarna med samma färg.",
    "Fyren lyser!",
  ],
  "seal-family": [
    "Var är sälungarna?",
    "Hitta de små sälarna bakom stenarna.",
    "Sälarna är tillsammans igen!",
  ],
  "chicks-coop": [
    "Kycklingarna till hönshuset",
    "Led den lilla kycklingen hem till hönshuset.",
    "Pip pip! Alla är hemma!",
  ],
  "rolling-apples": [
    "Äpplen överallt",
    "Lägg äpplena i korgen.",
    "En korg full av saftiga äpplen!",
  ],
  "farm-fence": [
    "Laga gårdens staket",
    "Sätt de saknade delarna på plats i staketet.",
    "En trygg hage åt ponnyn!",
  ],
  "tractor-hay": [
    "Hö till de hungriga djuren",
    "Ge varje höknippe till ponnyn.",
    "Mums mums. Glada djur!",
  ],
  "barn-hide": [
    "Kurragömma vid ladan",
    "Hitta de små djuren som gömmer sig vid ladan.",
    "Du hittade alla vännerna på gården!",
  ],
  "snow-path": [
    "En snöig liten stig",
    "Sopa bort snön från stigen.",
    "Stigen är redo för små fötter!",
  ],
  "windy-hats": [
    "Mössor i blåsten",
    "Para ihop varje mössa med kappan i samma färg.",
    "Alla har det varmt om huvudet igen!",
  ],
  "puddle-drain": [
    "En alldeles för stor pöl",
    "Rensa bort löven från avloppet.",
    "Plask plask. Pölen blir mindre!",
  ],
  "rain-shelter": [
    "Håll vännerna torra",
    "Sätt ett paraply över varje liten vän.",
    "Alla har det varmt och torrt!",
  ],
  "windmill-fix": [
    "Den sömniga väderkvarnen",
    "Sätt tillbaka vingarna på väderkvarnen.",
    "Runt, runt snurrar den!",
  ],
  "birthday-cake": [
    "En tårta åt staden",
    "Dekorera tårtan med de färgglada bären.",
    "En fin födelsedagstårta!",
  ],
  "band-instruments": [
    "Stadens lilla orkester",
    "Ge varje musiker instrumentet i samma färg.",
    "Lyssna på din glada lilla orkester!",
  ],
  "parade-float": [
    "Bygg paradvagnen",
    "Sätt dekorationerna på paradvagnen.",
    "Din vagn är redo för paraden!",
  ],
  "party-invites": [
    "Du är bjuden!",
    "Para ihop inbjudningarna med husen i samma färg.",
    "Alla dina vänner kommer!",
  ],
  "town-party": [
    "En fest för alla",
    "Sätt upp ballongerna runt torget.",
    "Hurra för vår lilla hjälpreda!",
  ],
};
