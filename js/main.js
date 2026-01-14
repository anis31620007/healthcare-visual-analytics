import { loadHealthcareCSV } from "./data/loader.js";
import { preprocessHealthcare } from "./data/preprocess.js";

import { renderTestResultsChart } from "./vis/testResultsChart.js";
import { renderConditionsStackedBar } from "./vis/conditionsChart.js";
import { renderBillingHistogram } from "./vis/billingChart.js";
import { renderAgeGroupBar, renderGenderDonut } from "./vis/demographicsCharts.js";

// ⚠️ IMPORTANT : ces fichiers doivent exister exactement (nom + dossier)
import { renderHospitalMap } from "./vis/mapChart.js";
import { updateSummary } from "./vis/summary.js";

let fullData = [];
let selectedTestResult = null;
let selectedAgeGroup = null;
let selectedHospital = null;
let selectedContinent = null;

// ---------- Helpers UI ----------
function setText(selector, value) {
  const el = document.querySelector(selector);
  if (el) el.textContent = value;
}

function syncHospitalUI() {
  const hospInfo = document.querySelector("#selected-hospital-info");
  const hospName = document.querySelector("#current-hospital-name");
  if (!hospInfo || !hospName) return;

  if (selectedHospital) {
    hospInfo.style.display = "block";
    hospName.textContent = selectedHospital;
  } else {
    hospInfo.style.display = "none";
    hospName.textContent = "-";
  }
}

function updateKPI() {
  setText("#kpi-total", (fullData?.length || 0).toLocaleString("fr-FR"));
  setText("#kpi-rows", applyFilters().length.toLocaleString("fr-FR"));
  syncHospitalUI();
}

function getActiveViewId() {
  return document.querySelector(".view.active")?.id || "view-overview";
}

// ---------- Filters ----------
function applyFilters() {
  let filtered = fullData;

  if (selectedTestResult) filtered = filtered.filter(d => d.TestResults === selectedTestResult);
  if (selectedAgeGroup) filtered = filtered.filter(d => d.AgeGroup === selectedAgeGroup);
  if (selectedHospital) filtered = filtered.filter(d => d.Hospital === selectedHospital);

  return filtered;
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

function initFilters() {
  const ageFilter = document.querySelector("#filter-age");
  const stateFilter = document.querySelector("#filter-state");

  if (ageFilter) {
    ageFilter.addEventListener("change", (e) => {
      selectedAgeGroup = e.target.value || null;
      render();
    });
  }

  if (stateFilter) {
    stateFilter.addEventListener("change", (e) => {
      selectedTestResult = e.target.value || null;
      render();
    });
  }

  // Sync UI (quand on clique sur une barre D3, etc.)
  window.syncFiltersToUI = () => {
    if (ageFilter) ageFilter.value = selectedAgeGroup || "";
    if (stateFilter) stateFilter.value = selectedTestResult || "";
  };
}

// ---------- Continent filter on Map view ----------
function createContinentFilter() {
  const existing = document.querySelector("#filter-continent");
  if (existing) return;

  const mapCard = document.querySelector("#view-map .card");
  if (!mapCard) return;

  const cardHead = mapCard.querySelector(".card-head");
  if (!cardHead) return;

  const wrapper = document.createElement("div");
  wrapper.style.cssText = "margin: 10px 0; padding: 0 16px;";

  wrapper.innerHTML = `
    <div>
      <label style="font-size: 12px; color: var(--muted); display:block; margin-bottom:6px; font-weight: 600;">
        Continent
      </label>
      <select id="filter-continent" class="filter-select" style="width:100%; padding:10px 12px; border-radius:10px; border:1px solid var(--stroke); background:white; font-size:13px;">
        <option value="">Tous les continents</option>
        <option value="north_america">Amérique du Nord</option>
        <option value="south_america">Amérique du Sud</option>
        <option value="europe">Europe</option>
        <option value="africa">Afrique</option>
        <option value="asia">Asie</option>
        <option value="oceania">Océanie</option>
      </select>
    </div>
  `;

  // insérer après le header de la card
  cardHead.parentNode.insertBefore(wrapper, cardHead.nextSibling);

  const select = wrapper.querySelector("#filter-continent");
  select.value = selectedContinent || "";
  select.addEventListener("change", (e) => {
    selectedContinent = e.target.value || null;
    selectedHospital = null; // reset hospital quand continent change
    render();
  });
}

// ---------- Render ----------
function render() {
  if (!fullData || !fullData.length) {
    updateKPI();
    return;
  }

  updateKPI();

  if (window.syncFiltersToUI) window.syncFiltersToUI();

  const filtered = applyFilters();
  const viewId = getActiveViewId();

  try {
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
      renderAgeGroupBar({ data: filtered, containerSelector: "#chart-agegroup" });
      renderGenderDonut({ data: filtered, containerSelector: "#chart-gender" });

    } else if (viewId === "view-map") {
      createContinentFilter();

      renderHospitalMap({
        data: fullData,
        containerId: "map",
        selectedHospital,
        selectedContinent,
        onHospitalSelect: (hospital) => {
          selectedHospital = hospital;
          render();
        }
      });

    } else if (viewId === "view-summary") {
      updateSummary(fullData, filtered);
    }
  } catch (e) {
    console.error("❌ Render error:", e);
  }
}

async function run() {
  try {
    console.log("⏳ Chargement du CSV...");
    const raw = await loadHealthcareCSV("./data/healthcare.csv");

    console.log("⏳ Prétraitement...");
    const { data } = preprocessHealthcare(raw);
    fullData = data;

    initTabs();
    initFilters();

    const btnReset = document.querySelector("#btn-reset");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        selectedTestResult = null;
        selectedAgeGroup = null;
        selectedHospital = null;
        selectedContinent = null;
        render();
      });
    }

    render();
  } catch (err) {
    console.error("❌ Erreur:", err);
  }
}

run();
