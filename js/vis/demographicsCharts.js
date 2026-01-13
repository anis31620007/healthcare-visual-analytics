function getGenderField(d) {
  return d["Gender"] ?? d.gender ?? d.Sex ?? d.sex ?? "Unknown";
}

function normalizeGender(v) {
  const s = String(v ?? "").trim().toLowerCase();
  if (!s) return "Unknown";
  if (s.startsWith("m")) return "Male";
  if (s.startsWith("f")) return "Female";
  if (s.includes("other")) return "Other";
  return "Unknown";
}

export function renderAgeGroupBar({
  data,
  containerSelector
}) {
  const container = d3.select(containerSelector);
  container.selectAll("*").remove();

  const tooltip = container.append("div").attr("class", "d3-tooltip");

  const order = ["0–18", "19–40", "41–65", "65+", "Unknown"];

  const counts = d3.rollups(
    data,
    v => v.length,
    d => d.AgeGroup ?? "Unknown"
  )
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));

  const width = container.node().clientWidth || 900;
  const height = 360;
  const margin = { top: 18, right: 18, bottom: 56, left: 64 };

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height);

  const x = d3.scaleBand()
    .domain(order)
    .range([margin.left, width - margin.right])
    .padding(0.28);

  const y = d3.scaleLinear()
    .domain([0, d3.max(counts, d => d.value) || 0])
    .nice()
    .range([height - margin.bottom, margin.top]);

  // grid
  const grid = svg.append("g")
    .attr("opacity", 0.25)
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(6).tickSize(-(width - margin.left - margin.right)).tickFormat(""));
  grid.selectAll(".domain").remove();

  // axes
  const xAxis = svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x));
  const yAxis = svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(6));

  // style axes
  svg.selectAll(".tick text").attr("fill", "#5a6b86").style("font-size", "12px");
  svg.selectAll(".tick line").attr("stroke", "#e6eef9");
  svg.selectAll(".domain").attr("stroke", "#e6eef9");

  const base = "#1f6feb";

  const rects = svg.append("g")
    .selectAll("rect")
    .data(counts)
    .enter()
    .append("rect")
    .attr("x", d => x(d.key))
    .attr("width", x.bandwidth())
    .attr("y", y(0))
    .attr("height", 0)
    .attr("rx", 10)
    .attr("ry", 10)
    .attr("fill", "rgba(31,111,235,0.28)")
    .attr("stroke", "rgba(31,111,235,0.35)");

  rects.transition()
    .duration(650)
    .attr("y", d => y(d.value))
    .attr("height", d => y(0) - y(d.value));

  rects
    .on("mousemove", (event, d) => {
      const [mx, my] = d3.pointer(event, container.node());
      tooltip
        .style("display", "block")
        .style("left", (mx + 12) + "px")
        .style("top", (my + 12) + "px")
        .html(`<strong>AgeGroup: ${d.key}</strong>Patients: ${d.value}`);
      d3.select(event.currentTarget)
        .attr("fill", "rgba(18,185,129,0.28)")
        .attr("stroke", "rgba(18,185,129,0.45)");
    })
    .on("mouseleave", (event) => {
      tooltip.style("display", "none");
      d3.select(event.currentTarget)
        .attr("fill", "rgba(31,111,235,0.28)")
        .attr("stroke", "rgba(31,111,235,0.35)");
    });

  svg.append("text")
    .attr("x", margin.left)
    .attr("y", 14)
    .attr("font-weight", 900)
    .attr("font-size", 13)
    .attr("fill", "#0b1b33")
    .text("Age Groups");

  svg.append("text")
    .attr("x", (margin.left + width - margin.right) / 2)
    .attr("y", height - 14)
    .attr("text-anchor", "middle")
    .attr("font-size", 12)
    .attr("opacity", 0.85)
    .attr("fill", "#5a6b86")
    .text("AgeGroup");
}

export function renderGenderDonut({
  data,
  containerSelector
}) {
  const container = d3.select(containerSelector);
  container.selectAll("*").remove();

  const tooltip = container.append("div").attr("class", "d3-tooltip");

  const counts = d3.rollups(
    data,
    v => v.length,
    d => normalizeGender(getGenderField(d))
  )
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => b.value - a.value);

  if (!counts.length) {
    container.append("div")
      .style("padding", "16px")
      .style("color", "#5a6b86")
      .style("font-weight", "700")
      .text("Aucune donnée Gender disponible.");
    return;
  }

  const width = container.node().clientWidth || 500;
  const height = 360;
  const r = Math.min(width, height) * 0.30;

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height);

  const g = svg.append("g")
    .attr("transform", `translate(${width / 2},${height / 2})`);

 const color = d3.scaleOrdinal()
  .domain(["Male", "Female", "Other", "Unknown"])
  .range([
    "#1f6feb",   // Male → bleu
    "#e83e8c",   // Female → rose
    "#9aa4b2",   // Other → gris
    "#cbd5e1"    // Unknown → gris clair
  ]);

  const pie = d3.pie().value(d => d.value);
  const arc = d3.arc().innerRadius(r * 0.62).outerRadius(r);

  const arcs = g.selectAll("path")
    .data(pie(counts))
    .enter()
    .append("path")
    .attr("d", arc)
    .attr("fill", d => color(d.data.key))
    .attr("stroke", "white")
    .attr("stroke-width", 2)
    .style("cursor", "default");

  arcs
    .on("mousemove", (event, d) => {
      const [mx, my] = d3.pointer(event, container.node());
      tooltip
        .style("display", "block")
        .style("left", (mx + 12) + "px")
        .style("top", (my + 12) + "px")
        .html(`<strong>${d.data.key}</strong>Patients: ${d.data.value}`);
    })
    .on("mouseleave", () => tooltip.style("display", "none"));

  // centre label
  const total = d3.sum(counts, d => d.value);
  g.append("text")
    .attr("text-anchor", "middle")
    .attr("y", -2)
    .attr("font-weight", 950)
    .attr("font-size", 22)
    .attr("fill", "#0b1b33")
    .text(total.toLocaleString("fr-FR"));

  g.append("text")
    .attr("text-anchor", "middle")
    .attr("y", 18)
    .attr("font-size", 12)
    .attr("fill", "#5a6b86")
    .text("patients");

  // Legend (simple)
  const legend = svg.append("g")
    .attr("transform", `translate(18,18)`);

  counts.slice(0, 5).forEach((d, i) => {
    const row = legend.append("g").attr("transform", `translate(0,${i * 18})`);
    row.append("rect").attr("width", 12).attr("height", 12).attr("rx", 3).attr("fill", color(d.key));
    row.append("text").attr("x", 18).attr("y", 10).attr("fill", "#5a6b86").style("font-size", "12px")
      .text(`${d.key} • ${d.value}`);
  });

  svg.append("text")
    .attr("x", 18)
    .attr("y", height - 16)
    .attr("font-weight", 900)
    .attr("font-size", 13)
    .attr("fill", "#0b1b33")
    .text("Gender");
}
