function getConditionField(d) {
  // Adapte à ton CSV si besoin
  return d["Medical Condition"] ?? d.MedicalCondition ?? d.medical_condition ?? d.Condition ?? "Unknown";
}

function buildStackData(data, topN = 10) {
  // On agrège par condition + TestResults
  const map = new Map(); // condition -> { Normal, Abnormal, Inconclusive, total }

  for (const row of data) {
    const cond = String(getConditionField(row) ?? "Unknown").trim() || "Unknown";
    const tr = row.TestResults;

    if (!map.has(cond)) {
      map.set(cond, { Condition: cond, Normal: 0, Abnormal: 0, Inconclusive: 0, total: 0 });
    }
    const obj = map.get(cond);

    if (tr === "Normal") obj.Normal += 1;
    else if (tr === "Abnormal") obj.Abnormal += 1;
    else obj.Inconclusive += 1;

    obj.total += 1;
  }

  const arr = Array.from(map.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, topN);

  return arr;
}

export function renderConditionsStackedBar({
  data,
  containerSelector,
  topN = 10
}) {
  const container = d3.select(containerSelector);
  container.selectAll("*").remove();

  const tooltip = container.append("div").attr("class", "d3-tooltip");

  const stackData = buildStackData(data, topN);
  const keys = ["Normal", "Abnormal", "Inconclusive"];

  const width = container.node().clientWidth || 900;
  const height = 420;
  const margin = { top: 18, right: 32, bottom: 40, left: 120 };

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height);

  // Échelles
  const y = d3.scaleBand()
    .domain(stackData.map(d => d.Condition))
    .range([margin.top, height - margin.bottom])
    .padding(0.22);

  const x = d3.scaleLinear()
    .domain([0, d3.max(stackData, d => d.total) || 0])
    .nice()
    .range([margin.left, width - margin.right]);

  // Couleurs (clair bleu/vert + neutre)
  const colors = new Map([
    ["Normal", "#12b981"],        // vert
    ["Abnormal", "#ef4444"],      // rouge
    ["Inconclusive", "#f59e0b"]   // orange
  ]);

  // Grille légère
  const grid = svg.append("g")
    .attr("opacity", 0.25)
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(6).tickSize(-(height - margin.top - margin.bottom)).tickFormat(""));

  grid.selectAll(".domain").remove();

  // Axes
  const xAxis = svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(5).tickFormat(d3.format("~s")));

  const yAxis = svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y));

  // Ajuster la taille du texte des conditions pour éviter le débordement
  yAxis.selectAll("text")
    .style("font-size", "11px")
    .attr("dx", "-0.5em");

  // Style axes
  svg.selectAll(".tick text")
    .attr("fill", "#5a6b86")
    .style("font-size", "12px");

  svg.selectAll(".tick line")
    .attr("stroke", "#e6eef9");

  svg.selectAll(".domain")
    .attr("stroke", "#e6eef9");

  // Stack
  const stacked = d3.stack().keys(keys)(stackData);

  const groups = svg.append("g")
    .selectAll("g")
    .data(stacked)
    .enter()
    .append("g")
    .attr("fill", d => colors.get(d.key) || "#999")
    .attr("opacity", 0.95);

  groups.selectAll("rect")
    .data(d => d.map(v => ({ key: d.key, v, data: v.data })))
    .enter()
    .append("rect")
    .attr("x", d => x(d.v[0]))
    .attr("y", d => y(d.data.Condition))
    .attr("height", y.bandwidth())
    .attr("width", 0)
    .attr("rx", 8)
    .attr("ry", 8)
    .style("cursor", "default")
    .transition()
    .duration(650)
    .attr("width", d => x(d.v[1]) - x(d.v[0]));

  // Tooltip
  svg.selectAll("rect")
    .on("mousemove", (event, d) => {
      const [mx, my] = d3.pointer(event, container.node());
      tooltip
        .style("display", "block")
        .style("left", (mx + 12) + "px")
        .style("top", (my + 12) + "px")
        .html(
          `<strong>${d.data.Condition}</strong>
           ${d.key}: ${d.data[d.key]}<br/>
           Total: ${d.data.total}`
        );
    })
    .on("mouseleave", () => tooltip.style("display", "none"));

  // Titre axe X
  svg.append("text")
    .attr("x", (margin.left + width - margin.right) / 2)
    .attr("y", height - 10)
    .attr("text-anchor", "middle")
    .attr("font-size", 12)
    .attr("opacity", 0.8)
    .attr("fill", "#5a6b86")
    .text(" Number of Patients");

  // Légende simple
  const legend = svg.append("g")
    .attr("transform", `translate(${margin.left},${margin.top - 6})`);

  keys.forEach((k, i) => {
    const g = legend.append("g").attr("transform", `translate(${i * 120},0)`);
    g.append("rect").attr("width", 12).attr("height", 12).attr("rx", 3).attr("fill", colors.get(k));
    g.append("text")
      .attr("x", 18)
      .attr("y", 10)
      .attr("fill", "#5a6b86")
      .style("font-size", "11px")
      .style("font-weight", "600")
      .text(k);
  });
}