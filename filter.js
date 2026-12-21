// Aralync content filter. No dependencies. Edit the lists below to tune what is allowed.
//
// moderate(text, { strict = false }) -> { text, masked, flag }
//   text   : the text with profanity replaced by asterisks (f***)
//   masked : true if any word was replaced
//   flag   : null, or why the text must be REJECTED instead of sent:
//              "sexual"        sexual or explicit language
//              "romantic"      flirting / dating / pick-up lines
//              "contact"       emails, phone numbers, links, social handles
//              "inappropriate" derogatory terms, slurs, or profanity (used in strict profile mode)

// ---- words that get masked in chat and rejected in display names / likings / profiles ----
const MASK = [
  "fuck fucker fucking fucked motherfucker mf shit bullshit shitty shithead dipshit shithole",
  "bitch bitches bitchy bitching bastard bastards asshole assholes ass dumbass dumbasses jackass jackasses smartass fatass",
  "cunt cunts dickhead douche douchebag prick twat wanker scumbag",
  "idiot idiots moron morons retard retards retarded imbecile",
  "stfu gtfo kys",
  "hoe hoes thot skank tramp",
  "fag fags faggot faggots dyke tranny",
  "nigga niggas nigger niggers chink chinks spic kike wetback gook nazi hitler",
  "rapist pedo pedophile terrorist",
  "putangina tangina putang puta gago gaga ulol tarantado bwisit buwisit punyeta pakyu bobo tanga",
  "kupal hinayupak hayop hayup leche letse siraulo gunggong inutil walanghiya demonyo",
  "yawa yawaka piste pisti pisteng buang boang amaw bugo bugok bogo atay giatay yati"
].join(" ").split(/\s+/);

// ---- unambiguous stems blocked even inside compound names/likings (e.g. "Bitch123", "SuperBitch") ----
// ("shit", "rapist", "puta", and "ass" stay in MASK only so words like "therapist", "Yamashita", "computer", and "class" pass.)
const STRICT_SUBSTRINGS = [
  "fuck bitch cunt bastard asshole dumbass jackass smartass fatass",
  "dickhead douchebag whore slut faggot nigger nigga retard pedophile nazi hitler",
  "putangina tangina tarantado punyeta pakyu kupal hinayupak siraulo walanghiya",
  "kantot jakol pokpok malibog giatay pisteng"
].join(" ").split(/\s+/);

// ---- single words that get the message rejected as sexual/explicit ----
const SEXUAL = [
  "sexy sexting sexts horny hottie porn porno pornhub nsfw nude nudes boobs boobies tits titties pussy dick dicks",
  "cock cocksucker cum cumming blowjob handjob slut sluts whore whores fwb fuckboy fuccboi",
  "jakol kantot iyot iyoton kayat kayata puki pekpek tite etits burat bayag bilat oten utin pokpok malibog libog malandi"
].join(" ").split(/\s+/);

// ---- single words that get the message rejected as flirting ----
const ROMANTIC = "babe babes bebe bae sweetheart cutie jowa ligawan liligawan manliligaw palangga".split(/\s+/);

// ---- phrases (matched on lower-case letters only) rejected as flirting/dating ----
const ADJ = "hot|sexy|cute|beautiful|handsome|gorgeous|attractive|hottie|cutie";
const ROMANTIC_PHRASES = [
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

const CONTACT_RAW = [
  /[\w.+-]+@[\w-]+\.\w{2,}/i,
  /(\d[\s().-]*){7,}/,
  /\b0?9\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b|\+63/,
  /https?:\/\/|\bwww\.|\b[a-z0-9-]+\.(com|net|org|ph|me|gg|io|ly|co|xyz|app)\b/i,
  /(^|\s)@[a-z0-9_.]{3,}/i,
  /\b(fb|ig|insta|tg|snap)\s*[:=\/]\s*\S+/i,
];

const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "@": "a", $: "s", "!": "i", "+": "t", "|": "i", "(": "c" };
const toSet = a => new Set(a.filter(Boolean));
const MASK_S = toSet(MASK), SEX_S = toSet(SEXUAL), ROM_S = toSet(ROMANTIC);

function norm(w) {
  w = w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let o = "";
  for (const c of w) o += LEET[c] || c;
  return o.replace(/[^a-z]/g, "");
}
// letters only WITHOUT l33t conversion (so "Bitch123" becomes "bitch", not "bitchie")
function alphaOnly(w) {
  return w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
}
const squash = w => w.replace(/(.)\1+/g, "$1");
const trim2 = w => w.replace(/(.)\1{2,}/g, "$1$1");
function squash3(w) { return w.replace(/(.)\1{2,}/g, "$1"); }

function lookup(set, n) {
  if (!n) return false;
  if (set.has(n) || set.has(trim2(n))) return true;
  const s = squash(n);
  if (s.length >= 4 && [...set].some(x => x.length >= 4 && squash(x) === s)) return true;
  return false;
}

function hasStrictSubstring(s) {
  if (!s || s.length < 4) return false;
  const sq = squash(s);
  return STRICT_SUBSTRINGS.some(bad => {
    if (s.includes(bad)) return true;
    // Require double "g" for these two so "Nigeria"/"Niger"/"panigan" pass cleanly.
    if (bad === "nigger") return /n+i+g{2,}e+r+/.test(s);
    if (bad === "nigga") return /n+i+g{2,}a+/.test(s);
    return sq.includes(squash(bad));
  });
}

function moderate(input, opts = {}) {
  const strict = !!opts.strict;
  const original = String(input ?? "");
  // "magna cum laude" is fine
  const text = original.replace(/\b(summa |magna )?cum laude\b/gi, m => m.replace(/\w/g, "x"));
  const out = { text: original, masked: false, flag: null };

  // 1. contact details (raw patterns)
  if (CONTACT_RAW.some(r => r.test(text))) { out.flag = "contact"; return out; }

  const toks = text.split(/(\s+)/);
  const words = [];
  toks.forEach((t, i) => {
    if (!t || /^\s+$/.test(t)) return;
    const core = t.replace(/^[^\p{L}\p{N}@$]+|[^\p{L}\p{N}@$]+$/gu, "");
    words.push({ i, core, n: norm(core), a: alphaOnly(core) });
  });

  // 2. join runs of 3+ single letters: "f u c k" / "b i t c h"
  const maskIdx = new Set();
  for (let k = 0; k < words.length;) {
    let e = k;
    while (e < words.length && words[e].core.length === 1) e++;
    if (e - k >= 3) {
      const joined = words.slice(k, e).map(w => w.n).join("");
      if (lookup(SEX_S, joined) || lookup(ROM_S, joined)) {
        out.flag = out.flag || (lookup(ROM_S, joined) ? "romantic" : "sexual");
      } else if (lookup(MASK_S, joined)) {
        words.slice(k, e).forEach(w => maskIdx.add(w.i));
      }
      k = e;
    } else k++;
  }

  // 3. single words, sub-parts split on _/-/. and adjacent pairs ("tang ina", "walang hiya")
  for (let k = 0; k < words.length; k++) {
    const w = words[k];
    const parts = w.core.split(/[_\-./\\]+/).filter(Boolean);
    const candidates = new Set([w.n, w.a]);
    for (const part of parts) {
      candidates.add(norm(part));
      candidates.add(alphaOnly(part));
    }
    for (const c of candidates) {
      if (!c) continue;
      if (lookup(SEX_S, c)) out.flag = "sexual";
      else if (lookup(ROM_S, c)) out.flag = out.flag || "romantic";
      else if (lookup(MASK_S, c)) maskIdx.add(w.i);
      else if (strict && hasStrictSubstring(c)) {
        maskIdx.add(w.i);
        out.flag = out.flag || "inappropriate";
      }
    }
    const nx = words[k + 1];
    if (nx) {
      const pair = w.n + nx.n;
      const pairA = w.a + nx.a;
      if ((pair.length >= 6 && MASK_S.has(pair)) || (pairA.length >= 6 && MASK_S.has(pairA))) {
        maskIdx.add(w.i);
        maskIdx.add(nx.i);
      }
      if (strict && (hasStrictSubstring(pair) || hasStrictSubstring(pairA))) {
        maskIdx.add(w.i);
        maskIdx.add(nx.i);
        out.flag = out.flag || "inappropriate";
      }
    }
  }

  // 4. phrases & strict compact check (catches "B i t c h" or split custom chips)
  const flat = words.map(w => squash3(w.n)).filter(Boolean).join(" ");
  if (!out.flag && ROMANTIC_PHRASES.some(r => r.test(flat))) out.flag = "romantic";
  if (!out.flag && CONTACT_PHRASES.some(r => r.test(flat))) out.flag = "contact";

  if (strict && !out.flag) {
    const compactN = words.map(w => w.n).join("");
    const compactA = words.map(w => w.a).join("");
    if (hasStrictSubstring(compactN) || hasStrictSubstring(compactA) || lookup(MASK_S, compactN) || lookup(MASK_S, compactA)) {
      out.flag = "inappropriate";
      out.masked = true;
    }
  }

  if (out.flag) return out;

  // 5. mask
  if (maskIdx.size) {
    out.masked = true;
    if (strict) { out.flag = "inappropriate"; return out; }
    out.text = toks.map((t, i) => maskIdx.has(i) ? t.replace(/[\p{L}\p{N}@$]/gu, "*") : t).join("");
  }
  return out;
}

module.exports = { moderate };
