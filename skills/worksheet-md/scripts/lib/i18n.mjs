// Words the engine prints itself (not the user's content). Built in for
// English, Portuguese, Spanish, French and Arabic; "labels" in the JSON
// overrides any of them, so any language works.

const EN = {
  name: 'Name',
  date: 'Date',
  class: 'Class',
  score: 'Score',
  answerKey: 'Answer key',
  teacherCopy: 'Teacher copy',
  wordBank: 'Word bank',
  across: 'Across',
  down: 'Down',
  findWords: 'Find these words',
  continued: 'continued',
  checkByEye: 'Check the letters by eye.',
  page: 'Page',
};

const BUILT_IN = {
  en: EN,
  pt: {
    name: 'Nome', date: 'Data', class: 'Turma', score: 'Pontuação', answerKey: 'Soluções', teacherCopy: 'Cópia do professor',
    wordBank: 'Banco de palavras', across: 'Horizontais', down: 'Verticais', findWords: 'Encontra estas palavras',
    continued: 'continuação', checkByEye: 'Verifica as letras à vista.', page: 'Página',
  },
  es: {
    name: 'Nombre', date: 'Fecha', class: 'Clase', score: 'Puntuación', answerKey: 'Solucionario', teacherCopy: 'Copia del docente',
    wordBank: 'Banco de palabras', across: 'Horizontales', down: 'Verticales', findWords: 'Busca estas palabras',
    continued: 'continuación', checkByEye: 'Revisa las letras a simple vista.', page: 'Página',
  },
  fr: {
    name: 'Nom', date: 'Date', class: 'Classe', score: 'Note', answerKey: 'Corrigé', teacherCopy: "Copie de l'enseignant",
    wordBank: 'Banque de mots', across: 'Horizontalement', down: 'Verticalement', findWords: 'Trouve ces mots',
    continued: 'suite', checkByEye: 'Vérifier les lettres à l’œil.', page: 'Page',
  },
  ar: {
    name: 'الاسم', date: 'التاريخ', class: 'الصف', score: 'الدرجة', answerKey: 'مفتاح الإجابات', teacherCopy: 'نسخة المعلم',
    wordBank: 'بنك الكلمات', across: 'أفقي', down: 'عمودي', findWords: 'ابحث عن هذه الكلمات',
    continued: 'تابع', checkByEye: 'يتحقق المعلم من شكل الحروف.', page: 'صفحة',
  },
};

export const LABEL_KEYS = Object.keys(EN);

/** Choice letters for matching and multiple choice. Arabic uses the abjad order. */
const CHOICE_LETTERS = {
  default: 'ABCDEFGHIJKL'.split(''),
  ar: ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل'],
};

export function labelsFor(lang, overrides = {}) {
  const base = String(lang || 'en').toLowerCase().split('-')[0];
  return { ...EN, ...(BUILT_IN[base] || {}), ...overrides };
}

export function choiceLetters(lang) {
  const base = String(lang || 'en').toLowerCase().split('-')[0];
  return CHOICE_LETTERS[base] || CHOICE_LETTERS.default;
}

/** Format a number with Western digits in the page's locale (comma decimals in pt, es, fr). */
export function formatNumber(n, lang) {
  const v = Math.round(n * 1e6) / 1e6;
  try {
    return new Intl.NumberFormat(lang || 'en', { maximumFractionDigits: 6, useGrouping: false, numberingSystem: 'latn' }).format(v).replace('-', '−');
  } catch {
    return String(v).replace('-', '−');
  }
}
