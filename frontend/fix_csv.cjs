const fs = require('fs');
const turf = require('@turf/turf');

async function run() {
  console.log("Fetching countries GeoJSON...");
  const res = await fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson');
  const countries = await res.json();
  
  const csvPath = 'public/data/oceanix_fisherman_map_data.csv';
  const csv = fs.readFileSync(csvPath, 'utf8');
  const lines = csv.split(/\r?\n/);
  const header = lines[0];
  
  let validLines = [header];
  let fixedCount = 0;
  
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const parts = line.split(',');
    
    // lat is index 3, lon is index 4
    let lat = parseFloat(parts[3]);
    let lon = parseFloat(parts[4]);
    const layer = parts[0];
    
    if (isNaN(lat) || isNaN(lon)) {
      validLines.push(line);
      continue;
    }
    
    if (layer === 'port') {
      validLines.push(line);
      continue;
    }
    
    let pt = turf.point([lon, lat]);
    let inLand = false;
    for (let feature of countries.features) {
       const bbox = turf.bbox(feature);
       if (lon >= bbox[0] && lon <= bbox[2] && lat >= bbox[1] && lat <= bbox[3]) {
         if (turf.booleanPointInPolygon(pt, feature)) {
           inLand = true;
           break;
         }
       }
    }
    
    if (inLand) {
      let found = false;
      for (let r = 0.1; r < 5; r += 0.1) {
        for (let angle = 0; angle < 360; angle += 45) {
          let nLon = lon + r * Math.cos(angle * Math.PI / 180);
          let nLat = lat + r * Math.sin(angle * Math.PI / 180);
          
          let nPt = turf.point([nLon, nLat]);
          let nInLand = false;
          for (let feature of countries.features) {
             const bbox = turf.bbox(feature);
             if (nLon >= bbox[0] && nLon <= bbox[2] && nLat >= bbox[1] && nLat <= bbox[3]) {
               if (turf.booleanPointInPolygon(nPt, feature)) {
                 nInLand = true;
                 break;
               }
             }
          }
          if (!nInLand) {
            lon = nLon;
            lat = nLat;
            found = true;
            break;
          }
        }
        if (found) break;
      }
      
      if (found) {
        parts[3] = lat.toFixed(5);
        parts[4] = lon.toFixed(5);
        validLines.push(parts.join(','));
        fixedCount++;
      }
    } else {
      validLines.push(line);
    }
  }
  
  fs.writeFileSync(csvPath, validLines.join('\n'));
  console.log('Fixed', fixedCount, 'points that were on land.');
}
run().catch(console.error);
