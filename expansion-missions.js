// Keep the English and Swedish copy beside the actions it describes.
// Each action lists its control, prop, prompts, count, and optional scene.
export const EXPANSION_MISSIONS = {
  animals: [
    ["bat-moon-trail", "Bat’s moonlit trail", "Fladdermusens månstig", "bat",
      "Bat has found the way through the night!", "Fladdermusen hittade vägen genom natten!", "soar", [
        ["tap", "star", "Light the stars along Bat’s route.", "Tänd stjärnorna längs Fladdermusens väg.", 4, { scene: "night" }],
        ["trace", "bat", "Follow the stars through the sky.", "Följ stjärnorna genom himlen.", 5, { scene: "sky" }],
      ]],
    ["fox-leaf-trail", "Fox’s hidden trail", "Rävens gömda stig", "fox",
      "Fox can walk the trail again!", "Räven kan gå längs stigen igen!", "walk", [
        ["uncover", "leaf", "Brush the leaves off the trail.", "Borsta bort löven från stigen.", 7, { scene: "road" }],
        ["guide", "fox", "Guide Fox along the clear trail.", "Led Räven längs den fria stigen.", 5, { scene: "road" }],
      ]],
    ["turtle-lettuce", "Lettuce for Turtle", "Sallad åt Sköldpaddan", "turtle",
      "Turtle has a crunchy snack!", "Sköldpaddan har fått ett krispigt mellanmål!", "eat", [
        ["find", "leaf", "Look behind the bushes for the lettuce.", "Leta efter salladen bakom buskarna.", 3],
        ["feed", "leaf", "Bring the lettuce to Turtle.", "Ge salladen till Sköldpaddan.", 3],
      ]],
    ["chick-meadow-friends", "Chick’s meadow friends", "Kycklingens vänner på ängen", "chick",
      "The chicks are together again!", "Kycklingarna är tillsammans igen!", "reunite", [
        ["find", "chick", "Look for the chicks behind the bushes.", "Leta efter kycklingarna bakom buskarna.", 3],
        ["guide", "chick", "Lead Chick back to the others.", "Led Kycklingen tillbaka till de andra.", 5],
      ]],
    ["otter-stone-hops", "Otter’s stepping stones", "Utterns trampstenar", "otter",
      "Otter made it across the stream!", "Uttern kom över bäcken!", "cross", [
        ["build", "stone", "Put stepping stones in the stream.", "Lägg trampstenar i bäcken.", 4, { scene: "pond" }],
        ["guide", "otter", "Help Otter cross the stream.", "Hjälp Uttern över bäcken.", 5, { scene: "pond" }],
      ]],
  ],
  fire: [
    ["station-leaf-sweep", "Leaves at the station", "Löv vid brandstationen", "firetruck",
      "The fire engine can roll out!", "Brandbilen kan köra ut!", "drive", [
        ["uncover", "leaf", "Sweep the wet leaves off the driveway.", "Sopa bort de blöta löven från uppfarten.", 7, { scene: "road" }],
        ["guide", "firetruck", "Guide the fire engine out of the station.", "Led brandbilen ut från stationen.", 5, { scene: "road" }],
      ]],
    ["station-lanterns", "Lanterns for the rescue crew", "Lyktor åt räddningslaget", "firetruck",
      "The lights show the crew the way!", "Lyktorna visar räddningslaget vägen!", "drive", [
        ["tap", "light", "Light each lantern along the driveway.", "Tänd lyktorna längs uppfarten.", 4, { scene: "night" }],
        ["guide", "firetruck", "Guide the crew along the lit path.", "Led räddningslaget längs den upplysta vägen.", 5, { scene: "road" }],
      ]],
    ["station-practice-ladder", "The little practice ladder", "Den lilla övningsstegen", "bear",
      "Bear made it down the practice ladder!", "Nallen kom ner för övningsstegen!", "climb", [
        ["build", "ladder", "Put the rungs on the practice ladder.", "Sätt stegpinnarna på övningsstegen.", 4],
      ]],
    ["station-bottle-refill", "A drink for the rescue crew", "Vatten åt räddningslaget", "dog",
      "The rescue crew has water for its break!", "Räddningslaget har vatten till pausen!", "fill", [
        ["fill", "water", "Hold to fill the water bottles.", "Håll inne för att fylla vattenflaskorna.", 3],
        ["collect", "bottle", "Bring the bottles to the crew’s basket.", "Lägg flaskorna i räddningslagets korg.", 3],
      ]],
    ["station-boot-rinse", "Clean boots for the crew", "Rena stövlar åt räddningslaget", "dog",
      "The boots are clean and ready!", "Stövlarna är rena och redo!", "hop", [
        ["wash", "sponge", "Rub away the mud by the boot mat.", "Gnugga bort leran vid stövelmattan.", 7, { scene: "footprints" }],
        ["build", "boot", "Put the clean boots on the mat.", "Lägg de rena stövlarna på mattan.", 4, { scene: "footprints" }],
      ]],
  ],
  build: [
    ["garden-footbridge", "A bridge to the garden", "En bro till trädgården", "bear",
      "Bear can reach the garden!", "Nallen kan komma till trädgården!", "cross", [
        ["build", "plank", "Lay the planks across the stream.", "Lägg brädorna över bäcken.", 4],
        ["guide", "bear", "Guide Bear across the bridge.", "Led Nallen över bron.", 5, { scene: "pond" }],
      ]],
    ["builder-cart-ramp", "A ramp for the builders’ cart", "En ramp åt byggarnas kärra", "buggy",
      "The buggy can roll up the ramp!", "Buggyn kan rulla upp för rampen!", "drive", [
        ["build", "plank", "Put the boards in the ramp.", "Sätt brädorna på rampen.", 4, { scene: "ramp" }],
        ["guide", "buggy", "Roll the buggy up the ramp.", "Rulla upp buggyn för rampen.", 5, { scene: "ramp" }],
      ]],
    ["yard-bright-signs", "Signs for the builders", "Skyltar åt byggarna", "truck",
      "The signs show the truck the way!", "Skyltarna visar lastbilen vägen!", "drive", [
        ["rotate", "sign", "Tap to turn the signs toward the road.", "Tryck så att skyltarna pekar mot vägen.", 3, { scene: "road" }],
        ["guide", "truck", "Guide the truck along the marked road.", "Led lastbilen längs den skyltade vägen.", 5, { scene: "road" }],
      ]],
    ["yard-block-delivery", "Blocks for the builders", "Klossar åt byggarna", "crane",
      "The crane has stacked the blocks!", "Kranen har staplat klossarna!", "build", [
        ["find", "block", "Find the blocks beside the yard.", "Leta efter klossarna vid byggplatsen.", 3],
        ["collect", "block", "Deliver the blocks to the building platform.", "Lägg klossarna på byggplattformen.", 3, { scene: "building" }],
      ]],
    ["yard-windmill-repair", "Fix the builders’ windmill", "Laga byggarnas väderkvarn", "dog",
      "The windmill sails are spinning!", "Väderkvarnens vingar snurrar!", "spin", [
        ["build", "blade", "Put the sails on the windmill.", "Sätt vingarna på väderkvarnen.", 4],
        ["turn", "wheel", "Turn the wheel to try the windmill.", "Snurra på hjulet för att prova kvarnen.", 3],
      ]],
  ],
  care: [
    ["bear-water-break", "Water for Bear", "Vatten åt Nallen", "bear",
      "Bear has water for the break!", "Nallen har vatten till pausen!", "fill", [
        ["fill", "water", "Hold to fill the little pitchers.", "Håll inne för att fylla de små kannorna.", 3],
        ["collect", "cup", "Bring the cups to the tray.", "Lägg muggarna på brickan.", 3],
      ]],
    ["frog-muddy-toes", "Frog’s muddy toes", "Grodans leriga tår", "frog",
      "Clean toes for one big hop!", "Rena tår och ett stort hopp!", "hop", [
        ["wash", "sponge", "Rub away the mud from Frog.", "Gnugga bort leran från Grodan.", 7],
        ["tap", "sparkle", "Tap the clean spots to help Frog get ready.", "Tryck på de rena fläckarna så blir Grodan redo.", 4],
      ]],
    ["teddy-pillow", "A soft bed for Teddy", "En mjuk säng åt Nallen", "teddy",
      "Teddy is tucked in and cozy!", "Nallen ligger nerbäddad och har det mysigt!", "sleep", [
        ["decorate", "pillow", "Put the cushions by Teddy’s bed.", "Lägg kuddarna vid Nallens säng.", 3, { scene: "bed" }],
        ["decorate", "blanket", "Tuck the blanket around Teddy.", "Bädda om Nallen med filten.", 1, { scene: "bed" }],
      ]],
    ["puppy-apple-snack", "An apple snack for Puppy", "Äppelbitar åt Valpen", "dog",
      "Puppy enjoyed the snack!", "Valpen tyckte om sitt mellanmål!", "eat", [
        ["find", "apple", "Look behind the bushes for the apples.", "Leta efter äpplena bakom buskarna.", 3],
        ["feed", "apple", "Bring the apples to Puppy.", "Ge äpplena till Valpen.", 3],
      ]],
    ["teddy-bandages", "Bandages for Teddy", "Plåster åt Nallen", "teddy",
      "Teddy feels ready to play again!", "Nallen är redo att leka igen!", "hop", [
        ["wash", "sponge", "Clean the muddy spots.", "Tvätta bort lerfläckarna.", 7],
        ["build", "bandage", "Put a bandage on each sore spot.", "Sätt ett plåster på varje ömt ställe.", 4],
      ]],
  ],
  transport: [
    ["train-station-lamps", "Light the train platform", "Tänd stationens lampor", "train",
      "The train can leave the lit station!", "Tåget kan lämna den upplysta stationen!", "drive", [
        ["tap", "light", "Turn on the platform lights.", "Tänd lamporna på perrongen.", 4, { scene: "train" }],
        ["guide", "train", "Guide the train out of the station.", "Led tåget ut från stationen.", 5, { scene: "road" }],
      ]],
    ["bus-stop-passengers", "Everyone aboard the bus", "Alla ombord på bussen", "bus",
      "The passengers are on their way!", "Passagerarna är på väg!", "board", [
        ["build", "passenger", "Help each friend find an open seat.", "Hjälp varje vän att hitta en ledig plats.", 4],
        ["guide", "bus", "Guide the bus along the road.", "Led bussen längs vägen.", 5, { scene: "road" }],
      ]],
    ["bicycle-wash-lane", "Wash the little bike", "Tvätta den lilla cykeln", "bicycle",
      "The clean bike is ready to roll!", "Den rena cykeln är redo att rulla!", "drive", [
        ["wash", "sponge", "Rub the mud off the bike.", "Gnugga bort leran från cykeln.", 7],
        ["guide", "bicycle", "Guide the bike along the lane.", "Led cykeln längs cykelvägen.", 5, { scene: "road" }],
      ]],
    ["buggy-clear-lane", "Clear the buggy’s lane", "Röj vägen åt buggyn", "buggy",
      "The buggy’s lane is clear!", "Buggyns väg är fri!", "drive", [
        ["collect", "stone", "Move the loose stones into the basket.", "Lägg de lösa stenarna i korgen.", 4],
        ["guide", "buggy", "Guide the buggy down the clear lane.", "Led buggyn längs den fria vägen.", 5, { scene: "road" }],
      ]],
    ["helicopter-supply-flight", "Helicopter’s supply flight", "Helikopterns hjälpflygning", "helicopter",
      "The helicopter has reached the landing pad!", "Helikoptern har nått landningsplattan!", "land", [
        ["collect", "parcel", "Bring the supplies to the loading area.", "Lägg paketen vid lastplatsen.", 3],
        ["trace", "helicopter", "Follow the lights to the landing pad.", "Följ lamporna till landningsplattan.", 5, { scene: "sky" }],
      ]],
  ],
  park: [
    ["park-teddy-picnic", "Teddy’s missing picnic", "Nallens försvunna picknick", "teddy",
      "The picnic friends are together again!", "Picknickvännerna är tillsammans igen!", "reunite", [
        ["find", "picnic", "Find the picnic baskets behind the bushes.", "Leta efter picknickkorgarna bakom buskarna.", 3],
        ["guide", "teddy", "Lead Teddy back to the picnic.", "Led Nallen tillbaka till picknicken.", 5],
      ]],
    ["park-kite-bows", "Bows for the park kite", "Rosetter åt parkens drake", "cat",
      "The kite is in the sky!", "Draken flyger på himlen!", "soar", [
        ["decorate", "bow", "Add bows to the kite’s tail.", "Sätt rosetter på drakens svans.", 4, { scene: "kite" }],
        ["trace", "kite", "Follow the breeze with the kite.", "Följ vinden med draken.", 5, { scene: "sky" }],
      ]],
    ["park-balloon-lift", "A toss of balloons", "Ballonger i parken", "duck",
      "The balloons dance above the park!", "Ballongerna dansar ovanför parken!", "float", [
        ["find", "balloon", "Find the balloons behind the bushes.", "Leta efter ballongerna bakom buskarna.", 3],
        ["decorate", "balloon", "Put the balloons around the picnic spot.", "Sätt ballongerna runt picknickplatsen.", 4],
      ]],
    ["park-play-tunnel", "Light the play tunnel", "Tänd lektunneln", "bunny",
      "Bunny can hop through the bright tunnel!", "Kaninen kan hoppa genom den ljusa tunneln!", "walk", [
        ["tap", "light", "Tap each light in the tunnel.", "Tryck på lamporna i tunneln.", 4, { scene: "tunnel" }],
        ["guide", "bunny", "Guide Bunny through the tunnel.", "Led Kaninen genom tunneln.", 5, { scene: "tunnel" }],
      ]],
    ["park-swing-cleanup", "A clean swing for Cat", "En ren gunga åt Katten", "cat",
      "Cat can swing again!", "Katten kan gunga igen!", "swing", [
        ["uncover", "leaf", "Brush the leaves away from the swings.", "Borsta bort löven från gungorna.", 7],
        ["build", "seat", "Put the seats in their open spots.", "Sätt sitsarna på lediga platser.", 4, { scene: "swings" }],
      ]],
  ],
  harbor: [
    ["harbor-boat-wash", "Wash the little ferry", "Tvätta den lilla färjan", "boat",
      "The clean ferry can sail again!", "Den rena färjan kan segla igen!", "sail", [
        ["wash", "sponge", "Rub the dirt off the ferry.", "Gnugga bort smutsen från färjan.", 7],
        ["guide", "boat", "Guide the ferry away from the dock.", "Led färjan ut från kajen.", 5, { scene: "water" }],
      ]],
    ["harbor-rescue-seal", "Seal’s way out of the cove", "Sälens väg ut ur viken", "seal",
      "Seal can swim out of the cove!", "Sälen kan simma ut ur viken!", "swim", [
        ["collect", "branch", "Move the floating sticks into the basket.", "Lägg pinnarna som flyter i korgen.", 4],
        ["guide", "seal", "Guide Seal through the clear water.", "Led Sälen genom det fria vattnet.", 5, { scene: "water" }],
      ]],
    ["harbor-pier-planks", "Mend the little pier", "Laga den lilla bryggan", "crab",
      "Crab made it across the repaired pier!", "Krabban kom över den lagade bryggan!", "cross", [
        ["build", "plank", "Lay boards in the gaps on the pier.", "Lägg brädor i luckorna på bryggan.", 4],
        ["guide", "crab", "Guide Crab across the pier.", "Led Krabban över bryggan.", 5],
      ]],
    ["harbor-shell-gifts", "Shells for Octopus", "Snäckor åt Bläckfisken", "octopus",
      "Octopus has new shells to show!", "Bläckfisken har nya snäckor att visa!", "wave", [
        ["find", "shell", "Look behind the rocks for the shells.", "Leta efter snäckorna bakom stenarna.", 3],
        ["decorate", "shell", "Put the shells beside Octopus.", "Lägg snäckorna bredvid Bläckfisken.", 3, { scene: "underwater" }],
      ]],
    ["harbor-buoy-route", "Buoys for the harbor route", "Bojar till hamnleden", "boat",
      "The boat can follow the buoys home!", "Båten kan följa bojarna hem!", "sail", [
        ["build", "buoy", "Place a buoy in each open spot.", "Lägg en boj på varje ledig plats.", 4, { scene: "water" }],
        ["guide", "boat", "Guide the boat along the water route.", "Led båten längs vattenleden.", 5, { scene: "water" }],
      ]],
  ],
  farm: [
    ["farm-apple-crates", "Apples for the farm stand", "Äpplen till gårdsståndet", "cart",
      "The apple cart is on its way!", "Äppelkärran är på väg!", "drive", [
        ["collect", "apple", "Gather the apples in the basket.", "Samla äpplena i korgen.", 4],
        ["guide", "cart", "Roll the cart to the farm stand.", "Rulla kärran till gårdsståndet.", 5, { scene: "road" }],
      ]],
    ["farm-sheep-gate", "Open the gate for Sheep", "Öppna grinden åt Fåret", "sheep",
      "Sheep is back with the flock!", "Fåret är tillbaka hos flocken!", "reunite", [
        ["tap", "gate", "Tap to open the paddock gates.", "Tryck för att öppna grindarna till hagen.", 4, { scene: "fields" }],
        ["guide", "sheep", "Guide Sheep back to the flock.", "Led Fåret tillbaka till flocken.", 5],
      ]],
    ["farm-carrot-patch", "Pick carrots for Rabbit", "Plocka morötter åt Kaninen", "bunny",
      "Rabbit has a crunchy carrot snack!", "Kaninen har fått knapriga morötter!", "eat", [
        ["find", "carrot", "Find the carrots in the garden.", "Leta efter morötterna i trädgården.", 3, { scene: "garden" }],
        ["feed", "carrot", "Bring the carrots to Rabbit.", "Ge morötterna till Kaninen.", 3],
      ]],
    ["farm-barn-roof", "Finish the little barn roof", "Gör klart det lilla ladugårdstaket", "pony",
      "The barn has a new roof to keep it dry!", "Ladugården har ett nytt tak som håller den torr!", "shelter", [
        ["build", "tile", "Put roof tiles in the open spots.", "Lägg takpannor på lediga platser.", 4, { scene: "roof" }],
        ["decorate", "star", "Add the little stars above the barn door.", "Sätt de små stjärnorna ovanför ladugårdsdörren.", 4],
      ]],
    ["farm-bee-garden", "A flower garden for Bee", "En blomsterträdgård åt Biet", "bee",
      "The flowers are blooming for Bee!", "Blommorna blommar för Biet!", "grow", [
        ["build", "seed", "Put a seed in each open patch.", "Lägg ett frö i varje ledig jordplätt.", 4, { scene: "garden" }],
        ["trace", "water", "Water the flowers along the path.", "Vattna blommorna längs stigen.", 5, { scene: "garden" }],
      ]],
  ],
  weather: [
    ["snowy-bus-route", "Clear the snowy bus route", "Röj den snöiga bussvägen", "bus",
      "The bus can roll through again!", "Bussen kan köra fram igen!", "drive", [
        ["uncover", "snow", "Brush the snow off the road.", "Borsta bort snön från vägen.", 7, { scene: "road" }],
        ["guide", "bus", "Guide the bus along the clear road.", "Led bussen längs den fria vägen.", 5, { scene: "road" }],
      ]],
    ["windy-park-parcels", "Parcels in the wind", "Paket i vinden", "truck",
      "The parcels made it to their doors!", "Paketen kom fram till dörrarna!", "deliver", [
        ["find", "parcel", "Find the parcels that blew away.", "Leta efter paketen som blåste bort.", 3],
        ["sort", "parcel", "Take a parcel to each open spot.", "Lämna ett paket på varje ledig plats.", 4],
      ]],
    ["rain-bucket-garden", "Catch rain for the flowers", "Samla regn åt blommorna", "cat",
      "The flowers have had a good drink!", "Blommorna har fått ordentligt med vatten!", "grow", [
        ["fill", "water", "Hold to catch rain in the buckets.", "Håll inne för att samla regn i hinkarna.", 3],
        ["trace", "water", "Water the garden along the dotted path.", "Vattna trädgården längs den prickiga stigen.", 5, { scene: "garden" }],
      ]],
    ["cloudy-lantern-walk", "Lantern walk in the clouds", "Lyktpromenad bland molnen", "bunny",
      "Bunny can see the way again!", "Kaninen kan se vägen igen!", "walk", [
        ["tap", "light", "Tap the lanterns to light the path.", "Tryck på lyktorna för att lysa upp stigen.", 4, { scene: "night" }],
        ["guide", "bunny", "Guide Bunny along the lantern path.", "Led Kaninen längs den upplysta stigen.", 5],
      ]],
    ["winter-bird-feeder", "Seeds for Robin on a cold day", "Frön åt Rödhaken en kall dag", "robin",
      "Robin has seeds for a cold day!", "Rödhaken har frön för den kalla dagen!", "eat", [
        ["find", "seed", "Find the seeds behind the bushes.", "Leta efter fröna bakom buskarna.", 3],
        ["feed", "seed", "Bring the seeds to Robin.", "Ge fröna till Rödhaken.", 3],
      ]],
  ],
  party: [
    ["party-star-lanterns", "Star lights for the party", "Stjärnlyktor till festen", "cat",
      "The party lights are glowing!", "Festlyktorna lyser!", "glow", [
        ["decorate", "star", "Put the stars around the party space.", "Sätt stjärnorna runt festplatsen.", 4, { scene: "night" }],
        ["tap", "light", "Tap the lanterns to light them.", "Tryck på lyktorna för att tända dem.", 4, { scene: "night" }],
      ]],
    ["party-band-bells", "Bells for the party band", "Klockor till festorkestern", "bear",
      "The band is ready to play!", "Orkestern är redo att spela!", "bell", [
        ["decorate", "music", "Give an instrument to each friend.", "Ge varje vän ett instrument.", 4, { scene: "friends" }],
        ["bells", "bell", "Ring each bell to start the music.", "Ring i varje klocka för att börja spela.", 3],
      ]],
    ["party-teddy-gift", "A birthday gift for Teddy", "En födelsedagspresent åt Nallen", "teddy",
      "Teddy’s present is ready!", "Nallens present är klar!", "gift", [
        ["tap", "paper", "Fold the paper flaps over the gift.", "Vik pappersflikarna över presenten.", 4, { scene: "present" }],
        ["choose", "bow", "Pick any bow for the present.", "Välj vilken rosett du vill till presenten.", 1, { scene: "present" }],
      ]],
    ["party-balloon-cart", "Balloon delivery for the party", "Ballonger på väg till festen", "cart",
      "The balloons are on their way to the party!", "Ballongerna är på väg till festen!", "drive", [
        ["collect", "balloon", "Bring the balloons to the loading spot.", "Lägg ballongerna vid lastplatsen.", 4],
        ["guide", "cart", "Roll the cart to the party.", "Rulla kärran till festen.", 5, { scene: "road" }],
      ]],
    ["party-duck-photo", "A photo with Duck", "Gruppfoto med Ankan", "duck",
      "Everyone is in the party photo!", "Alla är med på festfotot!", "photo", [
        ["build", "passenger", "Help the friends find a place in the photo.", "Hjälp vännerna att hitta en plats för fotot.", 4, { scene: "photo", props: ["duck", "cat", "dog", "bunny"] }],
        ["tap", "camera", "Tap the camera to take the photo.", "Tryck på kameran för att ta fotot.", 1, { scene: "photo" }],
      ]],
  ],
};
