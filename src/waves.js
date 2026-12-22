// Interpolate pairs of Bézier curves to draw ribbons of fine, crossing threads.
// Only resize repaints the canvases. CSS moves the finished layers independently.
const layers = document.querySelectorAll('.waves canvas');

function draw(canvas, layer) {
  const scale = Math.min(window.devicePixelRatio, 2);
  canvas.width = Math.min(3200, Math.round(canvas.clientWidth * scale));
  canvas.height = Math.min(1600, Math.round(canvas.clientHeight * scale));
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / 1586, canvas.height / 735);
  ctx.translate(0, -297);

  function path(points) {
    ctx.beginPath();
    ctx.moveTo(0, points[0]);
    for (let i = 1; i < points.length; i += 6) {
      ctx.bezierCurveTo(...points.slice(i, i + 6));
    }
  }

  function ribbon(top, bottom, color, count, glow = 0) {
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = color;
    for (let n = 0; n <= count; n++) {
      path(top.map((v, i) => v + (bottom[i] - v) * n / count));
      ctx.stroke();
    }
    if (glow) {
      path(top);
      ctx.shadowColor = '#e3faff';
      ctx.shadowBlur = 9;
      ctx.lineWidth = glow;
      ctx.strokeStyle = '#ffffffed';
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  function wash(edge, colors) {
    path(edge);
    ctx.lineTo(1586, 1060);
    ctx.lineTo(0, 1060);
    const gradient = ctx.createLinearGradient(0, 0, 1586, 0);
    for (const [stop, color] of colors) gradient.addColorStop(stop, color);
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  const base = [685, 264, 753, 390, 1065, 855, 982, 1110, 936, 1400, 866, 1586, 900];
  const crest = [955, 260, 852, 501, 968, 762, 987, 1080, 1010, 1220, 856, 1586, 903];
  const left = [536, 330, 681, 263, 880, 469, 905, 665, 931, 677, 1003, 890, 1010];
  const right = [1110, 1470, 1090, 1340, 568, 1586, 331];
  if (layer === 0) {
    ribbon([364, 125, 568, 64, 830, 350, 940], [680, 185, 747, 300, 870, 420, 1030], '#335dff6b', 90, 1.6);
    ribbon(left, [702, 340, 898, 220, 910, 440, 940, 630, 978, 720, 998, 880, 1030], '#2767ff77', 76, 1.7);
    ribbon(right, [1250, 1520, 1050, 1290, 894, 1586, 663], '#63b8ff58', 98, 2);
    ribbon([1170, 1410, 1010, 1370, 566, 1586, 336], [1035, 1100, 1120, 1320, 619, 1586, 611], '#93d2ff72', 62);
    ribbon([1310, 1167, 1052, 1290, 683, 1586, 607], [1160, 1068, 944, 1310, 782, 1586, 924], '#ffffff65', 70, 2);
    return;
  }

  if (layer === 1) {
    wash(base, [[0, '#000784'], [.11, '#0019c1'], [.34, '#538effaa'], [.49, '#bed9ff4d'], [.76, '#3885ff90'], [1, '#579fffaa']]);
    wash(crest, [[0, '#000f87'], [.18, '#00146e'], [.32, '#0046d5'], [.5, '#98d6ff55'], [.78, '#1070ff'], [1, '#6db5ff']]);
    ribbon([502, 107, 612, 55, 798, 342, 940], [680, 140, 723, 220, 747, 352, 973], '#002bff70', 95);
    ribbon([565, 250, 641, 320, 1066, 590, 1040], [770, 153, 823, 279, 870, 580, 1029], '#0026ff69', 86, 1.4);
    ribbon([1270, 1250, 1130, 1404, 1003, 1586, 605], [1276, 1120, 919, 1410, 845, 1586, 1040], '#1675ff8a', 100, 2);
    ribbon(base, [1090, 240, 852, 400, 898, 768, 990, 1192, 1100, 1399, 812, 1586, 698], '#297cff69', 80, 2.3);
    ribbon(crest, [1220, 190, 786, 320, 1070, 750, 1130, 1087, 1370, 1359, 830, 1586, 1050], '#0055ff8a', 64, 2);
    return;
  }

  ribbon([786, 307, 928, 492, 832, 720, 952, 1111, 1100, 1275, 837, 1586, 900],
    [926, 249, 790, 430, 994, 743, 980, 1100, 958, 1270, 854, 1586, 746], '#ffffff59', 24, 2.2);
  ribbon([599, 289, 652, 286, 930, 454, 1049], [720, 194, 769, 182, 852, 407, 1017], '#f3ffff6b', 26, 1.8);
  ribbon([1130, 1024, 1116, 1180, 710, 1586, 770], [1160, 1170, 1070, 1341, 762, 1586, 901], '#deffff4a', 41, 2);
  ribbon([1120, 1436, 1144, 1342, 819, 1586, 745], [1160, 1096, 1066, 1504, 987, 1586, 732], '#d2faff52', 24, 2);
  ribbon(crest, [986, 330, 806, 470, 1002, 773, 1000, 1110, 1020, 1276, 846, 1586, 930], '#c8faff36', 12, 1);
}

const observer = new ResizeObserver(() => layers.forEach(draw));
observer.observe(layers[0]);
