
export async function loadHealthcareCSV(path) {
  return await d3.csv(path);
}
