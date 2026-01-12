
export async function loadHealthcareCSV(path) {
  // Toutes les valeurs arrivent en string. La conversion se fait dans preprocess.js
  return await d3.csv(path);
}
