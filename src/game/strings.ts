// Every text the player sees, in both languages side by side: [English, Finnish]. i18n.ts reads it with tr('key').
// A key with no Finnish is a compile error (the type at the bottom). `{name}` is filled in by tr(). `\n` breaks a hint
// into two lines. The 2D and the 3D game hold the same copy of this file; a few keys are used by one of them only.
// Finnish: 18 px hints have room for about 38 letters a line, the buttons and pills for less (see where a key is used).

export const STRINGS = {
  // ---- countries and places ----
  'country.usa': ['USA', 'USA'], 'country.finland': ['Finland', 'Suomi'], 'country.switzerland': ['Switzerland', 'Sveitsi'],
  'country.japan': ['Japan', 'Japani'], 'country.vietnam': ['Vietnam', 'Vietnam'],
  'done.usa': ['USA done!', 'USA valmis!'], 'done.finland': ['Finland done!', 'Suomi valmis!'], 'done.switzerland': ['Switzerland done!', 'Sveitsi valmis!'],
  'done.japan': ['Japan done!', 'Japani valmis!'], 'done.vietnam': ['Vietnam done!', 'Vietnam valmis!'],
  'fly.usa': ['Fly to USA', 'Lennä USA:han'], 'fly.finland': ['Fly to Finland', 'Lennä Suomeen'], 'fly.switzerland': ['Fly to Switzerland', 'Lennä Sveitsiin'],
  'fly.japan': ['Fly to Japan', 'Lennä Japaniin'], 'fly.vietnam': ['Fly to Vietnam', 'Lennä Vietnamiin'], 'fly.home': ['Fly home', 'Lennä kotiin'],
  'back.usa': ['back to the USA', 'takaisin USA:han'], 'back.finland': ['back to Finland', 'takaisin Suomeen'], 'back.switzerland': ['back to Switzerland', 'takaisin Sveitsiin'],
  'back.japan': ['back to Japan', 'takaisin Japaniin'], 'back.vietnam': ['back to Vietnam', 'takaisin Vietnamiin'],
  'map.home': ['Home to Finland', 'Kotiin Suomeen'], 'map.first': ['First stop: {to}', 'Eka pysäkki: {to}'], 'map.detour': ['Detour: {to}', 'Koukkaus: {to}'],
  'map.leg': ['{from} to {to}', '{from} – {to}'], 'map.skip': ['Tap to skip', 'Ohita napauttamalla'], 'map.skipKeys': ['Click or press Space to skip', 'Ohita klikkaamalla tai välilyönnillä'],
  'map.pole': ['North Pole', 'Pohjoisnapa'], 'map.north': ['N', 'P'], 'map.homeFlag': ['Home', 'Koti'],

  // ---- title ----
  'title.play': ['Play', 'Pelaa'], 'title.scores': ['High scores', 'Ennätykset'], 'title.grinch': ['Play as the Grinch', 'Pelaa Grinchinä'],
  'title.sub': ['Sneak in. Leave the gifts. Keep your trousers on.', 'Hiivi sisään. Jätä lahjat. Pidä housut jalassa.'],
  'title.continue': ['Continue run', 'Jatka peliä'], 'title.new': ['New run', 'Uusi peli'],
  'title.keysContinue': ['Space to continue', 'Jatka välilyönnillä'], 'title.keysPlay': ['Space or Enter to play', 'Pelaa: välilyönti tai Enter'],
  'title.resume': ['{place}, house {n} of {of}  ·  {gifts}', '{place}, talo {n}/{of}  ·  {gifts}'], 'title.resumeGrinch': ['  ·  Grinch run', '  ·  Grinch-yö'],
  'turn': ['Turn your phone upright', 'Käännä puhelin pystyyn'], 'canvas': ['Pukki ja Piskit game', 'Pukki ja Piskit -peli'],

  // ---- counting ----
  'gift.one': ['{n} gift', '{n} lahja'], 'gift.many': ['{n} gifts', '{n} lahjaa'],
  'floor.one': ['{n} floor', '{n} kerros'], 'floor.many': ['{n} floors', '{n} kerrosta'], 'floor.lift': [' + lift', ' + hissi'],
  'dog.one': ['{n} dog', '{n} koira'], 'dog.many': ['{n} dogs', '{n} koiraa'],

  // ---- rooftop ----
  'roof.house': ['House {n} / {of}', 'Talo {n} / {of}'], 'roof.special': ['  ·  special', '  ·  erikoistalo'], 'roof.test': ['Test house', 'Testitalo'], 'roof.bonus': ['Bonus house', 'Bonustalo'],
  'roof.deliver': ['{gifts} to deliver', '{gifts} jaettavana'], 'roof.take': ['{gifts} to take', '{gifts} vietävänä'],
  'roof.grinch': ['Grinch night: take the gifts!', 'Grinch-yö: vie lahjat!'],
  'roof.tapIn': ['TAP TO GO IN', 'SISÄÄN SIITÄ'], 'roof.goIn': ['GO IN', 'SISÄÄN'], 'roof.going': ['GOING IN', 'MENNÄÄN'],
  'roof.done': ['House done!', 'Talo valmis!'], 'roof.sack': ['{gifts} in the sack', '{gifts} säkissä'], 'roof.tree': ['{gifts} under the tree', '{gifts} kuusen alla'],
  'roof.delivered': ['{gifts} delivered', '{gifts} jaettu'], 'roof.stolen': ['{gifts} stolen', '{gifts} viety'],
  'roof.allOn': ['all clothes on', 'kaikki vaatteet päällä'], 'roof.notAStitch': ['Not a stitch lost!', 'Kaikki vaatteet tallella!'], 'roof.left': ['{n} of {of} clothes left', 'vaatteita {n}/{of}'],
  'roof.soFar': ['{gifts} so far', 'yhteensä {gifts}'],
  'roof.continue': ['CONTINUE', 'JATKA'], 'roof.tapAny': ['tap anywhere', 'napauta mistä vain'], 'roof.clickAny': ['click, Space or Enter', 'klikkaa tai paina Enter'],

  // ---- ways in and out ----
  'go.fireplace': ['down the chimney', 'savupiipusta alas'], 'go.range': ['down the kitchen chimney', 'keittiön piipusta alas'], 'go.irori': ['down the rope over the hearth', 'köyttä pitkin tulisijalle'],
  'go.kamado': ['down the smoke vent', 'savuaukosta alas'], 'go.balcony': ['by the balcony door', 'parvekkeen ovesta'], 'go.ladder': ['down from the roof terrace', 'kattoterassilta alas'],
  'go.airlock': ['through the airlock', 'ilmalukon kautta'], 'go.loft': ['down the loft ladder', 'ullakon tikkaita alas'],
  'exit.chimney': ['Back up the chimney!', 'Takaisin piippuun!'], 'exit.rope': ['Back up the rope!', 'Köyttä pitkin ylös!'], 'exit.vent': ['Back up the smoke vent!', 'Takaisin savuaukosta!'],
  'exit.balcony': ['Back out to the balcony!', 'Takaisin parvekkeelle!'], 'exit.ladder': ['Back up the ladder!', 'Tikkaat ylös!'], 'exit.airlock': ['Back to the airlock!', 'Takaisin ilmalukolle!'],

  // ---- after a country, the end ----
  'country.soFar': ['{gifts} delivered so far', 'Tähän asti {gifts} jaettu'], 'country.soFarGrinch': ['{gifts} stolen so far', 'Tähän asti {gifts} viety'],
  'end.haul': ['What a haul!', 'Melkoinen saalis!'], 'end.saved': ['Christmas is saved!', 'Joulu on pelastettu!'], 'end.trunks': ['Caught in your trunks!', 'Kiinni jäit, kalsarisillasi!'],
  'end.delivered': ['{n} of {gifts} delivered', '{n} / {gifts} jaettu'], 'end.stolen': ['{n} of {gifts} stolen', '{n} / {gifts} viety'],
  'end.time': ['{time} in the houses  ·  {mode}', '{time} taloissa  ·  {mode}'], 'mode.hard': ['Die Hard', 'Kova yö'], 'mode.normal': ['Normal', 'Tavallinen yö'], 'mode.hardBadge': ['DH', 'KOVA'],
  'keep.hat': ['One mum kept your hat...', 'Yksi äiti piti lakkisi...'], 'keep.beard': ['One mum kept your beard...', 'Yksi äiti piti partasi...'], 'keep.coat': ['One mum kept your coat...', 'Yksi äiti piti takkisi...'],
  'keep.gloves': ['One mum kept your gloves...', 'Yksi äiti piti hanskasi...'], 'keep.boots': ['One mum kept your boots...', 'Yksi äiti piti saappaasi...'], 'keep.trousers': ['One mum kept your trousers...', 'Yksi äiti piti housusi...'],
  'end.again': ['Play again', 'Uudestaan'],

  // ---- high scores ----
  'score.none': ['No connection', 'Ei yhteyttä'], 'score.notSaved': ['Your score was not saved this time.', 'Tulostasi ei tallennettu tällä kertaa.'],
  'score.unset': ['High scores are not set up yet', 'Ennätyslista ei ole vielä käytössä'], 'score.fine': ['A fine run all the same!', 'Hieno reissu silti!'], 'score.later': ['Come back another night.', 'Tule toisena yönä uudestaan.'],
  'score.sending': ['Sending', 'Lähetetään'], 'score.loading': ['Loading', 'Ladataan'], 'score.empty': ['Nobody here yet. Be the first!', 'Täällä ei ole vielä ketään. Ole eka!'],
  'score.gifts': ['Gifts', 'Lahjat'], 'score.houses': ['Houses', 'Talot'], 'score.time': ['Time', 'Aika'], 'score.notOn': ['Not on the list this time', 'Ei listalle tällä kertaa'], 'score.back': ['Back', 'Takaisin'],
  'name.hint': ['Your name', 'Nimesi'], 'name.label': ['Your name for the high scores', 'Nimesi ennätyslistalle'], 'name.send': ['Send', 'Lähetä'], 'name.skip': ['Skip', 'Ohita'],

  // ---- pause ----
  'pause.title': ['Paused', 'Tauko'], 'pause.resume': ['Resume', 'Jatka'], 'pause.off': ['Sound: off', 'Äänet: pois'], 'pause.on': ['Sound: on', 'Äänet: päällä'], 'pause.quit': ['Quit to title', 'Lopeta peli'],
  'pause.keys1': ['WASD or arrows: walk  ·  Shift: tiptoe  ·  Space: jump', 'WASD tai nuolet: kävele  ·  Shift: hiivi  ·  Välilyönti: hyppää'],
  'pause.keys2': ['E: doors, lights, lifts  ·  Esc: pause', 'E: ovet, valot, hissit  ·  Esc: tauko'],

  // ---- in the house: HUD ----
  'hud.left': ['{n} left', 'vielä {n}'], 'hud.done': ['done!', 'valmis!'], 'hud.jump': ['JUMP', 'HYPPY'], 'hud.use': ['USE', 'KÄYTÄ'], 'hud.jumpNow': ['JUMP!', 'HYPPÄÄ!'], 'hud.again': ['AGAIN!', 'VIELÄ!'],
  'hud.test': ['Test', 'Testi'], 'hud.bonus': ['Bonus', 'Bonus'],
  'key.space': ['Space', 'Väli'], 'key.move': ['move', 'kävele'], 'key.tiptoe': ['tiptoe', 'hiivi'], 'key.shake': ['shake it off!', 'ravista irti!'], 'key.jump': ['jump', 'hyppää'],
  'key.door': ['door', 'ovi'], 'key.lift': ['lift', 'hissi'], 'key.light': ['light', 'valo'], 'key.use': ['use', 'käytä'],

  // ---- hints: `{key}` is one of the first two ----
  'use.touch': ['Tap USE', 'KÄYTÄ'], 'use.keys': ['Press E', 'E'],
  'hint.safe': ['They can\'t reach you here...\nbut not for long!', 'Tänne ne eivät yletä...\nmutta eivät kauaa!'], 'hint.hopOff': ['Hop off, they are climbing up!', 'Alas sieltä, ne kiipeävät!'],
  'hint.seat.sofa': ['Jump onto the sofa!', 'Hyppää sohvalle!'], 'hint.seat.armchair': ['Jump onto the armchair!', 'Hyppää nojatuoliin!'], 'hint.seat.table': ['Jump onto the table!', 'Hyppää pöydälle!'],
  'hint.seat.bed': ['Jump onto the bed!', 'Hyppää sängylle!'], 'hint.seat.bench': ['Jump onto the bench!', 'Hyppää penkille!'],
  'hint.floor': ['Pick a floor', 'Valitse kerros'], 'hint.lift': ['{key} to ride the lift', '{key}: aja hissillä'], 'hint.door': ['{key} to open the door', '{key}: avaa ovi'],
  'hint.exitFloor': ['The way out is on another floor', 'Ulospääsy on toisessa kerroksessa'], 'hint.treeFloor': ['The tree is on another floor', 'Kuusi on toisessa kerroksessa'],
  'hint.twice': ['Jump twice!', 'Hyppää kaksi kertaa!'], 'hint.walkTouch': ['Drag your left thumb to walk', 'Kävele: vedä vasemmalla peukalolla'], 'hint.walkKeys': ['Walk with WASD or the arrow keys', 'Kävele WASD- tai nuolinäppäimillä'],
  'hint.leap': ['It is about to leap: JUMP!', 'Nyt se loikkaa: HYPPÄÄ!'],
  'hint.shhTouch': ['Shhh... push the stick gently\nto tiptoe past sleeping dogs', 'Shhh... työnnä tikkua hellästi,\nniin hiivit nukkuvien koirien ohi'],
  'hint.shhKeys': ['Shhh... hold Shift\nto tiptoe past sleeping dogs', 'Shhh... pidä Shift pohjassa,\nniin hiivit nukkuvien koirien ohi'],
  'hint.cookie': ['Cookies make you fast!', 'Pipareista saa vauhtia!'], 'hint.still': ['Hold still...', 'Pysy paikallasi...'], 'hint.stopTree': ['Stop by the tree to leave the gift', 'Pysähdy kuusen viereen, niin lahja jää'],
  'hint.toTree': ['Take the gift to the tree', 'Vie lahja kuusen alle'],
  'hint.loose': ['Jump to get loose!', 'Hyppää irti!'], 'hint.takeAll': ['Take them all...', 'Vie ne kaikki...'], 'hint.stopTake': ['Stop by the tree to take the gifts', 'Pysähdy kuusen viereen ja vie lahjat'],
  'hint.takeTree': ['Take the gifts from the tree!', 'Vie lahjat kuusen alta!'],

  // ---- messages and words in the house, every house ----
  'say.locked': ['Locked!', 'Lukossa!'], 'say.liftOpen': ['The doors opened again!', 'Ovet aukesivat taas!'], 'say.dressed': ['Fully dressed!', 'Kaikki jo päällä!'],
  'say.allDone': ['All done! {back}', 'Valmista! {back}'], 'say.giftsFirst': ['Gifts first!', 'Lahjat ensin!'], 'say.fuse': ['Old fuse: the lamp\nwill not last long!', 'Vanha sulake: lamppu\nei pala kauaa!'],
  'say.sackFull': ['The sack is full!', 'Säkki on täynnä!'], 'say.awake': ['Everybody is awake!\n{back}', 'Kaikki heräsivät!\n{back}'],
  'word.yum': ['Yum! Speed!', 'Nam! Vauhtia!'], 'word.mine': ['Mine!', 'Mun!'], 'word.shh': ['Shh!', 'Shh!'], 'word.ohWell': ['Oh well...', 'No jaa...'], 'word.onceMore': ['Once more!', 'Vielä kerran!'],
  'wear.hat': ['+ hat', '+ lakki'], 'wear.beard': ['+ beard', '+ parta'], 'wear.coat': ['+ coat', '+ takki'], 'wear.gloves': ['+ gloves', '+ hanskat'], 'wear.boots': ['+ boots', '+ saappaat'], 'wear.trousers': ['+ trousers', '+ housut'],

  // ---- houses with rules of their own: the three lines of the rooftop card ----
  'card.traps.1': ['No dogs. A kid at home, with ideas!', 'Ei koiria. Kekseliäs lapsi kotona!'], 'card.traps.2': ['Tiptoe past toys, time the paint cans.', 'Hiivi lelujen ohi, varo maalipurkkeja.'], 'card.traps.3': ['Three crashes wake the neighbours.', 'Kolme rysäystä herättää naapurit.'],
  'card.pet.1': ['Bright light puts it to sleep.', 'Kirkas valo nukuttaa sen.'], 'card.pet.2': ['Water makes one into two.', 'Vesi tekee yhdestä kaksi.'], 'card.pet.3': ['No food after midnight!', 'Ei ruokaa puolenyön jälkeen!'],
  'card.herders.1': ['No dogs. Three herders are waiting!', 'Ei koiria. Kolme paimenta odottaa!'], 'card.herders.2': ['Keep out of their lantern light.', 'Pysy poissa lyhtyjen valosta.'], 'card.herders.3': ['Caught? Jump to get loose.', 'Jäitkö kiinni? Hyppää irti.'],
  'card.outpost.1': ['Six huskies. One is no dog: no breath!', 'Kuusi huskya. Yksi ei hengitä!'], 'card.outpost.2': ['Shut that one in the kennel.', 'Sulje juuri se koiratarhaan.'], 'card.outpost.3': ['A real dog in there? It howls.', 'Oikea koira tarhassa ulvoo.'],
  'card.puppies.1': ['Fifteen puppies who love you.', 'Viisitoista pentua rakastaa sinua.'], 'card.puppies.2': ['Five at your feet: you trip!', 'Viisi jaloissa: kompastut!'], 'card.puppies.3': ['Cookies are for throwing.', 'Piparit ovat heittämistä varten.'],
  'card.scissors.1': ['No dogs. A shy man with scissors.', 'Ei koiria. Ujo mies ja sakset.'], 'card.scissors.2': ['He wants to help. Snip!', 'Hän haluaa auttaa. Naps!'], 'card.scissors.3': ['Hedges and ice keep him busy.', 'Pensaissa ja jäässä riittää leikattavaa.'],
  'card.ghosts.1': ['Four ghost dogs go through walls.', 'Neljä aavekoiraa kulkee seinien läpi.'], 'card.ghosts.2': ['Shut doors and lamps stop them.', 'Suljettu ovi ja lamppu pysäyttävät ne.'], 'card.ghosts.3': ['Two chills cost you your clothes.', 'Kaksi kylmää väristystä vie vaatteen.'],
  'card.hotel.1': ['Something rides in the corridors.', 'Jokin ajelee käytävillä.'], 'card.hotel.2': ['Loud on wood, silent on carpet.', 'Puulla kolisee, matolla ei kuulu.'], 'card.hotel.3': ['You may have to leave another way.', 'Ulos voi joutua toista tietä.'],
  'card.cat.1': ['No dogs. One cat.', 'Ei koiria. Yksi kissa.'], 'card.cat.2': ['It owns all the furniture.', 'Se omistaa kaikki huonekalut.'], 'card.cat.3': ['Jump when it leaps at you!', 'Hyppää, kun se loikkaa!'],
  'card.castle.1': ['Three heads guard the corridor.', 'Kolme päätä vartioi käytävää.'], 'card.castle.2': ['A music box sings them to sleep.', 'Soittorasia laulaa ne uneen.'], 'card.castle.3': ['Then tiptoe: running wakes a head!', 'Sitten hiivi: juoksu herättää pään!'],
  'card.nightingale.1': ['The old corridor floors sing.', 'Vanhan käytävän lattia laulaa.'], 'card.nightingale.2': ['Jump the pale boards. Tatami is silent.', 'Hyppää vaaleiden lautojen yli.'], 'card.nightingale.3': ['Three chirps wake every dog!', 'Kolme sirkutusta herättää kaikki!'],

  // Trap House
  'traps.eek': ['Eek!', 'Iik!'], 'traps.ooogh': ['Ooogh...', 'Oooh...'], 'traps.whoa': ['Whoa!', 'Hupsista!'], 'traps.hot': ['Hot!', 'Kuuma!'], 'traps.scream': ['AAAAH!', 'AAAAH!'],
  'traps.here': ['The neighbours are here!', 'Naapurit tulivat!'], 'traps.caught': ['The neighbours caught you!', 'Naapurit nappasivat sinut!'], 'traps.round': ['Find another way round!', 'Etsi toinen reitti!'],
  'traps.awake': ['The neighbours are awake!\nGet out in {n} seconds!', 'Naapurit heräsivät!\nUlos {n} sekunnissa!'], 'traps.screamed': ['The kid screamed!\nThe neighbours run: {n} seconds!', 'Lapsi kiljaisi!\nNaapurit juoksevat: {n} sekuntia!'],
  'traps.kid': ['A kid at home! That scream\ncounts as a crash.', 'Lapsi kotona! Kiljaisu\nlasketaan rysäykseksi.'],
  'traps.knob': ['That knob is glowing red...', 'Ovenkahva hehkuu punaisena...'], 'traps.cars': ['Toy cars! Tiptoe or go round', 'Pikkuautoja! Hiivi tai kierrä'], 'traps.paint': ['Paint can! Slip through behind it', 'Maalipurkki! Livahda sen perässä'],
  'traps.spider': ['Jump over the spider!', 'Hyppää hämähäkin yli!'], 'traps.pillN': ['Neighbours', 'Naapurit'], 'traps.pillC': ['Crashes', 'Rysäykset'],

  // A Pet for Christmas
  'pet.midnight': ['Midnight!\nNo more food for the pets!', 'Keskiyö!\nEi enää ruokaa lemmikeille!'], 'pet.fuse': ['The fuse blew!\nEverybody is awake!', 'Sulake paloi!\nKaikki heräsivät!'],
  'pet.biters': ['The biters would get out!\nSwitch on the light.', 'Purijat pääsisivät karkuun!\nSytytä valo.'], 'pet.up': ['The pet is still up! Put it to\nbed: a lit room or a shut door.', 'Lemmikki valvoo vielä! Nukuta se:\nvalo huoneeseen tai ovi kiinni.'],
  'pet.light': ['{key} to switch on the light', '{key}: sytytä valo'], 'pet.hate': ['Biters hate the light!', 'Purijat vihaavat valoa!'], 'pet.water': ['It walks where you walk.\nKeep it off the water!', 'Se kulkee perässäsi.\nPidä se poissa vedestä!'],
  'pet.noFood': ['No food!', 'Ei ruokaa!'], 'pet.past': ['Past midnight', 'Yli puolenyön'], 'pet.to': ['To midnight', 'Puoliyöhön'], 'pet.good': ['You followed the rules!', 'Noudatit sääntöjä!'],

  // Korvatunturi
  'herders.here': ['He is here!', 'Täällä se on!'], 'herders.up': ['They are up and waiting for you.\nStay out of the light!', 'Ne valvovat ja odottavat sinua.\nPysy poissa valosta!'],

  // Outpost
  'outpost.got': ['Got it! It stays in there.\nThe rec room is open.', 'Kiinni jäi! Siellä pysyköön.\nOleskeluhuone on auki.'], 'outpost.real': ['That was a real dog!\nLet it out again.', 'Se oli oikea koira!\nPäästä se ulos.'],
  'outpost.light': ['It is not a dog! Light scares it.\nThe rec room is open.', 'Se ei ole koira! Se pelkää valoa.\nOleskeluhuone on auki.'], 'outpost.yum': ['Yum!', 'Nam!'],
  'outpost.gen': ['The generator needs\n{n} s to cool down.', 'Generaattori jäähtyy\nvielä {n} s.'], 'outpost.kennel': ['The kennel door flew open!\nIt is out, and the lamps are dead!', 'Tarhan ovi lensi auki!\nSe on irti, ja lamput sammuivat!'],
  'outpost.lamps': ['The lamps went out!\nEverybody is awake!', 'Lamput sammuivat!\nKaikki heräsivät!'], 'outpost.shut': ['That door stays shut!', 'Se ovi pysyy kiinni!'],
  'outpost.find': ['Locked. First find the husky\nthat has no breath!', 'Lukossa. Etsi ensin husky,\njoka ei hengitä!'], 'outpost.shake': ['Jump to shake it off!', 'Hyppää, niin se irtoaa!'],
  'outpost.dark': ['It keeps out of lit rooms.\nFind a light switch!', 'Se karttaa valoisia huoneita.\nEtsi valokatkaisin!'], 'outpost.until': ['Locked until the odd dog\nis in the kennel', 'Lukossa, kunnes outo koira\non tarhassa'],
  'outpost.noBreath': ['No breath on that one?\n{key} to shut it in!', 'Eikö se hengitä?\n{key}: sulje se tarhaan!'], 'outpost.five': ['Five huskies breathe out fog.\nOne does not...', 'Viiden huskyn hengitys höyryää.\nYhden ei...'],
  'outpost.lead': ['Huskies follow you. Lead the odd\none to the kennel, shut the door!', 'Huskyt seuraavat sinua. Johdata\noutolintu tarhaan ja sulje ovi!'],
  'outpost.pillCaught': ['Caught', 'Kiinni'], 'outpost.pillOdd': ['The odd dog', 'Outo koira'], 'outpost.pillLoose': ['On the loose', 'Karkuteillä'], 'outpost.pillBreath': ['No breath?', 'Ei hengitä?'],

  // 101st Puppy
  'puppies.basket': ['It went to their basket.\nYou can fetch it back!', 'Se vietiin pentujen koriin.\nVoit hakea sen takaisin!'], 'puppies.fetch': ['Fetch!', 'Nouda!'], 'puppies.many': ['Too many! Hop on to something,\nor get through a door!', 'Liikaa pentuja! Hyppää jonkin päälle\ntai livahda ovesta!'],
  'puppies.slow': ['Puppies slow you down', 'Pennut hidastavat sinua'], 'puppies.throw': ['Run over a cookie to throw it.\nThey will all go after it!', 'Juokse piparin yli, niin heität sen.\nKaikki pennut ryntäävät perään!'],
  'puppies.play': ['They only want to play.\nThey cannot climb the stairs.', 'Ne haluavat vain leikkiä.\nPortaita ne eivät osaa kiivetä.'], 'puppies.pill': ['At your feet', 'Jaloissasi'],

  // Scissors
  'sci.busy': ['He is busy already!', 'Hänellä on jo työ kesken!'], 'sci.here': ['Over here!', 'Täällä näin!'], 'sci.heard': ['He heard that, and\nhe wants to help!', 'Hän kuuli sen\nja haluaa auttaa!'], 'sci.call': ['{key}: call him to sculpt it', '{key}: kutsu hänet leikkaamaan'],
  'sci.reach': ['He only wants to help...\nKeep out of reach!', 'Hän haluaa vain auttaa...\nPysy saksien ulottumattomissa!'], 'sci.hedges': ['The hedges in the garden keep\nhim busy: go there and USE one', 'Pihan pensaissa riittää leikattavaa:\nmene sinne ja paina KÄYTÄ'],
  'sci.pill': ['Sculpting', 'Leikkaa'], 'sci.coming': ['Coming!', 'Tulossa!'], 'sci.toHedge': ['To the hedge', 'Pensaalle'],

  // Ghosts
  'ghosts.brr': ['Brrr!', 'Hrrr!'], 'ghosts.lamps': ['The lamps went out!\nThe ghosts are coming!', 'Lamput sammuivat!\nAaveet tulevat!'], 'ghosts.holds': ['The shut door holds it,\nbut not for long!', 'Suljettu ovi pitää sen loitolla,\nmutta ei kauaa!'],
  'ghosts.shut': ['{key} to shut the door behind you', '{key}: sulje ovi perässäsi'], 'ghosts.lamp': ['Light a lamp or shut a door!\nJumping does not help.', 'Sytytä lamppu tai sulje ovi!\nHyppiminen ei auta.'],
  'ghosts.walls': ['They walk through walls, but not\nthrough shut doors or into light', 'Ne kulkevat seinien läpi, mutta eivät\nsuljetusta ovesta eivätkä valoon'], 'ghosts.pill': ['Chilled', 'Jäässä'],

  // Room 237
  'hotel.back': ['The kitchen door is\nlocked! Out through the garden!', 'Keittiön ovi on lukossa!\nUlos puutarhan kautta!'], 'hotel.locked': ['Somebody locked it!\nTry the garden.', 'Joku lukitsi sen!\nKokeile puutarhaa.'],
  'hotel.snow': ['The garden is snowed in.\nGifts first!', 'Puutarha on lumen peitossa.\nLahjat ensin!'], 'hotel.better': ['Locked. Better so...', 'Lukossa. Parempi niin...'],
  'hotel.comes': ['Here it comes: jump over it!', 'Sieltä se tulee: hyppää yli!'], 'hotel.maze': ['Through the maze to the sleigh!', 'Sokkelon läpi reelle!'], 'hotel.garden': ['Out by the garden door!', 'Ulos puutarhan ovesta!'],
  'hotel.aside': ['Step aside or jump!', 'Väistä tai hyppää!'], 'hotel.listen': ['Listen: it rattles on wood,\nbut not on the carpet...', 'Kuuntele: puulla se kolisee,\nmutta matolla ei...'],

  // The Penthouse
  'cat.hiss': ['Hsss!', 'Sähhh!'], 'cat.awake': ['The cat is wide awake!\n{back}', 'Kissa on aivan hereillä!\n{back}'], 'cat.leap': ['Jump when it leaps!', 'Hyppää, kun se loikkaa!'], 'cat.owns': ['The furniture belongs to the cat!', 'Huonekalut ovat kissan!'],
  'cat.floor': ['Keep to the open floor', 'Pysy avoimella lattialla'], 'cat.safe': ['The furniture belongs to the cat.\nThe open floor is safe.', 'Huonekalut ovat kissan.\nAvoin lattia on turvallinen.'],
  'cat.dizzy': ['Dizzy', 'Pyörryksissä'], 'cat.pill': ['The cat', 'Kissa'],

  // The castle with three heads (2D)
  'castle.playing': ['It is still playing!', 'Se soi vielä!'], 'castle.pretty': ['Pretty! But nobody downstairs\ncan hear this one.', 'Kaunista! Mutta alakertaan\nse ei kuulu.'], 'castle.awake': ['All three heads are awake!\nPlay them to sleep again.', 'Kaikki kolme päätä valvovat!\nSoita ne taas uneen.'],
  'castle.hm': ['Hm?', 'Häh?'], 'castle.meow': ['MEOW!', 'MIAU!'], 'castle.harp': ['{key}: wind up the harp', '{key}: vedä harppu soimaan'], 'castle.box': ['{key}: wind up the music box', '{key}: vedä soittorasia'],
  'castle.try': ['A music box! Wind it up\nand see what it does', 'Soittorasia! Vedä se käyntiin\nja katso, mitä tapahtuu'], 'castle.stir': ['It is stirring: get clear!', 'Se heräilee: äkkiä pois!'], 'castle.tiptoe': ['Tiptoe! Running wakes a head', 'Hiivi! Juoksu herättää pään'],
  'castle.past': ['Tiptoe past while it sleeps', 'Hiivi ohi, kun se nukkuu'], 'castle.noWay': ['No way past three heads.\nIt needs a lullaby: find a music box', 'Kolmen pään ohi ei pääse.\nSe kaipaa kehtolaulua: etsi soittorasia'],
  'castle.wait': ['Wait... head by head', 'Odota... pää kerrallaan'], 'castle.pill': ['Lullaby', 'Kehtolaulu'], 'castle.note': ['Three heads, and not one saw you.', 'Kolme päätä, eikä yksikään nähnyt.'],

  // The Nightingale Floor (2D)
  'night.silent': ['Silent!', 'Hiljaa!'], 'night.CHIRP': ['CHIRP!', 'TSIRP!'], 'night.chirp': ['Chirp!', 'Tsirp!'], 'night.house': ['The whole house is awake!', 'Koko talo heräsi!'],
  'night.up': ['Three chirps: every dog is up!', 'Kolme sirkutusta: kaikki koirat ylhäällä!'], 'night.sang': ['It sang! The nearest dog\ncomes to look. Hide!', 'Lauta lauloi! Lähin koira\ntulee katsomaan. Piiloon!'],
  'night.again': ['Again! One more chirp\nwakes the whole house.', 'Taas! Vielä yksi sirkutus,\nniin koko talo herää.'], 'night.noTiptoe': ['Tiptoeing does not help:\njump over the pale board!', 'Hiipiminen ei auta:\nhyppää vaalean laudan yli!'],
  'night.board': ['A singing board:\njump over it!', 'Laulava lauta:\nhyppää sen yli!'], 'night.intro': ['The pale boards sing like birds.\nJump them. Tatami is silent.', 'Vaaleat laudat laulavat kuin linnut.\nHyppää niiden yli. Tatami on hiljaa.'],
  'night.pill': ['Chirps', 'Sirkutukset'], 'night.note': ['Not one board sang!', 'Yksikään lauta ei laulanut!'],

  // Dog Star Station (2D)
  'orbit.jet': ['Cookie jet!', 'Piparimoottori!'], 'orbit.bump': ['Bump!', 'Tömps!'], 'orbit.clang': ['Clang!', 'Kling!'], 'orbit.off': ['Off!', 'Irti!'], 'orbit.push': ['Push off! It jumps at where you are', 'Ponnista! Se hyppää siihen, missä olet'],
  'orbit.hatch': ['{key} to open the hatch', '{key}: avaa luukku'], 'orbit.zeroTouch': ['No gravity! Point the stick,\nthen JUMP to push off', 'Ei painovoimaa! Osoita tikulla\nja ponnista HYPYLLÄ'],
  'orbit.zeroKeys': ['No gravity! Hold an arrow key,\nthen SPACE to push off', 'Ei painovoimaa! Pidä nuolta pohjassa\nja ponnista välilyönnillä'],
  'orbit.crawlTouch': ['No room that way. A gentle push\non the stick crawls along the wall', 'Siellä ei ole tilaa. Työnnä tikkua\nhellästi, niin ryömit seinää pitkin'], 'orbit.crawlKeys': ['No room that way. Shift + arrow\ncrawls along the wall', 'Siellä ei ole tilaa. Shift + nuoli\nryömii seinää pitkin'],
  'orbit.line': ['The line shows where you will land', 'Viiva näyttää, minne päädyt'], 'orbit.straight': ['You fly straight until you grab something', 'Lennät suoraan, kunnes saat otteen'],
  'orbit.puffTouch': ['Stick + JUMP in flight:\none puff from the sack', 'Tikku + HYPPY lennossa:\nyksi puhallus säkistä'], 'orbit.puffKeys': ['Arrow + SPACE in flight:\none puff from the sack', 'Nuoli + välilyönti lennossa:\nyksi puhallus säkistä'],
  'orbit.shh': ['Shhh... loose things clang', 'Shhh... irtotavarat kilisevät'], 'orbit.dizzy': ['Dizzy', 'Pyörällä'], 'orbit.pillJet': ['Cookie jet', 'Piparimoottori'], 'orbit.puff': ['Puff', 'Puhallus'], 'orbit.pillPuff': ['Stick + JUMP', 'Tikku + HYPPY'], 'orbit.used': ['Used up', 'Käytetty'],
  'orbit.missed1': ['{dog} missed you once.', '{dog} hyppäsi kerran ohi.'], 'orbit.missedN': ['{dog} missed you {n} times.', '{dog} hyppäsi {n} kertaa ohi.'],

  // ---- the page about a new dog ----
  'intro.new': ['New dog!', 'Uusi koira!'], 'intro.next': ['Tap for the next dog', 'Seuraava koira: napauta'], 'intro.go': ['Tap to go on', 'Jatka napauttamalla'],
  'intro.speed': ['Speed', 'Vauhti'], 'intro.eyes': ['Eyes', 'Silmät'], 'intro.ears': ['Ears', 'Korvat'], 'intro.you': ['you', 'sinä'],
  'breed.yorkie': ['Yorkshire Terrier', 'Yorkshirenterrieri'], 'breed.chihuahua': ['Chihuahua', 'Chihuahua'], 'breed.labrador': ['Labrador', 'Labradorinnoutaja'], 'breed.bulldog': ['Bulldog', 'Bulldoggi'],
  'breed.lapphund': ['Lapphund', 'Lapinkoira'], 'breed.spitz': ['Finnish Spitz', 'Suomenpystykorva'], 'breed.bernese': ['Bernese', 'Berninpaimenkoira'], 'breed.stbernard': ['St. Bernard', 'Bernhardinkoira'],
  'breed.shiba': ['Shiba', 'Shiba'], 'breed.akita': ['Akita', 'Akita'], 'breed.ridgeback': ['Phu Quoc Ridgeback', 'Phu Quocin ridgeback'],
  'from.yorkie': ['From England', 'Kotoisin Englannista'], 'from.chihuahua': ['From Mexico', 'Kotoisin Meksikosta'], 'from.labrador': ['From Canada and Britain', 'Kotoisin Kanadasta ja Britanniasta'], 'from.bulldog': ['From England', 'Kotoisin Englannista'],
  'from.lapphund': ['From Finnish Lapland', 'Kotoisin Suomen Lapista'], 'from.spitz': ['From Finland', 'Kotoisin Suomesta'], 'from.bernese': ['From Switzerland', 'Kotoisin Sveitsistä'], 'from.stbernard': ['From the Swiss Alps', 'Kotoisin Sveitsin Alpeilta'],
  'from.shiba': ['From Japan', 'Kotoisin Japanista'], 'from.akita': ['From Japan', 'Kotoisin Japanista'], 'from.ridgeback': ['From Phu Quoc, Vietnam', 'Kotoisin Vietnamin Phu Quocista'],
  // Panel titles have 188 units at 18 px (about 22 letters), the text two or three lines of 28 letters.
  'dog.calls': ['Calls every dog in earshot', 'Kutsuu muut koolle'], 'dog.callsText': ['Sleepers wake up, the others come running.', 'Nukkuvat heräävät, muut tulevat juosten.'],
  'dog.cookies': ['Loves cookies', 'Rakastaa pipareita'], 'dog.cookiesText': ['Finds a cookie, forgets all about you.', 'Kun pipari löytyy, sinä unohdut.'],
  'dog.tires': ['Tires quickly', 'Väsyy nopeasti'], 'dog.tiresText': ['Runs {run}, then rests {rest}. Sleeps deeply.', 'Juoksee {run}, lepää {rest}. Nukkuu sikeästi.'],
  'dog.howls': ['Howls the house awake', 'Ulvoo talon hereille'], 'dog.howlsText': ['Its howl wakes every dog in the room.', 'Ulvonta herättää huoneen kaikki koirat.'],
  'dog.zigzag': ['Runs in zig-zags', 'Juoksee siksakkia'], 'dog.zigzagText': ['Hard to read. Watch for the moment it stops.', 'Vaikea arvata. Odota, milloin se pysähtyy.'],
  'dog.afar': ['Strikes from afar', 'Iskee kaukaa'], 'dog.afarText': ['Waits, then leaps {n} tiles in one go. Jump!', 'Odottaa ja loikkaa {n} ruutua kerralla. Hyppää!'],
  'dog.guards': ['Guards its spot', 'Vartioi paikkaansa'], 'dog.guardsText': ['Will not follow you far. Lure it away.', 'Ei seuraa kauas. Houkuttele se pois.'],
  'dog.leaps': ['Leaps on furniture', 'Loikkaa huonekaluille'], 'dog.leapsText': ['Standing on a chair does not save you from this one.', 'Tältä et pääse pakoon tuolille.'],
  'dog.outrun': ['You can outrun it', 'Juokset kovempaa'], 'dog.outrunWide': ['Slow, but its bite reaches wide.', 'Hidas, mutta puree laajalta.'], 'dog.outrunText': ['Only {n} % of your speed.', 'Vain {n} % sinun vauhdistasi.'],
  'dog.bark': ['All bark, no bite', 'Haukkuu, ei pure'], 'dog.barkText': ['It never touches you. It keeps its distance and yaps.', 'Ei koske sinuun. Pysyy loitolla ja räksyttää.'],
  'dog.hangs': ['Hangs on!', 'Roikkuu vaatteissa!'], 'dog.hangsText': ['JUMP to shake it off, or it rips a piece away.', 'HYPPÄÄ irti, tai se repii vaatteen mukaansa.'],
  'dog.drags': ['Grabs and drags', 'Tarraa ja jarruttaa'], 'dog.dragsText': ['Heavy as an anchor. JUMP to get loose.', 'Painava kuin ankkuri. HYPPÄÄ irti.'],
  'dog.bites': ['Bites and runs', 'Puree ja pinkaisee'], 'dog.bitesText': ['Jump over the leap, or it takes a piece of clothing.', 'Hyppää loikan yli, tai se vie vaatteen.'],
  'dog.sofa': ['Too small for the sofa...', 'Ei yllä sohvalle...'], 'dog.sofaText': ['...for {n}. Then it scrambles up!', '...{n} ajan. Sitten se kapuaa ylös!'],
  'dog.opens': ['Opens doors', 'Avaa ovia'], 'dog.opensText': ['Paws at it: {n} % each second.', 'Raapii ovea: {n} % sekunnissa.'],
  'dog.stopped': ['Stopped by doors', 'Ovi pysäyttää sen'], 'dog.stoppedBark': ['Shut one between you and it goes quiet.', 'Sulje ovi väliinne, niin se hiljenee.'], 'dog.stoppedText': ['Shut the door behind you!', 'Sulje ovi perässäsi!'],

  // ---- Santa's film-wink lines: what the bubble says (the voice stays as it is) ----
  'q.clever': ['Clever girl...', 'Fiksu tyttö...'],
  'q.diehard.enter': ['Come out to the roof, have a few cookies...', 'Tule katolle, syödään pari piparia...'], 'q.diehard.mid': ['Now I have boots. Ho, ho, ho.', 'Nyt minulla on saappaat. Ho, ho, ho.'],
  'q.diehard.hit': ['Nine million dogs in the world, and I get these.', 'Yhdeksän miljoonaa koiraa, ja minä saan nämä.'], 'q.diehard.win': ['Yippee-ki-yay, Mr. Barker.', 'Jippijaijee, herra Haukku.'],
  'q.traps.enter': ['This is my chimney. I have to deliver it.', 'Tämä on minun piippuni. Minä hoidan tämän.'], 'q.traps.mid': ['Aaaaah!', 'Aaaaah!'], 'q.traps.hit': ['Keep the coat, ya fluffy animal.', 'Pidä takki, senkin karvapallo.'], 'q.traps.win': ['Merry Christmas, ya fluffy animal.', 'Hyvää joulua, senkin karvapallo.'],
  'q.pet.enter': ['No light, no water, no snacks. Easy.', 'Ei valoa, ei vettä, ei herkkuja. Helppoa.'], 'q.pet.mid': ['Uh-oh. After midnight.', 'Voi ei. Yli puolenyön.'], 'q.pet.hit': ['Bright light! Bright light!', 'Kirkas valo! Kirkas valo!'], 'q.pet.win': ['He\'s a keeper. Mostly.', 'Tämän voi pitää. Melkein aina.'],
  'q.outpost.enter': ['First dog I see without breath gets the kennel.', 'Se joka ei hengitä, menee tarhaan.'], 'q.outpost.mid': ['You\'ve got to be kidding me.', 'Tämän on pakko olla pilaa.'], 'q.outpost.hit': ['Nobody trusts any dog now.', 'Nyt ei luoteta yhteenkään koiraan.'],
  'q.outpost.win': ['Why don\'t we just wait here a while... see what happens.', 'Odotellaan tässä hetki... katsotaan, mitä tapahtuu.'],
  'q.puppies.enter': ['Fifteen? I counted a hundred and one.', 'Viisitoista? Minä laskin satayksi.'], 'q.puppies.mid': ['Too many spots!', 'Liikaa pilkkuja!'], 'q.puppies.win': ['Not one for a coat, thank you.', 'Turkiksi ei yhtäkään, kiitos.'],
  'q.scissors.enter': ['Hello? Anybody home?', 'Huhuu? Onko ketään kotona?'], 'q.scissors.mid': ['Now that is a haircut.', 'No siinä vasta kampaus.'], 'q.scissors.hit': ['I know. You didn\'t mean it.', 'Tiedän. Et tehnyt sitä tahallasi.'], 'q.scissors.win': ['Hold my sack? ...Never mind.', 'Pitäisitkö säkkiä? ...Antaa olla.'],
  'q.ghosts.enter': ['I ain\'t afraid of no dogs.', 'En minä mitään koiria pelkää.'], 'q.ghosts.mid': ['He chilled me.', 'Se hyyti minut.'], 'q.ghosts.hit': ['Who am I gonna call?', 'Kenelle minä nyt soitan?'], 'q.ghosts.win': ['I came, I saw, I delivered.', 'Tulin, näin, jätin lahjat.'],
  'q.hotel.enter': ['Heeere\'s Santa!', 'Tääällä on pukki!'], 'q.hotel.mid': ['All work and no cookies...', 'Pelkkää työtä, ei pipareita...'], 'q.hotel.hit': ['Come and play with us? No thanks.', 'Leikkimään kanssanne? Ei kiitos.'], 'q.hotel.win': ['Never staying in room 237.', 'Huoneeseen 237 en jää ikinä.'],
  'q.castle.enter': ['Third floor. The one corridor I was told to skip.', 'Kolmas kerros. Juuri se kielletty käytävä.'], 'q.castle.mid': ['One tune, and it\'s a puppy.', 'Yksi sävel, ja se on kuin pentu.'], 'q.castle.hit': ['Three heads. One coat. Bad odds.', 'Kolme päätä. Yksi takki. Huono juttu.'], 'q.castle.win': ['Good boy. Good boy. Good boy.', 'Hyvä poika. Hyvä poika. Hyvä poika.'],
  'q.cat.enter': ['Hello, kitty.', 'Hei, kisuli.'], 'q.cat.mid': ['Nine lives. Eight now.', 'Yhdeksän henkeä. Nyt kahdeksan.'], 'q.cat.hit': ['Bad kitty.', 'Tuhma kisu.'], 'q.cat.win': ['Meow.', 'Miau.'],
  'q.herders.enter': ['Korvatunturi. Koti.', 'Korvatunturi. Koti.'], 'q.herders.mid': ['Ne luulevat, että minä olen se pukki.', 'Ne luulevat, että minä olen se pukki.'], 'q.herders.hit': ['Varovasti, pojat!', 'Varovasti, pojat!'], 'q.herders.win': ['Kiltit lapset saavat lahjat.', 'Kiltit lapset saavat lahjat.'],
  'q.grinch.enter': ['My heart is two sizes too small tonight.', 'Sydämeni on tänään kaksi numeroa liian pieni.'], 'q.grinch.mid': ['Oops.', 'Hups.'], 'q.grinch.win': ['Maybe Christmas doesn\'t come from a sack.', 'Ehkä joulu ei tulekaan säkistä.'],

  // ---- waiting card (3D) ----
  'load.reindeer': ['Waking the reindeer', 'Herätellään poroja'], 'load.lights': ['Lighting the northern lights', 'Sytytellään revontulia'], 'load.sleigh': ['Polishing the sleigh', 'Kiillotetaan rekeä'],
  'load.dog': ['Whistling for the dog', 'Vihelletään koiraa'], 'load.snow': ['Shovelling snow onto the roof', 'Lapioidaan lunta katolle'], 'load.harness': ['Harnessing the reindeer', 'Valjastetaan poroja'],
  'load.stars': ['Hanging up the stars', 'Ripustetaan tähtiä'], 'load.lantern': ['Lighting the lantern', 'Sytytetään lyhty'], 'load.straight': [' · going straight in', ' · sitten suoraan sisään'],
  'load.furniture': ['Carrying in the furniture', 'Kannetaan huonekaluja'], 'load.lamps': ['Lighting the lamps', 'Sytytellään lamppuja'], 'load.dogs': ['Waking the dogs... quietly', 'Herätellään koiria... hiljaa'],
  'load.walls': ['Putting up the walls', 'Pystytetään seiniä'], 'load.ready': ['Ready', 'Valmista'], 'load.net': ['downloading {n} of {of} MB', 'ladataan {n} / {of} Mt'],
  'tip.tip': ['Tip', 'Vinkki'], 'tip.fact': ['Did you know?', 'Tiesitkö?'],

  // ---- Santa's list (3D) ----
  'list.take': ['{gifts} to take', '{gifts} vietävänä'], 'list.lift': [' and a lift', ' ja hissi'], 'list.dogs': ['Dogs: {dogs}.', 'Koirat: {dogs}.'], 'list.and': [' and ', ' ja '],
  'list.special': ['next, a special one ★', 'erikoistalo ★'], 'list.tonight': ['tonight:', 'tänä yönä:'], 'list.first': ['first stop tonight:', 'yön eka pysäkki:'], 'list.last': ['last stop tonight:', 'yön viimeinen pysäkki:'], 'list.next': ['next stop:', 'seuraava pysäkki:'],
  'list.thenHome': ['then: home.', 'sitten: kotiin.'], 'list.thenSurprise': ['then: a surprise ...', 'sitten: yllätys ...'], 'list.then': ['then: {stop} ...', 'sitten: {stop} ...'],
  'list.tap': ['tap to fly there', 'napauta, niin lennetään'], 'list.click': ['click or press Space to fly there', 'klikkaa tai paina välilyöntiä, niin lennetään'],
  'num.1': ['One floor', 'Yksi kerros'], 'num.2': ['Two floors', 'Kaksi kerrosta'], 'num.3': ['Three floors', 'Kolme kerrosta'], 'num.4': ['Four floors', 'Neljä kerrosta'], 'num.5': ['Five floors', 'Viisi kerrosta'],
  'num.6': ['Six floors', 'Kuusi kerrosta'], 'num.7': ['Seven floors', 'Seitsemän kerrosta'], 'num.8': ['Eight floors', 'Kahdeksan kerrosta'], 'num.9': ['Nine floors', 'Yhdeksän kerrosta'],
  'a.yorkie': ['a yorkie', 'yorkki'], 'a.labrador': ['a labrador', 'labradori'], 'a.bulldog': ['a bulldog', 'bulldoggi'], 'a.lapphund': ['a lapphund', 'lapinkoira'], 'a.spitz': ['a spitz', 'pystykorva'], 'a.bernese': ['a bernese', 'berninpaimenkoira'],
  'a.stbernard': ['a St. Bernard', 'bernhardinkoira'], 'a.shiba': ['a shiba', 'shiba'], 'a.akita': ['an akita', 'akita'], 'a.ridgeback': ['a ridgeback', 'ridgeback'], 'a.chihuahua': ['a chihuahua', 'chihuahua'],
  'mind.yorkie': ['Mind the yorkie, it latches on.', 'Varo yorkkia, se tarraa kiinni.'], 'mind.labrador': ['The labrador eats any cookie it finds.', 'Labradori syö joka piparin.'], 'mind.bulldog': ['Let the sleeping bulldog lie.', 'Anna bulldogin nukkua.'],
  'mind.lapphund': ['The lapphund barks and wakes the rest.', 'Lapinkoira haukkuu muut hereille.'], 'mind.spitz': ['The spitz is fast, and zig-zags.', 'Pystykorva on nopea ja juoksee siksakkia.'], 'mind.bernese': ['The bernese is slow, but drags hard.', 'Berninpaimenkoira on hidas mutta painava.'],
  'mind.stbernard': ['The St. Bernard is slow, with a wide bite.', 'Bernhardinkoira on hidas mutta puree laajalta.'], 'mind.shiba': ['The shiba waits, then lunges.', 'Shiba odottaa ja syöksyy.'], 'mind.akita': ['The akita guards the tree.', 'Akita vartioi kuusta.'],
  'mind.ridgeback': ['The ridgeback jumps over low furniture.', 'Ridgeback hyppää matalien huonekalujen yli.'], 'mind.chihuahua': ['The chihuahuas latch on.', 'Chihuahuat tarraavat kiinni.'],

  // ---- development menu ----
  'dev.title': ['Development mode', 'Kehittäjätila'], 'dev.on': ['ON', 'PÄÄLLÄ'], 'dev.off': ['off', 'pois'], 'dev.yes': ['YES', 'KYLLÄ'], 'dev.no': ['no', 'ei'], 'dev.none': ['none', 'ei yhtään'],
  'dev.god': ['God mode: {v}', 'Voittamaton: {v}'], 'dev.godNote': ['God mode: dogs still bite, but no clothes are lost. Changing it reloads the page.', 'Voittamaton: koirat purevat, mutta vaatteet pysyvät päällä. Vaihto lataa sivun uudelleen.'],
  'dev.hard': ['Die Hard mode: {v}', 'Kova yö: {v}'],
  'dev.hardNote': ['Die Hard mode: dogs run faster, see and hear further, wake easily, rip sooner and open doors faster. Cookies last shorter and only one piece of clothing can be found per house. The mum outruns Santa (she is in the Test house, Finland 4 and Japan 3). The tower is always the last house.',
    'Kova yö: koirat juoksevat nopeammin, näkevät ja kuulevat kauemmas, heräävät helposti, repivät vaatteet aiemmin ja avaavat ovet nopeammin. Piparin vauhti loppuu aiemmin, ja talosta löytyy vain yksi vaate. Äiti juoksee pukkia kovempaa (hänet tapaa taloissa Testi, Suomi 4 ja Japani 3). Torni on aina viimeinen talo.'],
  'dev.grinch': ['Grinch night: {v}', 'Grinch-yö: {v}'],
  'dev.grinchNote': ['Grinch night: in every normal house a green Santa takes the gifts. After the last one the tree falls and all the dogs wake up. No high scores. The three houses with rules of their own (traps, pet, herders) stay as they are.',
    'Grinch-yö: tavallisissa taloissa vihreä pukki vie lahjat. Viimeisen jälkeen kuusi kaatuu ja kaikki koirat heräävät. Ei ennätyksiä. Kolme omasääntöistä taloa (ansat, lemmikki, paimenet) pysyvät ennallaan.'],
  'dev.intros': ['Skip dog intros: {v}', 'Ohita koiraesittelyt: {v}'], 'dev.first': ['Next run is a first playthrough: {v}', 'Seuraava peli on ensimmäinen: {v}'],
  'dev.firstNote': ['Runs begun on this device: {n}. Special houses met: {met}. YES forgets both: house 1 is the small brick ranch again and no special house counts as met.',
    'Tällä laitteella aloitettuja pelejä: {n}. Nähdyt erikoistalot: {met}. KYLLÄ unohtaa molemmat: talo 1 on taas pieni tiilitalo, eikä yhtään erikoistaloa lasketa nähdyksi.'],
  'dev.drawn': ['{n}: as drawn', '{n}: arvotaan'], 'dev.specials': ['Special houses of the run', 'Pelin erikoistalot'], 'dev.force': ['Play a run with these special houses', 'Pelaa näillä erikoistaloilla'], 'dev.full': ['Play the whole game from the title', 'Pelaa koko peli alusta'],
  'dev.lift': [' · lift', ' · hissi'], 'dev.turnOff': ['Turn development mode off', 'Poista kehittäjätila käytöstä'], 'dev.tab': ['DEV', 'DEV'], 'dev.tabGod': ['GOD', 'VOITTAMATON'], 'dev.tabHard': ['DIE HARD', 'KOVA'], 'dev.tabGrinch': ['GRINCH', 'GRINCH'],
} as const satisfies Record<string, readonly [en: string, fi: string]>;

/** English words in the level data (names of houses, rooms and places, facts of a listing) in Finnish. The data itself
 *  stays as it is; what is not here is shown as it stands: the German, Japanese, Vietnamese and Finnish names. */
export const DATA_FI: Record<string, string> = {
  // houses
  'Brick ranch': 'Tiilitalo', 'Raised ranch': 'Korotettu tiilitalo', 'Split-level': 'Puolitasotalo', 'Cape Cod': 'Cape Cod -talo', 'Two-story Colonial': 'Siirtomaatalo',
  'The Trap House': 'Ansatalo', 'A Pet for Christmas': 'Lemmikki jouluksi', 'Outpost 31': 'Tukikohta 31', '101st Puppy': '101. pentu', 'Scissors': 'Sakset', 'Who You Gonna Call': 'Kenelle soitetaan?',
  'Room 237': 'Huone 237', 'The Penthouse': 'Kattohuoneisto', 'Office Party, 30th Floor': 'Pikkujoulut, 30. kerros', 'Three Heads, One Lullaby': 'Kolme päätä, yksi kehtolaulu',
  'The Nightingale Floor': 'Satakielilattia', 'Dog Star Station': 'Koirantähden asema', 'Demo: thin house with a lift': 'Demo: kapea talo ja hissi',
  // places
  'Lapland, Finland': 'Suomen Lappi', 'the far north': 'Kaukopohjola', 'Far north': 'Kaukopohjola', 'London': 'Lontoo', 'the Highlands': 'Skotlannin ylämaat', 'Highlands': 'Ylämaat', 'low orbit': 'Maan kiertorata', 'Low orbit': 'Kiertorata',
  // listings: metric, decimal comma
  '3 bed · 2.5 bath · 1,782 sq ft · 1988': '3 mh · 2,5 kph · 166 m² · 1988', '3 bed · 2 bath · 1,548 sq ft · 1957': '3 mh · 2 kph · 144 m² · 1957', '3 bed · 2 bath · 1,200 sq ft · 1960': '3 mh · 2 kph · 111 m² · 1960',
  '3 bed · 2 bath · 1,289 sq ft · 1960': '3 mh · 2 kph · 120 m² · 1960', '4 bed · 2.5 bath · 2,168 sq ft · 1998': '4 mh · 2,5 kph · 201 m² · 1998',
  '4R · 61.67 m² · 1921': '4R · 61,67 m² · 1921', '5DK · 84.87 m² · 1977': '5DK · 84,87 m² · 1977', '4LDK · 97.29 m² · 2005': '4LDK · 97,29 m² · 2005', '3LDK · 89.42 m² · 1997': '3LDK · 89,42 m² · 1997', '7DK · 144.72 m² · 1955': '7DK · 144,72 m² · 1955',
  '3.5 Zimmer · 84 m² · 1974': '3,5 Zimmer · 84 m² · 1974', '5.5 Zimmer · 155 m² · 1958': '5,5 Zimmer · 155 m² · 1958', '3.5 tầng · 210 m² · 3 PN': '3,5 tầng · 210 m² · 3 PN',
  // storeys
  '3rd': '3.', 'Tower': 'Torni', 'Roof': 'Katto',
  // rooms
  'Bedroom': 'Makuuh.', 'Bed': 'Makuuh.', 'Kitchen': 'Keittiö', 'Dining': 'Ruokailu', 'Living': 'Olohuone', 'Room': 'Huone', 'Laundry': 'Pesula', 'Family room': 'Oleskelu', 'Family': 'Oleskelu', 'Utility': 'Kodinh.', 'Garage': 'Autotalli',
  'Hall': 'Eteinen', 'Entry': 'Eteinen', 'Landing': 'Aula', 'Office': 'Toimisto', 'Parents': 'Vanhemmat', 'Kid': 'Lapsi', 'Guests': 'Vieraat', 'Play': 'Leikki', 'Den': 'Pesä', 'Store': 'Varasto', 'Bath': 'Kylpyh.',
  'Radio': 'Radio', 'Rec room': 'Oleskelu', 'Kennel': 'Tarha', 'Bunks': 'Punkat', 'Mess': 'Ruokala', 'Generator': 'Generaattori', 'Morning': 'Aamuhuone', 'Library': 'Kirjasto', 'Drawing room': 'Salonki', 'Nursery': 'Lastenh.',
  'Sewing': 'Ompelu', 'Garden': 'Puutarha', 'Parlour': 'Vierash.', 'Music': 'Musiikki', 'Workshop': 'Verstas', 'Lounge': 'Oleskelu', 'Study': 'Työhuone', 'Gallery': 'Galleria', 'Party': 'Juhlat', 'Boss': 'Pomo', 'Lobby': 'Aula',
  'Building site': 'Työmaa', 'Air duct': 'Ilmakanava', 'Helipad': 'Helikopterikenttä', 'Stairs': 'Portaat', 'Armoury': 'Asehuone', 'Great Hall': 'Suuri sali', 'Airlock': 'Ilmalukko', 'Lab': 'Labra', 'Galley': 'Keittiö', 'Cupola': 'Kupoli',
};
