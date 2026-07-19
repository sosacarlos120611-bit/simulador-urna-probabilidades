const COLOR_CONFIG = {
  red: {
    label: "Rojo",
    plural: "rojas",
    css: "#ef4444",
    inputId: "red-count"
  },
  blue: {
    label: "Azul",
    plural: "azules",
    css: "#3b82f6",
    inputId: "blue-count"
  },
  green: {
    label: "Verde",
    plural: "verdes",
    css: "#22c55e",
    inputId: "green-count"
  },
  yellow: {
    label: "Amarillo",
    plural: "amarillas",
    css: "#facc15",
    inputId: "yellow-count"
  }
};

const menuToggle = document.querySelector("#menu-toggle");
const navMenu = document.querySelector("#nav-menu");
const form = document.querySelector("#simulation-form");
const replacementSelect = document.querySelector("#replacement");
const drawsInput = document.querySelector("#draws");
const simulationsInput = document.querySelector("#simulations");
const targetColorSelect = document.querySelector("#target-color");
const message = document.querySelector("#form-message");
const urnElement = document.querySelector("#urn");
const urnSummary = document.querySelector("#urn-summary");
const urnStage = document.querySelector("#urn-stage");
const extractedBalls = document.querySelector("#extracted-balls");
const animationStatus = document.querySelector("#animation-status");
const drawCounter = document.querySelector("#draw-counter");
const resetButton = document.querySelector("#reset-button");
const submitButton = form.querySelector('button[type="submit"]');

const theoreticalOutput = document.querySelector("#theoretical-probability");
const experimentalOutput = document.querySelector("#experimental-probability");
const errorOutput = document.querySelector("#absolute-error");
const successOutput = document.querySelector("#success-count");
const analysisText = document.querySelector("#analysis-text");
const historyBody = document.querySelector("#history-body");
const chartCanvas = document.querySelector("#frequency-chart");

function setMobileMenu(open) {
  if (!menuToggle || !navMenu) {
    return;
  }

  menuToggle.classList.toggle("is-active", open);
  navMenu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute(
    "aria-label",
    open ? "Cerrar menú de navegación" : "Abrir menú de navegación"
  );
}

function getCounts() {
  const counts = {};

  Object.entries(COLOR_CONFIG).forEach(([key, config]) => {
    counts[key] = Number(document.querySelector(`#${config.inputId}`).value);
  });

  return counts;
}

function getTotal(counts) {
  return Object.values(counts).reduce((sum, value) => sum + value, 0);
}

function buildUrnArray(counts) {
  const balls = [];

  Object.entries(counts).forEach(([color, amount]) => {
    for (let i = 0; i < amount; i += 1) {
      balls.push(color);
    }
  });

  return balls;
}

function validateConfiguration(counts, draws, simulations, replacement) {
  const values = Object.values(counts);
  const total = getTotal(counts);

  if (values.some((value) => !Number.isInteger(value) || value < 0 || value > 100)) {
    return "Las cantidades de bolas deben ser números enteros entre 0 y 100.";
  }

  if (total === 0) {
    return "La urna debe contener al menos una bola.";
  }

  if (!Number.isInteger(draws) || draws < 1 || draws > 20) {
    return "Las extracciones por experimento deben estar entre 1 y 20.";
  }

  if (replacement === "without" && draws > total) {
    return "Sin reposición, la cantidad de extracciones no puede superar el total de bolas.";
  }

  if (!Number.isInteger(simulations) || simulations < 1 || simulations > 100000) {
    return "La cantidad de simulaciones debe estar entre 1 y 100.000.";
  }

  return "";
}

function combination(n, r) {
  if (r < 0 || r > n) {
    return 0;
  }

  const k = Math.min(r, n - r);
  let result = 1;

  for (let i = 1; i <= k; i += 1) {
    result = (result * (n - k + i)) / i;
  }

  return result;
}

function calculateTheoreticalProbability({
  total,
  targetCount,
  draws,
  replacement
}) {
  if (targetCount === 0) {
    return 0;
  }

  if (targetCount === total) {
    return 1;
  }

  if (replacement === "with") {
    const probabilityOfNoTarget = ((total - targetCount) / total) ** draws;
    return 1 - probabilityOfNoTarget;
  }

  const nonTargetCount = total - targetCount;

  if (draws > nonTargetCount) {
    return 1;
  }

  const waysWithoutTarget = combination(nonTargetCount, draws);
  const totalWays = combination(total, draws);

  return 1 - waysWithoutTarget / totalWays;
}

function simulateExperiment(urn, draws, replacement) {
  const results = [];
  const availableBalls = replacement === "without" ? [...urn] : urn;

  for (let draw = 0; draw < draws; draw += 1) {
    const randomIndex = Math.floor(Math.random() * availableBalls.length);
    const selectedColor = availableBalls[randomIndex];
    results.push(selectedColor);

    if (replacement === "without") {
      availableBalls.splice(randomIndex, 1);
    }
  }

  return results;
}

function runSimulation({
  counts,
  draws,
  simulations,
  replacement,
  targetColor,
  firstExperimentResult = null
}) {
  const urn = buildUrnArray(counts);
  const frequencies = {
    red: 0,
    blue: 0,
    green: 0,
    yellow: 0
  };
  const recentExperiments = [];
  let successCount = 0;

  for (let experiment = 1; experiment <= simulations; experiment += 1) {
    const result =
      experiment === 1 && firstExperimentResult
        ? [...firstExperimentResult]
        : simulateExperiment(urn, draws, replacement);
    const success = result.includes(targetColor);

    if (success) {
      successCount += 1;
    }

    result.forEach((color) => {
      frequencies[color] += 1;
    });

    if (recentExperiments.length < 10) {
      recentExperiments.push({
        number: experiment,
        result,
        success
      });
    }
  }

  return {
    successCount,
    experimentalProbability: successCount / simulations,
    frequencies,
    recentExperiments
  };
}

function wait(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function findVisibleSourceBall(color) {
  return urnElement.querySelector(`.ball.${color}`);
}

async function animateSingleBall(color, slot, removeFromUrn) {
  const sourceBall = findVisibleSourceBall(color);
  const urnRect = urnElement.getBoundingClientRect();
  const sourceRect = sourceBall?.getBoundingClientRect();
  const destinationRect = slot.getBoundingClientRect();

  const startX = sourceRect
    ? sourceRect.left + sourceRect.width / 2 - 17
    : urnRect.left + urnRect.width / 2 - 17;
  const startY = sourceRect
    ? sourceRect.top + sourceRect.height / 2 - 17
    : urnRect.top + 60;
  const endX = destinationRect.left + destinationRect.width / 2 - 17;
  const endY = destinationRect.top + destinationRect.height / 2 - 17;
  const liftY = Math.min(startY, urnRect.top) - 90;

  const flyingBall = document.createElement("span");
  flyingBall.className = `flying-ball ${color}`;
  flyingBall.setAttribute("aria-hidden", "true");
  document.body.appendChild(flyingBall);

  urnElement.classList.remove("is-drawing");
  void urnElement.offsetWidth;
  urnElement.classList.add("is-drawing");

  if (typeof flyingBall.animate === "function") {
    const animation = flyingBall.animate(
      [
        { transform: `translate(${startX}px, ${startY}px) scale(0.9)` },
        {
          transform: `translate(${startX}px, ${liftY}px) scale(1.12)`,
          offset: 0.45
        },
        { transform: `translate(${endX}px, ${endY}px) scale(1)` }
      ],
      {
        duration: 720,
        easing: "cubic-bezier(.22,.8,.25,1)",
        fill: "forwards"
      }
    );

    try {
      await animation.finished;
    } catch (error) {
      // La animación puede cancelarse si la página cambia de estado.
    }
  } else {
    flyingBall.style.transform = `translate(${endX}px, ${endY}px)`;
    await wait(500);
  }

  flyingBall.remove();
  slot.className = `extracted-ball ${color}`;
  slot.title = COLOR_CONFIG[color].label;

  if (removeFromUrn && sourceBall) {
    sourceBall.remove();
  }
}

async function animateDrawSequence(results, replacement) {
  extractedBalls.innerHTML = "";
  drawCounter.textContent = `0 / ${results.length}`;
  animationStatus.textContent = "Mezclando la urna...";
  await wait(350);

  for (let index = 0; index < results.length; index += 1) {
    const color = results[index];
    const slot = document.createElement("span");
    slot.className = "extracted-slot";
    extractedBalls.appendChild(slot);

    animationStatus.textContent = `Extrayendo bola ${index + 1} de ${results.length}...`;
    await animateSingleBall(color, slot, replacement === "without");
    drawCounter.textContent = `${index + 1} / ${results.length}`;

    const actionText =
      replacement === "with"
        ? `${COLOR_CONFIG[color].label}: extraída y repuesta en la urna.`
        : `${COLOR_CONFIG[color].label}: extraída sin reposición.`;
    animationStatus.textContent = actionText;
    await wait(260);
  }

  animationStatus.textContent =
    replacement === "with"
      ? "Demostración terminada. Las bolas fueron repuestas después de cada extracción."
      : "Demostración terminada. Las bolas extraídas no regresaron a la urna.";
}

function resetAnimationArea() {
  extractedBalls.innerHTML = "";
  drawCounter.textContent = "0 / 0";
  animationStatus.textContent = "Presioná “Simular” para ver salir las bolas.";
}

function formatProbability(value) {
  return `${(value * 100).toFixed(2)} %`;
}

function updateMetrics(theoretical, experimental, successCount, simulations) {
  const difference = Math.abs(theoretical - experimental);

  theoreticalOutput.textContent = formatProbability(theoretical);
  experimentalOutput.textContent = formatProbability(experimental);
  errorOutput.textContent = formatProbability(difference);
  successOutput.textContent = `${successCount} / ${simulations}`;
}

function updateAnalysis({
  theoretical,
  experimental,
  simulations,
  targetColor,
  replacement,
  draws
}) {
  const difference = Math.abs(theoretical - experimental);
  const targetLabel = COLOR_CONFIG[targetColor].plural;
  const replacementText =
    replacement === "with" ? "con reposición" : "sin reposición";

  let interpretation;

  if (difference < 0.01) {
    interpretation = "La aproximación experimental es muy cercana al valor teórico.";
  } else if (difference < 0.05) {
    interpretation = "La aproximación experimental es razonablemente cercana al valor teórico.";
  } else {
    interpretation =
      "La diferencia todavía es visible. Conviene aumentar la cantidad de simulaciones.";
  }

  analysisText.innerHTML = `
    <p>
      El evento estudiado fue obtener al menos una bola
      <strong>${targetLabel}</strong> en <strong>${draws}</strong>
      extracción/es ${replacementText}.
    </p>
    <p>
      Después de <strong>${simulations.toLocaleString("es-PY")}</strong>
      simulaciones, se obtuvo una probabilidad experimental de
      <strong>${formatProbability(experimental)}</strong>, frente a una
      probabilidad teórica de <strong>${formatProbability(theoretical)}</strong>.
    </p>
    <p><strong>Interpretación:</strong> ${interpretation}</p>
  `;
}

function updateHistory(experiments) {
  historyBody.innerHTML = "";

  experiments.forEach((experiment) => {
    const row = document.createElement("tr");
    const readableResult = experiment.result
      .map((color) => COLOR_CONFIG[color].label)
      .join(", ");

    row.innerHTML = `
      <td>${experiment.number}</td>
      <td>${readableResult}</td>
      <td>${experiment.success ? "Sí" : "No"}</td>
    `;

    historyBody.appendChild(row);
  });
}

function drawFrequencyChart(frequencies) {
  const context = chartCanvas.getContext("2d");
  const width = chartCanvas.width;
  const height = chartCanvas.height;
  const padding = 55;
  const chartHeight = height - padding * 2;
  const chartWidth = width - padding * 2;

  context.clearRect(0, 0, width, height);

  const entries = Object.entries(frequencies);
  const maxValue = Math.max(...entries.map(([, value]) => value), 1);
  const barSpace = chartWidth / entries.length;
  const barWidth = Math.min(90, barSpace * 0.58);

  context.strokeStyle = "#cbd5e1";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(padding, padding);
  context.lineTo(padding, height - padding);
  context.lineTo(width - padding, height - padding);
  context.stroke();

  entries.forEach(([color, value], index) => {
    const barHeight = (value / maxValue) * chartHeight;
    const x = padding + index * barSpace + (barSpace - barWidth) / 2;
    const y = height - padding - barHeight;

    context.fillStyle = COLOR_CONFIG[color].css;
    context.fillRect(x, y, barWidth, barHeight);

    context.fillStyle = "#172033";
    context.font = "bold 14px Arial";
    context.textAlign = "center";
    context.fillText(value.toLocaleString("es-PY"), x + barWidth / 2, y - 10);

    context.fillStyle = "#62708a";
    context.font = "13px Arial";
    context.fillText(
      COLOR_CONFIG[color].label,
      x + barWidth / 2,
      height - padding + 24
    );
  });
}

function updateUrnPreview() {
  const counts = getCounts();
  const total = getTotal(counts);
  const previewLimit = 80;
  const urnArray = buildUrnArray(counts).slice(0, previewLimit);

  urnElement.innerHTML = "";

  urnArray.forEach((color) => {
    const ball = document.createElement("span");
    ball.className = `ball ${color}`;
    ball.title = COLOR_CONFIG[color].label;
    urnElement.appendChild(ball);
  });

  urnSummary.textContent = `Total: ${total} bola${total === 1 ? "" : "s"}`;
}

function resetResults() {
  theoreticalOutput.textContent = "—";
  experimentalOutput.textContent = "—";
  errorOutput.textContent = "—";
  successOutput.textContent = "—";
  analysisText.textContent = "Ejecutá una simulación para obtener el análisis.";
  historyBody.innerHTML = `
    <tr>
      <td colspan="3">Todavía no hay datos.</td>
    </tr>
  `;
  drawFrequencyChart({
    red: 0,
    blue: 0,
    green: 0,
    yellow: 0
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const counts = getCounts();
  const draws = Number(drawsInput.value);
  const simulations = Number(simulationsInput.value);
  const replacement = replacementSelect.value;
  const targetColor = targetColorSelect.value;
  const total = getTotal(counts);
  const validationError = validateConfiguration(
    counts,
    draws,
    simulations,
    replacement
  );

  if (validationError) {
    message.textContent = validationError;
    return;
  }

  message.textContent = "";
  submitButton.disabled = true;
  submitButton.textContent = "Simulando...";
  resetButton.disabled = true;

  // Restauramos la representación completa antes de cada demostración.
  updateUrnPreview();

  try {
    const urn = buildUrnArray(counts);
    const animatedExperiment = simulateExperiment(urn, draws, replacement);

    await animateDrawSequence(animatedExperiment, replacement);

    const theoreticalProbability = calculateTheoreticalProbability({
      total,
      targetCount: counts[targetColor],
      draws,
      replacement
    });

    const simulationResult = runSimulation({
      counts,
      draws,
      simulations,
      replacement,
      targetColor,
      firstExperimentResult: animatedExperiment
    });

    updateMetrics(
      theoreticalProbability,
      simulationResult.experimentalProbability,
      simulationResult.successCount,
      simulations
    );

    updateAnalysis({
      theoretical: theoreticalProbability,
      experimental: simulationResult.experimentalProbability,
      simulations,
      targetColor,
      replacement,
      draws
    });

    updateHistory(simulationResult.recentExperiments);
    drawFrequencyChart(simulationResult.frequencies);

    // La vista permanece en la urna después de la animación.
    // El usuario puede desplazarse manualmente hasta los resultados cuando quiera.
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Simular";
    resetButton.disabled = false;
  }
});

resetButton.addEventListener("click", () => {
  form.reset();
  message.textContent = "";
  updateUrnPreview();
  resetAnimationArea();
  resetResults();
});

Object.values(COLOR_CONFIG).forEach((config) => {
  document
    .querySelector(`#${config.inputId}`)
    .addEventListener("input", updateUrnPreview);
});

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMobileMenu(!isOpen);
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMobileMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMobileMenu(false);
    }
  });
}

window.addEventListener("resize", () => {
  // Al volver al escritorio, cerramos y reiniciamos el estado del menú móvil.
  if (window.innerWidth > 620) {
    setMobileMenu(false);
  }

  // El canvas mantiene una resolución fija y se adapta visualmente con CSS.
});

updateUrnPreview();
resetAnimationArea();
resetResults();
