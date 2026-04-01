let cur = "0",
  expr = "",
  jc = false,
  mem = 0,
  isRad = false,
  mode = "std",
  hist = [];

const $n = document.getElementById("num"),
  $e = document.getElementById("expr"),
  $m = document.getElementById("mTag"),
  $mt = document.getElementById("modeTag"),
  $dp = document.getElementById("degPill"),
  $sa = document.getElementById("sciArea");

function render(v) {
  $n.textContent = v;
  $n.className = "num";
  if (v.length > 15) $n.classList.add("s2");
}
function flash() {
  const d = document.getElementById("disp");
  d.classList.remove("fl");
  void d.offsetWidth;
  d.classList.add("fl");
}

function inp(n) {
  if (jc) {
    cur = n;
    expr = "";
    jc = false;
  } else if (cur === "0") cur = n;
  else {
    if (cur.length >= 16) return;
    cur += n;
  }
  $e.textContent = expr + cur;
  render(fmt(cur));
}
function dot() {
  if (jc) {
    cur = "0.";
    jc = false;
  }
  if (cur.includes(".")) return;
  cur += ".";
  render(cur);
}
function appendOp(o) {
  jc = false;
  const v = parseFloat(cur);
  expr += (isNaN(v) ? cur : v) + " " + o + " ";
  cur = "0";
  $e.textContent = expr;
  render("0");
}
function cst(c) {
  if (jc) {
    expr = "";
    jc = false;
  }
  cur = String(c === "PI" ? Math.PI : Math.E);
  expr += (c === "PI" ? "π" : "e") + " ";
  $e.textContent = expr;
  render(fmt(cur));
}

function toR(v) {
  return isRad ? v : (v * Math.PI) / 180;
}
function toD(v) {
  return isRad ? v : (v * 180) / Math.PI;
}
function fact(n) {
  n = Math.floor(n);
  if (n < 0) return NaN;
  if (n > 170) return Infinity;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function fn(f) {
  const v = parseFloat(cur),
    map = {
      sin: [Math.sin(toR(v)), "sin"],
      cos: [Math.cos(toR(v)), "cos"],
      tan: [Math.tan(toR(v)), "tan"],
      asin: [toD(Math.asin(v)), "arcsin"],
      acos: [toD(Math.acos(v)), "arccos"],
      atan: [toD(Math.atan(v)), "arctan"],
      log: [Math.log10(v), "log"],
      ln: [Math.log(v), "ln"],
      log2: [Math.log2(v), "log₂"],
      sqrt: [Math.sqrt(v), "√"],
      cbrt: [Math.cbrt(v), "∛"],
      sq: [v * v, "x²"],
      cube: [v * v * v, "x³"],
      inv: [1 / v, "1/x"],
      fact: [fact(v), "n!"],
      abs: [Math.abs(v), "|x|"],
      exp: [Math.exp(v), "eˣ"],
      "10x": [Math.pow(10, v), "10ˣ"],
      neg: [-v, "±"],
      floor: [Math.floor(v), "⌊x⌋"],
    };
  if (!map[f]) return;
  const [r, lbl] = map[f],
    es = `${lbl}(${fmt(cur)})`;
  addH(es, fmt(String(r)));
  $e.textContent = es + " =";
  cur = String(r);
  jc = true;
  expr = "";
  render(fmt(cur));
}

function calc() {
  if (!expr && cur === "0") return;
  const full = expr + cur;
  $e.textContent = full + " =";
  try {
    let s = full
      .replace(/÷/g, "/")
      .replace(/×/g, "*")
      .replace(/−/g, "-")
      .replace(/π/g, Math.PI)
      .replace(/e(?![0-9])/g, Math.E)
      .replace(/\^/g, "**")
      .replace(/%/g, "/100");
    let res = Function('"use strict";return(' + s + ")")();
    if (isNaN(res)) {
      err("Xato");
      return;
    }
    if (!isFinite(res) && res !== Infinity) {
      err("Noto'g'ri");
      return;
    }
    res = parseFloat(res.toPrecision(12));
    addH(full, fmt(String(res)));
    cur = String(res);
    expr = "";
    jc = true;
    render(fmt(cur));
    flash();
  } catch (e) {
    err("Xato!");
  }
}

function err(m) {
  $n.textContent = m;
  $n.className = "num err";
  cur = "0";
  expr = "";
  jc = false;
}
function clrAll() {
  cur = "0";
  expr = "";
  jc = false;
  render("0");
  $e.textContent = "";
}
function bksp() {
  if (jc) {
    clrAll();
    return;
  }
  cur = cur.length <= 1 ? "0" : cur.slice(0, -1);
  render(fmt(cur));
}

function mC() {
  mem = 0;
  $m.classList.remove("on");
}
function mR() {
  cur = String(mem);
  render(fmt(cur));
}
function mS() {
  mem = parseFloat(cur);
  $m.classList.add("on");
}
function mP() {
  mem += parseFloat(cur);
  $m.classList.add("on");
}
function mM() {
  mem -= parseFloat(cur);
  $m.classList.add("on");
}

function addH(e, r) {
  hist.unshift({ e, r, t: new Date().toLocaleTimeString() });
  if (hist.length > 50) hist.pop();
  renderH();
}
function renderH() {
  const l = document.getElementById("histList"),
    em = document.getElementById("histEmpty");
  if (!hist.length) {
    em.style.display = "block";
    l.innerHTML = "";
    return;
  }
  em.style.display = "none";
  l.innerHTML = hist
    .map(
      (h, i) =>
        `<div class="h-item" onclick="useH(${i})">
       <div class="he">${h.e}</div>
       <div class="hr">= ${h.r}</div>
     </div>`,
    )
    .join("");
}
function useH(i) {
  cur = hist[i].r.replace(/\s/g, "");
  render(fmt(cur));
  togHist();
}
function clrHist() {
  hist = [];
  renderH();
}
function togHist() {
  document.getElementById("histPanel").classList.toggle("open");
}

function setMode(m) {
  mode = m;
  document
    .querySelectorAll(".tab")
    .forEach((b, i) =>
      b.classList.toggle(
        "on",
        (i === 0 && m === "std") || (i === 1 && m === "sci"),
      ),
    );
  $sa.classList.toggle("on", m === "sci");
  $dp.style.display = m === "sci" ? "block" : "none";
  $mt.textContent = m === "sci" ? "ILMIY" : "STANDART";
}
function togDeg() {
  isRad = !isRad;
  $dp.textContent = isRad ? "RAD" : "DEG";
}

function fmt(s) {
  const n = parseFloat(s);
  if (isNaN(n)) return s;
  if (s.endsWith(".")) return s;
  if (Math.abs(n) >= 1e15 || (Math.abs(n) < 1e-10 && n !== 0))
    return n.toExponential(6).replace(/\.?0+e/, "e");
  return s;
}

document.addEventListener("keydown", (e) => {
  const k = e.key;
  if (k >= "0" && k <= "9") inp(k);
  else if (k === ".") dot();
  else if (k === "+") appendOp("+");
  else if (k === "-") appendOp("−");
  else if (k === "*") appendOp("×");
  else if (k === "/") {
    e.preventDefault();
    appendOp("÷");
  } else if (k === "%") appendOp("%");
  else if (k === "^") appendOp("^");
  else if (k === "(") appendOp("(");
  else if (k === ")") appendOp(")");
  else if (k === "Enter" || k === "=") calc();
  else if (k === "Backspace") bksp();
  else if (k === "Escape") clrAll();
  else if (k === "s") fn("sin");
  else if (k === "c") fn("cos");
  else if (k === "t") fn("tan");
  else if (k === "l") fn("log");
  else if (k === "r") fn("sqrt");
});

document.querySelectorAll(".btn").forEach((b) => {
  b.addEventListener("click", function (e) {
    const rp = document.createElement("span");
    rp.className = "rip";
    const rc = this.getBoundingClientRect(),
      sz = Math.max(rc.width, rc.height);
    rp.style.cssText = `width:${sz}px;height:${sz}px;left:${e.clientX - rc.left - sz / 2}px;top:${e.clientY - rc.top - sz / 2}px`;
    this.appendChild(rp);
    setTimeout(() => rp.remove(), 500);
  });
});

renderH();
