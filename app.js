const VOWELS = ["à","è","ì","ò","ù","ā","ē","ī","ō","ū","c","x","y"];
const CONSONANTS = ["b","d","f","g","h","j","k","l","m","n","p","q","r","s","t","v","w","z"];
const ALLOWED = {
  b:["l","r","w",...VOWELS], d:["l","r","w",...VOWELS], f:["l","r","w",...VOWELS],
  g:["l","r","w",...VOWELS], k:["l","r","w",...VOWELS], p:["l","r","w",...VOWELS],
  q:["l","r","w",...VOWELS], s:["l","r","w",...VOWELS], t:["l","r","w",...VOWELS],
  v:["l","r","w",...VOWELS],
  h:VOWELS, j:VOWELS, l:VOWELS, m:VOWELS,
  n:[...CONSONANTS,...VOWELS], r:[...CONSONANTS,...VOWELS],
  w:VOWELS, z:VOWELS
};
const ENDING_CONSONANTS = new Set(["f","g","j","k","l","m","n","p","r","s","w","z"]);
const BANK = {
  noun:["boom","steen","water","vuur","wind","regen","zon","maan","ster","berg","rivier","bos","blad","bloem","gras","dier","hond","kat","vogel","vis","paard","huis","deur","raam","tafel","stoel","boek","pen","papier","weg","brug","stad","dorp","land","zee","strand","zand","lucht","wolk","sneeuw","ijs","rook","licht","schaduw","geluid","stem","muziek","lied","kleur","vorm","lijn","cirkel","punt","tijd","dag","nacht","morgen","avond","week","jaar","mens","kind","vriend","familie","hand","voet","hoofd","oog","oor","mond","hart","lichaam","school","klas","les","taal","woord","zin","letter","vraag","antwoord","idee","plan","spel","werk","geld","eten","brood","melk","kaas","appel","peer","waterfles","fiets","auto","trein","vliegtuig","computer","scherm","telefoon","sleutel","tas","kleding","schoen","deurbel","tuin","kamer","keuken","bed","deken","kussen","vliegtuig"],
  verb:["lopen","rennen","springen","zitten","staan","liggen","vallen","komen","gaan","zien","kijken","horen","luisteren","spreken","zeggen","vragen","antwoorden","denken","weten","leren","lezen","schrijven","maken","bouwen","breken","openen","sluiten","geven","nemen","houden","dragen","eten","drinken","slapen","wakker worden","spelen","werken","helpen","zoeken","vinden","verliezen","winnen","beginnen","stoppen","groeien","leven","voelen","lachen","huilen","roepen","fluisteren","koken","wassen","kopen","verkopen","rijden","vliegen","zwemmen","tekenen","kleuren","tellen","meten","veranderen","onthouden","vergeten"],
  adjective:["groot","klein","lang","kort","hoog","laag","breed","smal","dik","dun","zwaar","licht","sterk","zwak","snel","traag","warm","koud","heet","nat","droog","hard","zacht","nieuw","oud","jong","mooi","lelijk","goed","slecht","lief","boos","blij","verdrietig","bang","rustig","druk","stil","luid","helder","donker","licht","donkerblauw","rood","blauw","groen","geel","wit","zwart","rond","vierkant","recht","krom","schoon","vuil","vol","leeg","open","dicht","veilig","gevaarlijk","makkelijk","moeilijk","waar","vals"],
  adverb:["hier","daar","boven","beneden","binnen","buiten","links","rechts","vooruit","achteruit","samen","alleen","vaak","soms","nooit","altijd","snel","langzaam","goed","slecht","vandaag","morgen","gisteren","nu","straks","vroeg","laat"],
  other:["ik","jij","hij","zij","het","wij","jullie","zij","de","een","en","of","maar","want","met","zonder","in","op","onder","naast","voor","achter","van","naar","bij","ja","nee","niet","wel","wie","wat","waar","wanneer","waarom","hoe","als","omdat"]
};
const $ = id => document.getElementById(id);
let generated = [];
function parseExisting(text){
  return text.split(/\r?\n/).map(line=>line.split("=")[0].trim().toLocaleLowerCase("nl")).filter(Boolean);
}
function updateExisting(){ $("existingCount").textContent = `${parseExisting($("existing").value).length} bestaande Ārt-woorden herkend`; }
function random(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function isVowel(c){return VOWELS.includes(c);}
function canEnd(c){return isVowel(c)||ENDING_CONSONANTS.has(c);}
function validWord(word){
  const a=[...word];
  if(a.length<2 || isVowel(a[0]) || ["r","z"].includes(a[0]) || !canEnd(a.at(-1))) return false;
  for(let i=0;i<a.length-1;i++){
    if(!ALLOWED[a[i]]?.includes(a[i+1])) return false;
  }
  return true;
}
function makeWord(min,max,used){
  for(let attempt=0;attempt<5000;attempt++){
    const len=min+Math.floor(Math.random()*(max-min+1));
    let word=random(CONSONANTS.filter(c=>c!=="r"&&c!=="z"));
    while([...word].length<len){
      const next=ALLOWED[word.at(-1)];
      if(!next?.length) break;
      word+=random(next);
    }
    if([...word].length===len && validWord(word) && !used.has(word.toLocaleLowerCase("nl"))){
      used.add(word.toLocaleLowerCase("nl")); return word;
    }
  }
  return null;
}
function categoryWords(cat){
  if(cat==="all") return Object.entries(BANK).flatMap(([k,v])=>v.map(x=>({word:x,cat:k})));
  return (BANK[cat]||[]).map(x=>({word:x,cat}));
}
function label(cat){return ({noun:"Zelfstandig naamwoord",verb:"Werkwoord",adjective:"Bijvoeglijk naamwoord",adverb:"Bijwoord",other:"Overig"})[cat];}
function generate(){
  const min=Number($("minLength").value), max=Number($("maxLength").value), amount=Number($("amount").value);
  if(!Number.isInteger(min)||!Number.isInteger(max)||min<2||max<min||max>20){$("status").textContent="Controleer de minimum- en maximumlengte.";return;}
  if(!Number.isInteger(amount)||amount<1||amount>100){$("status").textContent="Kies een aantal tussen 1 en 100.";return;}
  const existing=new Set(parseExisting($("existing").value));
  const used=new Set([...existing,...generated.map(x=>x.ahrt.toLocaleLowerCase("nl"))]);
  const pool=categoryWords($("category").value).filter(x=>x.word.length>=1);
  // Shuffle concepts so each batch draws different meanings before reusing the pool.
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  const batch=[];
  for(const concept of pool){
    if(batch.length>=amount) break;
    const ahrt=makeWord(min,max,used);
    if(ahrt) batch.push({...concept,ahrt});
  }
  generated.push(...batch);
  const out=generated.map(x=>`${x.ahrt} = ${x.word}`).join("\n");
  $("output").textContent=out||"Geen woorden gegenereerd. Vergroot de lengte of kies een andere woordsoort.";
  $("resultCount").textContent=`${generated.length} woorden`;
  $("copy").disabled=!generated.length;$("generateMore").disabled=!generated.length;
  $("status").textContent=batch.length<amount?` ${batch.length} van ${amount} woorden gemaakt. De begrippenlijst of toegestane woordvormen kunnen uitgeput zijn.`:`${batch.length} nieuwe woorden gemaakt.`;
}
$("existing").addEventListener("input",updateExisting);
$("clearExisting").addEventListener("click",()=>{$("existing").value="";updateExisting();});
$("generate").addEventListener("click",generate);
$("generateMore").addEventListener("click",generate);
$("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(generated.map(x=>`${x.ahrt} = ${x.word}`).join("\n"));$("copy").textContent="Gekopieerd!";setTimeout(()=>$("copy").textContent="Kopieer tekst",1400);}catch{$("status").textContent="Kopiëren lukte niet. Selecteer de tekst handmatig."; }});
updateExisting();
