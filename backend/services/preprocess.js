
const tokenize = require("./tokenizer");
const removeStopWords = require("./stopWords");
const porterStemmer = require("./porterStemmer");

// Complete preprocessing pipeline
function preprocess(text) {
  // Stage 1: Tokenization + normalization
  const tokens = tokenize(text);

  // Stage 2: Stop-word elimination
  const filteredWords = removeStopWords(tokens);

  // Stage 3: Porter stemming
  const stemmedWords = filteredWords
    .map(word => porterStemmer(word))
    .filter(Boolean);

  return stemmedWords;
}

// Useful for debugging and understanding each stage
function preprocessWithStages(text) {
  const tokens = tokenize(text);
  const filteredWords = removeStopWords(tokens);

  const stemmedWords = filteredWords
    .map(word => porterStemmer(word))
    .filter(Boolean);

  return {
    originalText: text,
    tokens,
    filteredWords,
    stemmedWords
  };
}

module.exports = preprocess;
module.exports.preprocessWithStages = preprocessWithStages;
