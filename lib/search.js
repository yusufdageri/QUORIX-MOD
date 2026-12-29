const { entries } = require('./catalog');

const aliases = { gta:'grand theft auto', rdr:'red dead redemption', cod:'call of duty', nfs:'need for speed', cs:'counter strike', ets2:'euro truck simulator 2' };
const families = [
  { key:'grand theft auto', ids:[3240220,271590,12210,12220,1546970,1546990,1547000], related:[307690,55230,206420,742420,901910,1030840,360430,243470,447040,2239550] },
  { key:'need for speed', ids:[1846380,1222680], related:[1551360,2108330,1262560,244210] },
  { key:'red dead redemption', ids:[1174180,2668510], related:[1030840,360430] },
  { key:'resident evil', ids:[418370,1196590,2050650,883710,952060,221040,21690], related:[1693980,268050,601430] }
];
function normalize(s) {
  return String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
}
function distance(a,b) {
  let row = Array.from({length:b.length+1},(_,i)=>i);
  for (let i=1;i<=a.length;i++) {
    const next=[i];
    for (let j=1;j<=b.length;j++) next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));
    row=next;
  }
  return row[b.length];
}
function prepareQuery(input) {
  const original=normalize(input).slice(0,100);
  const words=original.split(' ');
  if (aliases[words[0]]) words.splice(0,1,...aliases[words[0]].split(' '));
  const vocab=new Set(entries().flatMap(g=>normalize(g.name).split(' ')));
  const corrected=words.map(word=>{
    if (word.length<4 || vocab.has(word)) return word;
    let best=word, score=word.length>7?3:2;
    for (const candidate of vocab) {
      if (Math.abs(candidate.length-word.length)>score) continue;
      const d=distance(word,candidate);
      if (d<score) { best=candidate; score=d; }
    }
    return best;
  }).join(' ');
  return { original, expanded:words.join(' '), corrected };
}
function localMatches(query) {
  const q=prepareQuery(query);
  if (!q.original) return [];
  const roman=['','i','ii','iii','iv','v','vi','vii','viii','ix','x'];
  const numbered=q.corrected.replace(/\b(\d{1,2})$/, (m,n)=>roman[+n] || m);
  const all=entries();
  const family=families.find(f=>q.corrected.startsWith(f.key) || q.expanded.startsWith(f.key));
  const scores=new Map();
  for (const g of all) {
    const name=normalize(g.name);
    if (name===numbered || name.startsWith(numbered+' ')) scores.set(g.appId,110);
    else if (name===q.corrected) scores.set(g.appId,100);
    else if (name.includes(q.corrected)) scores.set(g.appId,80);
    else if (q.corrected.split(' ').every(w=>name.split(' ').some(n=>n.startsWith(w)))) scores.set(g.appId,65);
  }
  if (family) {
    family.ids.forEach(id=>scores.set(id,Math.max(scores.get(id)||0,55)));
    family.related.forEach(id=>scores.set(id,Math.max(scores.get(id)||0,25)));
  }
  const extra = {
    307690:'Sleeping Dogs: Definitive Edition',55230:'Saints Row: The Third',206420:'Saints Row IV',
    742420:'Saints Row: The Third Remastered',901910:'Saints Row',1030840:'Mafia: Definitive Edition',
    360430:'Mafia III: Definitive Edition',243470:'Watch Dogs',447040:'Watch Dogs 2',2239550:'Watch Dogs: Legion'
  };
  const byId=new Map(all.map(g=>[g.appId,g]));
  for (const [id,name] of Object.entries(extra)) byId.set(+id,{appId:+id,name,image:`https://cdn.cloudflare.steamstatic.com/steam/apps/${id}/header.jpg`});
  return [...scores].sort((a,b)=>b[1]-a[1]).map(([id])=>byId.get(id)).filter(Boolean);
}
module.exports={ normalize, prepareQuery, localMatches };
