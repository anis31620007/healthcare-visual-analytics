export function renderTestResultsChart({
  data,
  containerSelector,
  selectedCategory,
  onSelectCategory
}) {
  const container = d3.select(containerSelector);
  container.selectAll("*").remove();

  const tooltip = container.append("div")
    .attr("class", "d3-tooltip");

  const counts = d3.rollups(
    data,
    v => v.length,
    d => d.TestResults
  )
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => d3.descending(a.value, b.value));

  const width = container.node().clientWidth || 900;
  const height = 420;
  const margin = { top: 18, right: 18, bottom: 56, left: 64 };

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height);

  const x = d3.scaleBand()
    .domain(counts.map(d => d.key))
    .range([margin.left, width - margin.right])
    .padding(0.28);

  const y = d3.scaleLinear()
    .domain([0, d3.max(counts, d => d.value) || 0])
    .nice()
    .range([height - margin.bottom, margin.top]);

  const grid = svg.append("g")
    .attr("opacity", 0.25)
    .attr("transform", `translate(${margin.left},0)`)
    .call(
      d3.axisLeft(y)
        .ticks(6)
        .tickSize(-(width - margin.left - margin.right))
        .tickFormat("")
    );

  grid.selectAll(".domain").remove();

  const xAxis = svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x));

  xAxis.selectAll(".domain").remove();
  xAxis.selectAll("text").attr("dy", "1.2em");

  const yAxis = svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(6));

  yAxis.selectAll(".domain").remove();

  svg.selectAll(".tick text")
    .attr("fill", "#5a6b86")
    .style("font-size", "12px");

  svg.selectAll(".tick line")
    .attr("stroke", "#e6eef9");

  svg.selectAll(".domain")
    .attr("stroke", "#e6eef9");

  // NEW COLORS - cohesive with dashboard design
 const colors = {
  "Normal": "#06b6d4",        // Cyan (précision, clarté)
  "Abnormal": "#f43f5e",      // Rose red (anomalie)
  "Inconclusive": "#94a3b8"   // Light slate (neutre)
};
  const getColor = (key, isSelected, isHighlighted = false) => {
    const baseColor = colors[key] || "#1f6feb";
    
    if (selectedCategory) {
      if (key === selectedCategory) {
        return isHighlighted ? d3.color(baseColor).brighter(0.2) : baseColor;
      } else {
        const dimColor = d3.color(baseColor).copy({opacity: 0.25});
        return dimColor.toString();
      }
    }
    
    return isHighlighted ? d3.color(baseColor).brighter(0.15) : baseColor;
  };

  const bars = svg.append("g");

  const rects = bars.selectAll("rect.bar")
    .data(counts, d => d.key)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.key))
    .attr("width", x.bandwidth())
    .attr("y", y(0))
    .attr("height", 0)
    .attr("rx", 10)
    .attr("ry", 10)
    .attr("fill", d => getColor(d.key, selectedCategory === d.key))
    .attr("stroke", d => d3.color(getColor(d.key, selectedCategory === d.key)).darker(0.1).toString())
    .attr("stroke-width", 1.5)
    .attr("opacity", d => !selectedCategory ? 1 : (d.key === selectedCategory ? 1 : 0.4))
    .style("cursor", "pointer");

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
        .html(`<strong>${d.key}</strong><br/>Patients: ${d.value}`);
      
      d3.select(event.currentTarget)
        .attr("fill", getColor(d.key, selectedCategory === d.key, true))
        .attr("stroke", d3.color(getColor(d.key, selectedCategory === d.key, true)).darker(0.2).toString());
    })
    .on("mouseleave", (event, d) => {
      tooltip.style("display", "none");
      d3.select(event.currentTarget)
        .attr("fill", getColor(d.key, selectedCategory === d.key))
        .attr("stroke", d3.color(getColor(d.key, selectedCategory === d.key)).darker(0.1).toString());
    })
    .on("click", (event, d) => {
      const next = (selectedCategory === d.key) ? null : d.key;
      onSelectCategory(next);
    });

  svg.append("text")
    .attr("x", margin.left)
    .attr("y", 14)
    .attr("font-weight", 800)
    .attr("font-size", 13)
    .attr("fill", "#0b1b33")
    .text("Number of Patients");

  svg.append("text")
    .attr("x", (margin.left + width - margin.right) / 2)
    .attr("y", height - 18)
    .attr("text-anchor", "middle")
    .attr("font-size", 12)
    .attr("opacity", 0.8)
    .attr("fill", "#5a6b86")
    .text("Category (Test Results)");
}