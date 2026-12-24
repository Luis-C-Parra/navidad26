const $ = id => document.getElementById(id);
const canvas = $("c");
const ctx = canvas.getContext("2d");
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

let W, H, chispas = [];
const ajustarCanvas = () => {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
};
ajustarCanvas();
window.addEventListener("resize", ajustarCanvas);

/* Nieve multicapa */
const copos = Array.from({ length: 85 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  r: Math.random() * 2.8 + 0.8,
  v: Math.random() * 0.9 + 0.25,
  op: Math.random() * 0.55 + 0.3,
  est: Math.random() > 0.84
}));

function dibujar() {
  ctx.clearRect(0, 0, W, H);

  for (const p of copos) {
    p.y += p.v;
    p.x += Math.sin(p.y / 42) * 0.35;
    if (p.y > H + 12) {
      p.y = -12;
      p.x = Math.random() * W;
    }
    ctx.globalAlpha = p.op;
    ctx.fillStyle = "#fff8eb";
    if (p.est) {
      ctx.font = `${12 + p.r * 2}px serif`;
      ctx.fillText("❄", p.x, p.y);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* Fuegos artificiales */
  ctx.globalAlpha = 1;
  chispas = chispas.filter(s => s.vida > 0);
  for (const s of chispas) {
    s.x += s.dx;
    s.y += s.dy;
    s.dy += 0.055;
    s.dx *= 0.985;
    s.vida--;
    ctx.globalAlpha = Math.max(0, s.vida / s.maxVida);
    ctx.fillStyle = s.col;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.tam, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (!quieto) requestAnimationFrame(dibujar);
}
dibujar();

function fuegos(cantidad = 3) {
  if (quieto) return;
  const colores = ["#e5c171", "#fff2c6", "#ff6b5f", "#7fd0b0"];
  for (let k = 0; k < cantidad; k++) {
    const ox = W * (0.15 + Math.random() * 0.7);
    const oy = H * (0.12 + Math.random() * 0.38);
    const col = colores[Math.floor(Math.random() * colores.length)];
    for (let i = 0; i < 42; i++) {
      const ang = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.15;
      const vel = Math.random() * 3.8 + 1.2;
      const maxVida = 55 + Math.floor(Math.random() * 25);
      chispas.push({
        x: ox,
        y: oy,
        dx: Math.cos(ang) * vel,
        dy: Math.sin(ang) * vel,
        vida: maxVida,
        maxVida,
        tam: Math.random() * 2 + 1.3,
        col
      });
    }
  }
}

/* Abrir tarjeta */
$("abrir").addEventListener("click", () => {
  $("sobre").classList.add("fuera");
  window.scrollTo({ top: 0, behavior: "instant" });
  fuegos(4);
});

/* Deseos */
const deseos = [
  "Que nunca falte salud en tu casa.",
  "Que tengas tiempo para los que querés.",
  "Que ese proyecto pendiente por fin se cumpla.",
  "Que encuentres calma, aun en los días largos.",
  "Que sobren los abrazos y las risas."
];
let idxDeseo = 0;
$("pedir").addEventListener("click", () => {
  $("deseo").textContent = deseos[idxDeseo++ % deseos.length];
  fuegos(2);
});

/* Cuenta regresiva al 2027 */
function reloj() {
  const diff = new Date(2027, 0, 1) - new Date();
  if (diff <= 0) {
    $("tit").textContent = "¡Feliz 2027!";
    $("cuenta").innerHTML = "";
    return;
  }
  const d = Math.floor(diff / 864e5);
  const h = Math.floor((diff / 36e5) % 24);
  const m = Math.floor((diff / 6e4) % 60);
  const s = Math.floor((diff / 1e3) % 60);
  const pad = n => String(n).padStart(2, "0");

  $("cuenta").innerHTML = [
    ["días", d],
    ["horas", pad(h)],
    ["min", pad(m)],
    ["seg", pad(s)]
  ].map(([t, v]) => `<span><b>${v}</b>${t}</span>`).join("");
}
reloj();
setInterval(reloj, 1000);

/* Jingle Bells generado en el navegador */
let audio, timer;
const E = 659, G = 784, C = 523, D = 587, F = 698;
const notas = [E,E,E,0, E,E,E,0, E,G,C,D,E,0,0,0, F,F,F,F,F,E,E,E,E,D,D,E,D,0,G,0];

$("musica").addEventListener("click", e => {
  if (timer) {
    clearInterval(timer);
    timer = 0;
    e.target.textContent = "Activar música";
    e.target.classList.remove("activo");
    return;
  }
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  let i = 0;
  timer = setInterval(() => {
    const f = notas[i++ % notas.length];
    if (!f) return;
    const o = audio.createOscillator();
    const g = audio.createGain();
    const t = audio.currentTime;
    o.type = "triangle";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + 0.5);
  }, 270);
  e.target.textContent = "Pausar música";
  e.target.classList.add("activo");
});

/* Saludo personalizado */
const mensajes = {
  Familia: "Gracias por ser mi hogar. Los quiero mucho.",
  Amigos: "Gracias por las charlas y las risas. ¡Brindemos pronto!",
  Compañeros: "Gracias por el equipo en cada turno. ¡Felices fiestas!"
};

for (const btn of $("quien").children) {
  btn.addEventListener("click", () => {
    for (const b of $("quien").children) b.classList.remove("activo");
    btn.classList.add("activo");
    $("para").textContent = mensajes[btn.textContent];
    fuegos(2);
  });
}

/* Regalos */
const premios = [
  "🤗 Vale por un abrazo grande.",
  "☕ Vale por un café y una buena charla.",
  "🍀 Un año lleno de buena suerte."
];

[...$("regalos").children].forEach((btn, k) => {
  btn.addEventListener("click", () => {
    btn.textContent = premios[k].split(" ")[0];
    btn.classList.add("abierto");
    $("premio").textContent = premios[k];
    fuegos(2);
  });
});

/* Árbol interactivo */
const arbol = $("arbol");
const iconos = ["🔴", "🟡", "🔵", "⭐", "🔔"];
let puestos = 0;

function colgar(px, py) {
  if (puestos >= 10) return;
  const a = document.createElement("span");
  a.className = "adorno";
  a.textContent = iconos[puestos % iconos.length];
  a.style.left = px + "%";
  a.style.top = py + "%";
  arbol.append(a);
  puestos++;

  $("cont").textContent = puestos < 10
    ? `Faltan ${10 - puestos} adornos`
    : "¡Arbolito listo! Feliz Navidad 🌟";

  if (puestos === 10) {
    arbol.classList.add("listo");
    fuegos(5);
  }
}

function azar() {
  const y = 20 + Math.random() * 64;
  const x = 50 + (Math.random() - 0.5) * (y * 0.85);
  colgar(x, y);
}

arbol.addEventListener("click", e => {
  const r = arbol.getBoundingClientRect();
  const y = ((e.clientY - r.top) / r.height) * 100;
  const px = ((e.clientX - r.left) / r.width) * 100;
  if (e.detail && y > 8 && y < 88 && Math.abs(px - 50) < y * 0.48) {
    colgar(px, y);
  } else {
    azar();
  }
});

arbol.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    azar();
  }
});

$("reset").addEventListener("click", () => {
  arbol.querySelectorAll(".adorno").forEach(n => n.remove());
  arbol.classList.remove("listo");
  puestos = 0;
  $("cont").textContent = "Tocá el árbol para colgar 10 adornos";
});