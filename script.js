// FIXED VIEW
var map = L.map('map').setView([18.515587768724963, 73.86211472009703], 12);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap'
}).addTo(map);

let currentLayer;
let proposedLayer;
let chart;

// ================= LOAD LAYER =================
function loadLayer(layerName) {

  let file = "";

  if (layerName === "topsis") file = "topsis_analysis.geojson";
  if (layerName === "ahp") file = "ahp_analysis.geojson";
  if (layerName === "demand") file = "ev_demand.geojson";

  fetch('./data/' + file)
  .then(res => res.json())
  .then(data => {

    if (currentLayer) map.removeLayer(currentLayer);

    currentLayer = L.geoJSON(data, {
      style: function(feature) {

        let val;

        if (layerName === "topsis") {
          val = feature.properties["TOPSIS_EV_Topsis score"];
          return {
            fillColor:
              val <= 0.2 ? '#2ecc71' :
              val <= 0.4 ? '#a3e635' :
              val <= 0.6 ? '#facc15' :
              val <= 0.8 ? '#fb923c' :
                           '#ef4444',
            color: 'black',
            weight: 1,
            fillOpacity: 0.7
          };
        }

        if (layerName === "ahp") {
          val = feature.properties["_mean"];
          return {
            fillColor:
              val <= 2.07 ? '#fef3c7' :
              val <= 2.68 ? '#fde68a' :
              val <= 3.28 ? '#fb923c' :
              val <= 3.89 ? '#ef4444' :
                            '#991b1b',
            color: 'black',
            weight: 1,
            fillOpacity: 0.7
          };
        }

        if (layerName === "demand") {
          val = feature.properties["ev_demand2"];
          return {
            fillColor:
              val <= 0.005 ? '#dbeafe' :
              val <= 0.008 ? '#93c5fd' :
              val <= 0.018 ? '#60a5fa' :
              val <= 0.040 ? '#2563eb' :
                             '#1e3a8a',
            color: 'black',
            weight: 1,
            fillOpacity: 0.7
          };
        }
      }
    }).addTo(map);

    document.getElementById("count").innerText = data.features.length;

    updateLegend(layerName);
    updateChart(data, layerName);
  });
}

// ================= PROPOSED =================
function loadProposed() {
  fetch('./data/proposed_ev_stations.geojson')
  .then(res => res.json())
  .then(data => {

    if (proposedLayer) map.removeLayer(proposedLayer);

    proposedLayer = L.geoJSON(data, {
      pointToLayer: function(feature, latlng) {
        return L.circleMarker(latlng, {
          radius: 5,
          color: '#7c3aed',
          fillColor: '#c4b5fd',
          fillOpacity: 1
        });
      }
    });
  });
}

// ================= CHECKBOX =================
document.getElementById("toggleProposed").addEventListener("change", function() {
  if (this.checked) {
    if (!proposedLayer) loadProposed();
    map.addLayer(proposedLayer);
  } else {
    if (proposedLayer) map.removeLayer(proposedLayer);
  }
});

// ================= DROPDOWN =================
document.getElementById("layerSelect").addEventListener("change", function() {
  loadLayer(this.value);
});

// ================= LEGEND =================
function updateLegend(layer) {
  let legend = document.getElementById("legendContent");

  if (layer === "topsis") {
    legend.innerHTML = `
      <div><span class="legend-box" style="background:#2ecc71"></span> Very Low</div>
      <div><span class="legend-box" style="background:#a3e635"></span> Low</div>
      <div><span class="legend-box" style="background:#facc15"></span> Moderate</div>
      <div><span class="legend-box" style="background:#fb923c"></span> High</div>
      <div><span class="legend-box" style="background:#ef4444"></span> Very High</div>
    `;
  }

  if (layer === "ahp") {
    legend.innerHTML = `
      <div><span class="legend-box" style="background:#fef3c7"></span> Very Low</div>
      <div><span class="legend-box" style="background:#fde68a"></span> Low</div>
      <div><span class="legend-box" style="background:#fb923c"></span> Moderate</div>
      <div><span class="legend-box" style="background:#ef4444"></span> High</div>
      <div><span class="legend-box" style="background:#991b1b"></span> Very High</div>
    `;
  }

  if (layer === "demand") {
    legend.innerHTML = `
      <div><span class="legend-box" style="background:#dbeafe"></span> Very Low</div>
      <div><span class="legend-box" style="background:#93c5fd"></span> Low</div>
      <div><span class="legend-box" style="background:#60a5fa"></span> Moderate</div>
      <div><span class="legend-box" style="background:#2563eb"></span> High</div>
      <div><span class="legend-box" style="background:#1e3a8a"></span> Very High</div>
    `;
  }
}

// ================= CHART =================
function updateChart(data, layer) {

  if (chart) chart.destroy();

  let values = [];
  let bins = [0,0,0,0,0];

  // ================= TOPSIS =================
  if (layer === "topsis") {
    values = data.features.map(f => f.properties["TOPSIS_EV_Topsis score"]);

    values.forEach(v => {
      if (v <= 0.2) bins[0]++;
      else if (v <= 0.4) bins[1]++;
      else if (v <= 0.6) bins[2]++;
      else if (v <= 0.8) bins[3]++;
      else bins[4]++;
    });
  }

  // ================= AHP =================
  if (layer === "ahp") {
    values = data.features.map(f => f.properties["_mean"]);

    values.forEach(v => {
      if (v <= 2.07) bins[0]++;
      else if (v <= 2.68) bins[1]++;
      else if (v <= 3.28) bins[2]++;
      else if (v <= 3.89) bins[3]++;
      else bins[4]++;
    });
  }

  // ================= DEMAND =================
  if (layer === "demand") {
    values = data.features.map(f => f.properties["ev_demand2"]);

    values.forEach(v => {
      if (v <= 0.005) bins[0]++;
      else if (v <= 0.008) bins[1]++;
      else if (v <= 0.018) bins[2]++;
      else if (v <= 0.040) bins[3]++;
      else bins[4]++;
    });
  }

  // ================= CHART =================
  chart = new Chart(document.getElementById("chart"), {
    type: 'bar',
    data: {
      labels: ['Very Low','Low','Moderate','High','Very High'],
      datasets: [{
        label: 'Distribution',
        data: bins
      }]
    }
  });
}