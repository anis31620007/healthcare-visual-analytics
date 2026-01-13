export function renderTestResultsChart({
  data,
  containerSelector,
  selectedCategory,
  onSelectCategory
}) {
  const container = d3.select(containerSelector);
  container.selectAll("*").remove();

  // Tooltip (dans le container, position absolute)
  const tooltip = container.append("div")
    .attr("class", "d3-tooltip");

  // Aggregation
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

  // Grille légère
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

  // Axes
  const xAxis = svg.append("g")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x));

  xAxis.selectAll(".domain").remove();
  xAxis.selectAll("text").attr("dy", "1.2em");

  const yAxis = svg.append("g")
    .attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y).ticks(6));

  yAxis.selectAll(".domain").remove();

  // Style axes (clair)
  svg.selectAll(".tick text")
    .attr("fill", "#5a6b86")
    .style("font-size", "12px");

  svg.selectAll(".tick line")
    .attr("stroke", "#e6eef9");

  svg.selectAll(".domain")
    .attr("stroke", "#e6eef9");

  // COULEURS SIGNIFICATIVES MODIFIÉES
const colors = {
  "Normal": "#22c55e",        // Vert médical doux
  "Abnormal": "#ef4444",      // Rouge clair maîtrisé
  "Inconclusive": "#f59e0b"   // Orange ambré (meilleur que jaune)
};


  // Fonction pour obtenir la couleur
  const getColor = (key, isSelected, isHighlighted = false) => {
    const baseColor = colors[key] || "#1f6feb";
    
    if (selectedCategory) {
      if (key === selectedCategory) {
        // Catégorie sélectionnée - plus saturée
        return isHighlighted ? d3.color(baseColor).brighter(0.2) : baseColor;
      } else {
        // Catégories non sélectionnées - plus transparentes
        const dimColor = d3.color(baseColor).copy({opacity: 0.25});
        return dimColor.toString();
      }
    }
    
    // Pas de filtre - couleur normale
    return isHighlighted ? d3.color(baseColor).brighter(0.15) : baseColor;
  };

  // Bars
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

  // Animation d'entrée
  rects.transition()
    .duration(650)
    .attr("y", d => y(d.value))
    .attr("height", d => y(0) - y(d.value));

  // Interactions (sur les barres seulement)
  rects
    .on("mousemove", (event, d) => {
      const [mx, my] = d3.pointer(event, container.node());
      tooltip
        .style("display", "block")
        .style("left", (mx + 12) + "px")
        .style("top", (my + 12) + "px")
        .html(`<strong>${d.key}</strong>Patients: ${d.value}`);
      
      // Survol - éclaircir la couleur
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

  // Labels
  svg.append("text")
    .attr("x", margin.left)
    .attr("y", 14)
    .attr("font-weight", 800)
    .attr("font-size", 13)
    .attr("fill", "#0b1b33")
    .text("Nombre de patients");

  svg.append("text")
    .attr("x", (margin.left + width - margin.right) / 2)
    .attr("y", height - 18)
    .attr("text-anchor", "middle")
    .attr("font-size", 12)
    .attr("opacity", 0.8)
    .attr("fill", "#5a6b86")
    .text("Catégorie (Test Results)");


}