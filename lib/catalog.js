// Steam app IDs. A game can appear in multiple genres, once per genre.
const missingCovers = new Set(require('./missing-covers.json'));
const games = {
  1091500:'Cyberpunk 2077', 271590:'Grand Theft Auto V Legacy', 3240220:'Grand Theft Auto V Enhanced',
  12210:'Grand Theft Auto IV: Complete Edition', 12220:'Grand Theft Auto: Episodes from Liberty City',
  1546970:'Grand Theft Auto III – The Definitive Edition', 1546990:'Grand Theft Auto: Vice City – The Definitive Edition',
  1547000:'Grand Theft Auto: San Andreas – The Definitive Edition', 1174180:'Red Dead Redemption 2',
  2668510:'Red Dead Redemption', 1245620:'ELDEN RING', 374320:'DARK SOULS III', 570940:'DARK SOULS: REMASTERED',
  335300:'DARK SOULS II: Scholar of the First Sin', 814380:'Sekiro™: Shadows Die Twice', 236430:'DARK SOULS II',
  1086940:"Baldur's Gate 3", 292030:'The Witcher 3: Wild Hunt', 20920:'The Witcher 2: Assassins of Kings',
  20900:'The Witcher', 489830:'The Elder Scrolls V: Skyrim Special Edition', 377160:'Fallout 4', 22380:'Fallout: New Vegas',
  435150:'Divinity: Original Sin 2', 367520:'Hollow Knight', 1030300:'Hollow Knight: Silksong',
  1142710:'Total War: WARHAMMER III', 594570:'Total War: WARHAMMER II', 364360:'Total War: WARHAMMER',
  289070:"Sid Meier’s Civilization VI", 8930:"Sid Meier’s Civilization V", 394360:'Hearts of Iron IV',
  236850:'Europa Universalis IV', 281990:'Stellaris', 1158310:'Crusader Kings III', 255710:'Cities: Skylines',
  949230:'Cities: Skylines II', 427520:'Factorio', 526870:'Satisfactory', 294100:'RimWorld', 457140:'Oxygen Not Included',
  268500:'XCOM 2', 200510:'XCOM: Enemy Unknown', 1466860:'Age of Empires IV', 813780:'Age of Empires II: Definitive Edition',
  933110:'Age of Empires III: Definitive Edition', 1938090:'Company of Heroes 3', 231430:'Company of Heroes 2',
  620:'Portal 2', 400:'Portal', 105600:'Terraria', 413150:'Stardew Valley', 264710:'Subnautica',
  848450:'Subnautica: Below Zero', 275850:"No Man's Sky", 361420:'Astroneer', 753640:'Outer Wilds',
  1593500:'God of War', 2322010:'God of War Ragnarök', 1817070:"Marvel's Spider-Man Remastered", 1817190:"Marvel's Spider-Man: Miles Morales",
  2651280:"Marvel's Spider-Man 2", 2215430:'Ghost of Tsushima DIRECTOR’S CUT', 1259420:'Days Gone', 1888930:'The Last of Us Part I',
  2531310:'The Last of Us Part II Remastered', 1190460:'Death Stranding', 1850570:'DEATH STRANDING DIRECTOR’S CUT',
  1426210:'It Takes Two', 1222700:'A Way Out', 383870:'Firewatch', 936790:'Life is Strange: True Colors',
  504230:'Celeste', 445980:'Wizard of Legend', 253230:'A Hat in Time',
  1551360:'Forza Horizon 5', 2108330:'Forza Horizon 4', 244210:'Assetto Corsa', 805550:'Assetto Corsa Competizione',
  1846380:'Need for Speed Unbound', 1222680:'Need for Speed Heat', 1262560:'Forza Motorsport',
  1630940:'F1 23', 2488620:'F1 24', 1450260:'F1 2020', 1467500:'F1 2021', 1613280:'F1 22',
  227300:'Euro Truck Simulator 2', 270880:'American Truck Simulator', 1465360:'SnowRunner',
  284160:'BeamNG.drive', 690790:'DiRT Rally 2.0', 634280:'DiRT 4', 310560:'DiRT Rally',
  1699150:'WRC Generations', 391220:'Rise of the Tomb Raider', 1085660:'Destiny 2', 359550:'Tom Clancy’s Rainbow Six Siege',
  3590:'Plants vs. Zombies', 1172470:'Apex Legends',  570:'Dota 2', 730:'Counter-Strike 2',
  440:'Team Fortress 2', 578080:'PUBG: BATTLEGROUNDS', 550:'Left 4 Dead 2', 4000:'Garry’s Mod',
  230410:'Warframe', 252490:'Rust', 346110:'ARK: Survival Evolved', 892970:'Valheim', 251570:'7 Days to Die',
  242760:'The Forest', 1690440:'Sons of the Forest', 815370:'Green Hell', 305620:'The Long Dark', 1055540:'A Short Hike',
  418370:'Resident Evil 7 biohazard', 1196590:'Resident Evil Village', 2050650:'Resident Evil 4',
  883710:'Resident Evil 2', 952060:'Resident Evil 3', 221040:'Resident Evil 6', 21690:'Resident Evil 5',
  2124490:'SILENT HILL 2', 238320:'Outlast', 414700:'Outlast 2', 1301510:'The Outlast Trials',
  57300:'Amnesia: The Dark Descent', 239200:'Amnesia: Rebirth', 1944430:'Amnesia: The Bunker',
  282140:'SOMA', 214490:'Alien: Isolation', 1693980:'Dead Space', 268050:'The Evil Within', 601430:'The Evil Within 2',
  739630:'Phasmophobia', 1929610:'Demonologist', 381210:'Dead by Daylight', 1002300:'Fear & Hunger',
  274520:'Darkwood', 1295920:'The Mortuary Assistant', 1275890:'DEVOUR', 967800:'Pacify',
  22000:'World of Goo', 250900:'The Binding of Isaac: Rebirth', 1145360:'Hades', 1145350:'Hades II',
  108600:'Project Zomboid', 221100:'DayZ',  1053730:'The Last of Us Part I',
  1392860:'Sons of the Forest', 1240440:'Halo Infinite', 976730:'Halo: The Master Chief Collection',
  3810:'BioShock', 409710:'BioShock Remastered', 8870:'BioShock Infinite', 782330:'DOOM Eternal',
  379720:'DOOM', 2270:'Wolfenstein: The New Order', 650500:'Wolfenstein II: The New Colossus',
  1172380:'STAR WARS Jedi: Fallen Order', 1774580:'STAR WARS Jedi: Survivor',
  1455840:'Dorfromantik', 976310:'Mortal Kombat 11', 1971870:'Mortal Kombat 1', 1364780:'Street Fighter 6',
  2300:'Quake II', 2310:'QUAKE', 1716740:'Starfield', 
    632470:'Disco Elysium', 640820:'Pathfinder: Kingmaker',
  1184370:'Pathfinder: Wrath of the Righteous', 291650:'Pillars of Eternity', 560130:'Pillars of Eternity II: Deadfire',
    
     632360:'Risk of Rain 2',
   391720:'Layers of Fear', 1358700:'Visage', 1057090:'Ori and the Will of the Wisps',
  387290:'Ori and the Blind Forest: Definitive Edition', 233450:'Prison Architect', 
  1144200:'Ready or Not', 1553030:'Road 96', 310950:'Street Fighter V',
  1659420:'Uncharted: Legacy of Thieves Collection', 1088850:'Titanfall 2', 
  2195250:'EA SPORTS FC 24', 2669320:'EA SPORTS FC 25', 1811260:'FIFA 23', 1506830:'FIFA 22',
  1665460:'eFootball', 2338770:'NBA 2K24', 2878980:'NBA 2K25', 1919590:'NBA 2K23',
  1588010:'PGA TOUR 2K23', 1132100:'PGA TOUR 2K21', 1785650:'TopSpin 2K25', 2561580:'Football Manager 2024',
};

const sections = {
  'RPG': [1086940,292030,20920,20900,489830,377160,22380,435150,1245620,374320,570940,335300,814380,236430,1716740,632470,640820,1184370,291650,560130,1145360,1145350,1091500],
  'Aksiyon': [1091500,271590,3240220,12210,12220,1546970,1546990,1547000,1174180,2668510,1593500,2322010,1817070,1817190,2651280,2215430,1172380,1774580,782330,2270,650500,1240440,976730,1088850,976310,1971870,1364780,310950],
  'Nişancı': [730,440,578080,550,230410,1085660,359550,1172470,1240440,976730,1088850,782330,379720,2270,650500,3810,409710,8870,2300,2310,1144200],
  'Yarış': [1551360,2108330,244210,805550,1846380,1222680,1262560,1630940,2488620,1450260,1467500,1613280,227300,270880,1465360,284160,690790,634280,310560,1699150],
  'Spor': [2195250,2669320,1811260,1506830,1665460,2338770,2878980,1919590,1588010,1132100,1785650,2561580],
  'Hayatta Kalma': [252490,346110,892970,251570,242760,1326470,815370,305620,108600,221100,264710,848450,275850,361420,294100],
  'Korku': [418370,1196590,2050650,883710,952060,221040,21690,2124490,238320,414700,1301510,57300,239200,1944430,282140,214490,1693980,268050,601430,739630,1929610,381210,274520,1295920,1275890,967800,594330,242760,1326470],
  'Macera': [620,400,105600,413150,264710,848450,275850,361420,753640,1593500,2322010,1817070,1817190,2651280,2215430,1259420,1888930,2531310,1190460,1850570,1426210,1222700,383870,936790,253230,1055540,1057090,387290,1659420,504230,367520],
  'Strateji': [1142710,594570,364360,289070,8930,394360,236850,281990,1158310,255710,949230,427520,526870,294100,457140,268500,200510,1466860,813780,933110,1938090,231430,233450,1455840,22000]
};

Object.assign(games, {
  620:'Portal 2', 620980:'Beat Saber', 10580:'Total War: EMPIRE',
  1084600:'My Time at Sandrock', 666140:'My Time at Portia', 1452500:'PowerWash Simulator',
  431240:'Overcooked! 2', 588650:'Dead Cells', 782900:'Human: Fall Flat',
  1868140:'DAVE THE DIVER', 1675200:'Steam Deck',
  1229490:'ULTRAKILL', 250760:'Shovel Knight: Treasure Trove', 268910:'Cuphead',
  460950:'Katana ZERO', 1794680:'Vampire Survivors', 1966720:'Lethal Company',
  391540:'Undertale', 632470:'Disco Elysium', 1455840:'Dorfromantik',
  736260:'Baba Is You', 210970:'The Witness', 257510:'The Talos Principle', 835960:'The Talos Principle 2',
  620530:'The Beginner’s Guide', 1049410:'Superliminal', 1703340:'The Stanley Parable: Ultra Deluxe',
  400790:'Keep Talking and Nobody Explodes', 211820:'Starbound',
  289650:'Assassin’s Creed Unity', 204100:'Max Payne 3', 2131630:'Metal Gear Solid V: The Phantom Pain',
  287700:'Metal Gear Solid V: The Phantom Pain', 367500:'Dragon’s Dogma: Dark Arisen',
  582010:'Monster Hunter: World', 1446780:'Monster Hunter Rise',
  381210:'Dead by Daylight', 787860:'Farming Simulator 19', 1248130:'Farming Simulator 22',
  230410:'Warframe', 1293830:'Forza Horizon 4', 1675200:'Steam Deck'
});
delete games[1675200];
sections['Simülasyon'] = [227300,270880,1465360,284160,255710,949230,1084600,666140,1452500,787860,1248130,1455840];
sections['Bağımsız'] = [367520,1030300,504230,105600,413150,588650,268910,460950,1794680,391540,250760,1229490,1868140,1966720,892970,1057090,387290,736260];
sections['Bulmaca'] = [620,400,210970,257510,835960,736260,1049410,1703340,400790,753640,782900,431240,22000];

// Assign the correct artwork ID for entries not present in the original list.
games[1326470] = 'Sons of the Forest';
games[594330] = 'Visage';
games[1145350] = 'Hades II';
games[1888930] = 'The Last of Us Part I';
games[2531310] = 'The Last of Us Part II Remastered';

// Steam search verified additions.
for (const [category, rows] of Object.entries(require('./catalog-extra.json'))) {
  if (!sections[category]) continue;
  for (const [id, name] of rows) {
    games[id] = name;
    if (!sections[category].includes(id)) sections[category].push(id);
  }
}

function entries(category) {
  const ids = !category || category === 'Tümü' || category === 'all'
    ? [...new Set(Object.values(sections).flat())]
    : sections[category] || [];
  return [...new Set(ids)].filter(id => games[id] && !missingCovers.has(id)).map(appId => ({
    appId, name: games[appId],
    image: `https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/header.jpg`
  }));
}

module.exports = { entries, sections };
