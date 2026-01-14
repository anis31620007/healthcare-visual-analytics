const d3 = window.d3;

export function updateSummary(data, filteredData) {
  if (!d3) {
    console.error("D3 not found. Check <script src='https://d3js.org/d3.v7.min.js'> in index.html");
    return;
  }
  if (!data || !data.length) return;

  const stats = calculateSummaryStats(data, filteredData || data);
  updateKPIs(stats);
  renderSummaryCharts(stats);
  updateDetailedStats(stats);
}

function safeSet(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function calculateSummaryStats(data, filteredData) {
  const total = data.length;
  const filtered = filteredData.length;
  const filterPercentage = total > 0 ? (filtered / total * 100).toFixed(1) : 0;
  
  // Test Results
  const testResults = d3.rollups(data, v => v.length, d => d.TestResults);
  const filteredTestResults = d3.rollups(filteredData, v => v.length, d => d.TestResults);
  
  // Âge
  const ageGroups = d3.rollups(data, v => v.length, d => d.AgeGroup);
  const filteredAgeGroups = d3.rollups(filteredData, v => v.length, d => d.AgeGroup);
  
  // Genre
  const gender = d3.rollups(data, v => v.length, d => d.Gender);
  const filteredGender = d3.rollups(filteredData, v => v.length, d => d.Gender);
  
  // Billing Amount
  const billingAmounts = data.map(d => d.BillingAmount || 0).filter(d => !isNaN(d));
  const avgBilling = billingAmounts.length > 0 ? 
    d3.mean(billingAmounts) : 0;
  const filteredBilling = filteredData.map(d => d.BillingAmount || 0).filter(d => !isNaN(d));
  const avgFilteredBilling = filteredBilling.length > 0 ? 
    d3.mean(filteredBilling) : 0;
  
  // Stay Days
  const stayDays = data.map(d => d.LengthOfStay || 0).filter(d => !isNaN(d));
  const avgStayDays = stayDays.length > 0 ? 
    d3.mean(stayDays) : 0;
  
  // Unique counts
  const uniqueHospitals = new Set(data.map(d => d.Hospital)).size;
  const uniqueConditions = new Set(data.map(d => d.MedicalCondition)).size;
  
  return {
    total,
    filtered,
    filterPercentage,
    testResults: new Map(testResults),
    filteredTestResults: new Map(filteredTestResults),
    ageGroups: new Map(ageGroups),
    filteredAgeGroups: new Map(filteredAgeGroups),
    gender: new Map(gender),
    filteredGender: new Map(filteredGender),
    avgBilling: avgBilling.toFixed(2),
    avgFilteredBilling: avgFilteredBilling.toFixed(2),
    avgStayDays: avgStayDays.toFixed(1),
    uniqueHospitals,
    uniqueConditions
  };
}

function updateKPIs(stats) {
  safeSet("total-patients", stats.total.toLocaleString());
  safeSet("filtered-patients", stats.filtered.toLocaleString());
  safeSet("filter-percentage", `${stats.filterPercentage}% du total`);

  const normal = stats.testResults.get("Normal") || 0;
  const abnormal = stats.testResults.get("Abnormal") || 0;
  const inconclusive = stats.testResults.get("Inconclusive") || 0;

  safeSet("normal-tests", normal.toLocaleString());
  safeSet("abnormal-tests", abnormal.toLocaleString());
  safeSet("inconclusive-tests", inconclusive.toLocaleString());

  safeSet("normal-percentage", `${((normal / stats.total) * 100).toFixed(1)}%`);
  safeSet("abnormal-percentage", `${((abnormal / stats.total) * 100).toFixed(1)}%`);
  safeSet("inconclusive-percentage", `${((inconclusive / stats.total) * 100).toFixed(1)}%`);

  safeSet("avg-billing", `$${stats.avgBilling}`);
  safeSet("unique-hospitals", stats.uniqueHospitals);
  safeSet("unique-conditions", stats.uniqueConditions);
  safeSet("avg-stay-days", stats.avgStayDays);
}


function renderSummaryCharts(stats) {
  // 1. Test Results Chart (Donut)
  renderTestResultsDonut(stats);
  
  // 2. Age Groups Chart (Bar)
  renderAgeGroupsChart(stats);
  
  // 3. Gender Chart (Donut)
  renderGenderChart(stats);
}

function renderTestResultsDonut(stats) {
  const container = d3.select('#summary-test-results-chart');
  container.selectAll('*').remove();
  
  const width = container.node().clientWidth;
  const height = 200;
  const radius = Math.min(width, height) / 2 - 10;
  
  const svg = container.append('svg')
    .attr('width', width)
    .attr('height', height)
    .append('g')
    .attr('transform', `translate(${width/2}, ${height/2})`);
  
  const color = d3.scaleOrdinal()
    .domain(['Normal', 'Abnormal', 'Inconclusive'])
    .range(['#10b981', '#ef4444', '#f59e0b']);
  
  const pie = d3.pie()
    .value(d => d[1])
    .sort(null);
  
  const data = Array.from(stats.testResults.entries());
  const arcs = pie(data);
  
  const arc = d3.arc()
    .innerRadius(radius * 0.6)
    .outerRadius(radius);
  
  svg.selectAll('path')
    .data(arcs)
    .join('path')
    .attr('d', arc)
    .attr('fill', d => color(d.data[0]))
    .attr('stroke', '#fff')
    .attr('stroke-width', 2)
    .attr('opacity', 0.8);
  
  // Labels
  svg.selectAll('text')
    .data(arcs)
    .join('text')
    .attr('transform', d => `translate(${arc.centroid(d)})`)
    .attr('text-anchor', 'middle')
    .attr('dy', '0.35em')
    .text(d => `${d.data[0].slice(0, 3)}: ${d.data[1]}`)
    .style('font-size', '10px')
    .style('font-weight', 'bold')
    .style('fill', '#fff');
}

function renderAgeGroupsChart(stats) {
  const container = d3.select('#summary-age-chart');
  container.selectAll('*').remove();
  
  const width = container.node().clientWidth;
  const height = 200;
  const margin = { top: 20, right: 20, bottom: 30, left: 40 };
  
  const svg = container.append('svg')
    .attr('width', width)
    .attr('height', height);
  
  const data = Array.from(stats.ageGroups.entries())
    .sort((a, b) => b[1] - a[1]);
  
  const x = d3.scaleBand()
    .domain(data.map(d => d[0]))
    .range([margin.left, width - margin.right])
    .padding(0.2);
  
  const y = d3.scaleLinear()
    .domain([0, d3.max(data, d => d[1])])
    .nice()
    .range([height - margin.bottom, margin.top]);
  
  const color = d3.scaleOrdinal()
    .domain(data.map(d => d[0]))
    .range(['#1f6feb', '#0b4fc7', '#0953c9', '#063d9e']);
  
  svg.selectAll('rect')
    .data(data)
    .join('rect')
    .attr('x', d => x(d[0]))
    .attr('y', d => y(d[1]))
    .attr('width', x.bandwidth())
    .attr('height', d => height - margin.bottom - y(d[1]))
    .attr('fill', d => color(d[0]))
    .attr('rx', 4)
    .attr('ry', 4);
  
  // Axis
  svg.append('g')
    .attr('transform', `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x))
    .selectAll('text')
    .style('font-size', '10px');
}

function renderGenderChart(stats) {
  const container = d3.select('#summary-gender-chart');
  container.selectAll('*').remove();
  
  const width = container.node().clientWidth;
  const height = 200;
  const radius = Math.min(width, height) / 2 - 10;
  
  const svg = container.append('svg')
    .attr('width', width)
    .attr('height', height)
    .append('g')
    .attr('transform', `translate(${width/2}, ${height/2})`);
  
  const color = d3.scaleOrdinal()
    .domain(['Male', 'Female'])
    .range(['#1f6feb', '#ec4899']);
  
  const pie = d3.pie()
    .value(d => d[1])
    .sort(null);
  
  const data = Array.from(stats.gender.entries());
  const arcs = pie(data);
  
  const arc = d3.arc()
    .innerRadius(0)
    .outerRadius(radius);
  
  svg.selectAll('path')
    .data(arcs)
    .join('path')
    .attr('d', arc)
    .attr('fill', d => color(d.data[0]))
    .attr('stroke', '#fff')
    .attr('stroke-width', 2)
    .attr('opacity', 0.8);
  
  // Labels
  svg.selectAll('text')
    .data(arcs)
    .join('text')
    .attr('transform', d => `translate(${arc.centroid(d)})`)
    .attr('text-anchor', 'middle')
    .attr('dy', '0.35em')
    .text(d => `${d.data[0]}: ${d.data[1]}`)
    .style('font-size', '11px')
    .style('font-weight', 'bold')
    .style('fill', '#fff');
}

function updateDetailedStats(stats) {
  const tableBody = document.getElementById('detailed-stats');
  if (!tableBody) return;
  
  const rows = [
    { label: 'Total Patients', total: stats.total, filtered: stats.filtered },
    { label: 'Normal Tests', total: stats.testResults.get('Normal') || 0, filtered: stats.filteredTestResults.get('Normal') || 0 },
    { label: 'Abnormal Tests', total: stats.testResults.get('Abnormal') || 0, filtered: stats.filteredTestResults.get('Abnormal') || 0 },
    { label: 'Inconclusive Tests', total: stats.testResults.get('Inconclusive') || 0, filtered: stats.filteredTestResults.get('Inconclusive') || 0 },
    { label: 'Average Billing Amount', total: `$${stats.avgBilling}`, filtered: `$${stats.avgFilteredBilling}` },
    { label: 'Unique Hospitals', total: stats.uniqueHospitals, filtered: '-' },
    { label: 'Medical Conditions', total: stats.uniqueConditions, filtered: '-' }
  ];
  
  tableBody.innerHTML = rows.map(row => `
    <tr>
      <td>${row.label}</td>
      <td>${row.total}</td>
      <td>${row.filtered}</td>
      <td>${row.total > 0 ? ((row.filtered / row.total) * 100).toFixed(1) + '%' : '-'}</td>
    </tr>
  `).join('');
}