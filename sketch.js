let table;
let timeInc = 66;
let size = 10;
let cx, cy;
let num;
let minR = 100;
let rings = [];
let dailyRings = [];
let palette = ["#abcd5e","#14976b","#2b67af","#62b6de","#f589a3","#ef562f","#fc8405","#f9d531"];
let days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
let alphaValOn = 255;
let alphaValOff = 100;

function preload() {
  table = loadTable("noiselvl.csv", "csv", "header");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont('monospace');
  textSize(14);
  
  // Position adjustments (center + slight shift)
  cx = width / 2 + 200; // move a bit right
  cy = height / 2 + 25; // move slightly down

  let order = [
    "Vacuum / cleaning noise",
    "Festival / music",
    "Heater / rain / birds",
    "Club / music",
    "Neighbors in the building",
    "Roommate / her friends"
  ];

  num = order.length;

  // ---- MAIN (GENERAL) RINGS ----
  for (let i = 0; i < num; i++) {
    let noiseType = order[i];
    let rows = table.findRows(noiseType, "Type of the noise");
    let maxLoud = 0;
    for (let r of rows) {
      maxLoud = max(maxLoud, float(r.getString("Loudness level (%)")));
    }
    let r = minR + i * 20;
    let c = palette[i % palette.length];
    rings.push(new Ring(noiseType, maxLoud, r, c, cx, cy, 1.3));
  }

  // ---- SMALLER DAILY RINGS ----
  let outerMostGeneralRing = minR + (num - 1) * 40 + 15;
  let spacing = outerMostGeneralRing + min(width, height) * 0.001;

  for (let i = 0; i < days.length; i++) {
    let day = days[i];
    let angle = TWO_PI * i / days.length - PI / 2;
    let x = cx + cos(angle) * spacing;
    let y = cy + sin(angle) * spacing;

    let dayRings = [];
    for (let j = 0; j < num; j++) {
      let noiseType = order[j];
      let rows = table.findRows(noiseType, "Type of the noise");
      let dayRow = rows.find(r => r.getString("Days") === day);
      let val = dayRow ? float(dayRow.getString("Loudness level (%)")) : 0;
      let r = 45 + j * 8;
      let c = palette[j % palette.length];
      dayRings.push(new Ring(noiseType, val, r, c, x, y, 0.8));
    }
    dailyRings.push({ day, rings: dayRings, x, y });
  }
}

function draw() {
  background(35);
  translate(width / 2 - cx, height / 2 - cy);

  // ---- MAIN RINGS ----
  let hovered = null;
  for (let r of rings) {
    r.update();
    r.display();
    if (r.hovered) hovered = r;
  }

  // ---- SMALLER DAILY RINGS ----
  for (let d of dailyRings) {
    let dailyHovered = null;
    for (let r of d.rings) {
      r.update();
      r.display();
      if (r.hovered) dailyHovered = r;
    }

    // day labels
    fill(255);
    noStroke();
    textAlign(CENTER);
    textSize(13);
    text(d.day, d.x, d.y);

    // hover text
    if (dailyHovered) {
      fill(255);
      textAlign(CENTER);
      textSize(11);
      text(
        dailyHovered.noiseType + " — " + nf(dailyHovered.avgLoudness, 0, 0) + "%",
        d.x,
        d.y + 90
      );
    }
  }

  // ---- MAIN RING LABEL ----
  if (hovered) {
    fill(255);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(16);
    text(
      hovered.noiseType + " — " + nf(hovered.avgLoudness, 0, 0) + "%",
      cx,
      cy + minR + num - 100
    );
  } else {
    fill(200);
    textSize(16);
    textAlign(CENTER, CENTER);
    text("Noise Level Tracker\nHighest % per Category", cx, cy + 10);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  cx = width / 2 + 200;
  cy = height / 2 + 25;
}
