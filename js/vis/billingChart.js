function getBilling(row) {
  // Ton preprocess a déjà créé BillingAmount (number ou null)
  const v = row.BillingAmount;
  return (typeof v === "number" && Number.isFinite(v)) ? v : null;
}

export function renderBillingHistogram({
  data,
  containerSelector,
  binsCount = 20
}) {
  const container = d3.select(containerSelector);
  container.selectAll("*").remove();

  const tooltip = container.append("div").attr("class", "d3-tooltip");

  // Extract numbers
  const values = data
    .map(getBilling)
    .filter(v => v !== null);

  if (values.length === 0) {
    container.append("div")
      .style("padding", "16px")
      .style("color", "#5a6b86")
      .style("font-weight", "700")
      .text("Aucune donnée BillingAmount disponible.");
    return;
  }

  const width = container.node().clientWidth || 900;
  const height = 420;
  const margin = { top: 18, right: 18, bottom: 56, left: 64 };

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height);

  const x = d3.scaleLinear()
    .domain(d3.extent(values))
    .nice()
    .range([margin.left, width - margin.right]);

  const histogram = d3.bin()
    .domain(x.domain())
    .thresholds(x.ticks(binsCount));

  const bins = histogram(values);

  const y = d3.scaleLinear()
    .domain([0, d3.max(bins, d => d.length) || 0])
    .nice()
    .range([height - margin.bottom, margin.top]);

  // Grid
  const grid = svg.append("g")
    .attr("opacity", 0.25)
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(6).tickSize(-(width - margin.left - margin.right)).tickFormat(""));

  grid.selectAll(".domain").remove();

  // Axes
  const xAxis = svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(6).tickFormat(d3.format("~s")));

  const yAxis = svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(6));

  // Style axes
  svg.selectAll(".tick text")
    .attr("fill", "#5a6b86")
    .style("font-size", "12px");

  svg.selectAll(".tick line")
    .attr("stroke", "#e6eef9");

  svg.selectAll(".domain")
    .attr("stroke", "#e6eef9");

  // Bars
  const bars = svg.append("g");

  const rects = bars.selectAll("rect")
    .data(bins)
    .enter()
    .append("rect")
    .attr("x", d => x(d.x0) + 1)
    .attr("y", y(0))
    .attr("width", d => Math.max(0, x(d.x1) - x(d.x0) - 2))
    .attr("height", 0)
    .attr("rx", 10)
    .attr("ry", 10)
    .attr("fill", "rgba(31,111,235,0.28)")
    .attr("stroke", "rgba(31,111,235,0.35)")
    .style("cursor", "default");

  rects.transition()
    .duration(650)
    .attr("y", d => y(d.length))
    .attr("height", d => y(0) - y(d.length));

  // Hover
  rects
    .on("mousemove", (event, d) => {
      const [mx, my] = d3.pointer(event, container.node());
      const fmt = d3.format(",.0f");
      tooltip
        .style("display", "block")
        .style("left", (mx + 12) + "px")
        .style("top", (my + 12) + "px")
        .html(
          `<strong>Billing range</strong>
           ${fmt(d.x0)} → ${fmt(d.x1)}<br/>
           Patients: ${d.length}`
        );
      d3.select(event.currentTarget)
        .attr("fill", "rgba(18,185,129,0.30)")
        .attr("stroke", "rgba(18,185,129,0.45)");
    })
    .on("mouseleave", (event) => {
      tooltip.style("display", "none");
      d3.select(event.currentTarget)
        .attr("fill", "rgba(31,111,235,0.28)")
        .attr("stroke", "rgba(31,111,235,0.35)");
    });

  // Labels
  svg.append("text")
    .attr("x", margin.left)
    .attr("y", 14)
    .attr("font-weight", 900)
    .attr("font-size", 13)
    .attr("fill", "#0b1b33")
    .text("Billing Amount (distribution)");

  svg.append("text")
    .attr("x", (margin.left + width - margin.right) / 2)
    .attr("y", height - 14)
    .attr("text-anchor", "middle")
    .attr("font-size", 12)
    .attr("opacity", 0.85)
    .attr("fill", "#5a6b86")
    .text("Billing Amount");

  svg.append("text")
    .attr("x", -(height / 2))
    .attr("y", 18)
    .attr("transform", "rotate(-90)")
    .attr("text-anchor", "middle")
    .attr("font-size", 12)
    .attr("opacity", 0.85)
    .attr("fill", "#5a6b86")
    .text("Nombre de patients");
}
