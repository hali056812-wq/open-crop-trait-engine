const NITROGEN_RULES = Object.freeze({
  Corn: { slope: 0.05, intercept: 1.0, vmaxScale: 1.5 },
  Soybean: { slope: 0.06, intercept: 1.2, vmaxScale: 1.6 },
  Wheat: { slope: 0.045, intercept: 0.8, vmaxScale: 1.3 }
});

let cropWeights = {};

function round(value, digits) {
  return Number(value.toFixed(digits));
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function riskFromNitrogen(nitrogenMassPercent) {
  if (nitrogenMassPercent < 2.0) return "CRITICAL";
  if (nitrogenMassPercent < 2.8) return "HIGH";
  if (nitrogenMassPercent < 3.3) return "MEDIUM";
  return "LOW";
}

function calculateIndices(input) {
  const redDenominator = input.nirMean + input.redMean;
  const redEdgeDenominator = input.nirMean + input.redEdgeMean;

  return {
    ndvi: redDenominator === 0 ? null : round((input.nirMean - input.redMean) / redDenominator, 4),
    ndre:
      redEdgeDenominator === 0
        ? null
        : round((input.nirMean - input.redEdgeMean) / redEdgeDenominator, 4)
  };
}

function estimateCropTraits(input) {
  const weights = cropWeights[input.cropType];
  const nitrogenRule = NITROGEN_RULES[input.cropType];

  const chlorophyllContent = clamp(
    weights.slope * input.redEdgeMean + weights.intercept,
    0,
    100
  );
  const nitrogenMassPercent =
    nitrogenRule.slope * chlorophyllContent + nitrogenRule.intercept;
  const vmax = nitrogenRule.vmaxScale * chlorophyllContent;
  const nitrogenRisk = riskFromNitrogen(nitrogenMassPercent);
  const warnings = [];

  if (input.ndreSlope < -0.01) {
    warnings.push(`Rapid ${input.cropType} health decline signal from negative NDRE slope.`);
  }

  if (nitrogenMassPercent < 2.8) {
    warnings.push(`${input.cropType} nitrogen deficiency risk is elevated.`);
  }

  return {
    cropType: input.cropType,
    chlorophyllContent: round(chlorophyllContent, 1),
    nitrogenMassPercent: round(nitrogenMassPercent, 2),
    vmax: round(vmax, 1),
    nitrogenRisk,
    modelConfidence: {
      chlorophyll: round(weights.r2, 3),
      nitrogen: 0.69,
      vmax: 0.4
    },
    warnings
  };
}

function estimateCropTraitsFromBands(input) {
  return {
    ...estimateCropTraits(input),
    indices: calculateIndices(input)
  };
}

function numberFromForm(formData, key) {
  const value = Number(formData.get(key));

  if (!Number.isFinite(value)) {
    throw new TypeError(`${key} must be a finite number`);
  }

  if (key !== "ndreSlope" && (value < 0 || value > 1)) {
    throw new RangeError(`${key} should be reflectance in the 0..1 range`);
  }

  return value;
}

function setRiskTone(element, risk) {
  element.classList.remove("risk-low", "risk-medium", "risk-high", "risk-critical");
  element.classList.add(`risk-${risk.toLowerCase()}`);
}

function renderWarnings(list, warnings) {
  list.innerHTML = "";

  if (warnings.length === 0) {
    const item = document.createElement("li");
    item.textContent = "No warnings for this input.";
    list.append(item);
    return;
  }

  for (const warning of warnings) {
    const item = document.createElement("li");
    item.textContent = warning;
    list.append(item);
  }
}

function updateWeightsPanel() {
  const cropSelect = document.querySelector("#cropType");
  const weights = cropWeights[cropSelect.value];
  document.querySelector("#modelSlope").textContent = weights.slope.toFixed(3);
  document.querySelector("#modelIntercept").textContent = weights.intercept.toFixed(3);
  document.querySelector("#modelR2").textContent = round(weights.r2, 3).toString();
}

function renderResult(result) {
  document.querySelector("#chlorophyll").textContent = result.chlorophyllContent;
  document.querySelector("#nitrogen").textContent = result.nitrogenMassPercent;
  document.querySelector("#vmax").textContent = result.vmax;
  document.querySelector("#ndvi").textContent = result.indices.ndvi ?? "n/a";
  document.querySelector("#ndre").textContent = result.indices.ndre ?? "n/a";

  const risk = document.querySelector("#risk");
  risk.textContent = result.nitrogenRisk;
  setRiskTone(risk, result.nitrogenRisk);

  renderWarnings(document.querySelector("#warnings"), result.warnings);
  document.querySelector("#jsonOutput").textContent = JSON.stringify(result, null, 2);
}

function readForm() {
  const form = document.querySelector("#predictForm");
  const formData = new FormData(form);

  return {
    cropType: formData.get("cropType"),
    redMean: numberFromForm(formData, "redMean"),
    redEdgeMean: numberFromForm(formData, "redEdgeMean"),
    nirMean: numberFromForm(formData, "nirMean"),
    ndreSlope: numberFromForm(formData, "ndreSlope")
  };
}

function bindForm() {
  const form = document.querySelector("#predictForm");
  const copyButton = document.querySelector("#copyJson");

  function update() {
    try {
      const result = estimateCropTraitsFromBands(readForm());
      renderResult(result);
      updateWeightsPanel();
      document.querySelector("#formError").textContent = "";
    } catch (error) {
      document.querySelector("#formError").textContent = error.message;
    }
  }

  form.addEventListener("input", update);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update();
  });
  copyButton.addEventListener("click", async () => {
    await navigator.clipboard.writeText(document.querySelector("#jsonOutput").textContent);
    copyButton.textContent = "Copied";
    window.setTimeout(() => {
      copyButton.textContent = "Copy JSON";
    }, 1200);
  });

  update();
}

async function init() {
  const response = await fetch("./crop_model_weights.json");
  cropWeights = await response.json();

  const cropSelect = document.querySelector("#cropType");
  for (const crop of Object.keys(cropWeights)) {
    const option = document.createElement("option");
    option.value = crop;
    option.textContent = crop;
    cropSelect.append(option);
  }

  bindForm();
}

init().catch((error) => {
  document.querySelector("#formError").textContent = `Demo failed to load: ${error.message}`;
});
