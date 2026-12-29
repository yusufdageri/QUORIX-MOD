"""Resolve curated game names against Steam search; retain exact matches only."""
import concurrent.futures, json, re, subprocess, unicodedata, urllib.parse
from pathlib import Path

root = Path(__file__).resolve().parent.parent
groups = {
    'RPG': ['Grim Dawn','Last Epoch','Path of Exile','Path of Exile 2','Wolcen: Lords of Mayhem','Dragon Age: Inquisition','Dragon Age: Origins - Ultimate Edition','Mass Effect Legendary Edition','Kingdoms of Amalur: Re-Reckoning','Tales of Arise','Tales of Berseria','Ni no Kuni Wrath of the White Witch Remastered','OCTOPATH TRAVELER','OCTOPATH TRAVELER II','Persona 5 Royal','Persona 4 Golden','Persona 3 Reload','NieR:Automata','NieR Replicant ver.1.22474487139...','Sea of Stars'],
    'Aksiyon': ['Dishonored','Dishonored 2','Wolfenstein: The New Order','Wolfenstein II: The New Colossus','DOOM Eternal','DOOM','Titanfall 2','Wolfenstein: The Old Blood','Dishonored: Death of the Outsider','Metal Gear Rising: Revengeance','Batman: Arkham City','Batman: Arkham Knight','Batman: Arkham Asylum GOTY Edition','Mad Max','Just Cause 3','Just Cause 4','Ghostrunner','Ghostrunner 2'],
    'Macera': ['Tomb Raider','Shadow of the Tomb Raider','Uncharted: Legacy of Thieves Collection','Control Ultimate Edition','Beacon Pines','The Artful Escape','Spiritfarer: Farewell Edition','To the Moon','Firewatch','What Remains of Edith Finch','The Stanley Parable: Ultra Deluxe','Oxenfree','Oxenfree II: Lost Signals','Stray','Sable','Journey','The Walking Dead','The Walking Dead: Season Two'],
    'Yarış': ['Project CARS 2','Project CARS 3','rFactor 2','Automobilista 2','Circuit Superstars','Trackmania','Trackmania Nations Forever','Wreckfest','Dakar Desert Rally','F1 2020','F1 2021','F1 22','F1 23','F1 24','Need for Speed Heat','Need for Speed Unbound','Burnout Paradise Remastered','DiRT Rally','DiRT 4','Hotshot Racing'],
    'Korku': ['Outlast','Outlast 2','The Outlast Trials','Dead Space','Dead Space 2','Dead Space 3','SOMA','Amnesia: The Dark Descent','Amnesia: Rebirth','Amnesia: The Bunker','Alien: Isolation','Little Nightmares','Little Nightmares II','SIGNALIS','Darkwood','MADiSON','Visage','Layers of Fear (2016)','Observer: System Redux','Still Wakes the Deep'],
    'Strateji': ['Endless Space 2','Endless Legend','Surviving Mars','Against the Storm','Mindustry','Northgard','Anno 1800','Anno 1404 - History Edition','Total War: THREE KINGDOMS','Total War: SHOGUN 2','Total War: ROME II - Emperor Edition','Warhammer 40,000: Battlesector','Into the Breach','FTL: Faster Than Light','Slay the Spire','Wargroove','Frostpunk','Frostpunk 2'],
    'Simülasyon': ['The Sims 4','The Sims 3','Planet Zoo','Planet Coaster','Planet Coaster 2','House Flipper','House Flipper 2','PowerWash Simulator','Farming Simulator 22','Farming Simulator 25','Cooking Simulator','Car Mechanic Simulator 2021','PC Building Simulator','American Truck Simulator','MudRunner','Construction Simulator'],
    'Bağımsız': ['Balatro','Loop Hero','Neon White','Crab Game','Potion Craft: Alchemist Simulator','Crystal Project','Blasphemous','Blasphemous 2','Tun ic','TUNIC','Dredge','Cult of the Lamb','Inscryption','Hyper Light Drifter','A Short Hike','Spelunky 2','Rogue Legacy 2','The Messenger','Shovel Knight: Treasure Trove'],
    'Bulmaca': ['The Entropy Centre','The Case of the Golden Idol','The Rise of the Golden Idol','The Talos Principle 2','The Room','The Room Two','The Room 4: Old Sins','The Witness','Baba Is You','Patrick’s Parabox','Cocoon','Chants of Sennaar','Viewfinder','The Swapper','Antichamber','Manifold Garden'],
    'Spor': ['EA SPORTS FC 25','NBA 2K24','NBA 2K25','Football Manager 2024','Football Manager 2023','PGA TOUR 2K23','Session: Skate Sim','Skater XL','Descenders','Lonely Mountains: Downhill','OlliOlli World','Riders Republic'],
    'Hayatta Kalma': ['Enshrouded','Necesse','Core Keeper','V Rising','The Planet Crafter','Icarus','Astroneer','Raft','Grounded','Stranded Deep','The Riftbreaker','Smalland: Survive the Wilds','Forever Skies','Abiotic Factor'],
    'Nişancı': ['Titanfall 2','Halo Infinite','Halo: The Master Chief Collection','Battlefield V','Battlefield 1','Battlefield 2042','Deep Rock Galactic','PAYDAY 2','PAYDAY 3','ULTRAKILL','DUSK','Prodeus','Roboquest','Gunfire Reborn']
}

def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFKD', s.casefold()) if c.isalnum())

def resolve(name):
    url = 'https://store.steampowered.com/api/storesearch/?' + urllib.parse.urlencode({'term':name,'l':'english','cc':'US'})
    try:
        raw = subprocess.check_output(['curl.exe','-fsSL','--max-time','15',url], stderr=subprocess.DEVNULL)
        return next((x for x in json.loads(raw).get('items',[]) if norm(x['name']) == norm(name) and x.get('type') == 'app'), None)
    except Exception:
        return None

existing = json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./lib/catalog').entries().map(g=>g.appId)))"], cwd=root))
seen = set(existing)
names = list(dict.fromkeys(n for group in groups.values() for n in group))
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    found = dict(zip(names, pool.map(resolve, names)))
result = {}
for category, names in groups.items():
    result[category] = []
    for name in names:
        item = found.get(name)
        if item and item['id'] not in seen:
            seen.add(item['id'])
            result[category].append([item['id'],item['name']])
(root/'lib/catalog-extra.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf8')
print('New games:', sum(map(len,result.values())), 'of',len(found),'searched')
