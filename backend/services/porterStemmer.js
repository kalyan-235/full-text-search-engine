
function isConsonant(word, index) {
  const char = word[index];

  if ("aeiou".includes(char)) return false;
  if (char === "y") {
    return index === 0 || !isConsonant(word, index - 1);
  }

  return true;
}

// Calculate Porter measure (m)
function measure(word) {
  let count = 0;

  for (let i = 0; i < word.length - 1; i++) {
    if (
      !isConsonant(word, i) &&
      isConsonant(word, i + 1)
    ) {
      count++;
    }
  }

  return count;
}

// Check whether word contains a vowel
function hasVowel(word) {
  for (let i = 0; i < word.length; i++) {
    if (!isConsonant(word, i)) return true;
  }

  return false;
}

// Check consonant-vowel-consonant ending
function isCVC(word) {
  const len = word.length;

  if (len < 3) return false;

  return (
    isConsonant(word, len - 3) &&
    !isConsonant(word, len - 2) &&
    isConsonant(word, len - 1) &&
    !"wxy".includes(word[len - 1])
  );
}

// Remove suffix only when measure is greater than minimum
function replaceSuffix(word, suffix, replacement, minMeasure = 0) {
  if (!word.endsWith(suffix)) return word;

  const stem = word.slice(0, -suffix.length);

  if (measure(stem) > minMeasure) {
    return stem + replacement;
  }

  return word;
}

function porterStemmer(word) {
  if (word.length <= 2) return word;

  // Step 1a: Plurals
  if (word.endsWith("sses")) {
    word = word.slice(0, -2);
  } else if (word.endsWith("ies")) {
    word = word.slice(0, -2);
  } else if (word.endsWith("ss")) {
    // Keep ss unchanged
  } else if (word.endsWith("s")) {
    word = word.slice(0, -1);
  }

  // Step 1b: Past tense and -ing
  if (word.endsWith("eed")) {
    word = replaceSuffix(word, "eed", "ee", 0);
  } else {
    let changed = false;

    for (const suffix of ["ed", "ing"]) {
      if (word.endsWith(suffix)) {
        const stem = word.slice(0, -suffix.length);

        if (hasVowel(stem)) {
          word = stem;
          changed = true;
          break;
        }
      }
    }

    if (changed) {
      if (/(at|bl|iz)$/.test(word)) {
        word += "e";
      } else if (
        /(bb|dd|ff|gg|mm|nn|pp|rr|tt)$/.test(word)
      ) {
        word = word.slice(0, -1);
      } else if (measure(word) === 1 && isCVC(word)) {
        word += "e";
      }
    }
  }

  // Step 1c: Replace y with i
  if (
    word.endsWith("y") &&
    hasVowel(word.slice(0, -1))
  ) {
    word = word.slice(0, -1) + "i";
  }

  // Step 2: Longer suffix replacements
  const step2 = [
    ["ational", "ate"],
    ["tional", "tion"],
    ["enci", "ence"],
    ["anci", "ance"],
    ["izer", "ize"],
    ["abli", "able"],
    ["alli", "al"],
    ["entli", "ent"],
    ["eli", "e"],
    ["ousli", "ous"],
    ["ization", "ize"],
    ["ation", "ate"],
    ["ator", "ate"],
    ["alism", "al"],
    ["iveness", "ive"],
    ["fulness", "ful"],
    ["ousness", "ous"],
    ["aliti", "al"],
    ["iviti", "ive"],
    ["biliti", "ble"],
    ["logi", "log"]
  ];

  for (const [suffix, replacement] of step2) {
    if (word.endsWith(suffix)) {
      word = replaceSuffix(word, suffix, replacement, 0);
      break;
    }
  }

  // Step 3: Suffix reductions
  const step3 = [
    ["icate", "ic"],
    ["ative", ""],
    ["alize", "al"],
    ["iciti", "ic"],
    ["ical", "ic"],
    ["ful", ""],
    ["ness", ""]
  ];

  for (const [suffix, replacement] of step3) {
    if (word.endsWith(suffix)) {
      word = replaceSuffix(word, suffix, replacement, 0);
      break;
    }
  }

  // Step 4: Remove suffix when measure > 1
  const step4 = [
    "al", "ance", "ence", "er", "ic",
    "able", "ible", "ant", "ement", "ment",
    "ent", "ou", "ism", "ate", "iti",
    "ous", "ive", "ize"
  ];

  for (const suffix of step4) {
    if (word.endsWith(suffix)) {
      const stem = word.slice(0, -suffix.length);

      if (measure(stem) > 1) {
        word = stem;
      }

      break;
    }
  }

  // Special Step 4 rule: ion
  if (word.endsWith("ion")) {
    const stem = word.slice(0, -3);

    if (
      measure(stem) > 1 &&
      /[st]$/.test(stem)
    ) {
      word = stem;
    }
  }

  // Step 5a: Remove final e
  if (word.endsWith("e")) {
    const stem = word.slice(0, -1);
    const m = measure(stem);

    if (m > 1 || (m === 1 && !isCVC(stem))) {
      word = stem;
    }
  }

  // Step 5b: Reduce double l
  if (
    word.endsWith("ll") &&
    measure(word) > 1
  ) {
    word = word.slice(0, -1);
  }

  return word;
}

module.exports = porterStemmer;
