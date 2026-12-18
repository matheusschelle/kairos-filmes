// "Pizzaria do Beto x Pizzaria da Rita" — filme 3D vertical (KAIROS DIGITAL), bonecos 3D no padrão do Santos Dumont.
// Quatro lugares num mundo só (cada um num x diferente; só o lugar da cena fica visível):
//   rua (x 0) · cozinha do Beto (x 1000) · sala da Carla (x 2000) · cozinha da Rita (x 3000).
// Tudo é sincronizado com timeline.ts (gerado do props.json): t = quadro absoluto / 30.
import * as THREE from "three";
import { Char, toon, Face } from "./chars";
import { NOINK } from "../pisa/ink";
import { CENAS, LINHAS, TOTAL } from "./timeline";

export const FPS = 30;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const BX = 1000, SX = 2000, RX = 3000;

// ------------------------------------------------------------------ tempo
const LN = (id: string) => LINHAS.find((l) => l.id === id)!;
/** início da linha (s) — 4 quadros antes da voz */
export const S = (id: string) => LN(id).a / FPS;
/** fim da linha (s) */
export const E = (id: string) => LN(id).b / FPS;
/** instante da palavra k da linha (s) */
export const W = (id: string, k: number) => LN(id).w[k][1] / FPS;
export const sceneAt = (f: number) => CENAS.find((c) => f >= c.a && f < c.b) ?? (f < CENAS[0].a ? CENAS[0] : CENAS[CENAS.length - 1]);
export const FLASHES = CENAS.slice(1).map((c) => c.a);
/** boca de quem fala: abre e fecha por sílaba dentro de cada palavra gravada */
export const mouthOf = (quem: string, f: number) => {
  for (const l of LINHAS) {
    if (l.quem !== quem || f < l.voz - 1 || f > l.b) continue;
    for (const [w, ws, d] of l.w) {
      if (f >= ws - 1 && f <= ws + d) {
        const syl = Math.max(1, Math.round(w.replace(/[^aeiouáéíóúâêôãõà]/gi, "").length));
        const u = clamp01((f - ws + 1) / Math.max(2, d + 1));
        return 0.35 + 0.65 * Math.abs(Math.sin(u * Math.PI * syl));
      }
    }
  }
  return 0;
};
const speaking = (quem: string, f: number) => LINHAS.some((l) => l.quem === quem && f >= l.voz && f < l.b - 3);

// ------------------------------------------------------------------ texturas pintadas
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};
const FONT = (s: number, wgt = 900) => `${wgt} ${s}px 'Liberation Sans', 'DejaVu Sans', Arial, sans-serif`;
const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })();
const toonMap = (map: THREE.Texture, color = "#ffffff") => new THREE.MeshToonMaterial({ map, color, gradientMap: (toon("#fff") as THREE.MeshToonMaterial).gradientMap });
/** material sem luz que brilha (valores > 1 passam no bloom) */
const glow = (c: string, k = 1.6, map?: THREE.Texture) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false, map: map ?? null }); return m; };
const unlit = (map: THREE.Texture, k = 1) => new THREE.MeshBasicMaterial({ map, toneMapped: false, color: new THREE.Color(1, 1, 1).multiplyScalar(k) });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, pos: THREE.Vector3, opts: { cast?: boolean; recv?: boolean; noink?: boolean } = {}) => {
  const x = new THREE.Mesh(g, m);
  x.position.copy(pos);
  x.castShadow = opts.cast ?? false; x.receiveShadow = opts.recv ?? true;
  if (opts.noink) x.layers.set(NOINK);
  return x;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const plane = (w: number, h: number) => new THREE.PlaneGeometry(w, h);

const brickTex = (base: string, mortar: string, vary: number, rep: [number, number]) => canvasTex(512, 512, (g) => {
  g.fillStyle = mortar; g.fillRect(0, 0, 512, 512);
  const bh = 32, bw = 96;
  for (let r = 0; r < 16; r++) for (let c = -1; c < 6; c++) {
    const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh;
    const k = 1 + (rnd() - 0.5) * vary;
    const col = new THREE.Color(base).multiplyScalar(k);
    g.fillStyle = `#${col.getHexString()}`; g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
  }
}, rep);
const tileTex = (c1: string, c2: string, grout: string, rep: [number, number], n = 8) => canvasTex(512, 512, (g) => {
  g.fillStyle = grout; g.fillRect(0, 0, 512, 512);
  const s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? c1 : c2; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
}, rep);
const subwayTex = (c: string, grout: string, rep: [number, number]) => canvasTex(512, 512, (g) => {
  g.fillStyle = grout; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) for (let k = -1; k < 5; k++) {
    const x = k * 128 + (r % 2 ? 64 : 0);
    const col = new THREE.Color(c).multiplyScalar(1 + (rnd() - 0.5) * 0.06);
    g.fillStyle = `#${col.getHexString()}`; g.fillRect(x + 3, r * 32 + 3, 122, 26);
    g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x + 8, r * 32 + 6, 60, 5);
  }
}, rep);
const woodTex = (c: string, rep: [number, number]) => canvasTex(512, 512, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(40,20,10,.55)"; g.fillRect(0, i * 64, 512, 4); }
  for (let i = 0; i < 60; i++) { g.strokeStyle = "rgba(60,30,15,.18)"; g.lineWidth = 2; const y = rnd() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 6, 340, y - 6, 512, y + 3); g.stroke(); }
}, rep);
const sign = (text: string, w: number, h: number, bg: string, fg: string, size: number, sub?: string, border?: string) =>
  canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = h * 0.06; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1); }
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = FONT(size);
    g.fillText(text, w / 2, sub ? h * 0.42 : h / 2 + size * 0.04);
    if (sub) { g.font = FONT(Math.round(size * 0.42), 800); g.globalAlpha = 0.92; g.fillText(sub, w / 2, h * 0.78); }
  });

// ------------------------------------------------------------------ céu
type Loc = "rua" | "beto" | "sala" | "rita";
const SKY: Record<Loc, [string, string]> = { rua: ["#0a1035", "#5a3f88"], beto: ["#1b1020", "#3a2430"], sala: ["#0a1035", "#3d3570"], rita: ["#0a1035", "#3d3570"] };
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float u = clamp(vP.y*1.8,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(u,0.6)),1.0);} ",
});

// ------------------------------------------------------------------ peças
/** fachada de pizzaria: frente em z = 0 olhando +z, centrada em x = 0 */
const shop = (o: { wall: THREE.Material; trim: string; awn: [string, string]; name: string; signBg: string; signFg: string; lit: number; glass: string; inside: THREE.Texture; lights?: boolean }) => {
  const g = new THREE.Group();
  const Wd = 9, H = 7.2, D = 6;
  g.add(mesh(box(Wd, H, D), o.wall, V(0, H / 2, -D / 2), { cast: true }));
  g.add(mesh(box(Wd + 0.3, 0.35, 0.5), toon(o.trim), V(0, H, 0.05)));          // cornija
  g.add(mesh(box(Wd + 0.1, 0.5, 0.2), toon(o.trim), V(0, 0.25, 0.08)));         // rodapé
  g.add(mesh(box(Wd + 0.1, 0.18, 0.4), toon(o.trim), V(0, 3.65, 0.1)));         // faixa entre andares
  // porta
  g.add(mesh(box(1.5, 2.6, 0.2), toon("#2a1d18"), V(-2.6, 1.3, 0.05)));
  g.add(mesh(plane(1.1, 2.0), glow(o.glass, 0.5 + o.lit * 0.9), V(-2.6, 1.4, 0.16), { noink: true }));
  // vitrine grande com o salão pintado dentro
  g.add(mesh(box(4.2, 2.3, 0.2), toon("#2a1d18"), V(1.4, 1.7, 0.05)));
  g.add(mesh(plane(3.9, 2.0), unlit(o.inside, 0.55 + o.lit * 0.75), V(1.4, 1.7, 0.16), { noink: true }));
  // toldo listrado inclinado
  const aw = canvasTex(256, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? o.awn[0] : o.awn[1]; c.fillRect(i * 32, 0, 32, 64); } });
  const awning = mesh(box(Wd - 0.6, 0.08, 1.5), toonMap(aw), V(0, 3.1, 0.7), { cast: true });
  awning.rotation.x = 0.32; g.add(awning);
  const val = mesh(box(Wd - 0.6, 0.3, 0.05), toonMap(aw), V(0, 2.78, 1.42)); g.add(val);
  // letreiro (sem luz da cena: sempre legível)
  g.add(mesh(box(7.4, 1.5, 0.25), toon("#1c1416"), V(0, 4.6, 0.05)));
  g.add(mesh(plane(7.2, 1.3), unlit(sign(o.name, 1440, 260, o.signBg, o.signFg, 118, undefined, o.signFg), 0.75 + o.lit * 0.55), V(0, 4.6, 0.19), { noink: true }));
  // janelas de cima
  for (const x of [-2.8, 0, 2.8]) {
    g.add(mesh(box(1.4, 1.5, 0.18), toon("#241a18"), V(x, 6.0, 0.05)));
    g.add(mesh(plane(1.15, 1.25), glow(x === 0 ? "#ffcf8a" : "#2a3266", x === 0 ? 0.25 + o.lit * 0.6 : 1), V(x, 6.0, 0.15), { noink: true }));
  }
  // varal de lampadinhas
  if (o.lights) for (let i = 0; i < 15; i++) {
    const x = -4 + i * (8 / 14);
    g.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), glow(i % 3 === 0 ? "#ffd27a" : i % 3 === 1 ? "#ff9a5a" : "#fff0c0", 2.4), V(x, 3.55 - Math.sin((i / 14) * Math.PI) * 0.25, 1.48), { noink: true }));
  }
  return g;
};
const insideTex = (warm: string, busy: boolean) => canvasTex(512, 256, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, warm); gr.addColorStop(1, "#6a3a2a"); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "rgba(255,240,200,.55)"; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(90 + i * 170, 30, 40, 16, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#4a2a20"; for (let i = 0; i < 4; i++) g.fillRect(30 + i * 125, 170, 80, 14);
  if (busy) { g.fillStyle = "rgba(40,20,40,.85)"; for (let i = 0; i < 7; i++) { const x = 40 + i * 68 + (i % 2) * 10; g.beginPath(); g.arc(x, 120, 17, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x, 170, 26, 34, 0, 0, Math.PI * 2); g.fill(); } }
});
const lamp = (h = 4.6) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.1, h, 10), toon("#22232c"), V(0, h / 2, 0), { cast: true }));
  g.add(mesh(box(0.9, 0.08, 0.08), toon("#22232c"), V(0.4, h, 0)));
  g.add(mesh(new THREE.ConeGeometry(0.28, 0.3, 14, 1, true), toon("#22232c"), V(0.8, h - 0.1, 0)));
  g.add(mesh(new THREE.SphereGeometry(0.14, 12, 8), glow("#ffe2a8", 3.2), V(0.8, h - 0.22, 0), { noink: true }));
  return g;
};
const tree = (s = 1) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 2 * s, 8), toon("#4a3326"), V(0, s, 0), { cast: true }));
  g.add(mesh(new THREE.SphereGeometry(1.1 * s, 14, 10), toon("#2f6a45"), V(0, 2.4 * s, 0), { cast: true }));
  return g;
};
/** moto de entrega com caixa térmica */
const scooter = () => {
  const g = new THREE.Group();
  const red = toon("#d8402f"), dark = toon("#1d1a22");
  g.add(mesh(box(0.5, 0.35, 1.3), red, V(0, 0.55, 0), { cast: true }));
  g.add(mesh(box(0.42, 0.12, 0.6), dark, V(0, 0.78, -0.15), { cast: true }));
  g.add(mesh(box(0.12, 0.9, 0.12), dark, V(0, 0.9, 0.62)));
  g.add(mesh(box(0.8, 0.06, 0.06), dark, V(0, 1.32, 0.62)));
  g.add(mesh(new THREE.SphereGeometry(0.1, 10, 8), glow("#fff4cc", 3), V(0, 1.1, 0.72), { noink: true }));
  for (const z of [-0.5, 0.6]) { const w = mesh(new THREE.TorusGeometry(0.22, 0.08, 8, 18), dark, V(0, 0.3, z), { cast: true }); w.rotation.y = Math.PI / 2; g.add(w); }
  const bx = mesh(box(0.6, 0.5, 0.55), toon("#e8b83a"), V(0, 1.15, -0.45), { cast: true }); g.add(bx);
  g.add(mesh(plane(0.5, 0.25), unlit(sign("PIZZA", 256, 128, "#e8b83a", "#c0281c", 80)), V(0.301, 1.15, -0.45).add(V(0, 0, 0)), { noink: true }));
  (g.children[g.children.length - 1] as THREE.Mesh).rotation.y = Math.PI / 2;
  return g;
};
/** caixa de pizza (pra mão) */
const pizzaBox = () => { const g = new THREE.Group(); g.add(mesh(box(0.45, 0.07, 0.45), toon("#d9b27a"), V(0, -0.02, 0.15), { cast: true })); return g; };
const pizzaTex = canvasTex(256, 256, (g) => {
  g.fillStyle = "#e0a24a"; g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#c8342a"; g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffe08a"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(128 + Math.cos(i * 2.4) * 70 * rnd(), 128 + Math.sin(i * 2.4) * 70 * rnd(), 18, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#8a1f1a"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(128 + Math.cos(i * 0.7) * 60, 128 + Math.sin(i * 0.7) * 60, 13, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#3f8f45"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(80 + i * 22, 90 + (i % 3) * 40, 8, 4, i, 0, Math.PI * 2); g.fill(); }
});
const pizza = (r = 0.3) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.035, 28), [toon("#d89a48"), toonMap(pizzaTex), toon("#d89a48")]);
  m.castShadow = true; m.receiveShadow = true; return m;
};
/** pá de pizza na mão direita: cabo pra frente (z da mão) */
const peel = () => {
  const g = new THREE.Group();
  const handle = mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8), toon("#b07a40"), V(0, 0, 0.45), { cast: true }); handle.rotation.x = Math.PI / 2; g.add(handle);
  const pad = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 24), toon("#c99a5a"), V(0, 0, 1.2), { cast: true }); g.add(pad);
  const pz = pizza(0.26); pz.position.set(0, 0.03, 1.2); pz.name = "pz"; g.add(pz);
  return g;
};

// ----- telas de celular
type Bubble = "msg" | "dots" | "ok";
const bubbleTex = (k: Bubble) => canvasTex(320, 200, (g) => {
  g.fillStyle = k === "ok" ? "#5fd4ff" : "#25d366";
  g.beginPath(); g.roundRect(10, 10, 300, 150, 40); g.fill();
  g.beginPath(); g.moveTo(60, 150); g.lineTo(40, 195); g.lineTo(110, 150); g.fill();
  g.strokeStyle = "#0b3a1f"; g.lineWidth = 8; g.beginPath(); g.roundRect(10, 10, 300, 150, 40); g.stroke();
  g.fillStyle = "#ffffff";
  if (k === "dots") for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(100 + i * 60, 85, 20, 0, Math.PI * 2); g.fill(); }
  else for (let i = 0; i < 2; i++) { g.beginPath(); g.roundRect(45, 50 + i * 50, i ? 150 : 230, 26, 13); g.fill(); }
});
const BUB = { msg: bubbleTex("msg"), dots: bubbleTex("dots"), ok: bubbleTex("ok") };
const chatTex = (reply: number) => canvasTex(256, 480, (g) => {
  g.fillStyle = "#ece5dd"; g.fillRect(0, 0, 256, 480);
  g.fillStyle = "#075e54"; g.fillRect(0, 0, 256, 64);
  g.fillStyle = "#fff"; g.font = FONT(22, 800); g.fillText(reply ? "Pizzaria da Rita" : "Pizzaria", 18, 42);
  const bub = (y: number, mine: boolean, lines: string[]) => {
    g.fillStyle = mine ? "#dcf8c6" : "#ffffff";
    const h = 22 + lines.length * 24; g.beginPath(); g.roundRect(mine ? 50 : 12, y, 194, h, 14); g.fill();
    g.fillStyle = "#1b1b1b"; g.font = FONT(19, 700); lines.forEach((l, i) => g.fillText(l, (mine ? 50 : 12) + 12, y + 30 + i * 24));
    return y + h + 12;
  };
  let y = 90;
  y = bub(y, true, reply ? ["Oi, tem calabresa?"] : ["Oi! Vocês têm", "pizza de calabresa?"]);
  if (!reply) { g.fillStyle = "#8a8a8a"; g.font = FONT(16, 700); g.fillText("visto às 20:07", 130, y + 6); }
  if (reply >= 1) y = bub(y, false, ["Oi! Tem sim!", "Grande ou média?"]);
  if (reply >= 2) y = bub(y, true, ["Grande, por favor!"]);
  if (reply >= 3) bub(y, false, ["Anotado! Já vai", "pro forno."]);
});
const CHAT = [chatTex(0), chatTex(1), chatTex(2), chatTex(3)];
const ringTex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(95,212,255,1)"); r.addColorStop(0.4, "rgba(95,212,255,.45)"); r.addColorStop(1, "rgba(95,212,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const fireTex = canvasTex(256, 256, (g) => {
  const r = g.createRadialGradient(128, 200, 10, 128, 170, 170); r.addColorStop(0, "#fff3b0"); r.addColorStop(0.3, "#ffb030"); r.addColorStop(0.7, "#e2461c"); r.addColorStop(1, "#3a0d08");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,240,150,.8)"; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(40 + i * 30, 250); g.quadraticCurveTo(50 + i * 30, 120 + (i % 3) * 30, 60 + i * 30, 250); g.fill(); }
});

type AiExpr = "off" | "smile" | "happy" | "wink";
const aiCache = new Map<string, THREE.CanvasTexture>();
/** tela da atendente IA: rosto simpático azul-ciano que fala */
const aiTex = (e: AiExpr, mouth: number, blink: number) => {
  const key = `${e}|${mouth}|${blink}`;
  const hit = aiCache.get(key); if (hit) return hit;
  const t = canvasTex(256, 480, (g) => {
    if (e === "off") { g.fillStyle = "#0d1220"; g.fillRect(0, 0, 256, 480); g.fillStyle = "rgba(95,212,255,.25)"; g.beginPath(); g.arc(128, 240, 30, 0, Math.PI * 2); g.fill(); return; }
    const gr = g.createLinearGradient(0, 0, 0, 480); gr.addColorStop(0, "#9af0ff"); gr.addColorStop(1, "#1fa2e6"); g.fillStyle = gr; g.fillRect(0, 0, 256, 480);
    const ink = "#0a2748"; g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = "round"; g.lineWidth = 12;
    const eye = (x: number, shut: boolean) => {
      if (shut) { g.beginPath(); g.moveTo(x - 24, 196); g.quadraticCurveTo(x, 172, x + 24, 196); g.stroke(); return; }
      g.beginPath(); g.ellipse(x, 190, 22, blink > 0 ? 12 : 32, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 7, 178, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = ink;
    };
    eye(84, blink >= 1 || e === "happy"); eye(172, blink >= 1 || e === "wink" || e === "happy");
    g.fillStyle = "rgba(255,120,170,.5)"; g.beginPath(); g.ellipse(56, 250, 20, 11, 0, 0, Math.PI * 2); g.ellipse(200, 250, 20, 11, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = ink;
    if (mouth > 0) {
      g.beginPath(); g.moveTo(84, 262); g.quadraticCurveTo(128, 300 + 70 * mouth, 172, 262); g.closePath(); g.fill();
      g.fillStyle = "#ff6f8a"; g.beginPath(); g.ellipse(128, 282 + 22 * mouth, 22, 6 + 9 * mouth, 0, 0, Math.PI * 2); g.fill();
    } else { g.beginPath(); g.moveTo(86, 262); g.quadraticCurveTo(128, e === "happy" ? 330 : 312, 170, 262); g.stroke(); }
    g.fillStyle = "rgba(10,39,72,.85)"; g.font = FONT(40); g.textAlign = "center"; g.fillText("IA", 128, 420);
  });
  aiCache.set(key, t);
  return t;
};
/** a atendente IA: celular com rosto na tela, bracinhos e brilho ciano */
class AiPhone {
  root = new THREE.Group();
  body = new THREE.Group();
  screen: THREE.MeshBasicMaterial;
  armL = new THREE.Group(); armR = new THREE.Group(); foreL = new THREE.Group(); foreR = new THREE.Group();
  halo: THREE.Mesh; light = new THREE.PointLight("#5fd4ff", 3, 4, 2);
  constructor() {
    const dark = toon("#1d2030");
    this.body.add(mesh(box(0.42, 0.8, 0.07), dark, V(0, 0, 0), { cast: true }));
    this.body.add(mesh(box(0.08, 0.02, 0.02), toon("#444a5c"), V(0, 0.37, 0.04)));
    this.screen = new THREE.MeshBasicMaterial({ map: aiTex("off", 0, 0), toneMapped: false, color: new THREE.Color(1.25, 1.25, 1.25) });
    this.body.add(mesh(plane(0.37, 0.72), this.screen, V(0, 0, 0.037), { noink: true }));
    const arm = (sh: THREE.Group, fo: THREE.Group, s: number) => {
      sh.position.set(0.21 * s, 0.02, 0);
      const up = mesh(new THREE.CapsuleGeometry(0.022, 0.16, 4, 8).translate(0, -0.08, 0), dark, V(0, 0, 0), { cast: true }); sh.add(up);
      fo.position.y = -0.16; sh.add(fo);
      fo.add(mesh(new THREE.CapsuleGeometry(0.022, 0.15, 4, 8).translate(0, -0.075, 0), dark, V(0, 0, 0), { cast: true }));
      fo.add(mesh(new THREE.SphereGeometry(0.05, 12, 8), toon("#ffffff"), V(0, -0.16, 0), { cast: true }));
      this.body.add(sh);
    };
    arm(this.armL, this.foreL, -1); arm(this.armR, this.foreR, 1);
    this.halo = mesh(plane(1.5, 1.8), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.7, blending: THREE.AdditiveBlending }), V(0, 0, -0.08), { noink: true });
    this.body.add(this.halo);
    this.light.position.set(0, 0, 0.5); this.body.add(this.light);
    this.root.add(this.body);
  }
  pose(o: { t: number; on: number; expr: AiExpr; mouth: number; blink: number; wave?: number; bob?: number; armsUp?: number }) {
    const { t } = o;
    this.screen.map = aiTex(o.on > 0.5 ? o.expr : "off", Math.round(o.mouth * 4) / 4, o.blink);
    (this.halo.material as THREE.MeshBasicMaterial).opacity = 0.75 * o.on;
    this.light.intensity = 3.5 * o.on;
    this.body.position.y = (o.bob ?? 0) * Math.sin(t * 2.6) * 0.05;
    this.body.rotation.z = Math.sin(t * 1.7) * 0.04 * (o.bob ?? 0);
    const w = o.wave ?? 0, up = o.armsUp ?? 0;
    this.armL.rotation.z = -0.35 - up * 1.8 - (o.mouth > 0 ? Math.sin(t * 9) * 0.12 : 0); this.foreL.rotation.z = 0.3;
    this.armR.rotation.z = 0.35 + w * 2.2 + up * 1.8; this.foreR.rotation.z = -0.3 - w * (0.6 + Math.sin(t * 16) * 0.5);
  }
}

// ------------------------------------------------------------------ o mundo
export class PizzariaWorld {
  root = new THREE.Group();
  sky: THREE.Mesh;
  hemi = new THREE.HemisphereLight("#6f7fe0", "#3b2346", 1.0);
  key = new THREE.DirectionalLight("#ffc58a", 2.2);
  rim = new THREE.DirectionalLight("#8fa6ff", 0.9);
  fog = new THREE.Fog("#3a2f63", 25, 140);
  loc: Record<Loc, THREE.Group> = { rua: new THREE.Group(), beto: new THREE.Group(), sala: new THREE.Group(), rita: new THREE.Group() };
  beto: Char; rita: Char; carla: Char; rider: Char; fregs: Char[] = [];
  ai = new AiPhone();
  moto: THREE.Group;
  betoPhone: THREE.Group; betoScreen: THREE.MeshBasicMaterial; bubbles: THREE.Mesh[] = [];
  carlaPhone: THREE.Group; carlaScreen: THREE.MeshBasicMaterial;
  dough: THREE.Mesh; doughR: THREE.Mesh; peel: THREE.Group; peelPizza: THREE.Mesh; ovenPizza: THREE.Mesh;
  ovenB: THREE.Mesh; ovenR: THREE.Mesh; ovenLB = new THREE.PointLight("#ff7a2a", 10, 9, 2); ovenLR = new THREE.PointLight("#ff8a3a", 9, 9, 2);
  lampL = new THREE.PointLight("#ffc887", 6, 7, 2); tvL = new THREE.PointLight("#7fa0ff", 2, 5, 2); tv: THREE.MeshBasicMaterial;
  shopLR = new THREE.PointLight("#ffd08a", 14, 12, 2); shopLB = new THREE.PointLight("#ff9a5a", 3, 9, 2); streetL = new THREE.PointLight("#ffd9a0", 6, 12, 2);
  ritaBubbles: THREE.Mesh[] = [];

  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), skyMat);
    this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    R.add(this.sky, this.hemi, this.key, this.key.target, this.rim, this.rim.target);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.03;
    for (const l of Object.values(this.loc)) R.add(l);

    // ================= RUA (x 0) =================
    const rua = this.loc.rua;
    const asph = canvasTex(512, 512, (g) => { g.fillStyle = "#3a3d52"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.12)"; g.fillRect(rnd() * 512, rnd() * 512, 3, 3); } }, [3, 30]);
    rua.add(mesh(plane(6.2, 240).rotateX(-Math.PI / 2), toonMap(asph), V(0, 0, -60)));
    for (let z = 22; z > -170; z -= 6) rua.add(mesh(box(0.16, 0.02, 2.6), toon("#e8d27a"), V(0, 0.01, z), { noink: true }));
    const walk = tileTex("#8c7f8e", "#988a98", "#5c5266", [2, 60], 4);
    for (const s of [-1, 1]) {
      rua.add(mesh(box(2.6, 0.14, 240), toonMap(walk), V(s * 4.4, 0.07, -60)));
      rua.add(mesh(box(0.2, 0.16, 240), toon("#b4a8b8"), V(s * 3.1, 0.08, -60)));
    }
    // as duas pizzarias, uma de frente pra outra
    const beto = shop({ wall: toonMap(brickTex("#8a3b2e", "#4a2a26", 0.25, [3, 3])), trim: "#5a2e28", awn: ["#7a2a24", "#c9b9a0"], name: "PIZZARIA DO BETO", signBg: "#5a1c18", signFg: "#e8b48a", lit: 0.15, glass: "#ff9a5a", inside: insideTex("#a8643a", false) });
    beto.position.set(-5.7, 0, 0); beto.rotation.y = Math.PI / 2; rua.add(beto);
    const rita = shop({ wall: toonMap(brickTex("#2f9a5f", "#e8e0cc", 0.12, [3, 3])), trim: "#f3ead6", awn: ["#2f9a5f", "#fbf4e2"], name: "PIZZARIA DA RITA", signBg: "#1f7a46", signFg: "#ffffff", lit: 1, glass: "#ffd08a", inside: insideTex("#ffc27a", true), lights: true });
    rita.position.set(5.7, 0, 0); rita.rotation.y = -Math.PI / 2; rua.add(rita);
    // outros prédios ao longo da rua
    const cols = ["#4f4a78", "#7a5a6a", "#3f5f7a", "#8a6a4a", "#5a4a6a", "#6a7a5a"];
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
      const h = 6 + ((i * 7 + (s > 0 ? 3 : 0)) % 5) * 1.6, z = -9 - i * 9;
      const b = new THREE.Group();
      b.add(mesh(box(6, h, 8.6), toon(cols[(i + (s > 0 ? 2 : 0)) % cols.length]), V(0, h / 2, 0), { cast: true }));
      b.add(mesh(box(6.3, 0.3, 8.9), toon("#2a2436"), V(0, h, 0)));
      for (let r = 0; r < Math.floor(h / 2.4); r++) for (let k = 0; k < 3; k++) {
        const lit = (i * 3 + r * 5 + k * 7 + (s > 0 ? 1 : 0)) % 4 === 0;
        const wnd = mesh(plane(1.1, 1.2), glow(lit ? "#ffcf7a" : "#232a55", lit ? 1.5 : 1), V(3.02, 1.6 + r * 2.4, -2.8 + k * 2.8), { noink: true });
        wnd.rotation.y = Math.PI / 2; b.add(wnd);
      }
      b.position.set(s * 8.7, 0, z); b.rotation.y = s > 0 ? Math.PI : 0; rua.add(b);
    }
    // atrás dos personagens (do lado da câmera) também tem prédio
    for (const s of [-1, 1]) { const b = mesh(box(6, 8, 10), toon(s > 0 ? "#5a4a6a" : "#4f4a78"), V(s * 8.7, 4, 10.5), { cast: true }); rua.add(b); }
    const lp1 = lamp(); lp1.position.set(-3.5, 0, -5.5); rua.add(lp1);
    const lp2 = lamp(); lp2.position.set(3.5, 0, 6.5); lp2.rotation.y = Math.PI; rua.add(lp2);
    this.streetL.position.set(-2.7, 4.2, -5.5); rua.add(this.streetL);
    this.shopLR.position.set(4.0, 2.4, 0.5); rua.add(this.shopLR);
    this.shopLB.position.set(-4.0, 2.4, 0); rua.add(this.shopLB);
    for (const [x, z] of [[-4.6, -9], [4.6, -12], [-4.6, 9]]) { const tr = tree(0.9); tr.position.set(x, 0.14, z); rua.add(tr); }
    // vasinhos e lixeira
    rua.add(mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.9, 12), toon("#3a5a8a"), V(-3.6, 0.45, 3.4), { cast: true }));
    for (const z of [-3.6, 3.6]) { rua.add(mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.5, 12), toon("#c8643a"), V(5.2, 0.39, z), { cast: true })); rua.add(mesh(new THREE.SphereGeometry(0.45, 12, 8), toon("#3f8f45"), V(5.2, 0.9, z), { cast: true })); }
    // lua e estrelas
    rua.add(mesh(new THREE.SphereGeometry(7, 24, 16), glow("#fff3d6", 2.2), V(-14, 42, -190), { noink: true }));
    const stars = new THREE.BufferGeometry(); const sp: number[] = [];
    for (let i = 0; i < 260; i++) { const a = rnd() * Math.PI - Math.PI / 2 - Math.PI / 2, e = 0.15 + rnd() * 0.9; sp.push(Math.cos(a) * Math.cos(e) * 600, Math.sin(e) * 600, Math.sin(a) * Math.cos(e) * 600); }
    stars.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    const st = new THREE.Points(stars, new THREE.PointsMaterial({ color: new THREE.Color(2, 2, 2), size: 2.2, sizeAttenuation: false, fog: false, toneMapped: false }));
    st.layers.set(NOINK); st.frustumCulled = false; rua.add(st);
    this.moto = scooter(); rua.add(this.moto);
    this.rider = new Char({ shirt: "#d8402f", skin: "#c99067", hat: "cap", hatCol: "#d8402f", scale: 0.85 });
    this.moto.add(this.rider.root); this.rider.root.position.set(0, 0.35, -0.05);
    const fLooks = [{ shirt: "#e2a23c", skin: "#f1c7a0", hat: "curly" as const, hair: "#2a201a" }, { shirt: "#3f6fb5", skin: "#8a5a3c", hat: "hair" as const, hair: "#1d1612" }, { shirt: "#e27aa0", skin: "#ffe0bf", hat: "bun" as const, hair: "#5a3b2a" }];
    fLooks.forEach((l, i) => { const c = new Char(l); c.root.position.set(4.6 - (i % 2) * 0.3, 0.14, -2.6 - i * 1.1); c.hold.add(pizzaBox()); this.fregs.push(c); rua.add(c.root); });

    // ================= cozinhas (Beto x 1000, Rita x 3000) =================
    const kitchen = (ox: number, rita: boolean) => {
      const k = rita ? this.loc.rita : this.loc.beto;
      const floor = rita ? tileTex("#f4efe4", "#d9534a", "#b8aa98", [6, 5]) : tileTex("#6a4a3a", "#4a3328", "#2a1d18", [6, 5]);
      k.add(mesh(plane(12, 10).rotateX(-Math.PI / 2), toonMap(floor), V(ox, 0, 0)));
      const wallM = rita ? toonMap(subwayTex("#e9f3ea", "#b9cdbb", [4, 2])) : toonMap(brickTex("#7a3a2a", "#3a2420", 0.3, [4, 2]));
      k.add(mesh(box(12, 5, 0.3), wallM, V(ox, 2.5, -3.3)));
      const sideM = rita ? toon("#cfe6d2") : toonMap(brickTex("#6a3226", "#3a2420", 0.3, [3, 2]));
      k.add(mesh(box(0.3, 5, 10), sideM, V(ox - 5.2, 2.5, 1.5)));
      k.add(mesh(box(0.3, 5, 10), sideM, V(ox + 5.2, 2.5, 1.5)));
      k.add(mesh(box(12, 0.3, 10), toon(rita ? "#f4f1ea" : "#2a1e1c"), V(ox, 5.0, 1.5)));
      if (rita) k.add(mesh(box(12, 1.2, 0.32), toon("#2f9a5f"), V(ox, 0.6, -3.28)));
      // bancada
      k.add(mesh(box(4.4, 0.78, 0.8), toon(rita ? "#2f9a5f" : "#5a3a2a"), V(ox - 0.3, 0.39, -1.15), { cast: true }));
      const top = mesh(box(4.6, 0.08, 0.95), toonMap(rita ? woodTex("#e2b878", [2, 1]) : woodTex("#9a6a40", [2, 1])), V(ox - 0.3, 0.82, -1.15), { cast: true });
      k.add(top);
      if (!rita) for (let i = 0; i < 6; i++) k.add(mesh(new THREE.CircleGeometry(0.1 + rnd() * 0.12, 12).rotateX(-Math.PI / 2), toon("#f4efe4"), V(ox - 1.4 + rnd() * 2.2, 0.865, -1.3 + rnd() * 0.5), { noink: true }));
      // prateleiras com potes
      k.add(mesh(box(3.6, 0.08, 0.4), toon(rita ? "#e2b878" : "#5a3a2a"), V(ox - 1.2, 2.3, -3.0), { cast: true }));
      const jar = ["#e2453c", "#f2c14e", "#3f8f45", "#e8e0cc", "#c8643a"];
      for (let i = 0; i < 6; i++) k.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.3, 12), toon(jar[i % 5]), V(ox - 2.6 + i * 0.5, 2.49, -3.0), { cast: true }));
      if (rita) for (const x of [-3.6, 0.4]) { k.add(mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.25, 12), toon("#c8643a"), V(ox + x, 2.47, -3.0), { cast: true })); k.add(mesh(new THREE.SphereGeometry(0.28, 12, 8), toon("#3f9a45"), V(ox + x, 2.75, -3.0), { cast: true })); }
      // forno a lenha de cúpula na lateral direita, boca virada pra -x
      const oven = new THREE.Group();
      const domeM = rita ? toonMap(tileTex("#2f9a5f", "#3aaa6a", "#1f6a40", [6, 3], 8)) : toonMap(brickTex("#9a4a32", "#4a2a26", 0.3, [4, 2]));
      oven.add(mesh(box(2.2, 0.9, 2.2), toon(rita ? "#e8e0cc" : "#5a3a2e"), V(0, 0.45, 0), { cast: true }));
      oven.add(mesh(new THREE.SphereGeometry(1.05, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), domeM, V(0, 0.9, 0), { cast: true }));
      oven.add(mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.4, 12), toon(rita ? "#cfc6b4" : "#4a2a26"), V(0.2, 2.6, -0.2), { cast: true }));
      const arch = mesh(new THREE.TorusGeometry(0.42, 0.1, 8, 20, Math.PI), toon(rita ? "#e8e0cc" : "#3a2420"), V(0, 0.92, 1.08), { cast: true }); oven.add(arch);
      const mouthM = glow("#ffffff", 1.0, fireTex);
      const mouth = mesh(new THREE.CircleGeometry(0.42, 20, 0, Math.PI), mouthM, V(0, 0.92, 1.075), { noink: true }); oven.add(mouth);
      oven.position.set(ox + 3.6, 0, -1.2); oven.rotation.y = -Math.PI / 4; k.add(oven);
      const ol = rita ? this.ovenLR : this.ovenLB; ol.position.set(ox + 2.5, 1.1, -0.1); k.add(ol);
      // luminária pendente
      for (const x of rita ? [-1.6, 0.8] : [-0.3]) {
        k.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.6, 4), toon("#222"), V(ox + x, 4.1, -1.2)));
        k.add(mesh(new THREE.ConeGeometry(0.32, 0.32, 16, 1, true), toon(rita ? "#2f9a5f" : "#3a2a22"), V(ox + x, 3.2, -1.2)));
        k.add(mesh(new THREE.SphereGeometry(0.11, 10, 8), glow("#ffe2a8", rita ? 3 : 2), V(ox + x, 3.06, -1.2), { noink: true }));
      }
      return mouth;
    };
    this.ovenB = kitchen(BX, false);
    this.ovenR = kitchen(RX, true);
    // Beto: massa, saco de farinha, rolo e o celular que não para
    this.dough = mesh(new THREE.SphereGeometry(0.22, 20, 14), toon("#f3dcb0"), V(BX - 0.2, 0.92, -1.25), { cast: true });
    this.dough.scale.set(1.3, 0.5, 1.1); this.loc.beto.add(this.dough);
    this.loc.beto.add(mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.55, 12), toon("#e8dcc4"), V(BX - 1.9, 1.13, -1.35), { cast: true }));
    this.loc.beto.add(mesh(plane(0.36, 0.2), unlit(sign("FARINHA", 256, 140, "#e8dcc4", "#8a3b2e", 46)), V(BX - 1.9, 1.15, -1.09), { noink: true }));
    const pin = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.7, 10), toon("#c99a5a"), V(BX - 1.0, 0.9, -0.95), { cast: true }); pin.rotation.z = Math.PI / 2; pin.rotation.y = 0.3; this.loc.beto.add(pin);
    this.betoPhone = new THREE.Group();
    this.betoPhone.add(mesh(box(0.2, 0.025, 0.38), toon("#1d2030"), V(0, 0, 0), { cast: true }));
    this.betoScreen = new THREE.MeshBasicMaterial({ map: CHAT[0], toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) });
    const bs = mesh(plane(0.17, 0.34).rotateX(-Math.PI / 2), this.betoScreen, V(0, 0.014, 0), { noink: true }); this.betoPhone.add(bs);
    this.betoPhone.position.set(BX + 1.25, 0.875, -1.0); this.betoPhone.rotation.y = -0.4; this.loc.beto.add(this.betoPhone);
    for (let i = 0; i < 7; i++) { const b = mesh(plane(0.21, 0.13), new THREE.MeshBasicMaterial({ map: i % 3 === 2 ? BUB.dots : BUB.msg, transparent: true, depthWrite: false, toneMapped: false }), V(0, -50, 0), { noink: true }); this.bubbles.push(b); this.loc.beto.add(b); }
    // Rita: massa aberta, pizzas prontas e a atendente IA num suporte
    this.doughR = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 24), toon("#f3dcb0"), V(RX - 0.5, 0.88, -1.25), { cast: true }); this.loc.rita.add(this.doughR);
    for (const x of [-2.0, -1.4]) { const p = pizza(0.26); p.position.set(RX + x, 0.88, -1.2); this.loc.rita.add(p); }
    const stand = new THREE.Group();
    stand.add(mesh(box(0.34, 0.05, 0.3), toon("#d9d2c4"), V(0, 0.025, 0), { cast: true }));
    const bk = mesh(box(0.3, 0.32, 0.04), toon("#d9d2c4"), V(0, 0.18, -0.08), { cast: true }); bk.rotation.x = -0.35; stand.add(bk);
    stand.position.set(RX + 1.0, 0.86, -1.05); stand.rotation.y = -0.25; this.loc.rita.add(stand);
    for (let i = 0; i < 3; i++) { const b = mesh(plane(0.3, 0.19), new THREE.MeshBasicMaterial({ map: i === 1 ? BUB.ok : BUB.msg, transparent: true, depthWrite: false, toneMapped: false }), V(0, -50, 0), { noink: true }); this.ritaBubbles.push(b); this.loc.rita.add(b); }
    // letreiro neon da Rita na parede
    const neon = canvasTex(1024, 300, (g) => { g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 1024, 300); g.font = FONT(130, 900); g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#7ee081"; g.shadowBlur = 30; g.fillStyle = "#c8ffc8"; g.fillText("da Rita", 512, 150); });
    this.loc.rita.add(mesh(box(2.8, 0.95, 0.06), toon("#1c2a20"), V(RX - 0.6, 3.25, -3.12)));
    this.loc.rita.add(mesh(plane(2.6, 0.8), new THREE.MeshBasicMaterial({ map: neon, transparent: true, toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6) }), V(RX - 0.6, 3.25, -3.08), { noink: true }));
    this.peel = peel(); this.peelPizza = this.peel.getObjectByName("pz") as THREE.Mesh;
    this.ovenPizza = pizza(0.26); this.ovenPizza.position.set(RX + 3.12, 0.9, -0.72); this.loc.rita.add(this.ovenPizza);
    // ================= SALA DA CARLA (x 2000) =================
    const sala = this.loc.sala;
    sala.add(mesh(plane(10, 9).rotateX(-Math.PI / 2), toonMap(woodTex("#8a5a3a", [5, 4])), V(SX, 0, 0)));
    const paper = canvasTex(256, 256, (g) => { g.fillStyle = "#3f5a8a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#466496"; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 14, 256); }, [6, 2]);
    sala.add(mesh(box(10, 4.5, 0.3), toonMap(paper), V(SX, 2.25, -2.9)));
    sala.add(mesh(box(0.3, 4.5, 9), toonMap(paper), V(SX - 4.6, 2.25, 1.5)));
    sala.add(mesh(box(0.3, 4.5, 9), toonMap(paper), V(SX + 4.6, 2.25, 1.5)));
    sala.add(mesh(box(10, 0.3, 9), toon("#2a2f4a"), V(SX, 4.5, 1.5)));
    // janela com a lua
    const night = canvasTex(512, 512, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#0b1238"); gr.addColorStop(1, "#5a3f88"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
      g.fillStyle = "#fff3d6"; g.beginPath(); g.arc(340, 150, 62, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; for (let i = 0; i < 40; i++) g.fillRect(rnd() * 512, rnd() * 300, 3, 3);
      g.fillStyle = "#1a1636"; for (let i = 0; i < 7; i++) { const h = 120 + rnd() * 160; g.fillRect(i * 76, 512 - h, 70, h); }
      g.fillStyle = "#ffcf7a"; for (let i = 0; i < 26; i++) g.fillRect(rnd() * 512, 330 + rnd() * 170, 10, 13);
    });
    sala.add(mesh(box(2.4, 2.0, 0.2), toon("#e8e0cc"), V(SX + 1.0, 2.5, -2.72)));
    sala.add(mesh(plane(2.1, 1.7), unlit(night, 1.1), V(SX + 1.0, 2.5, -2.6), { noink: true }));
    sala.add(mesh(box(0.08, 1.7, 0.06), toon("#e8e0cc"), V(SX + 1.0, 2.5, -2.58)));
    for (const x of [-0.25, 2.25]) sala.add(mesh(box(0.5, 2.6, 0.12), toon("#a83a52"), V(SX + x, 2.45, -2.55), { cast: true }));
    // sofá
    const sof = toon("#e0a03a");
    sala.add(mesh(box(2.8, 0.36, 0.95), sof, V(SX, 0.18, -1.55), { cast: true }));
    sala.add(mesh(box(2.6, 0.14, 0.85), toon("#eab04a"), V(SX, 0.42, -1.5), { cast: true }));
    sala.add(mesh(box(2.8, 0.75, 0.3), sof, V(SX, 0.75, -2.05), { cast: true }));
    for (const s of [-1, 1]) sala.add(mesh(box(0.3, 0.62, 0.95), sof, V(SX + s * 1.4, 0.31, -1.55), { cast: true }));
    sala.add(mesh(box(0.5, 0.4, 0.15), toon("#2f9a8f"), V(SX - 0.95, 0.7, -1.85), { cast: true }));
    // tapete, mesinha, planta, abajur, TV
    sala.add(mesh(new THREE.CircleGeometry(1.6, 32).rotateX(-Math.PI / 2), toon("#7a4a8a"), V(SX, 0.01, -0.2)));
    sala.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 20), toon("#5a3a2a"), V(SX + 0.2, 0.42, -0.1), { cast: true }));
    sala.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.4, 8), toon("#5a3a2a"), V(SX + 0.2, 0.2, -0.1)));
    sala.add(mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.45, 12), toon("#c8643a"), V(SX + 2.0, 0.22, -2.2), { cast: true }));
    sala.add(mesh(new THREE.SphereGeometry(0.5, 12, 8), toon("#3f8f45"), V(SX + 2.0, 0.85, -2.2), { cast: true }));
    sala.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), toon("#2a2730"), V(SX - 1.85, 0.75, -2.1), { cast: true }));
    sala.add(mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.4, 16, 1, true), glow("#ffd9a0", 1.5), V(SX - 1.85, 1.6, -2.1), { noink: false }));
    this.lampL.position.set(SX - 1.7, 1.55, -1.7); sala.add(this.lampL);
    sala.add(mesh(box(0.9, 0.7, 0.06), toon("#e8e0cc"), V(SX - 1.0, 2.2, -2.74)));
    sala.add(mesh(plane(0.75, 0.55), unlit(canvasTex(128, 96, (g) => { g.fillStyle = "#e8b04a"; g.fillRect(0, 0, 128, 96); g.fillStyle = "#3f8f45"; g.beginPath(); g.moveTo(0, 96); g.lineTo(50, 30); g.lineTo(100, 96); g.fill(); g.fillStyle = "#fff3d6"; g.beginPath(); g.arc(100, 26, 12, 0, 7); g.fill(); }), 0.9), V(SX - 1.0, 2.2, -2.7), { noink: true }));
    sala.add(mesh(box(0.5, 0.6, 1.6), toon("#4a3a2a"), V(SX - 4.2, 0.3, 0.2), { cast: true }));
    const tvb = mesh(box(0.08, 0.75, 1.25), toon("#16161c"), V(SX - 4.05, 1.0, 0.2), { cast: true }); sala.add(tvb);
    this.tv = new THREE.MeshBasicMaterial({ color: new THREE.Color("#6f8cff"), toneMapped: false });
    const tvs = mesh(plane(1.1, 0.62), this.tv, V(SX - 4.0, 1.0, 0.2), { noink: true }); tvs.rotation.y = Math.PI / 2; sala.add(tvs);
    this.tvL.position.set(SX - 3.4, 1.0, 0.2); sala.add(this.tvL);
    // Carla + o celular dela
    this.carlaPhone = new THREE.Group();
    this.carlaPhone.add(mesh(box(0.11, 0.2, 0.015), toon("#1d2030"), V(0, 0, 0), { cast: true }));
    this.carlaScreen = new THREE.MeshBasicMaterial({ map: CHAT[0], toneMapped: false, color: new THREE.Color(1.25, 1.25, 1.25) });
    this.carlaPhone.add(mesh(plane(0.095, 0.18), this.carlaScreen, V(0, 0, 0.009), { noink: true }));

    // ================= elenco =================
    this.beto = new Char({ shirt: "#c8493b", skin: "#f1c7a0", hat: "chef", hair: "#1d1612", mustache: true, apron: "#fbfaf6", scale: 1.05 });
    this.rita = new Char({ shirt: "#2f8f5b", skin: "#c99067", hat: "chef", bunUnder: true, hair: "#24160f", apron: "#fbfaf6", scale: 0.97 });
    this.carla = new Char({ shirt: "#9c6ade", skin: "#e9b98e", hat: "rabo", hair: "#2a1a14", scale: 0.95 });
    this.carla.hold.add(this.carlaPhone);
    this.carlaPhone.position.set(0, -0.05, 0.03);
    this.rita.hold.add(this.peel);
    R.add(this.beto.root, this.rita.root, this.carla.root, this.ai.root);
  }

  /** pose de tudo no quadro f */
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, sc = sceneAt(f), id = sc.id;
    const c = camAt(f);
    cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const loc: Loc = sc.fundo === "rua" ? "rua" : sc.fundo === "sala" ? "sala" : sc.fundo === "cozinha" ? "beto" : "rita";
    for (const [k, g] of Object.entries(this.loc)) g.visible = k === loc;
    // ---------- luz por lugar
    const [top, hor] = SKY[loc];
    (skyMat.uniforms.top.value as THREE.Color).set(top); (skyMat.uniforms.hor.value as THREE.Color).set(hor);
    this.sky.position.copy(cam.position);
    const L = {
      rua: { hs: "#7684e8", hg: "#4a2a52", hi: 1.15, kc: "#ffc890", ki: 2.0, kd: V(-0.55, 0.8, 0.45), ri: 1.0, fog: "#3a2f63", fn: 30, ff: 150 },
      beto: { hs: "#ffb27a", hg: "#3a2a5a", hi: 0.75, kc: "#ffb070", ki: 1.7, kd: V(-0.5, 0.85, 0.5), ri: 0.5, fog: "#2a1a24", fn: 12, ff: 40 },
      sala: { hs: "#8a90e8", hg: "#3b2a4a", hi: 0.95, kc: "#ffc887", ki: 1.7, kd: V(-0.6, 0.7, 0.45), ri: 0.8, fog: "#26203f", fn: 12, ff: 40 },
      rita: { hs: "#fff1e0", hg: "#8a8fc0", hi: 1.35, kc: "#fff0d8", ki: 2.4, kd: V(-0.45, 0.85, 0.5), ri: 0.6, fog: "#e8e0d0", fn: 14, ff: 50 },
    }[loc];
    this.hemi.color.set(L.hs); this.hemi.groundColor.set(L.hg); this.hemi.intensity = L.hi;
    this.key.color.set(L.kc); this.key.intensity = L.ki;
    const focus = c.look.clone();
    this.key.position.copy(focus).addScaledVector(L.kd.normalize(), 40); this.key.target.position.copy(focus);
    this.rim.intensity = L.ri; this.rim.position.copy(focus).add(V(0.3, 0.6, -1).multiplyScalar(40)); this.rim.target.position.copy(focus);
    const shc = this.key.shadow.camera; const Rr = loc === "rua" ? 14 : 7;
    shc.left = -Rr; shc.right = Rr; shc.top = Rr; shc.bottom = -Rr; shc.near = 5; shc.far = 90; shc.updateProjectionMatrix();
    this.fog.color.set(L.fog); this.fog.near = L.fn; this.fog.far = L.ff;
    scene.fog = this.fog; scene.background = null;
    const flick = 0.82 + 0.1 * Math.sin(t * 13) + 0.08 * Math.sin(t * 29 + 1);
    this.ovenLB.intensity = 11 * flick; this.ovenLR.intensity = 9 * flick;
    (this.ovenB.material as THREE.MeshBasicMaterial).color.setScalar(1.05 * flick);
    (this.ovenR.material as THREE.MeshBasicMaterial).color.setScalar(1.15 * flick);
    const tvk = 0.6 + 0.4 * Math.abs(Math.sin(t * 3.1) * Math.sin(t * 7.3 + 1));
    this.tv.color.setRGB(0.45 * tvk, 0.6 * tvk, 1.2 * tvk); this.tvL.intensity = 2.2 * tvk;

    // ---------- ajudantes
    const blink = (i: number) => { const k = (Math.round(f) + i * 37) % 83; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };
    const back = (x: number) => { const u = clamp01(x), c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
    /** gesto com impulso: recua antes e passa do ponto depois; termina (volta) em t1 se dado */
    const gest = (t0: number, d = 0.32, t1?: number) => {
      const on = t < t0 - 0.14 ? 0 : t < t0 ? -0.22 * sm((t - (t0 - 0.14)) / 0.14) : back((t - t0) / d);
      return t1 === undefined ? on : on * (1 - sm((t - t1) / 0.35));
    };
    const B = this.beto, Ri = this.rita, C = this.carla, A = this.ai;
    const vis = (ch: { root: THREE.Object3D }, on: boolean) => { ch.root.visible = on; };
    vis(B, loc === "rua" || loc === "beto"); vis(Ri, loc === "rua" || loc === "rita"); vis(C, loc === "sala");
    A.root.visible = loc === "rita" || (loc === "sala" && id === 6);
    const mB = mouthOf("beto", f), mR = mouthOf("rita", f), mC = mouthOf("carla", f), mA = mouthOf("ia", f);
    const faceTo = (o: THREE.Object3D, x: number, z: number) => Math.atan2(x - o.position.x, z - o.position.z);
    this.peel.visible = id === 7;
    this.ovenPizza.visible = id === 7 && t >= W("l17", 9) - 0.1;

    if (loc === "rua") {
      // ---------- RUA: os dois na porta, um de frente pro outro
      B.root.position.set(-3.9, 0.14, 0.3); B.root.rotation.y = Math.PI / 2;
      Ri.root.position.set(3.9, 0.14, -0.3); Ri.root.rotation.y = -Math.PI / 2;
      if (id === 1) {
        const cross = 1 - gest(W("l02", 4) - 0.05, 0.3);
        const pt = gest(W("l02", 4) - 0.03, 0.3, E("l02") - 0.2);
        const pump = gest(W("l02", 2) - 0.03, 0.25, W("l02", 3) - 0.1);
        B.pose({ t, face: speaking("beto", f) ? "grin" : "proud", mouth: mB, blink: blink(1),
          fwdL: 1.25 * cross, elbowL: 2.0 * cross + 0.25 * (1 - cross), armL: -0.25 * cross + 0.18 * (1 - cross) + pump * 2.2, twistL: 0,
          fwdR: 1.25 * (1 - pt) * cross + pt * 1.45, elbowR: (2.0 * (1 - pt)) * cross + pt * 0.08, armR: -0.25 * (1 - pt) * cross + pt * 0.05,
          lean: 0.08 - pt * 0.06, hop: pump * 0.06, nod: -0.06 });
        const wave = gest(W("l03", 2) - 0.08, 0.3, W("l03", 4) + 0.3);
        Ri.pose({ t, face: speaking("rita", f) ? "happy" : "smile", mouth: mR, blink: blink(2), armR: 0.18 + wave * 2.4, elbowR: 0.3 + wave * (0.5 + Math.sin(t * 14) * 0.45), fwdR: wave * 0.3,
          armL: 0.25, elbowL: 0.6, tilt: wave * 0.08 });
        // moto passando no começo
        const u = (t - 1.3) / 4.2;
        this.moto.visible = u > 0 && u < 1; this.moto.position.set(1.5, 0, lerp(26, -40, u)); this.moto.rotation.y = Math.PI;
      } else {
        // cena 8: Beto confuso aponta, Rita joinha; a moto de entrega sai da porta da Rita
        const pt = gest(W("l18", 7) - 0.06, 0.3, E("l18"));
        const scratch = !pt && t < W("l18", 6) ? 1 : 0;
        B.pose({ t, face: t > S("l20") ? "worried" : "confused", mouth: mB, blink: blink(1), fwdR: scratch * 2.6 + pt * 1.45, armR: scratch * 0.6 + pt * 0.05, elbowR: scratch * 2.1 + pt * 0.1,
          twistR: scratch * Math.sin(t * 12) * 0.15, tilt: scratch * 0.12, armL: 0.2, nod: t > S("l20") ? 0.15 : 0 });
        const th = gest(W("l19", 4) - 0.1, 0.3);
        Ri.pose({ t, face: speaking("rita", f) ? "happy" : "smile", mouth: mR, blink: blink(2), fwdR: th * 1.2, elbowR: 0.25 + th * 1.5, armR: 0.2 + th * 0.3, thumb: th > 0.3, armL: 0.25, elbowL: 0.6, tilt: th * 0.06 });
        const u = (t - (S("l18") + 0.8)) / 5.5;
        this.moto.visible = u > 0 && u < 1;
        this.moto.position.set(lerp(1.8, 1.4, u), 0, lerp(-2.0, 30, u * u)); this.moto.rotation.y = 0;
      }
      this.rider.pose({ t, sit: 1, fwdL: 1.2, fwdR: 1.2, elbowL: 0.4, elbowR: 0.4, face: "happy", blink: blink(9) });
      this.fregs.forEach((q, i) => {
        q.root.visible = id === 8;
        q.root.rotation.y = -Math.PI / 2 + 0.6 - i * 0.3;
        q.pose({ t: t + i, face: "happy", blink: blink(i + 4), fwdR: 0.9, elbowR: 1.2, hop: Math.max(0, Math.sin(t * 5 + i * 2)) * 0.03 });
      });
    }

    if (loc === "beto") {
      // ---------- COZINHA DO BETO
      B.root.position.set(BX - 0.2, 0, -1.95); B.root.rotation.y = 0;
      const kneadOn = id === 2 && !(t >= W("l05", 1) && t < W("l05", 3) - 0.1) && t < S("l06");
      const fast = t >= W("l05", 3) - 0.1 ? 1.6 : 1;
      const kn = kneadOn ? Math.sin(t * 8 * fast) : 0;
      const flail = id === 2 ? gest(W("l05", 1) - 0.05, 0.25, W("l05", 3) - 0.15) : 0;
      const shrug = id === 2 ? gest(W("l06", 2) - 0.05, 0.35) : 0;
      const slam = id === 2 ? Math.max(0, 1 - Math.abs(t - W("l05", 9)) / 0.12) : 0;
      if (id === 2) {
        B.pose({ t, face: t >= S("l06") ? "worried" : t >= S("l05") ? "shock" : "worried", mouth: mB, blink: blink(1),
          fwdL: kneadOn ? 1.05 + kn * 0.15 - slam * 0.3 : 0.2 + shrug * 0.3, fwdR: kneadOn ? 1.05 - kn * 0.15 - slam * 0.3 : 0.2 + shrug * 0.3,
          elbowL: kneadOn ? 0.9 : 0.4 + shrug * 1.2, elbowR: kneadOn ? 0.9 : 0.4 + shrug * 1.2,
          armL: kneadOn ? -0.05 : 0.18 + flail * 2.3 + shrug * 0.9, armR: kneadOn ? -0.05 : 0.18 + flail * 2.3 + shrug * 0.9,
          lean: kneadOn ? -0.12 + kn * 0.04 : -flail * 0.05, nod: kneadOn ? 0.15 : 0, hop: flail * 0.05 + slam * 0.03,
          yaw: t < S("l05") && t > W("l04", 5) ? 0.5 + Math.sin(t * 6) * 0.1 : speaking("beto", f) ? 0.15 : 0, tilt: shrug * 0.15 });
      } else {
        // cena 4: cozinha vazia, coçando a cabeça
        const sc2 = gest(W("l10", 0) - 0.1, 0.3);
        B.pose({ t, face: "confused", mouth: mB, blink: blink(1), fwdR: sc2 * 2.65, armR: 0.18 + sc2 * 0.55, elbowR: 0.25 + sc2 * 1.95, twistR: sc2 * Math.sin(t * 12) * 0.15,
          armL: 0.25, elbowL: 0.9, fwdL: 0.5, yaw: Math.sin(t * 1.6) * 0.35, tilt: sc2 * 0.12 });
      }
      this.dough.scale.set(1.3 + kn * 0.12 + slam * 0.3, 0.5 - kn * 0.06 - slam * 0.15, 1.1);
      // celular vibrando e balões subindo
      const buzzing = id === 2 && ((t - S("l04")) % 0.9) < 0.5;
      this.betoPhone.position.set(BX + 1.25 + (buzzing ? Math.sin(t * 90) * 0.012 : 0), 0.875, -1.0);
      this.betoPhone.rotation.y = -0.4 + (buzzing ? Math.sin(t * 70) * 0.05 : 0);
      this.betoScreen.color.setScalar(buzzing ? 1.6 : id === 2 ? 1.0 : 0.25);
      this.bubbles.forEach((b, i) => {
        const t0 = S("l04") + 0.35 + i * 1.25, k = t - t0;
        if (id !== 2 || k < 0 || k > 2.8) { b.visible = false; return; }
        b.visible = true;
        const pop = k < 0.18 ? back(k / 0.18) : 1;
        b.scale.setScalar(Math.max(0.01, pop * (1 - sm((k - 2.4) / 0.4))));
        b.position.set(BX + 1.25 + ((i % 3) - 1) * 0.2, 1.02 + k * 0.09 + (i % 2) * 0.05, -1.2);
        b.lookAt(cam.position);
      });
    }

    if (loc === "sala") {
      // ---------- SALA DA CARLA: sentada no sofá com o celular
      C.root.position.set(SX, 0.18, -1.55); C.root.rotation.y = id === 6 ? 0.3 : 0;
      const typing = (id === 3 && t < W("l07", 5) + 0.4) || (id === 6 && t < E("l13") - 0.2);
      const tap = typing ? Math.abs(Math.sin(t * 16)) : 0;
      const ang = id === 3 && t >= S("l09");
      const throwA = id === 3 ? gest(W("l09", 0) - 0.05, 0.3, W("l09", 3)) : 0;
      const giveUp = id === 3 ? gest(W("l09", 6) - 0.1, 0.4) : 0;
      const cheer = id === 6 ? gest(W("l15", 3) - 0.08, 0.3, E("l15") - 0.1) : 0;
      const surpr = id === 6 && t >= S("l15") && t < W("l15", 3) - 0.1;
      let face: Face = "smile";
      if (id === 3) face = t < S("l08") ? (speaking("carla", f) ? "happy" : "smile") : t < S("l09") ? (t > W("l08", 4) ? "worried" : "neutral") : "angry";
      else face = cheer > 0.3 ? "laugh" : surpr ? "shock" : t >= E("l15") ? "happy" : speaking("carla", f) ? "happy" : "smile";
      const phoneUp = 1 - giveUp * 0.7;
      const cfr = (1.0 * phoneUp) * (1 - cheer) + cheer * 0.6, cer = 1.05 * phoneUp * (1 - cheer) + cheer * 0.4;
      this.carlaPhone.rotation.set(Math.PI + 0.3 + cfr + cer, 0, Math.PI);
      C.pose({ t, sit: 1, face, mouth: mC, blink: blink(3),
        fwdR: cfr, elbowR: cer, armR: 0.12 * (1 - cheer) + cheer * 2.4,
        fwdL: typing ? 0.95 + tap * 0.08 : ang ? 0.3 + throwA * 0.9 : 0.4 * (1 - cheer), elbowL: typing ? 1.15 : ang ? 0.6 : 0.9 * (1 - cheer) + cheer * 0.4,
        armL: typing ? -0.3 : 0.2 + throwA * 1.1 + cheer * 2.4,
        nod: typing ? 0.22 : id === 3 && t >= S("l08") && t < S("l09") ? 0.18 : 0.05, tilt: id === 3 && t > W("l08", 3) && t < S("l09") ? 0.12 : 0,
        yaw: ang ? Math.sin(t * 11) * 0.12 * throwA + giveUp * -0.5 : id === 6 && t >= S("l14") && !cheer ? 0.35 : 0,
        hop: cheer * Math.abs(Math.sin(t * 9)) * 0.06, lean: ang ? -0.06 : 0.05 });
      // tela do celular
      const reply = id === 3 ? 0 : t >= W("l16", 0) ? 3 : t >= W("l15", 3) ? 2 : t >= W("l14", 0) ? 1 : 0;
      this.carlaScreen.map = CHAT[reply];
      this.carlaPhone.visible = id === 6 || (id === 3 && t >= S("l07"));
      // a atendente IA aparece flutuando do lado dela
      if (id === 6) {
        const appear = sm((t - (W("l13", 2) + 0.4)) / 0.35);
        A.root.position.set(SX + 1.05, 1.25, -1.05); A.root.rotation.y = faceTo(A.root, SX, -1.55) * 0.6 - 0.25;
        A.root.scale.setScalar(Math.max(0.001, appear * 1.0));
        A.pose({ t, on: appear, expr: t > E("l16") - 0.3 ? "wink" : "smile", mouth: mA, blink: blink(6), bob: 1, wave: gest(W("l14", 0) - 0.08, 0.3, W("l14", 1)) + gest(W("l16", 0) - 0.08, 0.3, W("l16", 1)) });
      }
    }

    if (loc === "rita") {
      // ---------- COZINHA DA RITA
      A.root.position.set(RX + 1.0, 1.1, -1.08); A.root.rotation.y = -0.25; A.root.scale.setScalar(0.62);
      const on = id === 7 ? 1 : sm((t - (W("l11", 7) - 0.05)) / 0.12);
      const waveA = id === 5 ? gest(W("l12", 13) - 0.05, 0.3) : 0;
      A.pose({ t, on, expr: id === 7 ? "happy" : "smile", mouth: 0, blink: blink(6), wave: waveA, bob: 0.4 });
      this.ritaBubbles.forEach((b, i) => {
        const t0 = W("l11", 7) - 0.05 + i * 0.45, k = t - t0;
        if (id !== 5 || k < 0 || k > 2.6) { b.visible = false; return; }
        b.visible = true; b.scale.setScalar(Math.max(0.01, (k < 0.18 ? back(k / 0.18) : 1) * (1 - sm((k - 2.2) / 0.4))));
        b.position.set(RX + 1.0 + (i - 1) * 0.3, 1.55 + k * 0.08 + i * 0.12, -1.0); b.lookAt(cam.position);
      });
      if (id === 5) {
        Ri.root.position.set(RX - 0.5, 0, -1.95); Ri.root.rotation.y = 0;
        const pt = gest(W("l12", 10) - 0.05, 0.3, E("l12") - 0.1);
        const stretch = Math.sin(t * 2.2);
        Ri.pose({ t, face: speaking("rita", f) ? "happy" : "smile", mouth: mR, blink: blink(2),
          fwdL: 1.0 + stretch * 0.08, elbowL: 0.8, armL: 0.05 - stretch * 0.08,
          fwdR: (1.0 - stretch * 0.08) * (1 - pt) + pt * 1.35, elbowR: 0.8 * (1 - pt) + pt * 0.1, armR: 0.05 * (1 - pt) + pt * 0.75,
          lean: -0.06 * (1 - pt), nod: 0.1 * (1 - pt), yaw: pt * 0.5 + (t > W("l11", 7) && t < S("l12") ? 0.45 : 0) });
        this.doughR.scale.set(1 + stretch * 0.05, 1, 1 - stretch * 0.05);
      } else {
        // cena 7: a pá com a pizza entra no forno no "forno"
        Ri.root.position.set(RX + 2.2, 0, 0.2); Ri.root.rotation.y = 3 * Math.PI / 4;
        const push = sm((t - (W("l17", 9) - 0.55)) / 0.5), pull = sm((t - (W("l17", 9) + 0.3)) / 0.5);
        const ext = push * (1 - pull);
        const fr = 1.25 + ext * 0.2, er = 0.55 - ext * 0.45;
        Ri.pose({ t, face: speaking("rita", f) ? "happy" : "smile", mouth: mR, blink: blink(2), fwdR: fr, elbowR: er, armR: 0.0,
          fwdL: 1.1 + ext * 0.2, elbowL: 0.6 - ext * 0.4, armL: -0.25, lean: -ext * 0.12, yaw: t < W("l17", 5) ? -0.7 : 0 });
        this.peel.rotation.set(fr + er - 0.05, 0, 0);
        this.peelPizza.visible = t < W("l17", 9) - 0.1;
      }
    }
    return focus;
  }
}

// ------------------------------------------------------------------ câmera
type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number; blur: number };
type Key = { t: number; cut?: boolean; pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number; blur?: number };
const K = (t: number, pos: [number, number, number], look: [number, number, number], fov: number, o: { cut?: boolean; roll?: number; blur?: number } = {}): Key => ({ t, pos, look, fov, ...o });
const bx = (p: [number, number, number], ox: number): [number, number, number] => [p[0] + ox, p[1], p[2]];
const KB = (t: number, pos: [number, number, number], look: [number, number, number], fov: number, o: { cut?: boolean; roll?: number; blur?: number } = {}) => K(t, bx(pos, BX), bx(look, BX), fov, o);
const KS = (t: number, pos: [number, number, number], look: [number, number, number], fov: number, o: { cut?: boolean; roll?: number; blur?: number } = {}) => K(t, bx(pos, SX), bx(look, SX), fov, o);
const KR = (t: number, pos: [number, number, number], look: [number, number, number], fov: number, o: { cut?: boolean; roll?: number; blur?: number } = {}) => K(t, bx(pos, RX), bx(look, RX), fov, o);
export const KEYS: Key[] = [
  // 1 · rua — aberto de cima com a lua, desce; desliza da placa do Beto pra da Rita
  K(0, [1.5, 9.5, 21], [0, 3.2, -12], 42, { blur: 0 }),
  K(W("l01", 4) - 0.4, [0.9, 5.2, 14], [0, 2.6, -6], 40, { blur: 0 }),
  K(W("l01", 4) + 0.45, [2.6, 1.9, 6.8], [-5.6, 3.3, 0.2], 46, { blur: 3 }),
  K(W("l01", 6) - 0.25, [2.3, 1.8, 6.0], [-5.6, 3.2, 0.4], 43, { blur: 3 }),
  K(W("l01", 8) + 0.2, [-2.6, 1.9, 6.8], [5.6, 3.3, -0.2], 46, { blur: 3 }),
  K(S("l02") - 0.02, [-2.4, 1.85, 6.2], [5.6, 3.2, -0.2], 43, { blur: 3 }),
  // Beto fala (por cima do ombro da Rita)
  K(S("l02"), [5.4, 1.72, 0.15], [-3.9, 1.5, 0.3], 30, { cut: true, blur: 12 }),
  K(E("l02") - 0.02, [5.38, 1.71, 0.14], [-3.9, 1.55, 0.3], 25, { blur: 13 }),
  // Rita responde (por cima do ombro do Beto)
  K(S("l03"), [-5.4, 1.75, -0.15], [3.9, 1.45, -0.3], 30, { cut: true, blur: 12 }),
  K(CENAS[0].b / FPS - 0.02, [-5.38, 1.74, -0.14], [3.9, 1.48, -0.3], 25, { blur: 13 }),
  // 2 · cozinha do Beto — aberto, desce até o celular apitando
  KB(S("l04"), [-1.6, 2.5, 4.9], [0.4, 1.15, -1.5], 44, { cut: true, blur: 4 }),
  KB(W("l04", 5) - 0.35, [-1.3, 2.35, 4.3], [0.5, 1.15, -1.5], 42, { blur: 4 }),
  KB(W("l04", 5) + 0.45, [1.75, 1.5, 0.35], [1.25, 0.9, -1.0], 34, { blur: 12 }),
  KB(E("l04") - 0.02, [1.7, 1.45, 0.2], [1.25, 0.9, -1.0], 29, { blur: 13 }),
  // Beto em contra-plongée, desesperado
  KB(S("l05"), [-1.1, 0.95, 0.9], [-0.2, 1.75, -1.95], 46, { cut: true, roll: 0.04, blur: 10 }),
  KB(E("l05") - 0.02, [-1.0, 1.0, 0.6], [-0.2, 1.75, -1.95], 40, { roll: 0.06, blur: 11 }),
  // de lado, celular desfocado na frente
  KB(S("l06"), [2.7, 1.3, 1.0], [-0.2, 1.4, -1.95], 33, { cut: true, blur: 11 }),
  KB(CENAS[1].b / FPS - 0.02, [2.5, 1.32, 0.75], [-0.2, 1.45, -1.95], 28, { blur: 12 }),
  // 3 · sala da Carla
  KS(S("l07"), [0.85, 1.4, 2.7], [0, 0.95, -1.6], 38, { cut: true, blur: 8 }),
  KS(E("l07") - 0.02, [0.65, 1.32, 2.05], [0, 1.0, -1.6], 33, { blur: 9 }),
  KS(S("l08"), [0.7, 1.25, 0.25], [0, 1.12, -1.55], 38, { cut: true, blur: 13 }),
  KS(W("l08", 3) - 0.17, [0.65, 1.24, 0.05], [0, 1.13, -1.55], 33, { blur: 14 }),
  KS(W("l08", 3) - 0.15, [-0.6, 1.95, -2.3], [0.05, 0.9, -1.15], 30, { cut: true, blur: 12 }),
  KS(W("l08", 4) - 0.12, [-0.55, 1.9, -2.2], [0.05, 0.9, -1.15], 26, { blur: 12 }),
  KS(W("l08", 4) - 0.1, [-1.3, 0.85, 1.7], [0, 1.1, -1.6], 40, { cut: true, blur: 6 }),
  KS(E("l08") - 0.02, [-1.15, 0.87, 1.4], [0, 1.1, -1.6], 36, { blur: 7 }),
  KS(S("l09"), [1.0, 1.0, 0.55], [0, 1.15, -1.55], 38, { cut: true, roll: 0.05, blur: 12 }),
  KS(CENAS[2].b / FPS - 0.02, [0.9, 1.02, 0.3], [0, 1.17, -1.55], 33, { roll: 0.08, blur: 13 }),
  // 4 · Beto sozinho, cozinha vazia: de cima, desce até ele
  KB(S("l10"), [2.6, 3.5, 3.3], [-0.2, 1.0, -1.9], 40, { cut: true, blur: 3 }),
  KB(W("l10", 4) - 0.1, [0.95, 1.75, 0.45], [-0.2, 1.48, -1.95], 34, { blur: 10 }),
  KB(CENAS[3].b / FPS - 0.02, [0.85, 1.72, 0.2], [-0.2, 1.5, -1.95], 30, { blur: 11 }),
  // 5 · cozinha da Rita — aberto, desliza até a atendente IA acendendo
  KR(S("l11"), [1.9, 2.3, 5.1], [0.2, 1.4, -2.0], 44, { cut: true, blur: 3 }),
  KR(W("l11", 5) - 0.2, [1.7, 2.15, 4.5], [0.3, 1.35, -2.0], 42, { blur: 3 }),
  KR(W("l11", 7) - 0.1, [1.3, 1.4, 0.3], [1.0, 1.15, -1.08], 33, { blur: 12 }),
  KR(E("l11") - 0.02, [1.28, 1.38, 0.15], [1.0, 1.15, -1.08], 29, { blur: 13 }),
  KR(S("l12"), [-1.35, 1.3, 1.25], [-0.5, 1.5, -1.95], 34, { cut: true, blur: 10 }),
  KR(W("l12", 10) - 0.3, [-1.25, 1.32, 0.95], [-0.5, 1.52, -1.95], 31, { blur: 11 }),
  KR(W("l12", 10) + 0.55, [0.25, 1.55, 3.3], [0.25, 1.2, -1.5], 44, { blur: 6 }),
  KR(CENAS[4].b / FPS - 0.02, [0.25, 1.5, 2.9], [0.25, 1.2, -1.5], 41, { blur: 7 }),
  // 6 · Carla conversa com a IA
  KS(S("l13"), [-0.65, 1.3, 1.85], [0.3, 1.05, -1.4], 38, { cut: true, blur: 8 }),
  KS(E("l13") - 0.02, [-0.55, 1.28, 1.5], [0.35, 1.05, -1.4], 34, { blur: 9 }),
  KS(S("l14"), [-1.25, 1.6, -1.65], [1.05, 1.27, -1.05], 32, { cut: true, blur: 13 }),
  KS(E("l14") - 0.02, [-1.15, 1.57, -1.6], [1.05, 1.28, -1.05], 27, { blur: 14 }),
  KS(S("l15"), [1.75, 1.4, -0.25], [0, 1.12, -1.55], 32, { cut: true, blur: 13 }),
  KS(E("l15") - 0.02, [1.65, 1.38, -0.4], [0, 1.15, -1.55], 27, { blur: 14 }),
  KS(S("l16"), [0.5, 1.35, 3.1], [0.5, 1.1, -1.3], 40, { cut: true, blur: 7 }),
  KS(CENAS[5].b / FPS - 0.02, [0.5, 1.32, 2.7], [0.5, 1.12, -1.3], 37, { blur: 8 }),
  // 7 · Rita e o forno
  KR(S("l17"), [4.6, 1.2, 2.2], [2.5, 1.15, -0.1], 46, { cut: true, roll: -0.03, blur: 9 }),
  KR(W("l17", 5) - 0.25, [4.4, 1.15, 1.95], [2.5, 1.15, -0.1], 43, { roll: -0.03, blur: 10 }),
  KR(W("l17", 9) - 0.3, [3.6, 1.05, 1.0], [2.75, 0.98, -0.35], 40, { blur: 11 }),
  KR(CENAS[6].b / FPS - 0.02, [3.5, 1.03, 0.85], [2.75, 0.98, -0.35], 35, { blur: 12 }),
  // 8 · rua de novo: por cima do ombro do Beto, a Rita lotada
  K(S("l18"), [-5.35, 1.85, 1.2], [4.4, 1.6, -1.3], 34, { cut: true, blur: 8 }),
  K(E("l18") - 0.02, [-5.3, 1.84, 1.15], [4.4, 1.6, -1.3], 29, { blur: 9 }),
  K(S("l19"), [-5.4, 1.75, -0.15], [3.9, 1.45, -0.3], 28, { cut: true, blur: 12 }),
  K(E("l19") - 0.02, [-5.38, 1.74, -0.14], [3.9, 1.48, -0.3], 23, { blur: 13 }),
  // narrador fecha: sobe e abre mostrando as duas, depois avança pra Rita iluminada
  K(S("l20"), [0.6, 1.0, 6.5], [0, 2.0, -4], 46, { cut: true, blur: 2 }),
  K(W("l20", 4) - 0.2, [0.6, 4.8, 13], [0, 2.6, -6], 44, { blur: 0 }),
  K(W("l20", 7) + 0.4, [-1.6, 3.0, 5.2], [5.6, 3.2, -0.5], 40, { blur: 2 }),
  K(TOTAL / FPS, [-1.4, 3.0, 4.3], [5.6, 3.25, -0.5], 36, { blur: 2 }),
];
/** câmera no quadro f: entre chaves desliza (smootherstep + um pouco linear: nunca para); chave com cut = corte seco */
export const camAt = (f: number): Cam => {
  const t = f / FPS;
  let i = 0;
  while (i < KEYS.length - 1 && t >= KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  let u = b.t > a.t ? clamp01((t - a.t) / (b.t - a.t)) : 0;
  if (b.cut) u = 0;
  const w = b.cut ? 0 : 0.8 * sm(u) + 0.2 * u;
  const L3 = (x: [number, number, number], y: [number, number, number]) => V(lerp(x[0], y[0], w), lerp(x[1], y[1], w), lerp(x[2], y[2], w));
  // tremidinha nos impactos
  const hits = [W("l05", 9), W("l05", 2), W("l09", 0), W("l15", 0)];
  const kick = hits.reduce((acc, k) => { const d = t - k; return d >= 0 && d < 0.23 ? acc + (1 - d / 0.23) * 0.02 * (Math.round(d * FPS) % 2 ? 1 : -1) : acc; }, 0);
  const pos = L3(a.pos, b.pos); pos.y += kick;
  return { pos, look: L3(a.look, b.look), fov: lerp(a.fov, b.fov, w), roll: lerp(a.roll ?? 0, b.roll ?? 0, w), blur: lerp(a.blur ?? 8, b.blur ?? 8, w) };
};
