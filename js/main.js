import { loadHealthcareCSV } from "./data/loader.js";
import { preprocessHealthcare } from "./data/preprocess.js";

import { renderTestResultsChart } from "./vis/testResultsChart.js";
import { renderConditionsStackedBar } from "./vis/conditionsChart.js";
import { renderBillingHistogram } from "./vis/billingChart.js";
import { renderAgeGroupBar, renderGenderDonut } from "./vis/demographicsCharts.js";

let fullData = [];
let selectedTestResult = null;

function applyFilters() {
  if (!selectedTestResult) return fullData;
  return fullData.filter(d => d.TestResults === selectedTestResult);
}

function setText(selector, value) {
  const el = document.querySelector(selector);
  if (el) el.textContent = value;
}

function updateKPI() {
  setText("#kpi-total", fullData.length.toLocaleString("fr-FR"));
  setText("#kpi-rows", applyFilters().length.toLocaleString("fr-FR"));
}

function updateSelectionText() {
  const el = document.querySelector("#selection");
  if (!el) return;

  el.classList.remove("chip-muted");

  if (selectedTestResult) {
    el.textContent = `Filtre actif: Test Results = ${selectedTestResult} (clique encore pour enlever)`;
  } else {
    el.textContent = "Filtre actif: Aucun";
    el.classList.add("chip-muted");
  }
}

function getActiveViewId() {
  return document.querySelector(".view.active")?.id || "view-overview";
}

function render() {
  updateSelectionText();
  updateKPI();

  const filtered = applyFilters();
  const viewId = getActiveViewId();

  if (viewId === "view-overview") {
    renderTestResultsChart({
      data: fullData,
      containerSelector: "#chart-test-results",
      selectedCategory: selectedTestResult,
      onSelectCategory: (cat) => {
        selectedTestResult = cat;
        render();
      }
    });

  } else if (viewId === "view-conditions") {
    renderConditionsStackedBar({
      data: filtered,
      containerSelector: "#chart-conditions",
      topN: 10
    });

  } else if (viewId === "view-billing") {
    renderBillingHistogram({
      data: filtered,
      containerSelector: "#chart-billing",
      binsCount: 22
    });

  } else if (viewId === "view-demographics") {
    // ✅ ICI le vrai rendu demographics
    renderAgeGroupBar({
      data: filtered,
      containerSelector: "#chart-agegroup"
    });

    renderGenderDonut({
      data: filtered,
      containerSelector: "#chart-gender"
    });

  } else if (viewId === "view-map") {
    // Map pas encore
    // (ne pas setText ici si tu vas mettre ArcGIS dans #map)
  }
}

function initTabs() {
  const tabs = document.querySelectorAll(".tab");
  const views = document.querySelectorAll(".view");
  if (!tabs.length || !views.length) return;

  tabs.forEach(btn => {
    btn.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      btn.classList.add("active");

      const target = btn.dataset.view;
      views.forEach(v => v.classList.remove("active"));
      document.getElementById(target)?.classList.add("active");

      render();
    });
  });
}

async function run() {
  try {
    console.log("⏳ Chargement du CSV...");
    const raw = await loadHealthcareCSV("./data/healthcare.csv");
    console.log("✅ Lignes chargées:", raw.length);

    console.log("⏳ Prétraitement...");
    const { data, stats } = preprocessHealthcare(raw);
    console.log("✅ Stats nettoyage:", stats);

    fullData = data;

    initTabs();

    const btnReset = document.querySelector("#btn-reset");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        selectedTestResult = null;
        render();
      });
    }

    render();
  } catch (err) {
    console.error("❌ Erreur:", err);
  }
}

run();
