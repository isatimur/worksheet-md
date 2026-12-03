// Letters for puzzle grids. A "letter" is one user-perceived character
// (a grapheme), so accents, Arabic marks and emoji-free scripts stay whole.

const SEG = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const LETTERISH = /[\p{L}\p{N}]/u;

function upper(text, lang) {
  try {
    return text.toLocaleUpperCase(lang || undefined);
  } catch {
    return text.toUpperCase();
  }
}

/** Split a word into grid letters: NFC, upper case, no spaces, hyphens or apostrophes. */
export function letters(word, lang) {
  const text = upper(String(word ?? '').normalize('NFC'), lang);
  return [...SEG.segment(text)].map((s) => s.segment).filter((g) => LETTERISH.test(g));
}

const ALPHABETS = {
  Latin: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  Arabic: 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي',
  Hebrew: 'אבגדהוזחטיכלמנסעפצקרשת',
  Cyrillic: 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ',
  Greek: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ',
  Armenian: 'ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ',
  Georgian: 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ',
};
const SCRIPTS = Object.keys(ALPHABETS);

/** The main script of a set of letters: Latin, Arabic, ... or null for others (CJK, Thai, ...). */
export function scriptOf(list) {
  const counts = {};
  for (const g of list) {
    for (const s of SCRIPTS) {
      if (new RegExp(`\\p{Script=${s}}`, 'u').test(g)) {
        counts[s] = (counts[s] || 0) + 1;
        break;
      }
    }
  }
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : null;
}

/**
 * Letters to fill the empty cells of a word search: the alphabet of the
 * words' script plus every letter the words use (so Ñ or ة can appear too).
 * For a script with no built-in alphabet, only the words' own letters.
 */
export function fillerLetters(wordLetters, override, lang) {
  if (override) return [...new Set(letters(override, lang))];
  const used = [...new Set(wordLetters.flat())];
  const script = scriptOf(used);
  const base = script ? [...ALPHABETS[script]] : [];
  return [...new Set([...base, ...used])];
}

const RTL = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;

/** True when the text holds a right-to-left letter. */
export function hasRtl(text) {
  return RTL.test(String(text ?? ''));
}
