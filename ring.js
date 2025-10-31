class Ring {
  constructor(noiseType, avgLoudness, r, c, centerX = cx, centerY = cy, sizeScale = 1) {
    this.noiseType = noiseType;
    this.avgLoudness = avgLoudness;
    this.r = r;
    this.c = color(c);
    this.centerX = centerX;
    this.centerY = centerY;
    this.sizeScale = sizeScale;

    this.hovered = false;
    this.alphaVal = alphaValOff;

    this.sleepCol = 0;
    this.wakeCol = round(map(avgLoudness, 0, 100, 0, timeInc - 1));
  }

  update() {
    // buffer based on visual circle size
    let buffer = 15 * this.sizeScale;
    this.hovered = false;

    // compute the same translate offset you use in draw():
    // translate(width/2 - cx, height/2 - cy);
    // displayedX = originalX + (width/2 - cx)
    let tx = (width / 2) - cx;
    let ty = (height / 2) - cy;

    for (let i = 0; i < timeInc; i++) {
      let angle = (TWO_PI / timeInc * i) + PI;
      // original (pre-translate) coordinates
      let x = this.centerX + this.r * cos(angle);
      let y = this.centerY + this.r * sin(angle);

      // convert to screen/display coordinates (what the user actually sees)
      let xScreen = x + tx;
      let yScreen = y + ty;

      if (dist(mouseX, mouseY, xScreen, yScreen) < buffer) {
        this.hovered = true;
        break;
      }
    }
    this.alphaVal = this.hovered ? alphaValOn : alphaValOff;
  }

  display() {
    noStroke();
    let circleSize = size * this.sizeScale;
    for (let i = 0; i < timeInc; i++) {
      let angle = (TWO_PI / timeInc * i) + PI;
      let x = this.centerX + this.r * cos(angle);
      let y = this.centerY + this.r * sin(angle);

      if (i <= this.wakeCol) {
        let col = color(this.c);
        col.setAlpha(this.alphaVal);
        fill(col);
      } else {
        fill(255, 50);
      }

      // Because draw() calls translate(width/2 - cx, height/2 - cy),
      // passing the original x,y here is fine — canvas is already translated.
      ellipse(x, y, circleSize, circleSize);
    }
  }
}
