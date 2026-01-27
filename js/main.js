import { loadHealthcareCSV } from "./data/loader.js";
import { preprocessHealthcare } from "./data/preprocess.js";

import { renderTestResultsChart } from "./vis/testResultsChart.js";
import { renderConditionsStackedBar } from "./vis/conditionsChart.js";
import { renderBillingHistogram } from "./vis/billingChart.js";
import { renderAgeGroupBar, renderGenderDonut } from "./vis/demographicsCharts.js";
import { renderHospitalMap } from "./vis/mapChart.js";

let fullData = [];

// Centralized filter state
const state = {
  selectedHospital: null,
  selectedAgeGroup: null,
  selectedTestResult: null
};

// ---------- Apply Filters ----------
function applyFilters(fullData, state) {
  let filtered = fullData;
  
  if (state.selectedAgeGroup)
    filtered = filtered.filter(d => d.AgeGroup === state.selectedAgeGroup);
  
  if (state.selectedTestResult)
    filtered = filtered.filter(d => d.TestResults === state.selectedTestResult);
  
  if (state.selectedHospital)
    filtered = filtered.filter(d => d.Hospital === state.selectedHospital);
  
  return filtered;
}

// ---------- Update Hospital Indicator ----------
function updateHospitalIndicator() {
  const indicator = document.getElementById("hospital-indicator");
  const nameDisplay = document.getElementById("hospital-name-display");
  const sidebarInfo = document.getElementById("selected-hospital-info");
  const noFilterInfo = document.getElementById("no-filter-info");
  const sidebarName = document.getElementById("current-hospital-name");
  
  if (state.selectedHospital) {
    if (indicator && nameDisplay) {
      indicator.style.display = "flex";
      indicator.style.alignItems = "center";
      indicator.style.gap = "8px";
      nameDisplay.textContent = state.selectedHospital;
      indicator.style.animation = "pulse 0.5s ease-in-out";
      setTimeout(() => {
        indicator.style.animation = "";
      }, 500);
    }
    
    if (sidebarInfo && noFilterInfo && sidebarName) {
      sidebarInfo.style.display = "block";
      noFilterInfo.style.display = "none";
      sidebarName.textContent = state.selectedHospital;
      sidebarInfo.style.animation = "fadeInUp 0.4s ease-out";
    }
  } else {
    if (indicator) {
      indicator.style.display = "none";
    }
    
    if (sidebarInfo && noFilterInfo) {
      sidebarInfo.style.display = "none";
      noFilterInfo.style.display = "block";
      noFilterInfo.style.animation = "fadeInUp 0.4s ease-out";
    }
  }
}

// ---------- Update Age Group Indicator ----------
function updateAgeGroupIndicator() {
  const ageInfo = document.getElementById("selected-age-info");
  const noAgeInfo = document.getElementById("no-age-info");
  const ageName = document.getElementById("current-age-name");
  
  if (state.selectedAgeGroup) {
    if (ageInfo && noAgeInfo && ageName) {
      ageInfo.style.display = "block";
      noAgeInfo.style.display = "none";
      ageName.textContent = state.selectedAgeGroup;
      ageInfo.style.animation = "fadeInUp 0.4s ease-out";
    }
  } else {
    if (ageInfo && noAgeInfo) {
      ageInfo.style.display = "none";
      noAgeInfo.style.display = "block";
    }
  }
}

// ---------- Update Test Result Indicator ----------
function updateTestResultIndicator() {
  const testInfo = document.getElementById("selected-test-info");
  const noTestInfo = document.getElementById("no-test-info");
  const testName = document.getElementById("current-test-name");
  
  if (state.selectedTestResult) {
    if (testInfo && noTestInfo && testName) {
      testInfo.style.display = "block";
      noTestInfo.style.display = "none";
      testName.textContent = state.selectedTestResult;
      testInfo.style.animation = "fadeInUp 0.4s ease-out";
    }
  } else {
    if (testInfo && noTestInfo) {
      testInfo.style.display = "none";
      noTestInfo.style.display = "block";
    }
  }
}

// ---------- Format Number ----------
function formatNumber(num) {
  return new Intl.NumberFormat('en-US').format(Math.round(num));
}

// ---------- Update KPIs with Animation ----------
function updateKPIs(filtered) {
  const testResults = d3.rollup(filtered, v => v.length, d => d.TestResults);
  const billingAvg = d3.mean(filtered, d => d.BillingAmount) || 0;
  const stayAvg = d3.mean(filtered, d => d.LengthOfStay) || 0;

  animateValue("main-patients", 0, filtered.length, 800);
  animateValue("main-normal", 0, testResults.get("Normal") || 0, 800);
  animateValue("main-abnormal", 0, testResults.get("Abnormal") || 0, 800);
  animateValue("main-inconclusive", 0, testResults.get("Inconclusive") || 0, 800);
  
  document.getElementById("main-billing").textContent = `$${formatNumber(billingAvg)}`;
  document.getElementById("main-stay").textContent = `${stayAvg.toFixed(1)} days`;
  
  document.getElementById("kpi-total").textContent = formatNumber(fullData.length);
  document.getElementById("kpi-rows").textContent = formatNumber(filtered.length);
}

// ---------- Animate Number ----------
function animateValue(id, start, end, duration) {
  const element = document.getElementById(id);
  if (!element) return;
  
  const range = end - start;
  const increment = range / (duration / 16);
  let current = start;
  
  const timer = setInterval(() => {
    current += increment;
    if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
      current = end;
      clearInterval(timer);
    }
    element.textContent = formatNumber(Math.round(current));
  }, 16);
}

// ---------- Show Loading ----------
function showLoading() {
  const loadingOverlay = document.createElement('div');
  loadingOverlay.id = 'loading-overlay';
  loadingOverlay.innerHTML = `
    <div style="
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(15, 23, 42, 0.9);
      backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      animation: fadeIn 0.3s ease-out;
    ">
      <div style="text-align: center; color: white;">
        <div style="font-size: 48px; margin-bottom: 20px; animation: bounce 1s infinite;">📊</div>
        <div style="font-size: 24px; font-weight: 800; margin-bottom: 8px;">Loading Data</div>
        <div style="font-size: 14px; opacity: 0.7;">Preparing dashboard...</div>
      </div>
    </div>
  `;
  document.body.appendChild(loadingOverlay);
}

function hideLoading() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) {
    overlay.style.animation = 'fadeOut 0.3s ease-out';
    setTimeout(() => overlay.remove(), 300);
  }
}

// ---------- Render All ----------
function renderAll() {
  if (!fullData || !fullData.length) return;
  
  const filtered = applyFilters(fullData, state);
  
  updateHospitalIndicator();
  updateAgeGroupIndicator();
  updateTestResultIndicator();
  updateKPIs(filtered);

  try {
    renderHospitalMap({
      data: fullData,
      containerId: "map-main",
      selectedHospital: state.selectedHospital,
      onHospitalSelect: (hospital) => {
        state.selectedHospital = hospital;
        renderAll();
        
        setTimeout(() => {
          document.querySelector('.kpi-card')?.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'nearest' 
          });
        }, 100);
      }
    });

    renderTestResultsChart({
      data: filtered,
      containerSelector: "#chart-main-test-results",
      selectedCategory: state.selectedTestResult,
      onSelectCategory: (category) => {
        state.selectedTestResult = category;
        renderAll();
      }
    });

    renderAgeGroupBar({
      data: filtered,
      containerSelector: "#chart-main-age",
      selectedCategory: state.selectedAgeGroup,
      onSelectCategory: (category) => {
        state.selectedAgeGroup = category;
        renderAll();
      }
    });

    renderConditionsStackedBar({
      data: filtered,
      containerSelector: "#chart-main-conditions",
      topN: 10
    });

    renderGenderDonut({
      data: filtered,
      containerSelector: "#chart-main-gender"
    });

    renderBillingHistogram({
      data: filtered,
      containerSelector: "#chart-main-billing",
      binsCount: 20
    });

  } catch (e) {
    console.error("❌ Render error:", e);
    
    const errorDiv = document.createElement('div');
    errorDiv.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(239, 68, 68, 0.3);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        font-weight: 600;
      ">
        ⚠️ Rendering error: ${e.message}
      </div>
    `;
    document.body.appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 5000);
  }
}

// ---------- Main ----------
async function run() {
  try {
    showLoading();
    
    console.log("⏳ Loading CSV...");
    const raw = await loadHealthcareCSV("./data/healthcare.csv");

    console.log("⏳ Preprocessing...");
    const { data, stats } = preprocessHealthcare(raw);
    fullData = data;

    console.log(`✅ ${fullData.length} rows loaded`);
    console.log("📊 Stats:", stats);

    const btnReset = document.getElementById("btn-reset-main");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        state.selectedHospital = null;
        state.selectedAgeGroup = null;
        state.selectedTestResult = null;
        renderAll();
        
        btnReset.style.transform = "scale(0.95)";
        setTimeout(() => {
          btnReset.style.transform = "";
        }, 100);
      });
    }

    hideLoading();
    renderAll();
    
    const successDiv = document.createElement('div');
    successDiv.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        font-weight: 600;
      ">
        ✅ Dashboard loaded successfully!
      </div>
    `;
    document.body.appendChild(successDiv);
    setTimeout(() => {
      successDiv.style.animation = 'slideOutRight 0.3s ease-out';
      setTimeout(() => successDiv.remove(), 300);
    }, 3000);

  } catch (err) {
    hideLoading();
    console.error("❌ Error:", err);
    
    const errorModal = document.createElement('div');
    errorModal.innerHTML = `
      <div style="
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(10px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        animation: fadeIn 0.3s ease-out;
      ">
        <div style="
          background: white;
          padding: 40px;
          border-radius: 20px;
          max-width: 500px;
          text-align: center;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
        ">
          <div style="font-size: 64px; margin-bottom: 20px;">⚠️</div>
          <h2 style="font-size: 24px; font-weight: 800; margin-bottom: 12px; color: #ef4444;">
            Loading Error
          </h2>
          <p style="color: #64748b; margin-bottom: 24px;">
            ${err.message || "Unable to load data"}
          </p>
          <button onclick="location.reload()" style="
            padding: 12px 32px;
            background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
            color: white;
            border: none;
            border-radius: 12px;
            font-weight: 700;
            cursor: pointer;
            font-size: 14px;
          ">
            🔄 Retry
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(errorModal);
  }
}

const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  @keyframes fadeOut {
    from { opacity: 1; }
    to { opacity: 0; }
  }
  
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
  
  @keyframes slideInRight {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  
  @keyframes slideOutRight {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
  
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
  
  @keyframes fadeInUp {
    from { 
      opacity: 0;
      transform: translateY(10px);
    }
    to { 
      opacity: 1;
      transform: translateY(0);
    }
  }
`;
document.head.appendChild(style);

run();