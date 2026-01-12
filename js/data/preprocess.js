function toNumberSafe(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (s === "") return null;
  const n = Number(s);
  return Number.isNaN(n) ? null : n;
}

function parseDateSafe(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (s === "") return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function ageGroup(age) {
  if (age === null) return "Unknown";
  if (age <= 18) return "0–18";
  if (age <= 40) return "19–40";
  if (age <= 65) return "41–65";
  return "65+";
}

function get(r, candidates) {
  // Retourne la première colonne trouvée dans le CSV
  for (const key of candidates) {
    if (key in r) return r[key];
  }
  return undefined;
}

export function preprocessHealthcare(rows) {
  const out = [];
  const stats = {
    total: rows.length,
    removed_missing_target: 0,
    removed_bad_dates: 0,
    kept: 0
  };

  for (const r of rows) {
    // Colonnes (adaptation flexible aux variantes de noms)
    const testResultsRaw = get(r, ["Test Results", "TestResults", "test_results", "testResults"]);
    const admissionRaw    = get(r, ["Date of Admission", "Admission Date", "AdmissionDate", "admission_date"]);
    const dischargeRaw    = get(r, ["Discharge Date", "DischargeDate", "discharge_date"]);
    const ageRaw          = get(r, ["Age", "age"]);
    const billingRaw      = get(r, ["Billing Amount", "BillingAmount", "billing_amount", "Billing"]);

    const TestResults = String(testResultsRaw ?? "").trim();
    if (!TestResults) {
      stats.removed_missing_target++;
      continue;
    }

    const Age = toNumberSafe(ageRaw);
    const BillingAmount = toNumberSafe(billingRaw);

    const AdmissionDate = parseDateSafe(admissionRaw);
    const DischargeDate = parseDateSafe(dischargeRaw);

    // Feature: AgeGroup
    const AgeGroup = ageGroup(Age);

    // Feature: LengthOfStay (jours)
    let LengthOfStay = null;
    if (AdmissionDate && DischargeDate) {
      const ms = DischargeDate - AdmissionDate;
      const days = Math.round(ms / (1000 * 60 * 60 * 24));
      // On refuse les séjours négatifs (dates inversées)
      if (days >= 0) LengthOfStay = days;
      else stats.removed_bad_dates++;
    }

    out.push({
      ...r, // garder les champs initiaux si besoin
      // champs normalisés
      TestResults,
      Age,
      AgeGroup,
      BillingAmount,
      AdmissionDate,
      DischargeDate,
      LengthOfStay
    });
  }

  stats.kept = out.length;

  return { data: out, stats };
}
