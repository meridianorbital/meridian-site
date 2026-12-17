// View-only orbit globe for the home page. It reads no data and does nothing when clicked.
(function () {
  var canvas = document.getElementById("globe");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var size = 0, dpr = 1;
  var TILT = -0.42; // tilt of the globe's axis, radians

  function resize() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = Math.max(160, Math.round(r.width));
    canvas.width = size * dpr;
    canvas.height = size * dpr;
  }

  function colors() {
    var s = getComputedStyle(document.documentElement);
    var g = function (n) { return s.getPropertyValue(n).trim(); };
    return { ink: g("--ink"), line: g("--line"), cobalt: g("--cobalt"), signal: g("--signal"), paper: g("--paper") };
  }

  // Rotate a point on the unit sphere: spin about the vertical axis, then tilt toward the viewer.
  function project(lat, lon, spin, R, cx, cy) {
    var x = Math.cos(lat) * Math.sin(lon + spin);
    var y = Math.sin(lat);
    var z = Math.cos(lat) * Math.cos(lon + spin);
    // Lean the globe toward the viewer so the parallels read as curves, not straight lines.
    var ca = Math.cos(0.4), sa = Math.sin(0.4);
    var yl = y * ca - z * sa;
    z = y * sa + z * ca;
    y = yl;
    var ct = Math.cos(TILT), st = Math.sin(TILT);
    var x2 = x * ct - y * st;
    var y2 = x * st + y * ct;
    return { x: cx + x2 * R, y: cy - y2 * R, z: z };
  }

  function strokePath(points, color, width, alphaFront, alphaBack) {
    // Draw a polyline, fading the parts that face away from the viewer.
    for (var i = 1; i < points.length; i++) {
      var a = points[i - 1], b = points[i];
      var front = (a.z + b.z) / 2 >= 0;
      ctx.globalAlpha = front ? alphaFront : alphaBack;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function orbitPoint(angle, incl, node, R) {
    // A point on a circular orbit around the globe, tilted by incl and rotated by node.
    var x = Math.cos(angle) * R;
    var y = Math.sin(angle) * R;
    var yi = y * Math.cos(incl);
    var zi = y * Math.sin(incl);
    var xn = x * Math.cos(node) - yi * Math.sin(node);
    var yn = x * Math.sin(node) + yi * Math.cos(node);
    return { x: xn, y: yn, z: zi };
  }

  function draw(t) {
    var c = colors();
    var W = size, cx = W / 2, cy = W / 2, R = W * 0.3;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, W);
    ctx.lineCap = "round";
    var spin = t * 0.00009;

    // Globe outline
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Meridians every 15 degrees
    var i, j, pts, lon, lat;
    for (i = 0; i < 12; i++) {
      lon = (i * Math.PI) / 6;
      pts = [];
      for (j = -30; j <= 30; j++) pts.push(project((j * Math.PI) / 60, lon, spin, R, cx, cy));
      strokePath(pts, i === 0 ? c.cobalt : c.ink, i === 0 ? 1.8 : 0.8, i === 0 ? 1 : 0.55, i === 0 ? 0.35 : 0.14);
    }
    // Parallels every 30 degrees
    for (i = -2; i <= 2; i++) {
      lat = (i * Math.PI) / 6;
      pts = [];
      for (j = 0; j <= 72; j++) pts.push(project(lat, (j * Math.PI * 2) / 72, spin, R, cx, cy));
      strokePath(pts, c.ink, i === 0 ? 1.2 : 0.7, i === 0 ? 0.8 : 0.45, i === 0 ? 0.3 : 0.12);
    }

    // Orbits: three rings with one marker each
    var orbits = [
      { r: 1.38, incl: 1.15, node: 0.35, speed: 0.00042, phase: 0.6, color: c.signal, dot: 6 },
      { r: 1.62, incl: 0.55, node: -0.5, speed: -0.00031, phase: 2.4, color: c.cobalt, dot: 5 },
      { r: 1.86, incl: 1.38, node: -1.1, speed: 0.00023, phase: 4.2, color: c.ink, dot: 4 }
    ];
    var drawn = [];
    orbits.forEach(function (o) {
      var ring = [];
      for (j = 0; j <= 120; j++) {
        var p = orbitPoint((j * Math.PI * 2) / 120, o.incl, o.node, R * o.r);
        ring.push({ x: cx + p.x, y: cy - p.y, z: p.z });
      }
      strokePath(ring, c.line, 1, 1, 0.45);
      var a = o.phase + t * o.speed;
      var q = orbitPoint(a, o.incl, o.node, R * o.r);
      drawn.push({ x: cx + q.x, y: cy - q.y, z: q.z, color: o.color, dot: o.dot });
    });
    drawn.sort(function (a, b) { return a.z - b.z; });
    drawn.forEach(function (d) {
      ctx.globalAlpha = d.z >= 0 ? 1 : 0.5;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.dot, 0, Math.PI * 2);
      ctx.fillStyle = d.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = c.paper;
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  var raf = 0;
  function loop(t) {
    draw(t);
    raf = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener("resize", function () { resize(); if (reduce) draw(6000); });
  if (reduce) {
    draw(6000); // one still frame
  } else {
    raf = requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(loop);
    });
  }
})();
