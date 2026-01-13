// preprocess.js
// ============================================
// Part 1 – Data Preparation
// 2. Handle missing values & data type conversion
// 3. Create derived features (Length of Stay, Age Groups)
// ============================================

// ---------- Safe numeric conversion ----------
function toNumberSafe(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (s === "") return null;

  const n = Number(s);
  return Number.isNaN(n) ? null : n;
}

// ---------- Safe date conversion ----------
function parseDateSafe(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (s === "") return null;

  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

// ---------- Age group derivation ----------
function ageGroup(age) {
  if (age === null) return "Unknown";
  if (age <= 18) return "0–18";
  if (age <= 40) return "19–40";
  if (age <= 65) return "41–65";
  return "65+";
}

// ---------- Flexible column access ----------
function get(r, candidates) {
  for (const key of candidates) {
    if (key in r) return r[key];
  }
  return undefined;
}

// ---------- Main preprocessing function ----------
export function preprocessHealthcare(rows) {

  const cleanedData = [];

  const stats = {
    total_rows: rows.length,
    removed_missing_test_results: 0,
    removed_invalid_dates: 0,
    kept_rows: 0
  };

  for (const r of rows) {

    // ----- Required target variable -----
    const testResultsRaw = get(r, [
      "Test Results",
      "TestResults",
      "test_results",
      "testResults"
    ]);

    const TestResults = String(testResultsRaw ?? "").trim();

    // Remove rows with missing target
    if (!TestResults) {
      stats.removed_missing_test_results++;
      continue;
    }

    // ----- Numeric fields -----
    const Age = toNumberSafe(get(r, ["Age", "age"]));
    const BillingAmount = toNumberSafe(
      get(r, ["Billing Amount", "BillingAmount", "billing_amount", "Billing"])
    );

    // ----- Dates -----
    const AdmissionDate = parseDateSafe(
      get(r, ["Date of Admission", "Admission Date", "AdmissionDate", "admission_date"])
    );

    const DischargeDate = parseDateSafe(
      get(r, ["Discharge Date", "DischargeDate", "discharge_date"])
    );

    // ----- Derived feature: Length of Stay -----
    let LengthOfStay = null;
    if (AdmissionDate && DischargeDate) {
      const diffMs = DischargeDate - AdmissionDate;
      const days = Math.round(diffMs / (1000 * 60 * 60 * 24));

      if (days >= 0) {
        LengthOfStay = days;
      } else {
        stats.removed_invalid_dates++;
      }
    }

    // ----- Derived feature: Age Group -----
    const AgeGroup = ageGroup(Age);

    // ----- Optional categorical field -----
    const stateRaw = get(r, ["State", "state", "État"]);
    const State = stateRaw ? String(stateRaw).trim() : null;

    // ----- Final cleaned row -----
    cleanedData.push({
      ...r,
      TestResults,
      Age,
      AgeGroup,
      BillingAmount,
      AdmissionDate,
      DischargeDate,
      LengthOfStay,
      State
    });
  }

  stats.kept_rows = cleanedData.length;

  return {
    data: cleanedData,
    stats
  };
}
