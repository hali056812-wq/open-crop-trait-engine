import { estimateCropTraitsFromBands } from "../src/index.js";

const example = estimateCropTraitsFromBands({
  cropType: "Corn",
  redMean: 0.05,
  redEdgeMean: 0.15,
  nirMean: 0.4,
  ndreSlope: 0
});

console.log(JSON.stringify(example, null, 2));
