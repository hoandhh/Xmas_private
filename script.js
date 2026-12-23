/* =====================================================================
   PHẦN DÀNH CHO BẠN CHỈNH SỬA
   ===================================================================== */

// Lời chúc: mỗi dòng là một trang trong tấm thiệp.
const MESSAGES = [
  "Giáng sinh vui vẻ nhé Trà Giang 🎄",
  "Chúc em một mùa Giáng sinh thật an lành và ấm áp bên những người thân yêu.",
  "Mong em luôn khỏe mạnh, bình an, và mọi việc đều suôn sẻ như ý.",
  "Chúc em năm mới thật nhiều niềm vui, nụ cười và những điều tốt đẹp.",
  "Merry Christmas! 🎁",
];

// Tên ký ở trang cuối của thiệp. Thay cả phần trong ngoặc vuông bằng tên của bạn,
// ví dụ: const SIGNATURE = "Anh";
// Khi còn để nguyên trong ngoặc vuông thì dòng ký tên được ẩn đi.
const SIGNATURE = "[Tên của tôi]";

const TYPING_SPEED = 48;   // mili giây cho mỗi chữ cái
const MUSIC_FILE = "assets/music.mp3";
const MUSIC_VOLUME = 0.6;  // 0 đến 1 (iPhone luôn dùng âm lượng của máy)

/* =====================================================================
   PHẦN CODE
   ===================================================================== */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const isPlaceholder = (text) => !text.trim() || /^\[.*\]$/s.test(text.trim());

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Số ngẫu nhiên cố định, để cây thông và bó hoa lần nào mở cũng đẹp như nhau.
  function seeded(seed) {
    return (a = 0, b = 1) => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return a + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (b - a);
    };
  }

  /* ---------- Công cụ vẽ SVG (phong cách hình phẳng) ---------- */
  const C = {
    navy: "#06202f", cream: "#fff6d6", white: "#ffffff", wire: "#ffca80",
    red: "#dc2a0c", redLight: "#f4553a", redDark: "#a31c04",
    orange: "#ff8c0a", orangeLight: "#ffab45", orangeDark: "#d56a00",
    yellow: "#f7d117", purple: "#4433ad", purpleLight: "#6354cc",
    teal: "#0a8a6e", tealLight: "#25ad8c", tealDark: "#056150", green: "#0b6b2b",
    pink: "#ff9fb0", brown: "#c9651b",
  };

  const SVG_NS = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(node);
    return node;
  }
  const n1 = (v) => +v.toFixed(1);
  const group = (parent, x, y, angle = 0, scale = 1, attrs = {}) =>
    svg("g", { transform: `translate(${n1(x)} ${n1(y)}) rotate(${n1(angle)}) scale(${scale})`, ...attrs }, parent);
  const shape = (parent, d, fill, attrs) => svg("path", { d, fill, ...attrs }, parent);
  const line = (parent, d, stroke, width, attrs) =>
    svg("path", { d, fill: "none", stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs }, parent);
  const dot = (parent, cx, cy, r, fill, attrs) => svg("circle", { cx: n1(cx), cy: n1(cy), r, fill, ...attrs }, parent);

  // Đường xoắn vòng như nét kem trang trí bánh
  function loops(x0, y0, x1, y1, count, height) {
    const steps = count * 14, span = (x1 - x0) / count;
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const a = (i / 14 + 0.5) * TAU, k = i / steps;
      d += `${i ? "L" : "M"}${n1(lerp(x0, x1, k) - span * 0.36 * Math.sin(a))} ${n1(lerp(y0, y1, k) - (height / 2) * Math.cos(a))}`;
    }
    return d;
  }

  function leaf(parent, x, y, angle, length, fill, vein) {
    const g = group(parent, x, y, angle), w = length * 0.27, l = length;
    shape(g, `M0 0C${-w * 1.3} ${-l * 0.3} ${-w} ${-l * 0.72} 0 ${-l}C${w} ${-l * 0.72} ${w * 1.3} ${-l * 0.3} 0 0Z`, fill);
    line(g, `M0 -2V${-l * 0.8}`, vein, 1.5);
    return g;
  }

  // Cành thông: thân đỏ nâu, lá kim là những nét tròn đầu
  function pineBranch(parent, x0, y0, x1, y1, count, length, width, from = 0.12) {
    const dir = Math.atan2(y1 - y0, x1 - x0);
    let d = "";
    for (let i = 0; i < count; i++) {
      const t = lerp(from, 0.97, i / (count - 1)), l = length * (1 - 0.45 * t);
      const x = lerp(x0, x1, t), y = lerp(y0, y1, t);
      for (const side of [-1, 1]) {
        const a = dir + side * 0.82;
        d += `M${n1(x)} ${n1(y)}L${n1(x + Math.cos(a) * l)} ${n1(y + Math.sin(a) * l)}`;
      }
    }
    line(parent, d, C.teal, width);
    line(parent, `M${x0} ${y0}L${x1} ${y1}`, C.redDark, width * 0.9);
  }

  // Nơ buộc quà bằng một nét dây
  const stringBow = (parent, x, y, scale, color, width = 2) =>
    line(group(parent, x, y, 0, scale), "M0 0C-16 -3 -16 -21 -7 -18C-1 -15 -1 -6 0 0C1 -7 3 -18 10 -20C18 -21 14 -4 0 0M0 0L-7 7M0 0L8 6", color, width / scale);

  // Kẹo gậy và bánh gừng hình kẹo gậy
  const CANE = "M0 36V9a8 8 0 0 1 16 0v3";
  function cane(parent, x, y, angle, scale, ginger) {
    const g = group(parent, x, y, angle, scale);
    if (ginger) {
      line(g, CANE, C.brown, 13);
      line(g, CANE, C.cream, 8.6);
      line(g, CANE, C.brown, 6);
      line(g, CANE, C.cream, 6.4, { "stroke-linecap": "butt", "stroke-dasharray": "1.5 6" });
    } else {
      line(g, CANE, C.cream, 7.5);
      line(g, CANE, C.red, 7.5, { "stroke-linecap": "butt", "stroke-dasharray": "4.5 5" });
    }
  }

  function star(parent, x, y, size, fill, angle = 0) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 10, r = i % 2 ? size * 0.46 : size;
      d += `${i ? "L" : "M"}${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r)}`;
    }
    return shape(group(parent, x, y, angle), `${d}Z`, fill, { stroke: fill, "stroke-width": size * 0.34, "stroke-linejoin": "round" });
  }

  function asterisk(parent, x, y, size, width = 1.8) {
    let d = "";
    for (let i = 0; i < 4; i++) {
      const c = Math.cos((i * Math.PI) / 4) * size, s = Math.sin((i * Math.PI) / 4) * size;
      d += `M${n1(x - c)} ${n1(y - s)}L${n1(x + c)} ${n1(y + s)}`;
    }
    line(parent, d, C.white, width);
  }

  // Bóng đèn hình giọt nước. Lớp nền luôn hiện, lớp sáng nằm riêng để nhấp nháy.
  const BULBS = [[C.red, "#ff6a4d"], [C.purple, "#8f80ff"], [C.orange, "#ffc266"], [C.yellow, "#fff08a"], [C.teal, "#4fe0bd"]];
  const BULB = "M0 2C6 3 9 10 7 17C5 23 2 26 0 29C-2 26 -5 23 -7 17C-9 10 -6 3 0 2Z";
  function bulb(base, glow, x, y, angle, scale, color) {
    const [fill, lit] = BULBS[color % BULBS.length];
    const g = group(base, x, y, angle, scale);
    shape(g, BULB, fill);
    svg("rect", { x: -3.6, y: -3, width: 7.2, height: 7, rx: 1.5, fill: "#020f17" }, g);
    line(g, "M-2.5 7C-4 15 3.500 17 3 12C2.500 8 -2 11 0 20", C.wire, 1.5);
    const l = group(glow, x, y, angle, scale);
    dot(l, 0, 14, 21, lit, { opacity: 0.24 });
    shape(l, BULB, lit);
    line(l, "M-2.5 7C-4 15 3.500 17 3 12C2.500 8 -2 11 0 20", C.white, 1.7);
  }

  /* ---------- Chiếc tất ---------- */
  let clipCount = 0;
  // Vẽ vào khung 120 x 160
  function drawStocking(root, { main, light, box, ribbon, pattern, initials }) {
    leaf(root, 46, 60, -34, 46, C.teal, C.tealDark);
    leaf(root, 56, 58, -12, 54, C.green, C.tealDark);
    leaf(root, 92, 60, 30, 46, C.teal, C.tealDark);
    leaf(root, 98, 62, 58, 38, C.green, C.tealDark);
    cane(root, 42, 28, -14, 0.95);
    const gift = group(root, 74, 56, 7);
    svg("rect", { x: -17, y: -31, width: 34, height: 36, rx: 3, fill: box }, gift);
    line(gift, "M0 -31V5M-17 -15H17", ribbon, 2);
    stringBow(gift, 0, -31, 0.85, ribbon, 2);

    const LEG = "M35 58C38 84 37 100 29 112C22 122 8 127 8 141C8 154 27 157 46 154C74 150 92 134 95 108C97 92 95 76 97 58Z";
    const id = `sock-${clipCount++}`;
    shape(svg("clipPath", { id }, root), LEG, "#000");
    shape(root, LEG, main);
    const inside = svg("g", { "clip-path": `url(#${id})` }, root);
    dot(inside, 10, 146, 21, light);
    dot(inside, 97, 132, 20, light);
    if (pattern === "stripes") {
      line(inside, "M30 78Q66 86 100 76M30 84Q66 92 100 82", C.white, 2.6);
      line(inside, loops(36, 101, 96, 97, 5, 11), C.white, 2.5);
      line(inside, "M26 113Q62 120 100 110", C.white, 2.6);
    } else {
      line(inside, loops(38, 83, 96, 82, 4, 12), C.white, 2.7);
      line(inside, "M20 122q6 -6 11 0t11 0t11 0t11 0t11 0t11 0t11 0", C.white, 2.6);
    }
    if (initials) {
      svg("text", {
        x: 66, y: 113, "text-anchor": "middle", "font-family": "'Bricolage Grotesque', sans-serif", "font-weight": 800, "font-size": 21, fill: C.cream,
      }, root).textContent = initials;
    }
    // Viền bông
    const cuff = svg("g", { fill: C.cream }, root);
    svg("rect", { x: 32, y: 50, width: 68, height: 18, rx: 9 }, cuff);
    [[34, 59, 11], [47, 64, 11], [62, 61, 12], [78, 65, 11], [92, 61, 12], [102, 59, 9], [45, 53, 9], [60, 51, 9], [76, 53, 9], [90, 52, 9]]
      .forEach(([cx, cy, r]) => svg("circle", { cx, cy, r }, cuff));
  }

  /* ---------- Cây thông SVG ---------- */
  function buildTree(tree) {
    const body = tree.querySelector(".tree-body"), decor = tree.querySelector(".tree-decor");
    const lights = tree.querySelectorAll(".tree-lights");
    const r = seeded(31);
    const CX = 180;

    svg("ellipse", { cx: CX, cy: 541, rx: 172, ry: 11, fill: "#021019" }, body);
    svg("rect", { x: 165, y: 480, width: 30, height: 60, rx: 4, fill: C.redDark }, body);
    line(body, "M175 505V530M185 510V524", C.redLight, 2, { opacity: 0.6 });

    // Các tầng lá từ dưới lên: [đỉnh, đáy, nửa bề rộng, số chùm lá]
    const TIERS = [[62, 150, 54, 4], [105, 215, 80, 5], [160, 285, 104, 6], [220, 355, 126, 7], [285, 425, 146, 8], [350, 497, 164, 9]];
    for (let i = TIERS.length - 1; i >= 0; i--) {
      const [top, base, hw, lobes] = TIERS[i];
      const side = lerp(top, base, 0.66);
      let d = `M${CX} ${top}Q${CX - hw * 0.4} ${side} ${CX - hw} ${base - 8}`;
      let px = CX - hw, py = base - 8;
      for (let k = 1; k <= lobes; k++) {
        const u = -1 + (2 * k) / lobes;
        const x = CX + u * hw, y = base - 8 + 14 * (1 - u * u);
        d += `Q${n1((px + x) / 2)} ${n1((py + y) / 2 + 22)} ${n1(x)} ${n1(y)}`;
        px = x; py = y;
      }
      d += `Q${CX + hw * 0.4} ${side} ${CX} ${top}Z`;
      shape(body, d, "#03493c", { transform: "translate(0 9)" });
      shape(body, d, i % 2 ? "#077a61" : C.teal, { stroke: i % 2 ? "#077a61" : C.teal, "stroke-width": 5, "stroke-linejoin": "round" });

      // Lá kim: những nét tròn đầu, thưa và gọn
      const needles = ["", ""];
      const count = Math.round(hw * 0.5);
      for (let n = 0; n < count; n++) {
        const u = -1 + (2 * (n + r(0.2, 0.8))) / count, v = r(0.4, 0.97);
        const x = CX + u * hw * v * 0.86, y = lerp(top, base, v) + 6 * (1 - u * u) * v;
        const a = Math.PI / 2 - u * 0.8, l = r(8, 13);
        needles[n % 2] += `M${n1(x)} ${n1(y)}l${n1(Math.cos(a) * l)} ${n1(Math.sin(a) * l)}`;
      }
      line(body, needles[0], C.tealLight, 2.6);
      line(body, needles[1], C.tealDark, 2.6);
    }

    // Hộp quà dưới gốc cây
    function gift(x, bottom, w, h, fill, ribbon) {
      svg("rect", { x, y: bottom - h, width: w, height: h, rx: 4, fill }, body);
      const cx = x + w / 2;
      line(body, `M${cx} ${bottom - h}V${bottom}M${x} ${bottom - h * 0.56}H${x + w}`, ribbon, 3);
      stringBow(body, cx, bottom - h, w / 46, ribbon, 3);
    }
    gift(22, 545, 60, 48, C.orange, C.red);
    gift(88, 548, 44, 34, C.purple, C.wire);
    gift(222, 548, 46, 38, C.red, C.cream);
    gift(274, 545, 62, 54, C.yellow, C.purple);
    gift(192, 550, 28, 24, C.cream, C.red);

    // Nét kem xoắn vòng và dây đèn thay phiên quấn quanh cây
    const edge = (y) => (y - 50) * 0.33;
    [[206, 178, 5], [334, 300, 9], [470, 430, 13]].forEach(([yl, yr, count]) =>
      line(body, loops(CX - edge(yl) * 0.94, yl, CX + edge(yr) * 0.94, yr, count, 13), C.white, 2.4));

    let bulbIndex = 0;
    [[128, 152], [236, 262], [366, 398]].forEach(([yl, yr], row) => {
      const x0 = CX - edge(yl), x1 = CX + edge(yr), cy = (yl + yr) / 2 + 16 + row * 8;
      line(body, `M${n1(x0)} ${yl}Q${CX} ${cy} ${n1(x1)} ${yr}`, C.wire, 1.8);
      const count = Math.max(3, Math.round((x1 - x0) / 27));
      for (let k = 0; k < count; k++) {
        const t = (k + 0.5) / count, u = 1 - t;
        const x = u * u * x0 + 2 * u * t * CX + t * t * x1, y = u * u * yl + 2 * u * t * cy + t * t * yr;
        bulb(body, lights[bulbIndex % lights.length], x, y, r(-16, 16), 0.68, bulbIndex);
        bulbIndex++;
      }
    });

    // Quả châu đung đưa quanh điểm treo
    function bauble(x, y, size, fill, band) {
      const g = svg("g", { class: "swing", style: `animation-delay:${(-r(0, 4)).toFixed(2)}s;animation-duration:${r(3, 5).toFixed(2)}s` }, group(decor, x, y));
      const cy = 8 + size;
      line(g, "M0 0V6", C.wire, 1.6);
      svg("rect", { x: -3, y: 5, width: 6, height: 5, rx: 1, fill: C.wire }, g);
      dot(g, 0, cy, size, fill);
      line(g, `M${n1(-size * 0.86)} ${n1(cy - 1)}Q0 ${n1(cy + size * 0.55)} ${n1(size * 0.86)} ${n1(cy - 1)}`, band, 2);
      dot(g, -size * 0.38, cy - size * 0.45, size * 0.17, C.white);
    }
    [[166, 172, 7.5, C.orange, C.cream], [208, 196, 7.5, C.red, C.wire], [128, 262, 9, C.red, C.cream], [196, 268, 9, C.yellow, C.red],
      [92, 342, 9.5, C.purple, C.wire], [168, 338, 10, C.red, C.cream], [70, 400, 10, C.orange, C.cream], [150, 414, 10.5, C.yellow, C.purple],
      [306, 388, 10, C.purple, C.wire], [232, 448, 10.5, C.red, C.cream], [96, 462, 9.5, C.pink, C.red], [298, 446, 10, C.orange, C.cream], [180, 104, 6.5, C.purple, C.wire]]
      .forEach((b) => bauble(...b));

    cane(body, 214, 228, 12, 0.72);
    cane(body, 108, 296, -14, 0.8, true);
    cane(body, 204, 392, 10, 0.86, true);
    cane(body, 44, 438, -12, 0.8);
    cane(body, 262, 446, 14, 0.8);
    [[150, 222, 5], [232, 312, 5.5], [126, 392, 6], [184, 452, 6], [66, 470, 5.5], [324, 470, 5.5]].forEach(([x, y, s], i) => star(body, x, y, s, i % 2 ? C.yellow : C.orange, i * 23));
    [[186, 146], [152, 304], [270, 420], [126, 486], [212, 486]].forEach(([x, y]) => asterisk(body, x, y, 6));

    // Ngôi sao trên đỉnh
    const top = group(decor, CX, 44);
    let rays = "";
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12 + 0.26, c = Math.cos(a), s = Math.sin(a), far = i % 2 ? 43 : 52;
      rays += `M${n1(c * 35)} ${n1(s * 35)}L${n1(c * far)} ${n1(s * far)}`;
    }
    line(top, rays, C.wire, 2.6, { class: "star-rays" });
    star(top, 0, 0, 22, C.yellow);
    star(top, 0, 0, 10, C.orange);
  }

  /* ---------- Bó hoa SVG ---------- */
  // Mỗi lớp cánh một màu phẳng, đậm nhạt xen kẽ
  const ROSE_COLORS = {
    red: { layers: ["#c5230a", "#e23417", "#bf2008", "#d92d10", "#9c1903"], rim: "#ff6b4f", edge: "#7d1202" },
    pink: { layers: ["#f58a9e", "#ffb0be", "#f28297", "#ffa3b3", "#e0647c"], rim: "#ffdbe1", edge: "#c44d66" },
  };

  // Từng lớp cánh từ ngoài vào trong: [số cánh, độ dài, độ rộng]
  const ROSE_LAYERS = [[6, 1, 0.74], [5, 0.8, 0.66], [5, 0.6, 0.52], [4, 0.42, 0.4], [3, 0.26, 0.28]];
  const BASE = [200, 430]; // gốc bó hoa, nằm khuất trong giấy gói

  // Hoa nở bằng cách cập nhật transform của SVG trong vòng lặp vẽ chung.
  // (Cho từng cánh một animation riêng thì điện thoại dễ giật.)
  const blooms = [];
  let bloomStart = 0, bloomLength = 0;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const BLOOM_POSES = {
    grow: (t) => { const e = easeOut(t), s = 0.15 + 0.85 * e; return `translate(${BASE[0] * (1 - s)} ${BASE[1] * (1 - s) + 70 * (1 - e)}) scale(${s})`; },
    petal: (t) => { const e = easeOut(t); return `rotate(${-38 * (1 - e)}) scale(${0.12 + 0.88 * e} ${0.2 + 0.8 * e})`; },
    pop: (t) => { const u = t - 1; return `scale(${1 + 2.2 * u * u * u + 1.2 * u * u})`; },
  };
  const BLOOM_TIME = { grow: 2.6, petal: 2.3, pop: 1.2 };

  function blooming(kind, delay, parent) {
    const node = svg("g", {}, parent);
    blooms.push({ node, pose: BLOOM_POSES[kind], delay, duration: BLOOM_TIME[kind], done: true });
    bloomLength = Math.max(bloomLength, delay + BLOOM_TIME[kind]);
    return node;
  }

  function startBloom(time) {
    if (calm) return; // hoa hiện sẵn, không cần nở
    bloomStart = time;
    for (const b of blooms) { b.done = false; b.node.setAttribute("transform", "scale(0)"); }
  }

  function drawBloom(time) {
    if (!bloomStart) return;
    let busy = false;
    for (const b of blooms) {
      if (b.done) continue;
      busy = true;
      const t = (time - bloomStart - b.delay) / b.duration;
      if (t <= 0) continue;
      if (t >= 1) { b.node.removeAttribute("transform"); b.done = true; } else b.node.setAttribute("transform", b.pose(t));
    }
    if (!busy) bloomStart = 0;
  }

  function buildBouquet(container) {
    // Lớp sau: giấy gói, cành thông, hoa baby, lá (lá rung nhẹ bằng CSS).
    // Lớp trước: hoa hồng, giấy gói phía trước, nơ. Nở xong là đứng yên nên không phải vẽ lại.
    const [back, front, ...lights] = container.querySelectorAll("svg");
    const r = seeded(24);

    function stem(parent, x, y, color, width) {
      line(parent, `M${BASE[0]} ${BASE[1]}Q${BASE[0] + (x - BASE[0]) * 0.25} ${lerp(BASE[1], y, 0.6)} ${x} ${y}`, color, width);
    }
    const pine = (x, y, delay) => pineBranch(blooming("grow", delay, back), BASE[0], BASE[1], x, y, 17, 40, 5.5, 0.5);

    function babyBreath(x, y, delay) {
      const g = blooming("grow", delay, back);
      stem(g, x, y, C.tealLight, 1.8);
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * (i + 0.5) / 9, d = i % 2 ? r(24, 32) : r(12, 19);
        const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
        line(g, `M${x} ${y + 12}L${n1(px)} ${n1(py)}`, C.tealLight, 1.3);
        dot(g, px, py, r(3.4, 4.8), i % 4 ? C.white : C.pink);
      }
    }

    function bouquetLeaf(x, y, angle, length, delay, fill) {
      const wobble = svg("g", { class: "wobble", style: `animation-delay:${(-r(0, 3)).toFixed(2)}s;animation-duration:${r(2.6, 4.2).toFixed(2)}s` }, group(back, x, y, angle));
      leaf(blooming("petal", delay, wobble), 0, 0, 0, length, fill, C.tealDark);
    }

    function bauble(x, y, size, fill, band, delay) {
      const p = blooming("pop", delay, group(front, x, y));
      svg("rect", { x: -3.5, y: -size - 5, width: 7, height: 7, rx: 1.5, fill: C.wire }, p);
      dot(p, 0, 0, size, fill);
      line(p, `M${n1(-size * 0.86)} -1Q0 ${n1(size * 0.6)} ${n1(size * 0.86)} -1`, band, 2.2);
      dot(p, -size * 0.38, -size * 0.45, size * 0.17, C.white);
    }

    function rose(x, y, radius, color, delay) {
      const palette = ROSE_COLORS[color];
      const grow = blooming("grow", delay, front);
      stem(grow, x, y, C.tealDark, 4);
      const head = svg("g", { transform: `translate(${x} ${y}) rotate(${r(-25, 25)}) scale(1 ${r(0.9, 0.98)})` }, grow);
      const open = delay + 0.7;

      ROSE_LAYERS.forEach(([count, length, width], layer) => {
        // Nụ ở giữa nở trước, các lớp cánh ngoài bung ra sau.
        const ring = blooming("petal", open + (ROSE_LAYERS.length - 1 - layer) * 0.32, head);
        const offset = layer * 34 + r(-8, 8);
        for (let i = 0; i < count; i++) {
          const p = svg("g", { transform: `rotate(${n1(offset + (i * 360) / count + r(-6, 6))})` }, ring);
          const l = radius * length * r(0.95, 1.04), w = radius * width * r(0.95, 1.05), tilt = w * r(-0.12, 0.12);
          shape(p, `M0 0C${n1(-w * 0.7)} ${n1(-l * 0.1)} ${n1(-w * 1.02)} ${n1(-l * 0.72)} ${n1(-w * 0.52)} ${n1(-l * 0.93)}`
            + `Q${n1(tilt)} ${n1(-l * 1.1)} ${n1(w * 0.52)} ${n1(-l * 0.93)}C${n1(w * 1.02)} ${n1(-l * 0.72)} ${n1(w * 0.7)} ${n1(-l * 0.1)} 0 0Z`,
          palette.layers[layer], { stroke: palette.edge, "stroke-width": 1.1 });
          if (layer < 4) line(p, `M${n1(-w * 0.5)} ${n1(-l * 0.84)}Q${n1(tilt)} ${n1(-l * 1)} ${n1(w * 0.46)} ${n1(-l * 0.84)}`, palette.rim, 2.2 - layer * 0.3);
        }
        if (layer === 4) {
          const c = radius * 0.12;
          line(ring, `M${n1(-c)} ${n1(c * 0.4)}C${n1(-c)} ${n1(-c)} ${n1(c)} ${n1(-c * 1.1)} ${n1(c)} ${n1(c * 0.1)}C${n1(c)} ${n1(c)} ${n1(-c * 0.3)} ${n1(c * 0.9)} ${n1(-c * 0.2)} ${n1(c * 0.1)}`, palette.rim, 1.8);
        }
      });
    }

    // Giấy gói phía sau
    shape(back, "M34 222Q52 118 132 88L200 66L268 88Q348 118 366 222L232 500H168Z", C.orangeDark);
    shape(back, "M52 226Q70 136 140 108L200 90L260 108Q330 136 348 226L226 480H174Z", C.cream);

    [[34, 150, 0.25], [80, 66, 0.1], [142, 20, 0.3], [204, 4, 0], [264, 22, 0.35], [324, 68, 0.15], [368, 152, 0.3]].forEach((p) => pine(...p));
    [[108, 70, 0.6], [200, 46, 0.5], [294, 74, 0.7], [56, 148, 0.8], [346, 150, 0.9]].forEach((p) => babyBreath(...p));
    [[70, 190, -66, 60, 1.6, C.green], [332, 192, 66, 60, 1.7, C.teal], [120, 98, -36, 58, 1.8, C.teal], [284, 96, 36, 58, 1.9, C.green], [172, 70, -14, 54, 2, C.green], [232, 70, 14, 54, 2.1, C.teal]]
      .forEach((p) => bouquetLeaf(...p));

    // Hoa hồng: hàng sau vẽ trước; số cuối là thứ tự nở (từng bông một)
    const step = 0.42;
    rose(148, 132, 40, "red", 0.3 + 3 * step);
    rose(254, 130, 40, "red", 0.3 + 5 * step);
    rose(200, 110, 42, "pink", 0.3 + 1 * step);
    rose(106, 194, 42, "pink", 0.3 + 6 * step);
    rose(296, 196, 42, "red", 0.3 + 8 * step);
    rose(168, 188, 46, "red", 0.3 + 2 * step);
    rose(236, 190, 46, "pink", 0.3 + 4 * step);
    rose(134, 256, 44, "pink", 0.3 + 9 * step);
    rose(268, 258, 44, "red", 0.3 + 7 * step);
    rose(201, 262, 50, "red", 0.3);
    bauble(114, 144, 12, C.yellow, C.red, 4.6);
    bauble(290, 146, 12, C.purple, C.wire, 4.9);
    bauble(202, 170, 10, C.orange, C.cream, 5.2);

    // Giấy gói phía trước, nét kem xoắn và nơ
    shape(front, "M366 222C308 252 248 290 186 344L162 500Q200 512 232 500Z", "#e39a45");
    line(front, "M366 222C308 252 248 290 186 344", C.cream, 5);
    shape(front, "M34 222C92 252 152 290 214 344L238 500Q200 512 168 500Z", "#f2b25f");
    line(front, "M34 222C92 252 152 290 214 344", C.cream, 5);
    line(front, loops(84, 284, 176, 354, 5, 13), C.white, 2.6);
    line(front, loops(248, 336, 320, 282, 4, 13), C.white, 2.6);
    [[118, 342], [152, 372], [286, 338], [256, 370]].forEach(([x, y], i) => star(front, x, y, 5, i % 2 ? C.red : C.cream, i * 20));

    const bow = svg("g", {}, front);
    shape(bow, "M192 414C178 444 164 468 144 494L170 487L180 502C192 468 200 442 206 416ZM208 414C222 444 236 468 256 494L230 487L220 502C208 468 200 442 194 416Z", C.redDark);
    shape(bow, "M200 412C168 366 104 368 110 408C114 444 170 436 200 412ZM200 412C232 366 296 368 290 408C286 444 230 436 200 412Z", C.red);
    line(bow, "M184 408C164 392 138 390 128 402M216 408C236 392 262 390 272 402M180 418C162 426 142 428 130 420M220 418C238 426 258 428 270 420", C.redLight, 3);
    svg("rect", { x: 184, y: 396, width: 32, height: 32, rx: 11, fill: C.redLight }, bow);

    // Bóng đèn nhỏ viền theo giấy gói
    const curve = (a, b, c, d, t) => {
      const u = 1 - t;
      return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
    };
    let n = 0;
    for (const side of [1, -1]) {
      for (let i = 0; i < 5; i++) {
        const t = 0.06 + i * 0.17;
        const x = curve(34, 92, 152, 214, t), y = curve(222, 252, 290, 344, t) + 2;
        bulb(front, lights[n % lights.length], side > 0 ? x : 400 - x, y, side * -8, 0.62, n);
        n++;
      }
    }
  }

  /* ---------- Hình nhỏ vẽ sẵn cho canvas ---------- */
  function sprite(size, draw) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    ctx.translate(size / 2, size / 2);
    ctx.lineCap = ctx.lineJoin = "round";
    draw(ctx, size / 2);
    return c;
  }
  const disc = (color) => sprite(48, (c, r) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(0, 0, r * 0.62, 0, TAU);
    c.fill();
  });
  const heart = (color) => sprite(64, (c, r) => {
    const s = r * 0.9;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, s * 0.85);
    c.bezierCurveTo(-s * 1.5, -s * 0.15, -s * 0.75, -s * 1.15, 0, -s * 0.4);
    c.bezierCurveTo(s * 0.75, -s * 1.15, s * 1.5, -s * 0.15, 0, s * 0.85);
    c.fill();
  });
  const petal = (color, vein) => sprite(48, (c, r) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, r * 0.9);
    c.bezierCurveTo(-r * 1.1, r * 0.2, -r * 0.8, -r * 0.9, 0, -r * 0.7);
    c.bezierCurveTo(r * 0.8, -r * 0.9, r * 1.1, r * 0.2, 0, r * 0.9);
    c.fill();
    c.strokeStyle = vein;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, r * 0.5);
    c.lineTo(0, -r * 0.25);
    c.stroke();
  });
  const cookieStar = (color) => sprite(64, (c, r) => {
    c.fillStyle = c.strokeStyle = color;
    c.lineWidth = r * 0.26;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 10, k = i % 2 ? r * 0.36 : r * 0.8;
      c.lineTo(Math.cos(a) * k, Math.sin(a) * k);
    }
    c.closePath();
    c.fill();
    c.stroke();
  });
  // Dải ruy băng xoắn, như lúc bật nút chai mừng tiệc
  const ribbon = (color) => sprite(72, (c, r) => {
    c.strokeStyle = color;
    c.lineWidth = 4.5;
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, a = t * TAU * 2;
      c.lineTo((t - 0.5) * r * 1.3 - Math.sin(a) * r * 0.24, -Math.cos(a) * r * 0.4);
    }
    c.stroke();
  });

  const SPRITES = {
    flake: disc(C.white),
    crystal: sprite(64, (c, r) => {
      c.strokeStyle = C.white;
      c.lineWidth = 5;
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const x = Math.cos((i * Math.PI) / 4) * r * 0.85, y = Math.sin((i * Math.PI) / 4) * r * 0.85;
        c.moveTo(-x, -y);
        c.lineTo(x, y);
      }
      c.stroke();
    }),
    stars: [cookieStar(C.orange), cookieStar(C.yellow)],
    ribbons: [ribbon(C.wire), ribbon(C.redLight), ribbon(C.purpleLight)],
    dots: [disc(C.red), disc(C.orange), disc(C.yellow), disc(C.purpleLight), disc(C.tealLight)],
    heartRed: heart(C.redLight),
    heartPink: heart(C.pink),
    petals: [petal("#dc2a0c", "#ff6b4f"), petal("#ff9fb0", "#ffdbe1")],
  };
  const CONFETTI = [...SPRITES.stars, ...SPRITES.ribbons, ...SPRITES.dots, SPRITES.crystal];

  /* ---------- Canvas: sao, tuyết, cánh hồng, hạt lấp lánh ---------- */
  const starsCanvas = $("stars"), snowCanvas = $("snow"), sparksCanvas = $("sparks");
  const snowCtx = snowCanvas.getContext("2d"), sparksCtx = sparksCanvas.getContext("2d");
  let W = 0, H = 0;
  let flakes = [], twinklers = [];
  const petals = [];
  const sparks = [];
  let petalsFalling = false, nextPetal = 0;

  function resize() {
    const w = innerWidth, h = innerHeight;
    // Thanh địa chỉ trên điện thoại co giãn làm đổi chiều cao liên tục, bỏ qua thay đổi nhỏ.
    if (w === W && Math.abs(h - H) < 2) return;
    const widthChanged = w !== W;
    W = w; H = h;
    const dpr = Math.min(devicePixelRatio || 1, W < 800 ? 1.75 : 2);
    for (const canvas of [starsCanvas, snowCanvas, sparksCanvas]) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    drawStars();
    sizeFx();
    if (widthChanged) {
      // Điện thoại chỉ dùng ít bông tuyết để không giật
      const count = calm ? 16 : W < 800 ? 44 : 110;
      flakes = Array.from({ length: count }, () => {
        const depth = Math.random();
        return {
          x: rand(0, W), y: rand(0, H), size: lerp(4, 11, depth * depth), img: SPRITES.flake,
          speed: lerp(16, 52, depth), sway: rand(6, 22), phase: rand(0, TAU), alpha: 1,
        };
      });
      for (let i = 0; i < count; i += 9) Object.assign(flakes[i], { img: SPRITES.crystal, size: rand(12, 17), speed: rand(24, 38) });
      // Sao bánh quy và bông tuyết đứng yên, rải đều để không chụm vào nhau
      const total = W < 800 ? 12 : 26;
      twinklers = Array.from({ length: total }, (_, i) => ({
        img: i % 3 ? SPRITES.stars[i % 2] : SPRITES.crystal,
        x: ((i * 0.618) % 1) * 0.94 + 0.03, y: 0.03 + (0.72 * (i + rand(0.1, 0.9))) / total,
        size: rand(12, 19), phase: rand(0, TAU), speed: rand(0.8, 2),
      }));
      // Chừa trống phần tiêu đề
      for (const s of twinklers) if (s.y < 0.3 && s.x > 0.14 && s.x < 0.86) s.x = s.x < 0.5 ? rand(0.02, 0.1) : rand(0.9, 0.98);
    }
  }

  function drawStars() {
    const ctx = starsCanvas.getContext("2d");
    const r = seeded(7);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.white;
    const count = Math.round(clamp((W * H) / 6000, 45, 220));
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      ctx.arc(r(0, W), r(0, H), r() < 0.2 ? 2.2 : 1.1, 0, TAU);
      ctx.fill();
    }
  }

  function drawSnow(time, dt) {
    snowCtx.clearRect(0, 0, W, H);

    for (const f of flakes) {
      f.y += f.speed * dt;
      if (f.y > H + 12) { f.y = -12; f.x = rand(0, W); }
      const x = f.x + Math.sin(time * 0.6 + f.phase) * f.sway;
      snowCtx.globalAlpha = f.alpha;
      snowCtx.drawImage(f.img, x - f.size / 2, f.y - f.size / 2, f.size, f.size);
    }

    if (petalsFalling && time > nextPetal && petals.length < 7) {
      nextPetal = time + rand(1, 2.4);
      petals.push({ img: pick(SPRITES.petals), x: rand(0, W), y: -20, size: rand(13, 21), speed: rand(30, 48), phase: rand(0, TAU), spin: rand(0.6, 1.2) });
    }
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.y += p.speed * dt;
      if (p.y > H + 24) { petals.splice(i, 1); continue; }
      const t = time * p.spin + p.phase;
      snowCtx.save();
      snowCtx.globalAlpha = 0.9;
      snowCtx.translate(p.x + Math.sin(t) * 34, p.y);
      snowCtx.rotate(Math.sin(t) * 0.9 + p.phase);
      snowCtx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(t * 1.3)));
      snowCtx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
      snowCtx.restore();
    }
    snowCtx.globalAlpha = 1;
  }

  function addSpark(img, x, y, angle, speed, size, life, gravity) {
    if (sparks.length > 300) sparks.shift();
    sparks.push({ img, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size, life, age: 0, gravity, rot: rand(-0.5, 0.5), spin: rand(-1.6, 1.6) });
  }

  // Chùm sáng bung ra từ miệng tất: lấp lánh, bông tuyết và trái tim nhỏ
  function stockingBurst(x, y) {
    const count = calm ? 14 : 46;
    const kinds = [...CONFETTI, SPRITES.crystal, SPRITES.heartPink, SPRITES.heartPink, SPRITES.heartRed, SPRITES.heartRed];
    for (let i = 0; i < count; i++) {
      addSpark(pick(kinds), x + rand(-10, 10), y, -Math.PI / 2 + rand(-0.95, 0.95), rand(110, 460), rand(10, 26), rand(1.1, 2.2), 190);
    }
  }

  // Chạm vào chỗ trống: trái tim nhỏ
  function heartBurst(x, y) {
    const count = calm ? 5 : 9;
    for (let i = 0; i < count; i++) {
      const img = i % 3 === 2 ? pick(CONFETTI) : pick([SPRITES.heartRed, SPRITES.heartPink]);
      addSpark(img, x, y, (i / count) * TAU + rand(-0.3, 0.3), rand(50, 170), rand(10, 20), rand(0.9, 1.6), -40);
    }
  }

  let sparksDirty = false;
  function drawSparks(dt) {
    if (!sparks.length && !sparksDirty) return;
    sparksCtx.clearRect(0, 0, W, H);
    sparksDirty = sparks.length > 0;
    const drag = Math.pow(0.18, dt);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt;
      if (s.age >= s.life) { sparks.splice(i, 1); continue; }
      s.vx *= drag;
      s.vy = s.vy * drag + s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.spin * dt;
      const t = s.age / s.life;
      const size = s.size * Math.min(1, t * 8);
      sparksCtx.save();
      sparksCtx.globalAlpha = t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45;
      sparksCtx.translate(s.x, s.y);
      sparksCtx.rotate(s.rot);
      sparksCtx.drawImage(s.img, -size / 2, -size / 2, size, size);
      sparksCtx.restore();
    }
  }

  /* ---------- Sao nhấp nháy và pháo hoa kiểu hình phẳng ---------- */
  const fxCanvas = $("fx"), fxCtx = fxCanvas.getContext("2d");
  const sleigh = $("sleigh");
  const FIREWORK_COLORS = [[C.redLight, C.wire], [C.orange, C.white], [C.yellow, C.redLight], [C.purpleLight, C.pink], [C.tealLight, C.yellow]];
  let rockets = [], fireworks = [], dust = [];
  let nextRocket = 0, nextDust = 0;

  function sizeFx() {
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    fxCanvas.width = Math.round(W * dpr);
    fxCanvas.height = Math.round(H * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.lineCap = "round";
  }

  // Pháo hoa nổ ở hai bên cây, không đè lên tiêu đề
  function launch(x = (Math.random() < 0.5 ? rand(0.1, 0.3) : rand(0.7, 0.9)) * W, y = rand(0.33, 0.5) * H) {
    if (rockets.length < 3) rockets.push({ x, y: H * 0.75, goal: y, colors: pick(FIREWORK_COLORS) });
  }

  function drawFx(time, dt) {
    fxCtx.clearRect(0, 0, W, H);

    for (const s of twinklers) {
      const pulse = calm ? 1 : 0.5 + 0.5 * Math.sin(time * s.speed + s.phase);
      const size = s.size * (0.72 + 0.28 * pulse);
      fxCtx.save();
      fxCtx.globalAlpha = 0.45 + 0.55 * pulse;
      fxCtx.translate(s.x * W, s.y * H);
      fxCtx.rotate(s.phase + (calm ? 0 : Math.sin(time * 0.6 + s.phase) * 0.35));
      fxCtx.drawImage(s.img, -size / 2, -size / 2, size, size);
      fxCtx.restore();
    }

    const onTree = state === "tree";
    if (!calm && onTree) {
      if (time > nextRocket) {
        if (nextRocket) launch();
        nextRocket = time + rand(1.6, 3.4);
      }
      // Sao và chấm nhỏ rơi phía sau xe tuần lộc
      if (time > nextDust) {
        nextDust = time + 0.11;
        const box = sleigh.getBoundingClientRect();
        if (box.right > 0 && box.left < W) {
          dust.push({ img: pick([SPRITES.stars[1], SPRITES.crystal, SPRITES.dots[1]]), x: box.left + 6, y: box.top + box.height * 0.7, vx: rand(-34, -8), vy: rand(6, 34), size: rand(6, 11), age: 0, life: rand(0.8, 1.4) });
        }
      }
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const k = rockets[i];
      k.y -= Math.max(150, (k.y - k.goal) * 2.6) * dt;
      fxCtx.strokeStyle = k.colors[0];
      fxCtx.lineWidth = 3;
      fxCtx.beginPath();
      fxCtx.moveTo(k.x, k.y);
      fxCtx.lineTo(k.x, k.y + 16);
      fxCtx.stroke();
      if (k.y <= k.goal) {
        fireworks.push({ x: k.x, y: k.y, colors: k.colors, age: 0, radius: rand(38, 62), turn: rand(0, 1) });
        rockets.splice(i, 1);
      }
    }

    // Mỗi chùm pháo hoa là những nét tỏa ra từ tâm, đầu nét có chấm tròn
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.age += dt;
      const t = f.age / 1.5;
      if (t >= 1) { fireworks.splice(i, 1); continue; }
      const outer = f.radius * easeOut(Math.min(1, t * 1.5)), inner = f.radius * easeOut(clamp((t - 0.18) / 0.82, 0, 1)) * 0.98;
      fxCtx.globalAlpha = t < 0.6 ? 1 : (1 - t) / 0.4;
      fxCtx.strokeStyle = f.colors[0];
      fxCtx.fillStyle = f.colors[1];
      fxCtx.lineWidth = 3;
      fxCtx.beginPath();
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU + f.turn, far = k % 2 ? 0.7 : 1;
        fxCtx.moveTo(f.x + Math.cos(a) * inner * far, f.y + Math.sin(a) * inner * far);
        fxCtx.lineTo(f.x + Math.cos(a) * outer * far, f.y + Math.sin(a) * outer * far);
      }
      fxCtx.stroke();
      fxCtx.beginPath();
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU + f.turn, far = outer * (k % 2 ? 0.7 : 1) + 8;
        fxCtx.moveTo(f.x + Math.cos(a) * far + 2.4, f.y + Math.sin(a) * far);
        fxCtx.arc(f.x + Math.cos(a) * far, f.y + Math.sin(a) * far, 2.4, 0, TAU);
      }
      fxCtx.fill();
    }

    for (let i = dust.length - 1; i >= 0; i--) {
      const s = dust[i];
      s.age += dt;
      if (s.age >= s.life) { dust.splice(i, 1); continue; }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      fxCtx.globalAlpha = 1 - Math.pow(s.age / s.life, 3);
      fxCtx.drawImage(s.img, s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
    fxCtx.globalAlpha = 1;
  }

  // Pháo giấy phía trước, dùng cho những lúc đáng ăn mừng
  function celebrate() {
    if (calm) return;
    [[0.18, 0.2], [0.82, 0.17], [0.5, 0.1]].forEach(([fx, fy], k) => setTimeout(() => {
      for (let i = 0; i < 24; i++) {
        addSpark(pick(CONFETTI), W * fx, H * fy, (i / 24) * TAU, rand(90, 260), rand(11, 24), rand(1.1, 1.9), 120);
      }
    }, k * 320));
  }

  /* ---------- Đồ trang trí hai bên và xe tuần lộc ---------- */
  function buildDecor() {
    drawStocking(document.querySelector(".hang-left svg"), { main: C.purple, light: C.purpleLight, box: C.red, ribbon: C.white, pattern: "stripes" });
    drawStocking(document.querySelector(".hang-right svg"), { main: C.orange, light: C.orangeLight, box: C.purple, ribbon: C.wire, pattern: "stripes" });

    // Dây đèn uốn vòng ở hai mép màn hình
    document.querySelectorAll(".wire").forEach((box, side) => {
      const [base, ...glow] = box.children;
      line(base, "M-6 22C58 8 112 46 106 92C101 130 42 132 44 100C46 70 108 74 122 124C136 176 70 194 64 162C60 138 116 138 134 184C142 206 140 226 136 246", C.wire, 2.2);
      [[28, 17, 6, 0], [86, 40, -145, 1], [45, 104, 62, 2], [101, 104, -42, 0], [125, 140, -84, 3], [64, 166, 40, 1], [138, 204, 82, 2]]
        .forEach(([x, y, angle, color], i) => bulb(base, glow[i % glow.length], x, y, angle, 1, color + side));
    });

    document.querySelectorAll(".branch").forEach((root) => pineBranch(root, 6, 194, 92, 12, 13, 62, 7));
  }

  function buildSleigh() {
    const root = sleigh.querySelector("svg");
    line(root, "M62 46Q120 62 214 34", C.wire, 1.6);
    // Ông già Noel ngồi trên xe
    dot(root, 16, 33, 11, C.brown);
    dot(root, 35, 33, 13, C.red);
    dot(root, 39, 17, 7, "#ffd2b0");
    shape(root, "M32 17Q35 1 49 7L46 15Z", C.red);
    line(root, "M32 17L47 14", C.cream, 4);
    dot(root, 50, 8, 3.2, C.cream);
    shape(root, "M34 21Q40 34 47 21Q41 24 34 21Z", C.cream);
    shape(root, "M4 36Q6 58 30 58H52Q68 56 66 40Q58 48 48 44L42 36H24Q18 44 4 36Z", C.purple);
    line(root, loops(17, 50, 55, 50, 4, 7), C.white, 1.6);
    line(root, "M2 66H58Q74 66 72 54M18 58V66M48 58V66", C.yellow, 3);
    // Ba chú tuần lộc, chú dẫn đầu mũi đỏ
    [[88, 42], [138, 34], [188, 26]].forEach(([x, y], i) => {
      const g = group(root, x, y);
      line(g, "M5 18L-4 29M10 19L13 31M26 17L22 29M30 15L42 24", C.brown, 3);
      svg("ellipse", { cx: 18, cy: 14, rx: 17, ry: 8, fill: C.orangeDark }, g);
      shape(g, "M28 12L36 -1L44 2L36 18Z", C.orangeDark);
      svg("ellipse", { cx: 43, cy: 2, rx: 8, ry: 5.5, transform: "rotate(18 43 2)", fill: C.orangeDark }, g);
      line(g, "M38 -3L33 -14M35 -10L28 -11M41 -3L44 -15M43 -10L50 -13M2 11L-4 6", C.wire, 2);
      dot(g, 50, 4, i === 2 ? 3.6 : 2, i === 2 ? C.redLight : "#3a1c06");
      dot(g, 42, 0, 1.2, "#3a1c06");
      line(g, "M29 9L37 17", C.red, 3);
    });
  }

  /* ---------- Vòng lặp vẽ ---------- */
  let lastFrame = 0, frameId = 0;
  function frame(now) {
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    const time = now / 1000;
    drawBloom(time);
    drawFx(time, dt);
    drawSnow(time, dt);
    drawSparks(dt);
    frameId = requestAnimationFrame(frame);
  }
  function startLoop() {
    cancelAnimationFrame(frameId);
    lastFrame = performance.now();
    frameId = requestAnimationFrame(frame);
  }

  /* ---------- Nhạc ---------- */
  // Thiếu file nhạc thì nút nhạc không hiện và trang vẫn chạy bình thường.
  const musicButton = $("music");
  const bgm = new Audio();
  let musicWanted = false, musicBroken = false;
  bgm.loop = true;
  bgm.preload = "auto";
  bgm.volume = MUSIC_VOLUME;
  bgm.addEventListener("error", () => { musicBroken = true; musicButton.hidden = true; });
  bgm.addEventListener("loadedmetadata", () => { musicButton.hidden = false; });
  bgm.addEventListener("playing", () => { musicButton.hidden = false; musicButton.setAttribute("aria-pressed", "true"); });
  bgm.addEventListener("pause", () => musicButton.setAttribute("aria-pressed", "false"));
  bgm.src = MUSIC_FILE;

  function playMusic() {
    if (musicBroken) return Promise.resolve();
    musicWanted = true;
    return Promise.resolve(bgm.play()).catch(() => {});
  }
  musicButton.addEventListener("click", () => {
    if (bgm.paused) playMusic();
    else { musicWanted = false; bgm.pause(); }
  });

  // Trình duyệt chặn tự phát nhạc, nên nhạc bật ở lần chạm đầu tiên vào màn hình.
  const UNLOCK_EVENTS = ["pointerup", "touchend", "click", "keydown"];
  function unlockMusic(event) {
    if (event.target.closest && event.target.closest(".music")) return;
    const stop = () => UNLOCK_EVENTS.forEach((name) => document.removeEventListener(name, unlockMusic, true));
    if (musicBroken) return stop();
    playMusic().then(() => { if (!bgm.paused || musicBroken) stop(); });
  }
  UNLOCK_EVENTS.forEach((name) => document.addEventListener(name, unlockMusic, true));

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(frameId);
      bgm.pause();
    } else {
      startLoop();
      if (musicWanted) playMusic();
    }
  });

  /* ---------- Lời chúc kiểu đánh máy ---------- */
  const pages = MESSAGES.map((m) => m.normalize("NFC")).filter((m) => !isPlaceholder(m));
  const card = document.querySelector(".card"), cardText = $("card-text"), nextButton = $("letter-next");
  let page = -1, typing = null;

  // Mỗi chấm là một trang của thiệp
  const dots = $("dots");
  pages.forEach(() => dots.append(document.createElement("i")));

  const splitLetters = (text) => window.Intl && Intl.Segmenter
    ? Array.from(new Intl.Segmenter("vi", { granularity: "grapheme" }).segment(text), (s) => s.segment)
    : text.match(/\P{M}[\p{M}\uFE0F\u200D]*/gu) || [];

  function typePage(message) {
    const text = message.replace(/Giáng sinh/g, "Giáng\u00a0sinh");
    const letters = splitLetters(text);
    const line = document.createElement("span");
    const shown = document.createElement("span"), rest = document.createElement("span");
    // Phần chưa gõ vẫn chiếm chỗ (trong suốt) nên chữ không bị nhảy dòng.
    rest.className = "rest";
    line.append(shown, rest);
    cardText.replaceChildren(line);
    $("card-live").textContent = text;
    card.classList.add("is-typing");

    let i = 0;
    const finish = () => {
      clearTimeout(typing);
      typing = null;
      shown.textContent = text;
      rest.textContent = "";
      card.classList.remove("is-typing");
      if (page === pages.length - 1) {
        card.classList.add("is-last");
        nextButton.textContent = "Xem lại cây thông 🎄";
      }
    };
    const step = () => {
      i++;
      if (i >= letters.length) return finish();
      shown.textContent = letters.slice(0, i).join("");
      rest.textContent = letters.slice(i).join("");
      const last = letters[i - 1];
      typing = setTimeout(step, TYPING_SPEED + (last === "," ? 260 : last === "." ? 480 : 0));
    };
    rest.textContent = text;
    typePage.finish = finish;
    typing = setTimeout(step, calm ? 0 : 350);
    if (calm) finish();
  }

  function nextPage() {
    if (typing) return typePage.finish(); // chạm khi đang gõ: hiện hết câu
    if (page >= pages.length - 1) return backToTree();
    page++;
    [...dots.children].forEach((d, i) => d.classList.toggle("is-on", i === page));
    typePage(pages[page]);
  }

  /* ---------- Kịch bản: cây thông → tất → bó hoa → thiệp ---------- */
  const body = document.body;
  const sceneTree = $("scene-tree"), stocking = $("stocking"), bouquet = $("bouquet"), tag = $("tag"), letter = $("letter");
  let state = "tree"; // tree → opening → bouquet → letter → closing → tree
  let run = 0;        // tăng mỗi lần mở, để bỏ qua các bước hẹn giờ của lần mở trước

  function stockingMouth() {
    const box = stocking.getBoundingClientRect();
    return [box.left + box.width * 0.56, box.top + box.height * 0.36];
  }

  async function openStocking() {
    if (state !== "tree") return;
    state = "opening";
    const id = ++run;
    playMusic();

    stocking.classList.add("is-shaking");
    await wait(calm ? 150 : 780);
    const [x, y] = stockingMouth();
    stocking.classList.replace("is-shaking", "is-open");
    stockingBurst(x, y);
    await wait(380);
    stockingBurst(x, y);
    await wait(320);

    // Màn hình tối xuống, cây lùi ra sau, bó hoa bay ra từ miệng tất
    bouquet.style.setProperty("--fx", `${(x - W / 2).toFixed(1)}px`);
    bouquet.style.setProperty("--fy", `${(y - H / 2).toFixed(1)}px`);
    bouquet.getBoundingClientRect(); // chốt vị trí xuất phát trước khi chuyển động
    body.classList.add("is-gift");
    sceneTree.inert = true;
    bouquet.classList.add("is-out");
    startBloom(performance.now() / 1000 + 0.4);

    await wait(2600);
    if (id !== run) return;
    petalsFalling = true;
    bouquet.classList.add("is-settled");
    celebrate();
    await wait(calm ? 400 : Math.max(0, bloomLength - 3.4) * 1000);
    if (id !== run) return;
    tag.disabled = false;
    tag.classList.add("is-ready");
    state = "bouquet";
  }

  function openLetter() {
    if (state !== "bouquet") return;
    state = "letter";
    page = -1;
    card.classList.remove("is-last");
    nextButton.textContent = "Tiếp ❤️";
    cardText.replaceChildren();
    tag.disabled = true;
    letter.inert = false;
    body.classList.add("is-letter");
    setTimeout(() => { if (state === "letter" && page < 0) nextPage(); }, calm ? 300 : 1300);
  }

  async function backToTree() {
    if (state !== "letter") return;
    state = "closing";
    const id = ++run;
    letter.inert = true;
    petalsFalling = false;
    const [x, y] = stockingMouth();
    bouquet.style.setProperty("--fx", `${(x - W / 2).toFixed(1)}px`);
    bouquet.style.setProperty("--fy", `${(y - H / 2).toFixed(1)}px`);
    body.classList.remove("is-letter", "is-gift");
    bouquet.classList.remove("is-out", "is-settled");
    tag.classList.remove("is-ready");
    stocking.classList.remove("is-open");
    await wait(1500);
    if (id !== run) return;
    sceneTree.inert = false;
    state = "tree";
    [0.14, 0.84, 0.28].forEach((x) => launch(x * W, rand(0.34, 0.48) * H));
  }

  stocking.addEventListener("click", openStocking);
  tag.addEventListener("click", openLetter);
  nextButton.addEventListener("click", () => { if (state === "letter" && page >= 0) nextPage(); });
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("button")) heartBurst(event.clientX, event.clientY);
  });

  const signature = $("signature");
  if (isPlaceholder(SIGNATURE)) signature.hidden = true;
  else signature.textContent = `— ${SIGNATURE}`;

  buildDecor();
  buildSleigh();
  drawStocking(document.querySelector(".stocking-svg"), { main: C.red, light: C.redLight, box: C.orange, ribbon: C.red, initials: "TG" });
  buildTree($("tree"));
  buildBouquet(bouquet);
  addEventListener("resize", resize);
  resize();
  startLoop();
})();
