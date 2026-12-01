
const levenshteinDistance = require("./services/levenshtein");

console.log("react vs react:",
  levenshteinDistance("react", "react"));

console.log("recat vs react:",
  levenshteinDistance("recat", "react"));

console.log("reac vs react:",
  levenshteinDistance("reac", "react"));

console.log("javscript vs javascript:",
  levenshteinDistance("javscript", "javascript"));
