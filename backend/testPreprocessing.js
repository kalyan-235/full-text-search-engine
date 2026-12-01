
const {
  preprocessWithStages
} = require("./services/preprocess");

const text = `
  React IS a Powerful Library for Building
  Modern Applications. Developers are Developing Apps!
`;

const result = preprocessWithStages(text);

console.log("\n--- TEXT PREPROCESSING RESULTS ---");

console.log("\nOriginal Text:");
console.log(result.originalText);

console.log("\nAfter Tokenization:");
console.log(result.tokens);

console.log("\nAfter Stop Word Removal:");
console.log(result.filteredWords);

console.log("\nAfter Porter Stemming:");
console.log(result.stemmedWords);
