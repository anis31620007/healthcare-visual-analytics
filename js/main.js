import { loadHealthcareCSV } from "./data/loader.js";
import { preprocessHealthcare } from "./data/preprocess.js";

import { renderTestResultsChart } from "./vis/testResultsChart.js";
import { renderConditionsStackedBar } from "./vis/conditionsChart.js";
import { renderBillingHistogram } from "./vis/billingChart.js";
import { renderAgeGroupBar, renderGenderDonut } from "./vis/demographicsCharts.js";
import { renderHospitalMap } from "./vis/mapChart.js"; // IMPORT ICI

let fullData = [];
let selectedTestResult = null;
let selectedAgeGroup = null;
let selectedHospital = null; // NOUVEAU
let selectedContinent = null; // NOUVEAU: pour le filtre par continent

function applyFilters() {
  let filtered = fullData;
  
  if (selectedTestResult) {
    filtered = filtered.filter(d => d.TestResults === selectedTestResult);
  }
  
  if (selectedAgeGroup) {
    filtered = filtered.filter(d => d.AgeGroup === selectedAgeGroup);
  }

  if (selectedHospital) {
    filtered = filtered.filter(d => d.Hospital === selectedHospital);
  }
  
  return filtered;
}

function setText(selector, value) {
  const el = document.querySelector(selector);
  if (el) el.textContent = value;
}

function updateKPI() {
  setText("#kpi-total", fullData.length.toLocaleString("fr-FR"));
  setText("#kpi-rows", applyFilters().length.toLocaleString("fr-FR"));
  
  // Update UI pour l'hôpital sélectionné
  const hospInfo = document.querySelector("#selected-hospital-info");
  const hospName = document.querySelector("#current-hospital-name");
  if (selectedHospital) {
    hospInfo.style.display = "block";
    hospName.textContent = selectedHospital;
  } else {
    hospInfo.style.display = "none";
  }
}

function getActiveViewId() {
  return document.querySelector(".view.active")?.id || "view-overview";
}

function render() {
  updateKPI();
  
  if (window.syncFiltersToUI) {
    window.syncFiltersToUI();
  }

  const filtered = applyFilters();
  const viewId = getActiveViewId();

  if (viewId === "view-overview") {
    renderTestResultsChart({
      data: fullData, // Overview montre souvent tout le dataset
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
    renderAgeGroupBar({
      data: filtered,
      containerSelector: "#chart-agegroup"
    });

    renderGenderDonut({
      data: filtered,
      containerSelector: "#chart-gender"
    });

  } else if (viewId === "view-map") {
    // Créer le filtre continent si nécessaire
    createContinentFilter();
    
    renderHospitalMap({
      data: fullData, // La carte montre tous les hôpitaux dispo
      containerId: "map",
      selectedHospital: selectedHospital,
      selectedContinent: selectedContinent, // NOUVEAU: passer le continent sélectionné
      onHospitalSelect: (hospital) => {
        selectedHospital = hospital;
        render(); // Re-render pour mettre à jour les KPIs et les autres vues
      }
    });
  }
}

function createContinentFilter() {
  // Vérifier si le filtre de continent existe déjà
  const existingFilter = document.querySelector("#filter-continent");
  const mapView = document.querySelector("#view-map");
  
  if (existingFilter || !mapView) return;
  
  // Créer le filtre de continent
  const filterHTML = `
    <div style="margin-top: 8px;">
      <label style="font-size: 12px; color: var(--muted); display: block; margin-bottom: 6px; font-weight: 600;">
        Continent
      </label>
      <select id="filter-continent" class="filter-select" style="width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--stroke); background: white; font-size: 13px;">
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
  
  // Trouver la carte card et insérer le filtre avant la carte
  const mapCard = document.querySelector("#view-map .card");
  if (mapCard) {
    const cardHead = mapCard.querySelector(".card-head");
    if (cardHead) {
      const filterContainer = document.createElement("div");
      filterContainer.style.cssText = "margin: 15px 0; padding: 0 20px;";
      filterContainer.innerHTML = filterHTML;
      
      // Insérer après le card-head mais avant la carte
      cardHead.parentNode.insertBefore(filterContainer, cardHead.nextSibling);
      
      // Ajouter l'événement change
      setTimeout(() => {
        const continentFilter = document.querySelector("#filter-continent");
        if (continentFilter) {
          continentFilter.value = selectedContinent || "";
          continentFilter.addEventListener("change", (e) => {
            selectedContinent = e.target.value || null;
            // Quand on change le continent, on désélectionne l'hôpital
            selectedHospital = null;
            render();
          });
        }
      }, 100);
    }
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

function initFilters() {
  const ageFilter = document.querySelector("#filter-age");
  if (ageFilter) {
    ageFilter.addEventListener("change", (e) => {
      selectedAgeGroup = e.target.value || null;
      render();
    });
  }
  
  const stateFilter = document.querySelector("#filter-state");
  if (stateFilter) {
    stateFilter.addEventListener("change", (e) => {
      selectedTestResult = e.target.value || null;
      render();
    });
  }
  
  const syncFiltersToUI = () => {
    if (ageFilter) ageFilter.value = selectedAgeGroup || "";
    if (stateFilter) stateFilter.value = selectedTestResult || "";
  };
  
  window.syncFiltersToUI = syncFiltersToUI;
}

async function run() {
  try {
    console.log("⏳ Chargement du CSV...");
    const raw = await loadHealthcareCSV("./data/healthcare.csv");
    
    console.log("⏳ Prétraitement...");
    const { data, stats } = preprocessHealthcare(raw);
    fullData = data;

    initTabs();
    initFilters();

    const btnReset = document.querySelector("#btn-reset");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        selectedTestResult = null;
        selectedAgeGroup = null;
        selectedHospital = null;
        selectedContinent = null; // NOUVEAU: réinitialiser le continent
        render();
      });
    }

    render();
  } catch (err) {
    console.error("❌ Erreur:", err);
  }
}

run();