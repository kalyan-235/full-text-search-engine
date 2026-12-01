
const highlightText = require("./services/highlighter");

const content =
  "React is a JavaScript library used for building user interfaces.";

const searchTerms = ["react"];

const result = highlightText(content, searchTerms);

console.log("Original Content:");
console.log(content);

console.log("\nHighlighted Content:");
console.log(result);

// Test fuzzy search matching
const fuzzyResult = highlightText(
  "React helps developers create applications.",
  ["react", "creat"]
);

console.log("\nFuzzy Highlighting:");
console.log(fuzzyResult);
