// Aralync content filter. No dependencies. Edit the lists below to tune what is allowed.
//
// moderate(text) -> { text, masked, flag }
//   text   : the text with profanity replaced by asterisks (f***)
//   masked : true if any word was replaced
//   flag   : null, or why the text must be REJECTED instead of sent:
//              "sexual"   sexual or explicit language
//              "romantic" flirting / dating / pick-up lines
//              "contact"  emails, phone numbers, links, social handles
//
// Profanity and insults are masked (censored) in chat and rejected in names/bios/spots.
// Sexual, romantic and contact-sharing text is always rejected.
// Lists cover English, Tagalog and Cebuano. Short or ambiguous words only match whole
// words (or camelCase / separator / digit-split parts) so "class", "assignment", "CASS",
// "institute", "analysis", "computation", "bilateral" and "cum laude" do not trigger.

// ---- words that get masked in chat (rejected in names/bios/spots) ----
const MASK = `fuck fucker fucking fucked fucks motherfucker motherfucking mf shit bullshit shitty bitch bitches
bastard bastards asshole assholes dumbass jackass badass fatass smartass kickass deadass asswipe asshat ass
idiot moron retard retarded stfu faggot faggots nigger niggers nigga niggas
putangina tangina putang puta gago gaga ulol tarantado bwisit buwisit punyeta pakyu bobo tanga
yawa yawaka piste pisti pisteng`.split(/\s+/);

// ---- single words rejected as sexual/explicit ----
const SEXUAL = `sex sexy sext sexting sexts horny hottie porn porno pornhub hentai nsfw nude nudes
boob boobs boobies tit tits titties titty pussy pussies vagina vaginal vulva clit clitoris
penis dick dicks dickhead cock cocks cocksucker cunt cunts anus anal
cum cums cumming cumshot creampie deepthroat blowjob handjob rimjob gangbang threesome
masturbate masturbation fap orgasm ejaculate ejaculation dildo fetish bdsm
slut sluts slutty whore whores fwb rape rapist pedo pedophile
jakol jakulan kantot kantutan iyot iyotan hindot puki pekpek tite etits pokpok
malibog libog kalibugan bilat oten utin burat puday chupa tsupa bayag tamod`.split(/\s+/);

// ---- safe substrings matched even inside glued all-lowercase text (e.g. "pussyasswetvagina") ----
// Only add words that cannot appear inside ordinary English, Tagalog, Cebuano or campus words.
const SUB_SEX = `pussy pussies vagina vaginal vulva penis clitoris dildo porn hentai nsfw
boob boobs boobies titties titty blowjob handjob rimjob cumshot creampie deepthroat gangbang threesome
masturbat ejaculat orgasm slut whore dickhead cocksuck cockhead cunt nudes sexy
sexlover sexchat phonesex cybersex sexting sextape sexgod sextoy sexvideo hotsex analsex oralsex
sexboy sexgirl sexman sexwoman pussyboy pussygirl dickboy dickgirl bigtits
kantot kantutan iyotan jakol jakulan pekpek pokpok malibog burat hindot tamod
wetass bigass eatass`.split(/\s+/);

const SUB_MASK = `fuck motherfuck shit bullshit bitch bastard asshole dumbass jackass badass fatass
smartass kickass deadass asswipe asshat assface asslick asskiss faggot nigger nigga
putangina tangina punyeta tarantado pakyu`.split(/\s+/);

// ---- single words rejected as flirting ----
const ROMANTIC = `babe babes bebe bae sweetheart cutie jowa ligawan liligawan manliligaw palangga`.split(/\s+/);

// ---- phrases (matched on lower-case letters only) rejected as flirting/dating ----
const ADJ = "hot|sexy|cute|beautiful|handsome|gorgeous|attractive|hottie|cutie";
const ROMANTIC_PHRASES = [
  // "I love you" (but not "love you guys")
  /\bi (really |rly |so |kinda |sort of )?(love|luv|like|miss|adore|fancy) (you|u|ya|yu)\b(?! (guys|all|both|everyone|folks|gals|girls|people|two|three))/,
  /\b(ily|ilu|iloveyou|iluvyou|ilysm|ily2)\b/,
  /\b(be|bee) my (girlfriend|boyfriend|gf|bf|crush|babe|baby|bae|date|valentine|valentines|lover|wife|husband|girl|boo|boy)\b/,
  /\b(sleep|make ?love|hook ?up|make ?out|cuddle|snuggle|kiss|flirt) with (me|you)\b/,
  /\b(go out|dat(e|ing)) with (me|you)( tonight| later| sometime| this weekend| on (saturday|friday|sunday))?$/,
  /\b(date|kiss|marry|cuddle|hit on) (me|you)\b/,
  /\b(hold my hand|netflix and chill|netflix n chill|have sex|having sex)\b/,
  /\b(wanna|want to|lets|let us|can we|will you|would you) (kiss|cuddle|hook ?up|make ?out|be together)\b/,
  /\b(wanna|want to|lets|let us|can we|will you|would you) (go on a )?date( each other| together| tonight| sometime)?$/,
  /\b(are you|are u|r u|ru|you are|youre|u r) (single|taken|dating|in a relationship)\b/,
  new RegExp(`\\b(you are|youre|u r|you look|u look|you looked|ur so|ur very|ur really|ur too) (so |very |really |too |such a |extra |super )?(${ADJ})\\b`),
  new RegExp(`\\bur (${ADJ})$`),
  /\b(my|have a|got a|you are my|youre my|u r my|am i your|im your) crush\b/,
  /\b(looking for|lf|finding|seeking|want|need) (a |an |my )?(girlfriend|boyfriend|gf|bf|jowa|lover|hookup|fwb|babe)\b/,
  /\b(relationship status|love life|dating life|sex life|one night stand|friends with benefits)\b/,
  /\b(send|show|share) (me )?(nudes|pics of you|a pic of you|a selfie|your body|your pic|your picture|ur pic)\b/,
  // Tagalog / Cebuano
  /\b(mahal|love|luv|gusto|crush|miss|sinta|type|payag) kita\b/,
  /\b(ganahan|gimingaw|mingaw|nahigugma) (ko|ta) nimo\b|\b(gihigugma|higugma) (tika|ta ka|ka nako)\b/,
  /\b(ganda|pogi|gwapa|gwapo|guwapo|maganda|cute|sexy|hot) (mo|ka|nimo)\b/,
  /\b(tayo na|tayo nalang|tayo na lang|ligawan kita|liligawan kita|jowain kita|pakasalan kita|bf ta|gf ta|manligaw|nanliligaw)\b/,
  /\b(halik|yakap|kiss) (mo|ko|ta|tayo)\b/,
];

// ---- sharing ways to contact someone outside the app ----
const CONTACT_PHRASES = [
  /\b(add|follow) me (on|thru|through|via|sa)\b/,
  /\b(find|message|msg|text|call|contact|reach|pm|dm|hit) me (on|thru|through|via|sa)\b/,
  /\b(dm|pm) me\b/,
  /\bhmu\b/,
  /\bmy (fb|facebook|ig|insta|instagram|telegram|tg|viber|whatsapp|snap|snapchat|messenger|discord|tiktok|twitter|wechat|kakao|line id)\b/,
  /\b(my|ung|yung|akong) (number|cp|cellphone|contact|email|gmail) (is|ay|na|po)\b/,
  /\b(\w+ )?(at|@) \w+ (dot|\.) (com|net|org|ph|edu|gmail)\b/,
  /\b(gmail|yahoo|hotmail|icloud)\b/,
  /\b(facebook|instagram|telegram|whatsapp|viber|snapchat|messenger|tiktok|wechat|kakaotalk) (me|id|account|link|name)\b/,
];

// raw-text patterns (checked on the original text, not the letters-only version)
const CONTACT_RAW = [
  /[\w.+-]+@[\w-]+\.\w{2,}/i,                         // email
  /(\d[\s().-]*){7,}/,                                // 7+ digits (phone)
  /\b0?9\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b|\+63/,        // PH mobile
  /https?:\/\/|\bwww\.|\b[a-z0-9-]+\.(com|net|org|ph|me|gg|io|ly|co|xyz|app)\b/i, // links
  /(^|\s)@[a-z0-9_.]{3,}/i,                           // @handle
  /\b(fb|ig|insta|tg|snap)\s*[:=\/]\s*\S+/i,
];

const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "@": "a", $: "s", "!": "i", "+": "t", "|": "i", "(": "c" };
const HOMO = {
  а: "a", е: "e", о: "o", р: "p", с: "c", у: "y", х: "x", і: "i", ѕ: "s", ј: "j", ɡ: "g", ӏ: "l",
  А: "A", В: "B", Е: "E", Н: "H", І: "I", Ј: "J", К: "K", М: "M", О: "O", Р: "P", С: "C", Ѕ: "S", Т: "T", Х: "X", У: "Y",
  α: "a", ε: "e", ι: "i", ο: "o", ρ: "p", υ: "u", χ: "x",
};
const foldHomo = s => [...s].map(c => HOMO[c] || c).join("");

const toSet = a => new Set(a);
const MASK_S = toSet(MASK), SEX_S = toSet(SEXUAL), ROM_S = toSet(ROMANTIC);

// Match stretched substrings (e.g. "puuuusssy", "fuuuuck") while preserving double-letter guards
// ("boob" won't match "bob"/"bobo", and "shit" won't match "shiitake").
const toSubRe = w => {
  if (w === "shit") return /s+h+(?:i|i{3,})t+/;
  return new RegExp(w.replace(/(.)\1*/g, m => (m.length > 1 ? `${m[0]}{${m.length},}` : `${m[0]}+`)));
};
const SUB_SEX_RE = SUB_SEX.map(toSubRe);
const SUB_MASK_RE = SUB_MASK.map(toSubRe);
const hasSub = (n, res) => !!n && res.some(re => re.test(n));

// lower-case, fold lookalikes, drop accents, undo l33t, keep letters only
function norm(w) {
  w = foldHomo(w).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let o = "";
  for (const c of w) o += LEET[c] || c;
  return o.replace(/[^a-z]/g, "");
}
// Split a token on camelCase ("PussyAssWetVagina"), separators ("pussy_ass"), and digit runs ("Ass123")
function splitParts(core) {
  const spaced = foldHomo(core)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/[^\p{L}]+/gu, " ")
    .trim();
  return spaced ? spaced.split(/\s+/).map(norm).filter(Boolean) : [];
}
// "fuuuuck" -> "fuck" (only used for words of 4+ letters, so "ass" and "as" never collide)
const squash = w => w.replace(/(.)\1+/g, "$1");
// "asss" -> "ass"
const trim2 = w => w.replace(/(.)\1{2,}/g, "$1$1");
// "loooove" -> "love"
const squash3 = w => w.replace(/(.)\1{2,}/g, "$1");

function lookup(set, n) {
  if (!n) return false;
  if (set.has(n) || set.has(trim2(n))) return true;
  const s = squash(n);
  if (s.length >= 4 && [...set].some(x => x.length >= 4 && squash(x) === s)) return true;
  return false;
}

function moderate(input) {
  const original = String(input ?? "");
  // Allow "cum laude", "magna cum laude", "summa cum laude" (including camelCase / joined forms)
  const text = original.replace(/\b(summa[\s_-]*|magna[\s_-]*)?cum[\s_-]*laude\b/gi, m => m.replace(/\w/g, "x"));
  const out = { text: original, masked: false, flag: null };

  // 1. contact details (raw patterns)
  if (CONTACT_RAW.some(r => r.test(text))) { out.flag = "contact"; return out; }

  const toks = text.split(/(\s+)/); // keep whitespace so we can rebuild the text
  const words = [];                 // {i, core, n, parts}
  toks.forEach((t, i) => {
    if (!t || /^\s+$/.test(t)) return;
    const core = t.replace(/^[^\p{L}\p{N}@$]+|[^\p{L}\p{N}@$]+$/gu, "");
    words.push({ i, core, n: norm(core), parts: splitParts(core) });
  });

  // 2. join runs of 3+ single letters: "f u c k" / "s.e.x.y"
  const maskIdx = new Set();
  for (let k = 0; k < words.length;) {
    let e = k;
    while (e < words.length && words[e].core.length === 1) e++;
    if (e - k >= 3) {
      const joined = words.slice(k, e).map(w => w.n).join("");
      if (lookup(SEX_S, joined)) out.flag = "sexual";
      else if (lookup(ROM_S, joined)) out.flag = out.flag || "romantic";
      else if (lookup(MASK_S, joined)) words.slice(k, e).forEach(w => maskIdx.add(w.i));
      k = e;
    } else k++;
  }

  // 3. whole words, camelCase/separator/digit parts, safe substrings, and adjacent pairs
  for (let k = 0; k < words.length; k++) {
    const w = words[k];
    const cands = w.parts.length ? (w.parts.includes(w.n) ? w.parts : [w.n, ...w.parts]) : [w.n];
    let sexHit = false;
    for (const c of cands) {
      if (!c) continue;
      if (lookup(SEX_S, c)) { out.flag = "sexual"; sexHit = true; break; }
      if (lookup(ROM_S, c)) out.flag = out.flag || "romantic";
      else if (lookup(MASK_S, c)) maskIdx.add(w.i);
    }
    if (!sexHit) {
      if (hasSub(w.n, SUB_SEX_RE)) out.flag = "sexual";
      else if (hasSub(w.n, SUB_MASK_RE)) maskIdx.add(w.i);
    }
    const nx = words[k + 1];
    if (nx) {
      const pair = w.n + nx.n;
      if (pair.length >= 5 && lookup(SEX_S, pair)) out.flag = "sexual";
      else if (pair.length >= 6 && lookup(ROM_S, pair)) out.flag = out.flag || "romantic";
      else if (pair.length >= 6 && lookup(MASK_S, pair)) { maskIdx.add(w.i); maskIdx.add(nx.i); }
    }
  }

  // 4. phrases, on letters-only text (normal tokens + camelCase/separator-split tokens)
  const flat = words.map(w => squash3(w.n)).filter(Boolean).join(" ");
  const flatSplit = words.flatMap(w => (w.parts.length > 1 ? w.parts : (w.n ? [w.n] : []))).map(squash3).filter(Boolean).join(" ");
  const flats = flatSplit && flatSplit !== flat ? [flat, flatSplit] : [flat];
  if (!out.flag && flats.some(f => ROMANTIC_PHRASES.some(r => r.test(f)))) out.flag = "romantic";
  if (!out.flag && flats.some(f => CONTACT_PHRASES.some(r => r.test(f)))) out.flag = "contact";
  if (out.flag) return out;

  // 5. mask
  if (maskIdx.size) {
    out.masked = true;
    out.text = toks.map((t, i) => (maskIdx.has(i) ? t.replace(/[\p{L}\p{N}@$]/gu, "*") : t)).join("");
  }
  return out;
}

module.exports = { moderate };
