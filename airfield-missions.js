// Catalog rows share the bilingual mission and step format used by the other neighborhoods.
export const AIRFIELD_MISSIONS = [
  ["airfield-dawn-departure", "First flight at dawn", "Första flyget i gryningen", "plane",
    "The plane took off from the lit runway!", "Flygplanet lyfte från den upplysta banan!", "air-takeoff", [
      ["build", "light", "Put a lamp in each open spot by the runway.", "Sätt en lampa på varje ledig plats vid startbanan.", 4, { scene: "air-runway" }],
      ["tap", "light", "Tap each lamp to light the runway.", "Tryck på lamporna för att lysa upp startbanan.", 4, { scene: "air-runway" }],
    ]],
  ["airfield-night-landing", "A landing after dark", "En landning i mörkret", "plane",
    "The plane touched down on the bright runway!", "Flygplanet landade på den upplysta banan!", "air-night-landing", [
      ["tap", "light", "Switch on the runway lights.", "Tänd landningsbanans lampor.", 4, { scene: "night" }],
      ["trace", "plane", "Follow the stars down toward the runway.", "Följ stjärnorna ner mot landningsbanan.", 5, { scene: "sky" }],
    ]],
  ["airfield-cargo-blankets", "Blankets on board", "Filtar ombord", "cargo-plane",
    "The cargo plane flew off with the blankets!", "Lastplanet flög iväg med filtarna!", "air-cargo", [
      ["find", "blanket", "Find the blankets beside the hangar.", "Leta efter filtarna vid hangaren.", 3],
      ["collect", "blanket", "Bring the blankets to the loading area.", "Lägg filtarna vid lastplatsen.", 3, { scene: "air-apron" }],
    ]],
  ["airfield-glider-breeze", "Glider catches the breeze", "Segelplanet fångar vinden", "glider",
    "The glider floated on the breeze!", "Segelplanet svävade i vinden!", "air-glide", [
      ["build", "windsock", "Put the windsocks beside the grass strip.", "Sätt vindstrutarna vid gräsbanan.", 3, { scene: "air-apron" }],
      ["trace", "glider", "Follow the breeze through the sky.", "Följ vinden genom himlen.", 5, { scene: "sky" }],
    ]],
  ["airfield-balloon-picnic", "A picnic up in the air", "Picknick uppe i luften", "hot-air-balloon",
    "The picnic balloon floated up above the airfield!", "Picknickballongen svävade upp över flygfältet!", "air-balloon", [
      ["find", "picnic", "Find the picnic baskets near the balloon.", "Leta efter picknickkorgarna vid ballongen.", 3],
      ["collect", "picnic", "Bring the baskets to the balloon.", "Lägg korgarna vid ballongen.", 3, { scene: "air-apron" }],
    ]],
  ["airfield-passenger-boarding", "All aboard the little plane", "Alla ombord på det lilla flygplanet", "plane",
    "Everyone boarded and the little plane took off!", "Alla gick ombord och det lilla flygplanet lyfte!", "air-board", [
      ["build", "ticket", "Put a ticket in each open circle.", "Lägg en biljett i varje tom cirkel.", 4, { scene: "air-apron" }],
      ["build", "passenger", "Help each passenger find an open seat.", "Hjälp varje passagerare att hitta en ledig plats.", 4, { scene: "air-apron", props: ["cat", "dog", "bunny", "bear"] }],
    ]],
  ["airfield-snowplow", "Clear the snowy runway", "Röj den snöiga startbanan", "truck",
    "The snow-clearing truck left a clear lane!", "Snöröjningens lastbil lämnade en fri bana!", "air-snow", [
      ["uncover", "snow", "Brush the snow off the runway.", "Borsta bort snön från startbanan.", 7, { scene: "air-runway" }],
      ["guide", "truck", "Guide the truck down the cleared lane.", "Led lastbilen längs den fria banan.", 5, { scene: "air-runway" }],
    ]],
  ["airfield-wash-plane", "Wash the muddy plane", "Tvätta det leriga flygplanet", "plane",
    "The clean plane rolled toward the runway!", "Det rena flygplanet rullade mot startbanan!", "air-taxi", [
      ["wash", "sponge", "Rub the mud off the little plane.", "Gnugga bort leran från det lilla flygplanet.", 7],
      ["guide", "plane", "Guide the clean plane toward the runway.", "Led det rena flygplanet mot startbanan.", 5, { scene: "air-runway" }],
    ]],
  ["airfield-propeller", "The little plane’s propeller", "Det lilla flygplanets propeller", "plane",
    "The propeller spun and the plane lifted off!", "Propellern snurrade och flygplanet lyfte!", "air-takeoff", [
      ["build", "blade", "Put the propeller blades in the open spots.", "Sätt propellerbladen på lediga platser.", 4],
      ["turn", "propeller", "Turn the propeller to try it out.", "Snurra på propellern för att prova den.", 3, { scene: "air-hangar" }],
    ]],
  ["airfield-landing-wheels", "Wheels for a gentle landing", "Hjul för en mjuk landning", "plane",
    "The new wheels rolled on the runway!", "De nya hjulen rullade på landningsbanan!", "air-landing", [
      ["build", "wheel", "Put the landing wheels in the open spots.", "Sätt landningshjulen på lediga platser.", 3, { scene: "air-apron" }],
      ["guide", "plane", "Guide the plane down the approach.", "Led flygplanet ner mot landningsbanan.", 5, { scene: "sky" }],
    ]],
  ["airfield-baggage-cart", "Suitcases for the little cart", "Resväskor åt den lilla kärran", "cart",
    "The cart carried the suitcases to the plane!", "Kärran körde väskorna till flygplanet!", "air-bags", [
      ["collect", "luggage", "Bring the suitcases to the baggage cart.", "Lägg resväskorna vid bagagekärran.", 4, { scene: "air-apron" }],
      ["guide", "cart", "Roll the loaded cart over to the plane.", "Rulla den lastade kärran fram till flygplanet.", 5, { scene: "air-runway" }],
    ]],
  ["airfield-helicopter-pad", "A bright pad for Helicopter", "En upplyst platta åt Helikoptern", "helicopter",
    "Helicopter hovered and settled on the pad!", "Helikoptern svävade och landade på plattan!", "air-helipad", [
      ["build", "light", "Put lights around the landing pad.", "Sätt lampor runt landningsplattan.", 4, { scene: "air-pad" }],
      ["trace", "helicopter", "Follow the markers down to the pad.", "Följ markeringarna ner till plattan.", 5, { scene: "sky" }],
    ]],
  ["airfield-windsock", "A new windsock for the tower", "En ny vindstrut åt tornet", "dog",
    "The windsock stretched out in the breeze!", "Vindstruten sträckte ut sig i vinden!", "air-windsock", [
      ["build", "windsock", "Put a windsock on the open stand.", "Sätt en vindstrut på det lediga stativet.", 1, { scene: "air-apron" }],
      ["trace", "wind", "Follow the breeze past the tower.", "Följ vinden förbi tornet.", 5, { scene: "sky" }],
    ]],
  ["airfield-parking-cones", "An open space for the trainer", "En ledig plats åt övningsplanet", "plane",
    "The trainer rolled into its marked space!", "Övningsplanet rullade in på sin markerade plats!", "air-taxi", [
      ["build", "cone", "Put the cones around the open parking spot.", "Ställ konerna runt den lediga platsen.", 4, { scene: "air-apron" }],
      ["guide", "plane", "Guide the trainer to its parking spot.", "Led övningsplanet till parkeringsplatsen.", 5, { scene: "air-runway" }],
    ]],
  ["airfield-hangar-door", "Open the hangar", "Öppna hangaren", "plane",
    "The hangar door lifted and the plane rolled out!", "Hangardörren åkte upp och flygplanet rullade ut!", "air-hangar", [
      ["collect", "parcel", "Clear the boxes from the hangar door.", "Flytta lådorna från hangardörren.", 3, { scene: "air-hangar" }],
      ["tap", "button", "Tap the big button to open the hangar.", "Tryck på den stora knappen för att öppna hangaren.", 1, { scene: "air-hangar" }],
    ]],
  ["airfield-airshow-streamers", "Streamers at the airshow", "Band på flyguppvisningen", "glider",
    "The glider drew a ribbon across the sky!", "Segelplanet drog ett band över himlen!", "air-show", [
      ["decorate", "ribbon", "Add ribbons at the airshow stand.", "Sätt upp band vid flyguppvisningen.", 4, { scene: "air-apron" }],
      ["trace", "glider", "Draw a broad curve through the sky.", "Dra en stor båge genom himlen.", 5, { scene: "sky" }],
    ]],
  ["airfield-runway-repair", "Patch the bumpy runway", "Laga den gropiga startbanan", "buggy",
    "The little buggy rolled over the smooth runway!", "Den lilla buggyn rullade över den jämna banan!", "air-taxi", [
      ["fill", "cement", "Hold to fill the runway repair tubs.", "Håll inne för att fylla baljorna med lagningsbruk.", 3, { scene: "air-runway" }],
      ["build", "tile", "Cover the open gaps in the runway.", "Täck de öppna hålen i startbanan.", 4, { scene: "air-runway" }],
    ]],
  ["airfield-robin-meadow", "Robins by the meadow", "Rödhakar vid ängen", "robin",
    "The robins flew back together over the meadow!", "Rödhakarna flög tillbaka tillsammans över ängen!", "air-birds", [
      ["find", "robin", "Look for the robins near the airfield fence.", "Leta efter rödhakarna vid flygfältets staket.", 3, { scene: "fence" }],
      ["trace", "robin", "Lead Robin toward the meadow.", "Led Rödhaken mot ängen.", 5, { scene: "sky" }],
    ]],
  ["airfield-pilot-photo", "A photo for the flight crew", "Ett foto åt flygbesättningen", "cat",
    "The whole flight crew is in the photo!", "Hela flygbesättningen är med på fotot!", "photo", [
      ["build", "passenger", "Help each friend find a spot for the picture.", "Hjälp varje vän att hitta en plats för fotot.", 4, { scene: "photo", props: ["cat", "dog", "bunny", "bear"] }],
      ["tap", "camera", "Tap the camera to take the picture.", "Tryck på kameran för att ta bilden.", 1, { scene: "photo" }],
    ]],
  ["airfield-seaplane-inlet", "A landing on the water", "En landning på vattnet", "seaplane",
    "The seaplane splashed down between the buoys!", "Sjöflygplanet landade med ett plask mellan bojarna!", "air-water", [
      ["build", "buoy", "Place buoys along the water landing lane.", "Lägg bojar längs landningsstråket på vattnet.", 4, { scene: "water" }],
      ["guide", "seaplane", "Guide the seaplane down toward the inlet.", "Led sjöflygplanet ner mot viken.", 5, { scene: "sky" }],
    ]],
];
