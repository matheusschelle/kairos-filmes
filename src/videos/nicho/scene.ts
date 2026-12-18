// Molde por nicho (config.ts) — nasceu de "Doces da Sônia x Confeitaria da Bia" — filme 3D vertical (KAIROS DIGITAL): IA pronta x IA sob medida.
// Quatro lugares num mundo só: rua (x 0) · loja da Sônia (x 1000) · sala da Paula (x 2000) · loja da Bia (x 3000).
// Tudo é sincronizado com timeline.ts (gerado do props.json): t = quadro absoluto / 30.
import * as THREE from "three";
import { Char, toon, Face } from "../pizzaria/chars";
import { NOINK } from "../pisa/ink";
import { CENAS, LINHAS, TOTAL } from "./timeline";
import { NICHO } from "./config";
// cores do negócio com IA (vêm do episódio)
const mix = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const C1 = NICHO.cor, C2 = NICHO.corClara;
const tint = (k: number) => mix(C1, "#ffffff", k);
// gestos e câmera foram marcados nas palavras do ep3; num roteiro novo a marca cai na palavra proporcional
const REF: Record<string, number> = {"l01": 9, "l02": 7, "l03": 11, "l04": 9, "l05": 4, "l06": 9, "l07": 7, "l08": 6, "l09": 6, "l10": 15, "l11": 10, "l12": 9, "l13": 13, "l14": 4, "l15": 11, "l16": 13, "l17": 12, "l18": 10, "l19": 15};


export const FPS = 30;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const AX = 1000, SX = 2000, BX = 3000;

// ------------------------------------------------------------------ tempo
const LN = (id: string) => LINHAS.find((l) => l.id === id)!;
/** início da linha (s) — 4 quadros antes da voz */
export const S = (id: string) => LN(id).a / FPS;
/** fim da linha (s) */
export const E = (id: string) => LN(id).b / FPS;
/** instante da palavra k da linha (s) */
export const W = (id: string, k: number) => { const l = LN(id); const n = l.w.length, r = REF[id] ?? n;
  const kk = r === n ? k : Math.round((k * (n - 1)) / Math.max(1, r - 1));
  return l.w[Math.max(0, Math.min(kk, n - 1))][1] / FPS; };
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
type Loc = "rua" | "lojaA" | "sala" | "lojaB";
const SKY: Record<Loc, [string, string]> = { rua: ["#2f7fd8", "#d4ecff"], lojaA: ["#5a4a3c", "#7a6a5a"], sala: ["#5aa0e8", "#d8ecff"], lojaB: ["#f6e6ee", "#ffffff"] };
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float u = clamp(vP.y*1.8,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(u,0.6)),1.0);} ",
});

// ------------------------------------------------------------------ peças
/** fachada de pizzaria: frente em z = 0 olhando +z, centrada em x = 0 */
const shop = (o: { wall: THREE.Material; trim: string; awn: [string, string]; name: string; signBg: string; signFg: string; lit: number; glass: string; inside: THREE.Texture; lights?: boolean; day?: boolean }) => {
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
    g.add(mesh(plane(1.15, 1.25), (o.day ? glow("#a8c8e8", 1) : glow(x === 0 ? "#ffcf8a" : "#2a3266", x === 0 ? 0.25 + o.lit * 0.6 : 1)), V(x, 6.0, 0.15), { noink: true }));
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
  const bx = mesh(box(0.6, 0.5, 0.55), toon(tint(0.7)), V(0, 1.15, -0.45), { cast: true }); g.add(bx);
  g.add(mesh(plane(0.5, 0.25), unlit(sign(NICHO.moto, 256, 128, tint(0.7), mix(C1, "#000000", 0.35), NICHO.moto.length > 5 ? Math.floor(330 / NICHO.moto.length) : 72)), V(0.301, 1.15, -0.45).add(V(0, 0, 0)), { noink: true }));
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
const chatTex = (nome: string, msgs: [boolean, string[]][]) => canvasTex(256, 480, (g) => {
  g.fillStyle = "#ece5dd"; g.fillRect(0, 0, 256, 480);
  g.fillStyle = NICHO.canal.cor; g.fillRect(0, 0, 256, 64);
  g.fillStyle = NICHO.canal.texto ?? "#fff"; g.font = FONT(22, 800); g.fillText(nome, 18, 42);
  let y = 84;
  for (const [mine, lines] of msgs) {
    g.fillStyle = mine ? "#dcf8c6" : "#ffffff";
    const h = 18 + lines.length * 22; g.beginPath(); g.roundRect(mine ? 50 : 12, y, 194, h, 14); g.fill();
    g.fillStyle = "#1b1b1b"; g.font = FONT(17, 700); lines.forEach((l, i) => g.fillText(l, (mine ? 50 : 12) + 11, y + 27 + i * 22));
    y += h + 10;
  }
});
const Q = NICHO.chat;
const PERG: [boolean, string[]] = [true, Q.perg];
const CHAT_A = [chatTex(NICHO.lojaA.chat, [PERG]), chatTex(NICHO.lojaA.chat, [PERG, [false, Q.robo]])];
const RB: [boolean, string[]] = [false, Q.ia];
const CHAT_B = [
  chatTex(NICHO.lojaB.chat, [PERG]),
  chatTex(NICHO.lojaB.chat, [PERG, RB]),
  chatTex(NICHO.lojaB.chat, [PERG, RB, [true, Q.cliente2]]),
  chatTex(NICHO.lojaB.chat, [PERG, RB, [true, Q.cliente2], [false, Q.ia2]]),
];
const ringTex = (rgb: string) => canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(0.4, `rgba(${rgb},.45)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

type AiKind = "ia" | "bot";
type AiExpr = "off" | "smile" | "happy" | "wink";
const aiCache = new Map<string, THREE.CanvasTexture>();
/** tela do celular-personagem: "ia" = rosto azul da KAIROS; "bot" = robô pronto, cinza e quadrado */
const aiTex = (kind: AiKind, e: AiExpr, mouth: number, blink: number) => {
  const key = `${kind}|${e}|${mouth}|${blink}`;
  const hit = aiCache.get(key); if (hit) return hit;
  const bot = kind === "bot";
  const t = canvasTex(256, 480, (g) => {
    if (e === "off") { g.fillStyle = "#0d1220"; g.fillRect(0, 0, 256, 480); g.fillStyle = bot ? "rgba(200,200,210,.2)" : "rgba(95,212,255,.25)"; g.beginPath(); g.arc(128, 240, 30, 0, Math.PI * 2); g.fill(); return; }
    const gr = g.createLinearGradient(0, 0, 0, 480);
    gr.addColorStop(0, bot ? "#dfe2e8" : "#9af0ff"); gr.addColorStop(1, bot ? "#8e94a0" : "#1fa2e6"); g.fillStyle = gr; g.fillRect(0, 0, 256, 480);
    const ink = bot ? "#2a2e38" : "#0a2748"; g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = "round"; g.lineWidth = 12;
    if (bot) {
      // olhos quadrados, sorriso fixo de propaganda
      const sq = (x: number) => { if (blink > 0) { g.fillRect(x - 24, 188, 48, 8); return; } g.fillRect(x - 22, 166, 44, 44); g.fillStyle = "#fff"; g.fillRect(x - 6, 172, 12, 12); g.fillStyle = ink; };
      sq(84); sq(172);
      if (mouth > 0) { g.fillRect(84, 262, 88, 10 + 46 * mouth); }
      else { g.beginPath(); g.moveTo(80, 262); g.lineTo(176, 262); g.stroke(); g.beginPath(); g.moveTo(80, 262); g.lineTo(70, 250); g.moveTo(176, 262); g.lineTo(186, 250); g.stroke(); }
      g.strokeStyle = "rgba(42,46,56,.35)"; g.lineWidth = 4; for (let y = 20; y < 480; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
      g.fillStyle = "rgba(42,46,56,.9)"; g.font = FONT(38); g.textAlign = "center"; g.fillText("ROBÔ PRONTO", 128, 420);
      return;
    }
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
    g.fillStyle = "rgba(10,39,72,.85)"; g.font = FONT(36); g.textAlign = "center"; g.fillText("IA KAIROS", 128, 420);
  });
  aiCache.set(key, t);
  return t;
};
/** celular-personagem: tela com rosto, bracinhos e brilho (ciano na KAIROS, cinza no robô pronto) */
class AiPhone {
  root = new THREE.Group();
  body = new THREE.Group();
  screen: THREE.MeshBasicMaterial;
  armL = new THREE.Group(); armR = new THREE.Group(); foreL = new THREE.Group(); foreR = new THREE.Group();
  halo: THREE.Mesh; light: THREE.PointLight;
  kind: AiKind;
  constructor(kind: AiKind) {
    this.kind = kind;
    const bot = kind === "bot";
    const dark = toon(bot ? "#4a4e5a" : "#1d2030");
    this.light = new THREE.PointLight(bot ? "#e8ecf4" : "#5fd4ff", 3, 4, 2);
    this.body.add(mesh(box(0.42, 0.8, 0.07), dark, V(0, 0, 0), { cast: true }));
    this.body.add(mesh(box(0.08, 0.02, 0.02), toon("#444a5c"), V(0, 0.37, 0.04)));
    if (bot) this.body.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), dark, V(0.12, 0.48, 0)), mesh(new THREE.SphereGeometry(0.035, 8, 6), toon("#c8342a"), V(0.12, 0.57, 0)));
    this.screen = new THREE.MeshBasicMaterial({ map: aiTex(kind, "off", 0, 0), toneMapped: false, color: new THREE.Color(1.25, 1.25, 1.25) });
    this.body.add(mesh(plane(0.37, 0.72), this.screen, V(0, 0, 0.037), { noink: true }));
    const arm = (sh: THREE.Group, fo: THREE.Group, s: number) => {
      sh.position.set(0.21 * s, 0.02, 0);
      sh.add(mesh(new THREE.CapsuleGeometry(0.022, 0.16, 4, 8).translate(0, -0.08, 0), dark, V(0, 0, 0), { cast: true }));
      fo.position.y = -0.16; sh.add(fo);
      fo.add(mesh(new THREE.CapsuleGeometry(0.022, 0.15, 4, 8).translate(0, -0.075, 0), dark, V(0, 0, 0), { cast: true }));
      fo.add(mesh(bot ? new THREE.BoxGeometry(0.08, 0.08, 0.08) : new THREE.SphereGeometry(0.05, 12, 8), toon(bot ? "#9aa0ac" : "#ffffff"), V(0, -0.16, 0), { cast: true }));
      this.body.add(sh);
    };
    arm(this.armL, this.foreL, -1); arm(this.armR, this.foreR, 1);
    this.halo = mesh(plane(1.5, 1.8), new THREE.MeshBasicMaterial({ map: ringTex(bot ? "200,204,214" : "95,212,255"), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.7, blending: THREE.AdditiveBlending }), V(0, 0, -0.08), { noink: true });
    this.body.add(this.halo);
    this.light.position.set(0, 0, 0.5); this.body.add(this.light);
    this.root.add(this.body);
  }
  pose(o: { t: number; on: number; expr: AiExpr; mouth: number; blink: number; wave?: number; bob?: number; armsUp?: number }) {
    const { t } = o;
    const bot = this.kind === "bot";
    this.screen.map = aiTex(this.kind, o.on > 0.5 ? o.expr : "off", Math.round(o.mouth * 4) / 4, o.blink);
    (this.halo.material as THREE.MeshBasicMaterial).opacity = (bot ? 0.35 : 0.75) * o.on;
    this.light.intensity = (bot ? 1.5 : 3.5) * o.on;
    // o robô pronto balança duro, sem graça; a IA flutua macio
    this.body.position.y = (o.bob ?? 0) * (bot ? Math.round(Math.sin(t * 2.6) * 2) / 2 : Math.sin(t * 2.6)) * 0.05;
    this.body.rotation.z = bot ? 0 : Math.sin(t * 1.7) * 0.04 * (o.bob ?? 0);
    const w = o.wave ?? 0, up = o.armsUp ?? 0;
    this.armL.rotation.z = -0.35 - up * 1.8 - (o.mouth > 0 ? Math.sin(t * 9) * 0.12 : 0); this.foreL.rotation.z = 0.3;
    this.armR.rotation.z = 0.35 + w * 2.2 + up * 1.8; this.foreR.rotation.z = -0.3 - w * (0.6 + Math.sin(t * 16) * 0.5);
  }
}

// ------------------------------------------------------------------ peças da confeitaria
const cakeCols = [["#f6d1dc", "#e86a9a", "#c0284a"], ["#6a3a2a", "#4a2418", "#f0e2c8"], ["#fff3d6", "#f2c14e", "#e2453c"], ["#c8342a", "#f4efe4", "#8a1f1a"], ["#e8f4ea", "#7ec08a", "#e86a9a"]];
/** bolo redondo de camadas com cobertura e cerejinha */
const cake = (r = 0.2, k = 0) => {
  const [base, mid, top] = cakeCols[k % cakeCols.length];
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r, r, r * 0.55, 24), toon(base), V(0, r * 0.275, 0), { cast: true }));
  g.add(mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, r * 0.12, 24), toon(mid), V(0, r * 0.5, 0), { cast: true }));
  g.add(mesh(new THREE.CylinderGeometry(r * 0.98, r, r * 0.12, 24), toon(base), V(0, r * 0.62, 0), { cast: true }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.add(mesh(new THREE.SphereGeometry(r * 0.12, 10, 8), toon("#fffaf2"), V(Math.cos(a) * r * 0.78, r * 0.7, Math.sin(a) * r * 0.78))); }
  g.add(mesh(new THREE.SphereGeometry(r * 0.15, 12, 8), toon(top), V(0, r * 0.8, 0), { cast: true }));
  return g;
};
/** potinho de bolo de pote */
const pote = (k = 0) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 14), glow("#ffffff", 0.9), V(0, 0.065, 0)));
  g.add(mesh(new THREE.CylinderGeometry(0.052, 0.05, 0.05, 14), toon(cakeCols[k % 5][0]), V(0, 0.035, 0)));
  g.add(mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 14), toon(cakeCols[k % 5][1]), V(0, 0.08, 0)));
  g.add(mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.02, 14), toon("#e86a9a"), V(0, 0.14, 0)));
  return g;
};
const cakeBox = () => { const g = new THREE.Group(); g.add(mesh(box(0.34, 0.24, 0.34), toon("#f6c6d6"), V(0, -0.05, 0.14), { cast: true })); g.add(mesh(box(0.36, 0.03, 0.05), toon("#e86a9a"), V(0, 0.08, 0.14))); return g; };
/** saco de confeiteiro (na mão direita, bico pra baixo/frente) */
const piping = () => {
  const g = new THREE.Group();
  const c = mesh(new THREE.ConeGeometry(0.08, 0.3, 14), toon("#fbf4ff"), V(0, 0, 0.12), { cast: true }); c.rotation.x = Math.PI / 2 + 0.5; g.add(c);
  g.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), toon("#f6d1dc"), V(0, 0.05, 0.0)));
  return g;
};
// ------------------------------------------------------------------ peças de cada nicho
const P_ = NICHO.produto;
const ofCols = ["#e2453c", "#f2c14e", "#4f8fd8", "#7ec08a", "#c7a5ff", "#ff8a3c"];
/** o produto do negócio, apoiado no chão do grupo (raio ~r) */
const prod = (r = 0.2, k = 0): THREE.Group => {
  if (P_ === "bolo") return cake(r, k);
  const g = new THREE.Group();
  const cc = ofCols[k % ofCols.length];
  if (P_ === "carne") {
    g.add(mesh(box(r * 2.4, r * 0.12, r * 1.6), toon("#f4f4f0"), V(0, r * 0.06, 0), { cast: true }));
    for (let i = 0; i < 2; i++) {
      g.add(mesh(box(r * 0.95, r * 0.32, r * 1.2), toon(i ? "#a8262e" : "#c0343c"), V((i - 0.5) * r * 1.05, r * 0.28, 0), { cast: true }));
      g.add(mesh(box(r * 0.95, r * 0.34, r * 0.18), toon("#f6e6d2"), V((i - 0.5) * r * 1.05, r * 0.29, r * 0.62)));
    }
  } else if (P_ === "roupa") {
    for (let i = 0; i < 3; i++) g.add(mesh(box(r * 1.9, r * 0.22, r * 1.4), toon(ofCols[(k + i * 2) % ofCols.length]), V(0, r * (0.11 + i * 0.23), 0), { cast: true }));
  } else if (P_ === "mercado") {
    g.add(mesh(box(r * 2.2, r * 0.6, r * 1.5), toon("#b8864e"), V(0, r * 0.3, 0), { cast: true }));
    for (let i = 0; i < 6; i++) g.add(mesh(new THREE.SphereGeometry(r * 0.32, 10, 8), toon(["#e2453c", "#f2a22c", "#7ec04a"][(i + k) % 3]), V((i % 3 - 1) * r * 0.68, r * 0.72, (Math.floor(i / 3) - 0.5) * r * 0.62), { cast: true }));
  } else if (P_ === "clinica") {
    g.add(mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, r * 1.2, 16), toon("#ffffff"), V(0, r * 0.6, 0), { cast: true }));
    g.add(mesh(new THREE.CylinderGeometry(r * 0.47, r * 0.47, r * 0.3, 16), toon(cc), V(0, r * 1.3, 0), { cast: true }));
    g.add(mesh(box(r * 0.5, r * 0.14, r * 0.02), toon("#e2453c"), V(0, r * 0.65, r * 0.46)));
    g.add(mesh(box(r * 0.14, r * 0.5, r * 0.02), toon("#e2453c"), V(0, r * 0.65, r * 0.46)));
  } else if (P_ === "dente") {
    g.add(mesh(new THREE.SphereGeometry(r * 0.55, 16, 12), toon("#fbfbf6"), V(0, r * 0.95, 0), { cast: true }));
    for (const x of [-1, 1]) g.add(mesh(new THREE.ConeGeometry(r * 0.22, r * 0.7, 10), toon("#f2f0e6"), V(x * r * 0.25, r * 0.38, 0), { cast: true }));
    (g.children[1] as THREE.Mesh).rotation.x = Math.PI; (g.children[2] as THREE.Mesh).rotation.x = Math.PI;
  } else if (P_ === "nutri") {
    g.add(mesh(new THREE.CylinderGeometry(r * 1.0, r * 0.6, r * 0.45, 20), toon("#fff6e6"), V(0, r * 0.22, 0), { cast: true }));
    for (let i = 0; i < 5; i++) g.add(mesh(new THREE.SphereGeometry(r * 0.32, 10, 8), toon(["#e2453c", "#f2a22c", "#7ec04a", "#f2d23c", "#8a3c8a"][(i + k) % 5]), V(Math.cos(i * 1.26) * r * 0.45, r * 0.55, Math.sin(i * 1.26) * r * 0.45), { cast: true }));
  } else if (P_ === "escritorio") {
    for (let i = 0; i < 3; i++) g.add(mesh(box(r * 1.5, r * 0.18, r * 1.9), toon(i === 1 ? "#ffffff" : ofCols[(k + i) % ofCols.length]), V(i * r * 0.04, r * (0.09 + i * 0.19), 0), { cast: true }));
  } else {
    // loja-online: caixas de envio
    g.add(mesh(box(r * 1.8, r * 1.2, r * 1.4), toon("#c8965a"), V(0, r * 0.6, 0), { cast: true }));
    g.add(mesh(box(r * 0.3, r * 1.22, r * 1.42), toon("#e8d8b8"), V(0, r * 0.6, 0)));
    g.add(mesh(box(r * 0.7, r * 0.4, r * 0.02), toon(cc), V(r * 0.45, r * 0.75, r * 0.71)));
  }
  return g;
};
const shelfItem = (k: number) => { if (P_ === "bolo") return pote(k); const g = prod(0.075, k); return g; };
/** o que o cliente leva pra casa */
const sacola = () => {
  if (P_ === "bolo") return cakeBox();
  const g = new THREE.Group();
  g.add(mesh(box(0.3, 0.34, 0.14), toon(P_ === "loja-online" ? "#c8965a" : C1), V(0, -0.12, 0.14), { cast: true }));
  const h = mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 14, Math.PI), toon("#222222"), V(0, 0.05, 0.14)); g.add(h);
  return g;
};
/** o que a dona usa no balcão enquanto trabalha */
const ferramenta = () => {
  if (P_ === "bolo") return piping();
  const g = new THREE.Group();
  if (P_ === "carne") {
    g.add(mesh(box(0.035, 0.05, 0.12), toon("#2a2020"), V(0, 0, 0.04), { cast: true }));
    g.add(mesh(box(0.012, 0.07, 0.26), toon("#e6ecf2"), V(0, -0.005, 0.22), { cast: true }));
  } else {
    const c = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), toon(C1), V(0, 0, 0.1), { cast: true }); c.rotation.x = Math.PI / 2 + 0.5; g.add(c);
  }
  return g;
};
/** celular de mão (tela com textura) */
const handPhone = (mat: THREE.MeshBasicMaterial) => {
  const g = new THREE.Group();
  g.add(mesh(box(0.11, 0.2, 0.015), toon("#1d2030"), V(0, 0, 0), { cast: true }));
  g.add(mesh(plane(0.095, 0.18), mat, V(0, 0, 0.009), { noink: true }));
  return g;
};
/** cardápio de giz da Bia */
const menuTex = canvasTex(1024, 620, (g) => {
  g.fillStyle = "#23302a"; g.fillRect(0, 0, 1024, 620);
  g.strokeStyle = "#c9a36a"; g.lineWidth = 26; g.strokeRect(13, 13, 998, 594);
  g.fillStyle = "#fdf6e8"; g.textAlign = "center"; g.font = FONT(84, 900); g.fillText(NICHO.quadro.titulo, 512, 120);
  g.textAlign = "left"; g.font = FONT(54, 800);
  g.font = FONT(46, 800);
  NICHO.quadro.itens.forEach(([s, p], i) => { g.fillStyle = i === -1 ? "#ffd1e0" : "#fdf6e8"; g.textAlign = "left"; g.fillText(s, 235, 220 + i * 78); g.textAlign = "right"; g.fillText(p, 775, 220 + i * 78); });
});
/** painel da KAIROS no notebook da Bia */
const painelTex = canvasTex(1024, 640, (g) => {
  g.fillStyle = "#0b1020"; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#141c34"; g.fillRect(0, 0, 1024, 86);
  g.fillStyle = "#e9ebf5"; g.font = FONT(40, 900); g.fillText("KAIROS", 30, 58);
  g.fillStyle = "#e44fd8"; g.font = FONT(30, 800); g.fillText(NICHO.painel.titulo, 210, 56);
  g.fillStyle = "#7e98a4"; g.font = FONT(26, 800); g.fillText(NICHO.painel.rotulos?.[0] ?? "CONVERSAS", 30, 140); g.fillText(NICHO.painel.rotulos?.[1] ?? "PEDIDOS", 560, 140);
  const card = (x: number, y: number, w: number, a: string, b: string, cor: string) => {
    g.fillStyle = "#16213a"; g.beginPath(); g.roundRect(x, y, w, 96, 16); g.fill();
    g.fillStyle = cor; g.beginPath(); g.arc(x + 40, y + 48, 22, 0, 7); g.fill();
    g.fillStyle = "#ffffff"; g.font = FONT(30, 900); g.fillText(a, x + 78, y + 42);
    g.fillStyle = "#a9b8c8"; g.font = FONT(24, 700); g.fillText(b, x + 78, y + 76);
  };
  NICHO.painel.conversas.forEach(([n, t, c], i) => card(24, 162 + i * 110, 500, n, t, c));
  NICHO.painel.pedidos.forEach(([n, t, c], i) => card(548, 162 + i * 110, 452, n, t, c));
  g.fillStyle = "#00ff88"; g.font = FONT(24, 800); g.fillText(NICHO.painel.rodape, 560, 162 + NICHO.painel.pedidos.length * 110 + 38);
});

// ------------------------------------------------------------------ o mundo
export class ConfeitariaWorld {
  root = new THREE.Group();
  sky: THREE.Mesh;
  hemi = new THREE.HemisphereLight("#cfe6ff", "#7a6a5a", 1.0);
  key = new THREE.DirectionalLight("#fff1d6", 2.4);
  rim = new THREE.DirectionalLight("#bcd6ff", 0.6);
  fog = new THREE.Fog("#bcd6f0", 40, 180);
  loc: Record<Loc, THREE.Group> = { rua: new THREE.Group(), lojaA: new THREE.Group(), sala: new THREE.Group(), lojaB: new THREE.Group() };
  sonia: Char; bia: Char; paula: Char; rider: Char; fregs: Char[] = [];
  ia = new AiPhone("ia"); robo = new AiPhone("bot");
  moto: THREE.Group;
  paulaPhone: THREE.Group; paulaScreen: THREE.MeshBasicMaterial;
  soniaPhone: THREE.Group;
  pipe: THREE.Group; cakeB: THREE.Group;
  lampL = new THREE.PointLight("#ffe7c0", 2, 7, 2); tvL = new THREE.PointLight("#7fa0ff", 1.5, 5, 2); tv: THREE.MeshBasicMaterial;
  shopLB = new THREE.PointLight("#ffd0e0", 6, 10, 2); shopLA = new THREE.PointLight("#ffd9a0", 1.5, 8, 2);
  bubbles: THREE.Mesh[] = [];

  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), skyMat);
    this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    R.add(this.sky, this.hemi, this.key, this.key.target, this.rim, this.rim.target);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.03;
    for (const l of Object.values(this.loc)) R.add(l);

    // ================= RUA (x 0), de dia =================
    const rua = this.loc.rua;
    const asph = canvasTex(512, 512, (g) => { g.fillStyle = "#5a5d6e"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.1)"; g.fillRect(rnd() * 512, rnd() * 512, 3, 3); } }, [3, 30]);
    rua.add(mesh(plane(6.2, 240).rotateX(-Math.PI / 2), toonMap(asph), V(0, 0, -60)));
    for (let z = 22; z > -170; z -= 6) rua.add(mesh(box(0.16, 0.02, 2.6), toon("#f2e3a0"), V(0, 0.01, z), { noink: true }));
    const walk = tileTex("#c9bcc0", "#d6cacd", "#9a8e94", [2, 60], 4);
    for (const s of [-1, 1]) {
      rua.add(mesh(box(2.6, 0.14, 240), toonMap(walk), V(s * 4.4, 0.07, -60)));
      rua.add(mesh(box(0.2, 0.16, 240), toon("#e0d6da"), V(s * 3.1, 0.08, -60)));
    }
    // as duas confeitarias, uma de frente pra outra
    const sA = shop({ wall: toonMap(brickTex("#b08a6a", "#7a6656", 0.18, [3, 3])), trim: "#7a5a48", awn: ["#8a6a52", "#d8c8b0"], name: NICHO.lojaA.letreiro, signBg: "#6a5040", signFg: "#f0dcc0", lit: 0.2, glass: "#e0c8a0", inside: insideTex("#c8a888", false), day: true });
    sA.position.set(-5.7, 0, 0); sA.rotation.y = Math.PI / 2; rua.add(sA);
    const sB = shop({ wall: toonMap(brickTex(tint(0.55), tint(0.92), 0.08, [3, 3])), trim: "#fff6f0", awn: [C1, tint(0.92)], name: NICHO.lojaB.letreiro, signBg: C1, signFg: "#ffffff", lit: 0.9, glass: tint(0.9), inside: insideTex(tint(0.75), true), lights: true, day: true });
    sB.position.set(5.7, 0, 0); sB.rotation.y = -Math.PI / 2; rua.add(sB);
    const cols = ["#8fb0d8", "#e8c89a", "#a8c8a0", "#d8a8a0", "#b8a8d8", "#e8d8a8"];
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
      const h = 6 + ((i * 7 + (s > 0 ? 3 : 0)) % 5) * 1.6, z = -9 - i * 9;
      const b = new THREE.Group();
      b.add(mesh(box(6, h, 8.6), toon(cols[(i + (s > 0 ? 2 : 0)) % cols.length]), V(0, h / 2, 0), { cast: true }));
      b.add(mesh(box(6.3, 0.3, 8.9), toon("#6a5a6a"), V(0, h, 0)));
      for (let r = 0; r < Math.floor(h / 2.4); r++) for (let k = 0; k < 3; k++) {
        const wnd = mesh(plane(1.1, 1.2), glow((i + r + k) % 3 === 0 ? "#cfe6ff" : "#8fb4d8", 0.9), V(3.02, 1.6 + r * 2.4, -2.8 + k * 2.8), { noink: true });
        wnd.rotation.y = Math.PI / 2; b.add(wnd);
      }
      b.position.set(s * 8.7, 0, z); b.rotation.y = s > 0 ? Math.PI : 0; rua.add(b);
    }
    for (const s of [-1, 1]) rua.add(mesh(box(6, 8, 10), toon(s > 0 ? "#b8a8d8" : "#8fb0d8"), V(s * 8.7, 4, 10.5), { cast: true }));
    const lp1 = lamp(); lp1.position.set(-3.5, 0, -5.5); rua.add(lp1);
    const lp2 = lamp(); lp2.position.set(3.5, 0, 6.5); lp2.rotation.y = Math.PI; rua.add(lp2);
    this.shopLB.position.set(4.0, 2.4, 0.5); rua.add(this.shopLB);
    this.shopLA.position.set(-4.0, 2.4, 0); rua.add(this.shopLA);
    for (const [x, z] of [[-4.6, -9], [4.6, -12], [-4.6, 9], [4.6, 8]]) { const tr = tree(0.9); tr.position.set(x, 0.14, z); rua.add(tr); }
    for (const z of [-3.6, 3.6]) { rua.add(mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.5, 12), toon(C1), V(5.2, 0.39, z), { cast: true })); rua.add(mesh(new THREE.SphereGeometry(0.45, 12, 8), toon("#5aa05f"), V(5.2, 0.9, z), { cast: true })); }
    rua.add(mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.9, 12), toon("#7a7a82"), V(-3.6, 0.45, 3.4), { cast: true }));
    // sol e nuvens
    rua.add(mesh(new THREE.SphereGeometry(9, 24, 16), glow("#fff6d8", 2.4), V(30, 70, -190), { noink: true }));
    for (let i = 0; i < 9; i++) {
      const cl = new THREE.Group(), x = -120 + i * 32, y = 40 + (i % 3) * 14, z = -230 - (i % 4) * 20;
      for (let k = 0; k < 4; k++) cl.add(mesh(new THREE.SphereGeometry(7 + (k % 2) * 3, 12, 8), glow("#ffffff", 1.05), V(k * 8 - 12, (k % 2) * 3, 0), { noink: true }));
      cl.position.set(x, y, z); rua.add(cl);
    }
    this.moto = scooter(); rua.add(this.moto);
    this.rider = new Char({ shirt: "#3f6fb5", skin: "#c99067", hat: "cap", hatCol: "#3f6fb5", scale: 0.85 });
    this.moto.add(this.rider.root); this.rider.root.position.set(0, 0.35, -0.05);
    const fLooks = [{ shirt: "#e2a23c", skin: "#f1c7a0", hat: "curly" as const, hair: "#2a201a" }, { shirt: "#3f6fb5", skin: "#8a5a3c", hat: "hair" as const, hair: "#1d1612" }, { shirt: "#7ec08a", skin: "#ffe0bf", hat: "bun" as const, hair: "#5a3b2a" }];
    fLooks.forEach((l, i) => { const c = new Char(l); c.root.position.set(4.6 - (i % 2) * 0.3, 0.14, -2.6 - i * 1.1); c.hold.add(sacola()); this.fregs.push(c); rua.add(c.root); });

    // ================= lojas por dentro (Sônia x 1000, Bia x 3000) =================
    const loja = (ox: number, bia: boolean) => {
      const k = bia ? this.loc.lojaB : this.loc.lojaA;
      const floor = bia ? tileTex(tint(0.92), C2, "#e8d0d8", [6, 5]) : tileTex("#9a8470", "#8a7462", "#5a4a3e", [6, 5]);
      k.add(mesh(plane(12, 10).rotateX(-Math.PI / 2), toonMap(floor), V(ox, 0, 0)));
      const wallM = bia ? toonMap(subwayTex("#e8f6ee", "#c0dcc8", [4, 2])) : toon("#cdbca4");
      k.add(mesh(box(12, 5, 0.3), wallM, V(ox, 2.5, -3.3)));
      const sideM = bia ? toon(tint(0.85)) : toon("#bfae96");
      k.add(mesh(box(0.3, 5, 10), sideM, V(ox - 5.2, 2.5, 1.5)));
      k.add(mesh(box(0.3, 5, 10), sideM, V(ox + 5.2, 2.5, 1.5)));
      k.add(mesh(box(12, 0.3, 10), toon(bia ? "#fffaf6" : "#8a7a68"), V(ox, 5.0, 1.5)));
      if (bia) k.add(mesh(box(12, 1.2, 0.32), toon(C2), V(ox, 0.6, -3.28)));
      else for (let i = 0; i < 5; i++) k.add(mesh(new THREE.CircleGeometry(0.25 + rnd() * 0.3, 14), toon("#b4a48c"), V(ox - 4 + i * 2.1, 1.5 + rnd() * 2.5, -3.14), { noink: true }));
      // balcão: vitrine de vidro à esquerda, tampo liso onde a dona trabalha
      k.add(mesh(box(4.6, 0.78, 0.8), toon(bia ? C2 : "#7a6656"), V(ox - 0.3, 0.39, -1.15), { cast: true }));
      k.add(mesh(box(4.8, 0.08, 0.95), toonMap(woodTex(bia ? "#f4e0c8" : "#8a6a50", [2, 1])), V(ox - 0.3, 0.82, -1.15), { cast: true }));
      const glass = mesh(box(1.9, 0.55, 0.8), new THREE.MeshToonMaterial({ color: bia ? "#e8fbff" : "#cfd8d4", transparent: true, opacity: bia ? 0.22 : 0.35, gradientMap: (toon("#fff") as THREE.MeshToonMaterial).gradientMap }), V(ox - 1.75, 1.135, -1.15), { noink: true });
      k.add(glass);
      k.add(mesh(box(1.94, 0.04, 0.84), toon(bia ? "#ffffff" : "#6a5646"), V(ox - 1.75, 1.43, -1.15), { cast: true }));
      if (bia) { for (let i = 0; i < 3; i++) { const c = prod(0.17, i); c.position.set(ox - 2.4 + i * 0.62, 0.86, -1.15); k.add(c); } }
      else { const c = prod(0.15, 1); c.position.set(ox - 1.75, 0.86, -1.15); k.add(c); }
      // prateleira com potes de bolo
      k.add(mesh(box(3.6, 0.08, 0.4), toon(bia ? "#ffffff" : "#6a5646"), V(ox - 1.2, 2.0, -3.0), { cast: true }));
      const nP = bia ? 9 : 3;
      for (let i = 0; i < nP; i++) { const p = shelfItem(i); p.position.set(ox - 2.8 + i * (bia ? 0.38 : 1.1), 2.04, -3.0); k.add(p); }
      // luminárias
      for (const x of bia ? [-1.6, 0.8] : [-0.3]) {
        k.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.6, 4), toon("#222"), V(ox + x, 4.1, -1.2)));
        k.add(mesh(new THREE.ConeGeometry(0.32, 0.32, 16, 1, true), toon(bia ? C1 : "#5a4a3e"), V(ox + x, 3.2, -1.2)));
        k.add(mesh(new THREE.SphereGeometry(0.11, 10, 8), glow("#ffe9c8", bia ? 3 : 1.4), V(ox + x, 3.06, -1.2), { noink: true }));
      }
      // vitrine de bolos atrás (geladeira) à direita
      k.add(mesh(box(1.4, 2.2, 0.8), toon(bia ? "#ffffff" : "#9a9088"), V(ox + 3.6, 1.1, -2.7), { cast: true }));
      k.add(mesh(plane(1.1, 1.6), glow(bia ? "#eaffff" : "#b8c0b8", bia ? 0.9 : 0.55), V(ox + 3.6, 1.25, -2.29), { noink: true }));
      for (let r = 0; r < 3; r++) for (let i = 0; i < (bia ? 2 : 1); i++) { const c = prod(0.12, r + i); c.position.set(ox + 3.35 + i * 0.5, 0.55 + r * 0.55, -2.4); k.add(c); }
    };
    loja(AX, false);
    loja(BX, true);
    // Sônia: placa desbotada; Bia: cardápio de giz e letreiro neon
    this.loc.lojaA.add(mesh(box(2.2, 0.8, 0.06), toon("#6a5040"), V(AX - 0.6, 3.1, -3.12)));
    this.loc.lojaA.add(mesh(plane(2.0, 0.65), unlit(sign(NICHO.lojaA.placa, 800, 260, "#e0cdb0", "#6a5040", Math.min(150, Math.floor(1150 / NICHO.lojaA.placa.length))), 0.8), V(AX - 0.6, 3.1, -3.08), { noink: true }));
    this.loc.lojaB.add(mesh(box(2.3, 1.42, 0.06), toon("#5a3a2a"), V(BX - 0.7, 2.75, -3.12)));
    this.loc.lojaB.add(mesh(plane(2.2, 1.33), unlit(menuTex, 1.0), V(BX - 0.7, 2.75, -3.08), { noink: true }));
    const neon = canvasTex(1024, 300, (g) => { g.clearRect(0, 0, 1024, 300); g.font = FONT(130, 900); g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = C1; g.shadowBlur = 30; g.fillStyle = tint(0.8); g.fillText(NICHO.lojaB.neon, 512, 150); });
    this.loc.lojaB.add(mesh(plane(2.0, 0.6), new THREE.MeshBasicMaterial({ map: neon, transparent: true, toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6) }), V(BX + 1.9, 3.6, -3.08), { noink: true }));
    // bolo que a Bia confeita + saco de confeiteiro
    this.cakeB = prod(0.2, 0); this.cakeB.position.set(BX - 0.2, 0.86, -1.25); this.loc.lojaB.add(this.cakeB);
    this.pipe = ferramenta();
    // suporte do celular no balcão (os dois têm um)
    for (const [ox, x, g] of [[AX, 1.3, this.loc.lojaA], [BX, 1.6, this.loc.lojaB]] as const) {
      const stand = new THREE.Group();
      stand.add(mesh(box(0.34, 0.05, 0.3), toon("#d9d2c4"), V(0, 0.025, 0), { cast: true }));
      const bk = mesh(box(0.3, 0.32, 0.04), toon("#d9d2c4"), V(0, 0.18, -0.08), { cast: true }); bk.rotation.x = -0.35; stand.add(bk);
      stand.position.set(ox + x, 0.86, -1.05); stand.rotation.y = -0.25; g.add(stand);
    }
    for (let i = 0; i < 3; i++) { const b = mesh(plane(0.3, 0.19), new THREE.MeshBasicMaterial({ map: i === 1 ? BUB.ok : BUB.msg, transparent: true, depthWrite: false, toneMapped: false }), V(0, -50, 0), { noink: true }); this.bubbles.push(b); this.loc.lojaB.add(b); }
    // notebook com o painel
    const lap = new THREE.Group();
    lap.add(mesh(box(0.56, 0.025, 0.38), toon("#c8ccd6"), V(0, 0.0125, 0), { cast: true }));
    const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.18); lid.rotation.x = -0.22;
    lid.add(mesh(box(0.56, 0.36, 0.02), toon("#c8ccd6"), V(0, 0.18, 0), { cast: true }));
    lid.add(mesh(plane(0.52, 0.325), unlit(painelTex, 1.15), V(0, 0.18, 0.011), { noink: true }));
    lap.add(lid); lap.position.set(BX + 0.62, 0.86, -1.25); lap.rotation.y = -0.45; this.loc.lojaB.add(lap);

    // ================= SALA DA PAULA (x 2000), de dia =================
    const sala = this.loc.sala;
    sala.add(mesh(plane(10, 9).rotateX(-Math.PI / 2), toonMap(woodTex("#b07a50", [5, 4])), V(SX, 0, 0)));
    const paper = canvasTex(256, 256, (g) => { g.fillStyle = "#e8d8c0"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#dccab0"; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 14, 256); }, [6, 2]);
    sala.add(mesh(box(10, 4.5, 0.3), toonMap(paper), V(SX, 2.25, -2.9)));
    sala.add(mesh(box(0.3, 4.5, 9), toonMap(paper), V(SX - 4.6, 2.25, 1.5)));
    sala.add(mesh(box(0.3, 4.5, 9), toonMap(paper), V(SX + 4.6, 2.25, 1.5)));
    sala.add(mesh(box(10, 0.3, 9), toon("#f4efe6"), V(SX, 4.5, 1.5)));
    const dayWin = canvasTex(512, 512, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#4f9be8"); gr.addColorStop(1, "#cfe9ff"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
      g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(360, 120, 48, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(60 + i * 100, 80 + (i % 2) * 60, 56, 20, 0, 0, 7); g.fill(); }
      g.fillStyle = "#9fb4cc"; for (let i = 0; i < 7; i++) { const h = 120 + rnd() * 160; g.fillRect(i * 76, 512 - h, 70, h); }
      g.fillStyle = "#e8f2ff"; for (let i = 0; i < 26; i++) g.fillRect(rnd() * 512, 330 + rnd() * 170, 10, 13);
    });
    sala.add(mesh(box(2.4, 2.0, 0.2), toon("#ffffff"), V(SX + 1.0, 2.5, -2.72)));
    sala.add(mesh(plane(2.1, 1.7), unlit(dayWin, 1.15), V(SX + 1.0, 2.5, -2.6), { noink: true }));
    sala.add(mesh(box(0.08, 1.7, 0.06), toon("#ffffff"), V(SX + 1.0, 2.5, -2.58)));
    for (const x of [-0.25, 2.25]) sala.add(mesh(box(0.5, 2.6, 0.12), toon("#5aa0a0"), V(SX + x, 2.45, -2.55), { cast: true }));
    const sof = toon("#5a7ac8");
    sala.add(mesh(box(2.8, 0.36, 0.95), sof, V(SX, 0.18, -1.55), { cast: true }));
    sala.add(mesh(box(2.6, 0.14, 0.85), toon("#6a8ad8"), V(SX, 0.42, -1.5), { cast: true }));
    sala.add(mesh(box(2.8, 0.75, 0.3), sof, V(SX, 0.75, -2.05), { cast: true }));
    for (const s of [-1, 1]) sala.add(mesh(box(0.3, 0.62, 0.95), sof, V(SX + s * 1.4, 0.31, -1.55), { cast: true }));
    sala.add(mesh(box(0.5, 0.4, 0.15), toon("#f2c14e"), V(SX - 0.95, 0.7, -1.85), { cast: true }));
    sala.add(mesh(new THREE.CircleGeometry(1.6, 32).rotateX(-Math.PI / 2), toon("#e8b04a"), V(SX, 0.01, -0.2)));
    sala.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 20), toon("#7a5a3a"), V(SX + 0.2, 0.42, -0.1), { cast: true }));
    sala.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.4, 8), toon("#7a5a3a"), V(SX + 0.2, 0.2, -0.1)));
    sala.add(mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.45, 12), toon("#c8643a"), V(SX + 2.0, 0.22, -2.2), { cast: true }));
    sala.add(mesh(new THREE.SphereGeometry(0.5, 12, 8), toon("#3f8f45"), V(SX + 2.0, 0.85, -2.2), { cast: true }));
    sala.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), toon("#2a2730"), V(SX - 1.85, 0.75, -2.1), { cast: true }));
    sala.add(mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.4, 16, 1, true), toon("#fff3dc"), V(SX - 1.85, 1.6, -2.1)));
    this.lampL.position.set(SX - 1.7, 1.55, -1.7); sala.add(this.lampL);
    sala.add(mesh(box(0.5, 0.6, 1.6), toon("#7a5a3a"), V(SX - 4.2, 0.3, 0.2), { cast: true }));
    sala.add(mesh(box(0.08, 0.75, 1.25), toon("#16161c"), V(SX - 4.05, 1.0, 0.2), { cast: true }));
    this.tv = new THREE.MeshBasicMaterial({ color: new THREE.Color("#2a2f3a"), toneMapped: false });
    const tvs = mesh(plane(1.1, 0.62), this.tv, V(SX - 4.0, 1.0, 0.2), { noink: true }); tvs.rotation.y = Math.PI / 2; sala.add(tvs);
    this.tvL.position.set(SX - 3.4, 1.0, 0.2); sala.add(this.tvL);
    this.paulaScreen = new THREE.MeshBasicMaterial({ map: CHAT_A[0], toneMapped: false, color: new THREE.Color(1.25, 1.25, 1.25) });
    this.paulaPhone = handPhone(this.paulaScreen);
    this.soniaPhone = handPhone(new THREE.MeshBasicMaterial({ map: aiTex("bot", "smile", 0, 0), toneMapped: false }));

    // ================= elenco =================
    this.sonia = new Char({ shirt: "#b5654a", skin: "#f1c7a0", hat: "bun", hair: "#8e8a88", apron: "#e8dcc4", scale: 1.02, ...(NICHO.looks?.sonia ?? {}) });
    this.bia = new Char({ shirt: C1, skin: "#c99067", hat: "rabo", hair: "#24160f", apron: "#ffffff", scale: 0.97, ...(NICHO.looks?.bia ?? {}) });
    this.paula = new Char({ shirt: "#4f8fd8", skin: "#e9b98e", hat: "curly", hair: "#3a2418", scale: 0.95, ...(NICHO.looks?.paula ?? {}) });
    this.paula.hold.add(this.paulaPhone); this.paulaPhone.position.set(0, -0.05, 0.03);
    this.sonia.hold.add(this.soniaPhone); this.soniaPhone.position.set(0, -0.05, 0.03);
    this.bia.hold.add(this.pipe);
    R.add(this.sonia.root, this.bia.root, this.paula.root, this.ia.root, this.robo.root);
  }

  /** pose de tudo no quadro f */
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, sc = sceneAt(f), id = sc.id;
    const c = camAt(f);
    cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const loc = sc.fundo as Loc;
    for (const [k, g] of Object.entries(this.loc)) g.visible = k === loc;
    const [top, hor] = SKY[loc];
    (skyMat.uniforms.top.value as THREE.Color).set(top); (skyMat.uniforms.hor.value as THREE.Color).set(hor);
    this.sky.position.copy(cam.position);
    const L = {
      rua: { hs: "#d8ecff", hg: "#8a7a6a", hi: 1.3, kc: "#fff1d6", ki: 2.6, kd: V(-0.55, 0.8, 0.45), ri: 0.6, fog: "#cfe2f6", fn: 40, ff: 190 },
      lojaA: { hs: "#e8dcc0", hg: "#5a4a3a", hi: 0.85, kc: "#ffe2b0", ki: 1.5, kd: V(-0.5, 0.85, 0.5), ri: 0.35, fog: "#6a5a4a", fn: 12, ff: 40 },
      sala: { hs: "#eef4ff", hg: "#8a7a6a", hi: 1.15, kc: "#fff3e0", ki: 2.1, kd: V(-0.6, 0.7, 0.45), ri: 0.6, fog: "#e8e0d8", fn: 14, ff: 45 },
      lojaB: { hs: tint(0.93), hg: mix(C1, "#a0a0a0", 0.6), hi: 1.35, kc: "#fff4ea", ki: 2.4, kd: V(-0.45, 0.85, 0.5), ri: 0.6, fog: tint(0.88), fn: 14, ff: 50 },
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

    const blink = (i: number) => { const k = (Math.round(f) + i * 37) % 83; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };
    const back = (x: number) => { const u = clamp01(x), c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
    const gest = (t0: number, d = 0.32, t1?: number) => {
      const on = t < t0 - 0.14 ? 0 : t < t0 ? -0.22 * sm((t - (t0 - 0.14)) / 0.14) : back((t - t0) / d);
      return t1 === undefined ? on : on * (1 - sm((t - t1) / 0.35));
    };
    const So = this.sonia, Bi = this.bia, P = this.paula, A = this.ia, Rb = this.robo;
    So.root.visible = loc === "rua" || loc === "lojaA";
    Bi.root.visible = loc === "rua" || loc === "lojaB";
    P.root.visible = loc === "sala" || loc === "lojaA";
    A.root.visible = loc === "lojaB" || (loc === "sala" && id === 5);
    Rb.root.visible = loc === "lojaA" || (loc === "sala" && id === 2);
    this.soniaPhone.visible = loc === "rua" && id === 7;
    this.pipe.visible = loc === "lojaB" && id === 4;
    const mS = mouthOf("sonia", f), mB = mouthOf("bia", f), mP = mouthOf("paula", f), mA = mouthOf("ia", f), mR = mouthOf("robo", f);
    const faceTo = (o: THREE.Object3D, x: number, z: number) => Math.atan2(x - o.position.x, z - o.position.z);

    if (loc === "rua") {
      So.root.position.set(-3.9, 0.14, 0.3); So.root.rotation.y = Math.PI / 2;
      Bi.root.position.set(3.9, 0.14, -0.3); Bi.root.rotation.y = -Math.PI / 2;
      if (id === 1) {
        const chest = gest(W("l02", 1) - 0.05, 0.3, W("l02", 6));
        const open = gest(W("l02", 6) - 0.05, 0.3, E("l02") - 0.1);
        So.pose({ t, face: speaking("sonia", f) ? "grin" : "proud", mouth: mS, blink: blink(1),
          fwdR: chest * 1.1 + open * 0.4, elbowR: 0.25 + chest * 1.7, armR: 0.18 + open * 1.1,
          fwdL: 0.3 + open * 0.4, elbowL: 0.5, armL: 0.18 + open * 1.1, lean: 0.06 + open * 0.05, nod: -0.05, tilt: open * 0.1 });
        const chestB = gest(W("l03", 2) - 0.08, 0.3, W("l03", 8));
        const th = gest(W("l03", 8) - 0.05, 0.3);
        Bi.pose({ t, face: speaking("bia", f) ? "happy" : "smile", mouth: mB, blink: blink(2),
          fwdR: chestB * 1.1 + th * 1.2, elbowR: 0.25 + chestB * 1.7 + th * 1.5 * (1 - chestB), armR: 0.2 + th * 0.3, thumb: th > 0.3,
          armL: 0.25, elbowL: 0.6, tilt: th * 0.06 });
        const u = (t - 1.3) / 4.2;
        this.moto.visible = u > 0 && u < 1; this.moto.position.set(1.5, 0, lerp(26, -40, u)); this.moto.rotation.y = Math.PI;
      } else {
        // cena 7: Sônia mostra o celular, Bia joinha; clientes saem da Bia com caixa de bolo
        const up = gest(W("l17", 2) - 0.06, 0.3, E("l17"));
        const shake = t > W("l17", 3) && t < E("l17") ? Math.sin(t * 22) * 0.12 : 0;
        So.pose({ t, face: t > S("l19") ? "worried" : speaking("sonia", f) ? "angry" : "confused", mouth: mS, blink: blink(1),
          fwdR: 0.5 + up * 0.9, elbowR: 1.4 - up * 0.6, armR: 0.1 + shake, armL: 0.2, elbowL: 0.6, fwdL: 0.3, nod: t > S("l19") ? 0.15 : 0, hop: Math.abs(shake) * 0.15 });
        const chestB = gest(W("l18", 6) - 0.06, 0.3, W("l18", 11));
        const th = gest(W("l18", 11) - 0.05, 0.3);
        const open = gest(W("l18", 1) - 0.05, 0.3, W("l18", 5));
        Bi.pose({ t, face: speaking("bia", f) ? "happy" : "smile", mouth: mB, blink: blink(2),
          fwdR: chestB * 1.1 + th * 1.2 + open * 0.4, elbowR: 0.25 + chestB * 1.7 + th * 1.5 * (1 - chestB), armR: 0.2 + th * 0.3 + open * 0.9, thumb: th > 0.3,
          armL: 0.25 + open * 0.9, elbowL: 0.6, fwdL: open * 0.4, tilt: th * 0.06 });
        this.moto.visible = false;
      }
      this.rider.pose({ t, sit: 1, fwdL: 1.2, fwdR: 1.2, elbowL: 0.4, elbowR: 0.4, face: "happy", blink: blink(9) });
      this.fregs.forEach((q, i) => {
        q.root.visible = id === 7;
        q.root.rotation.y = -Math.PI / 2 + 0.6 - i * 0.3;
        q.pose({ t: t + i, face: "happy", blink: blink(i + 4), fwdR: 0.9, elbowR: 1.2, hop: Math.max(0, Math.sin(t * 5 + i * 2)) * 0.03 });
      });
    }

    if (loc === "sala") {
      // Paula no sofá com o celular; no 2 aparece o robô pronto, no 5 a IA da KAIROS
      P.root.position.set(SX, 0.18, -1.55); P.root.rotation.y = 0.3;
      const ask = id === 2 ? "l04" : "l12";
      const typing = t < W(ask, 7) + 0.4;
      const tap = typing ? Math.abs(Math.sin(t * 16)) : 0;
      const cheer = id === 5 ? gest(W("l14", 3) - 0.08, 0.3, E("l14") - 0.1) : gest(W("l05", 2) - 0.05, 0.3, W("l06", 2));
      const surpr = id === 5 && t >= S("l14") && t < W("l14", 3) - 0.1;
      let face: Face = speaking("paula", f) ? "happy" : "smile";
      if (id === 2 && t >= S("l05")) face = cheer > 0.3 ? "laugh" : "happy";
      if (id === 5) face = cheer > 0.3 ? "laugh" : surpr ? "shock" : t >= E("l14") ? "happy" : face;
      const cfr = 1.0 * (1 - cheer) + cheer * 0.6, cer = 1.05 * (1 - cheer) + cheer * 0.4;
      this.paulaPhone.rotation.set(Math.PI + 0.3 + cfr + cer, 0, Math.PI);
      P.pose({ t, sit: 1, face, mouth: mP, blink: blink(3),
        fwdR: cfr, elbowR: cer, armR: 0.12 * (1 - cheer) + cheer * 2.4,
        fwdL: typing ? 0.95 + tap * 0.08 : 0.4 * (1 - cheer), elbowL: typing ? 1.15 : 0.9 * (1 - cheer) + cheer * 0.4,
        armL: typing ? -0.3 : 0.2 + cheer * 2.4,
        nod: typing ? 0.22 : 0.05, yaw: !typing && !cheer ? 0.35 : 0,
        hop: cheer * Math.abs(Math.sin(t * 9)) * 0.06, lean: 0.05 });
      this.paulaPhone.visible = true;
      if (id === 2) {
        this.paulaScreen.map = t >= W("l05", 0) ? CHAT_A[1] : CHAT_A[0];
        const appear = sm((t - (S("l05") - 0.25)) / 0.35);
        Rb.root.position.set(SX + 1.05, 1.25, -1.05); Rb.root.rotation.y = faceTo(Rb.root, SX, -1.55) * 0.6 - 0.25;
        Rb.root.scale.setScalar(Math.max(0.001, appear));
        Rb.pose({ t, on: appear, expr: t > S("l06") ? "wink" : "smile", mouth: mR, blink: blink(6), bob: 1, wave: gest(W("l05", 0) - 0.08, 0.3, W("l05", 2)) });
      } else {
        this.paulaScreen.map = CHAT_B[t >= W("l15", 0) ? 3 : t >= W("l14", 3) ? 2 : t >= W("l13", 0) ? 1 : 0];
        const appear = sm((t - (W("l12", 2) + 0.4)) / 0.35);
        A.root.position.set(SX + 1.05, 1.25, -1.05); A.root.rotation.y = faceTo(A.root, SX, -1.55) * 0.6 - 0.25;
        A.root.scale.setScalar(Math.max(0.001, appear));
        A.pose({ t, on: appear, expr: t > E("l15") - 0.3 ? "wink" : "smile", mouth: mA, blink: blink(6), bob: 1, wave: gest(W("l13", 7) - 0.08, 0.3, W("l13", 10)) + gest(W("l15", 0) - 0.08, 0.3, W("l15", 1)) });
      }
    }

    if (loc === "lojaA") {
      // ---------- LOJA DA SÔNIA: Paula foi buscar o bolo que o robô "confirmou"
      So.root.position.set(AX - 0.2, 0, -1.95); So.root.rotation.y = 0.35;
      Rb.root.position.set(AX + 1.3, 1.1, -1.08); Rb.root.rotation.y = -0.25; Rb.root.scale.setScalar(0.55);
      Rb.pose({ t, on: 1, expr: "smile", mouth: 0, blink: blink(6), bob: 0.3 });
      const leave = sm((t - (S("l09") + 0.25)) / 0.5);
      const walkU = clamp01((t - (S("l09") + 0.25)) / 2.4);
      P.root.position.set(AX + 1.35 + walkU * 3.6, 0, -0.35 + walkU * 0.6);
      P.root.rotation.y = lerp(faceTo(P.root, AX - 0.2, -1.95), Math.PI / 2, leave);
      const show = gest(W("l08", 1) - 0.05, 0.3, E("l08") - 0.05);
      P.pose({ t, walk: walkU > 0 && walkU < 1 ? t * 1.6 : undefined, face: t >= S("l09") ? "worried" : t >= S("l08") ? "angry" : "confused", mouth: mP, blink: blink(3),
        fwdR: 0.6 + show * 0.85, elbowR: 1.2 - show * 1.0, armR: 0.1, armL: 0.2, elbowL: 0.5, fwdL: 0.2, nod: t >= S("l09") ? 0.2 : 0 });
      this.paulaPhone.rotation.set(Math.PI + 0.3 + 0.6 + show * 0.85 + 1.2 - show * 1.0, 0, Math.PI);
      this.paulaPhone.visible = true;
      this.paulaScreen.map = CHAT_A[1];
      const cross = id === 3 ? sm((t - (W("l07", 2) - 0.1)) / 0.25) : 0;
      const shake = t > W("l07", 4) && t < W("l07", 8) + 0.2 ? Math.sin(t * 15) * 0.28 : 0;
      const shrug = gest(W("l09", 3) - 0.05, 0.35);
      So.pose({ t, face: t < W("l07", 2) ? "confused" : t < S("l09") ? "angry" : "neutral", mouth: mS, blink: blink(1),
        fwdL: 1.25 * cross * (1 - shrug), elbowL: 2.0 * cross * (1 - shrug) + 0.3, armL: -0.25 * cross + shrug * 0.9 + 0.15,
        fwdR: 1.25 * cross * (1 - shrug), elbowR: 2.0 * cross * (1 - shrug) + 0.3, armR: -0.25 * cross + shrug * 0.9 + 0.15,
        yaw: shake + (t >= S("l09") ? 0.4 : 0), tilt: t < W("l07", 2) ? 0.12 : shrug * 0.15, lean: 0.04 });
    }

    if (loc === "lojaB") {
      // ---------- LOJA DA BIA
      Bi.root.position.set(BX - 0.2, 0, -1.95); Bi.root.rotation.y = 0;
      A.root.position.set(BX + 1.6, 1.1, -1.08); A.root.rotation.y = -0.25; A.root.scale.setScalar(0.62);
      const on = id === 6 ? 1 : sm((t - (W("l10", 13) - 0.05)) / 0.12);
      A.pose({ t, on, expr: id === 6 ? "happy" : "smile", mouth: 0, blink: blink(6), wave: id === 4 ? gest(W("l11", 8) - 0.05, 0.3) : 0, bob: 0.4 });
      this.bubbles.forEach((b, i) => {
        const t0 = W("l10", 13) - 0.05 + i * 0.45, k = t - t0;
        if (id !== 4 || k < 0 || k > 2.6) { b.visible = false; return; }
        b.visible = true; b.scale.setScalar(Math.max(0.01, (k < 0.18 ? back(k / 0.18) : 1) * (1 - sm((k - 2.2) / 0.4))));
        b.position.set(BX + 1.6 + (i - 1) * 0.3, 1.55 + k * 0.08 + i * 0.12, -1.0); b.lookAt(cam.position);
      });
      if (id === 4) {
        const pt = gest(W("l11", 0) - 0.05, 0.3, W("l11", 2));
        const chest = gest(W("l11", 7) - 0.05, 0.3);
        const circ = t * 6;
        const work = (1 - pt) * (1 - chest);
        Bi.pose({ t, face: speaking("bia", f) ? "happy" : "smile", mouth: mB, blink: blink(2),
          fwdR: work * (0.95 + Math.sin(circ) * 0.06) + pt * 1.35 + chest * 1.1, elbowR: work * 0.9 + pt * 0.1 + chest * 1.7, armR: work * (0.05 + Math.cos(circ) * 0.06) + pt * 0.75,
          fwdL: 0.9 * work + 0.2, elbowL: 0.9 * work + 0.4, armL: 0.05,
          lean: -0.06 * work, nod: 0.12 * work, yaw: pt * 0.55 });
        this.pipe.position.set(0, -0.02, 0.02); this.pipe.rotation.set(0.6, 0, 0);
      } else {
        // cena 6: o painel no notebook
        const pt = gest(W("l16", 1) - 0.05, 0.3, W("l16", 6));
        const tapA = gest(W("l16", 8) - 0.05, 0.2, W("l16", 9)), tapB = gest(W("l16", 10) - 0.05, 0.2);
        const tp = Math.max(tapA, tapB);
        Bi.pose({ t, face: speaking("bia", f) ? "happy" : "smile", mouth: mB, blink: blink(2),
          fwdR: 0.9 + pt * 0.35 + tp * 0.25, elbowR: 0.6 - pt * 0.4 - tp * 0.2, armR: 0.35 + pt * 0.3,
          fwdL: 0.3, elbowL: 0.6, armL: 0.2, yaw: t < W("l16", 6) ? 0.55 : 0.25, nod: 0.12 });
      }
    }
    return focus;
  }
}

// ------------------------------------------------------------------ câmera
type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number; blur: number };
type Key = { t: number; cut?: boolean; pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number; blur?: number };
type O = { cut?: boolean; roll?: number; blur?: number };
const K = (t: number, pos: [number, number, number], look: [number, number, number], fov: number, o: O = {}): Key => ({ t, pos, look, fov, ...o });
const bx = (p: [number, number, number], ox: number): [number, number, number] => [p[0] + ox, p[1], p[2]];
const KA = (t: number, pos: [number, number, number], look: [number, number, number], fov: number, o: O = {}) => K(t, bx(pos, AX), bx(look, AX), fov, o);
const KS = (t: number, pos: [number, number, number], look: [number, number, number], fov: number, o: O = {}) => K(t, bx(pos, SX), bx(look, SX), fov, o);
const KB = (t: number, pos: [number, number, number], look: [number, number, number], fov: number, o: O = {}) => K(t, bx(pos, BX), bx(look, BX), fov, o);
export const KEYS: Key[] = [
  // 1 · rua — aberto de cima, desce; placa da Sônia, depois a da Bia
  K(0, [1.5, 9.5, 21], [0, 3.2, -12], 42, { blur: 0 }),
  K(W("l01", 1) - 0.4, [0.9, 5.2, 14], [0, 2.6, -6], 40, { blur: 0 }),
  K(W("l01", 1) + 0.45, [2.6, 1.9, 6.8], [-5.6, 3.3, 0.2], 46, { blur: 3 }),
  K(W("l01", 4) - 0.25, [2.3, 1.8, 6.0], [-5.6, 3.2, 0.4], 43, { blur: 3 }),
  K(W("l01", 6) + 0.2, [-2.6, 1.9, 6.8], [5.6, 3.3, -0.2], 46, { blur: 3 }),
  K(W("l01", 8), [-2.4, 1.85, 6.2], [5.6, 3.2, -0.2], 43, { blur: 3 }),
  K(S("l02") - 0.02, [0.2, 2.4, 9.5], [0, 1.6, -0.5], 42, { blur: 2 }),
  K(S("l02"), [5.4, 1.72, 0.15], [-3.9, 1.5, 0.3], 30, { cut: true, blur: 12 }),
  K(E("l02") - 0.02, [5.38, 1.71, 0.14], [-3.9, 1.55, 0.3], 25, { blur: 13 }),
  K(S("l03"), [-5.4, 1.75, -0.15], [3.9, 1.45, -0.3], 30, { cut: true, blur: 12 }),
  K(CENAS[0].b / FPS - 0.02, [-5.38, 1.74, -0.14], [3.9, 1.48, -0.3], 25, { blur: 13 }),
  // 2 · sala da Paula: pergunta, o robô pronto responde "tem sim"
  KS(S("l04"), [0.85, 1.4, 2.7], [0, 0.95, -1.6], 38, { cut: true, blur: 8 }),
  KS(E("l04") - 0.02, [0.65, 1.32, 2.05], [0, 1.0, -1.6], 33, { blur: 9 }),
  KS(S("l05"), [-1.25, 1.6, -1.65], [1.05, 1.27, -1.05], 32, { cut: true, blur: 13 }),
  KS(E("l05") - 0.02, [-1.15, 1.57, -1.6], [1.05, 1.28, -1.05], 27, { blur: 14 }),
  KS(S("l06"), [1.75, 1.4, -0.25], [0, 1.12, -1.55], 32, { cut: true, blur: 13 }),
  KS(W("l06", 7) - 0.1, [1.65, 1.38, -0.4], [0, 1.15, -1.55], 29, { blur: 13 }),
  KS(W("l06", 7), [0.25, 1.9, 3.6], [0.5, 1.0, -1.4], 40, { cut: true, roll: 0.05, blur: 6 }),
  KS(CENAS[1].b / FPS - 0.02, [0.3, 1.8, 3.1], [0.5, 1.02, -1.4], 36, { roll: 0.07, blur: 7 }),
  // 3 · loja da Sônia: "a gente não faz isso não"
  KA(S("l07"), [0.2, 1.6, 1.05], [-0.2, 1.45, -1.95], 33, { cut: true, blur: 10 }),
  KA(E("l07") - 0.02, [0.15, 1.6, 0.75], [-0.2, 1.5, -1.95], 29, { blur: 11 }),
  KA(S("l08"), [-0.4, 1.6, -1.25], [1.35, 1.35, -0.35], 32, { cut: true, roll: -0.03, blur: 11 }),
  KA(E("l08") - 0.02, [-0.3, 1.58, -1.15], [1.35, 1.38, -0.35], 27, { roll: -0.04, blur: 12 }),
  KA(S("l09"), [0.4, 2.3, 4.6], [1.2, 1.1, -0.8], 44, { cut: true, blur: 4 }),
  KA(CENAS[2].b / FPS - 0.02, [1.6, 2.1, 4.2], [3.4, 1.0, -0.2], 42, { blur: 4 }),
  // 4 · loja da Bia: cardápio de verdade, a IA acende
  KB(S("l10"), [1.9, 2.3, 5.1], [0.2, 1.4, -2.0], 44, { cut: true, blur: 3 }),
  KB(W("l10", 9) - 0.2, [1.0, 2.1, 3.6], [-0.4, 1.8, -2.4], 40, { blur: 3 }),
  KB(W("l10", 11) + 0.1, [-0.3, 2.5, 0.6], [-0.7, 2.7, -3.1], 36, { blur: 8 }),
  KB(W("l10", 13) - 0.15, [-0.2, 2.45, 0.4], [-0.7, 2.7, -3.1], 33, { blur: 8 }),
  KB(W("l10", 13) + 0.35, [1.9, 1.4, 0.3], [1.6, 1.15, -1.08], 33, { blur: 12 }),
  KB(E("l10") - 0.02, [1.88, 1.38, 0.15], [1.6, 1.15, -1.08], 29, { blur: 13 }),
  KB(S("l11"), [-1.35, 1.3, 1.25], [-0.3, 1.5, -1.95], 34, { cut: true, blur: 10 }),
  KB(W("l11", 2) - 0.2, [-1.25, 1.32, 0.95], [-0.3, 1.52, -1.95], 31, { blur: 11 }),
  KB(W("l11", 2) + 0.5, [0.55, 1.6, 3.4], [0.5, 1.25, -1.5], 44, { blur: 6 }),
  KB(CENAS[3].b / FPS - 0.02, [0.55, 1.55, 3.0], [0.5, 1.25, -1.5], 41, { blur: 7 }),
  // 5 · Paula conversa com a IA da KAIROS
  KS(S("l12"), [-0.65, 1.3, 1.85], [0.3, 1.05, -1.4], 38, { cut: true, blur: 8 }),
  KS(E("l12") - 0.02, [-0.55, 1.28, 1.5], [0.35, 1.05, -1.4], 34, { blur: 9 }),
  KS(S("l13"), [-1.25, 1.6, -1.65], [1.05, 1.27, -1.05], 32, { cut: true, blur: 13 }),
  KS(E("l13") - 0.02, [-1.15, 1.57, -1.6], [1.05, 1.28, -1.05], 27, { blur: 14 }),
  KS(S("l14"), [-0.55, 1.38, 0.95], [0.05, 1.1, -1.55], 32, { cut: true, blur: 12 }),
  KS(E("l14") - 0.02, [-0.45, 1.36, 0.65], [0.05, 1.12, -1.55], 28, { blur: 13 }),
  KS(S("l15"), [0.5, 1.35, 3.1], [0.5, 1.1, -1.3], 40, { cut: true, blur: 7 }),
  KS(CENAS[4].b / FPS - 0.02, [0.5, 1.32, 2.7], [0.5, 1.12, -1.3], 37, { blur: 8 }),
  // 6 · o painel no notebook da Bia
  KB(S("l16"), [1.7, 1.5, 1.0], [0.25, 1.2, -1.5], 38, { cut: true, blur: 6 }),
  KB(W("l16", 5) - 0.1, [1.5, 1.45, 0.7], [0.3, 1.15, -1.5], 35, { blur: 7 }),
  KB(W("l16", 5) + 0.45, [0.98, 1.16, -0.72], [0.58, 1.02, -1.32], 30, { blur: 12 }),
  KB(CENAS[5].b / FPS - 0.02, [0.92, 1.13, -0.8], [0.58, 1.02, -1.32], 27, { blur: 13 }),
  // 7 · rua de novo
  K(S("l17"), [5.4, 1.72, 0.15], [-3.9, 1.6, 0.3], 30, { cut: true, blur: 12 }),
  K(E("l17") - 0.02, [5.38, 1.71, 0.14], [-3.9, 1.62, 0.3], 25, { blur: 13 }),
  K(S("l18"), [-5.35, 1.85, 1.2], [4.4, 1.6, -1.3], 34, { cut: true, blur: 8 }),
  K(E("l18") - 0.02, [-5.3, 1.84, 1.15], [4.4, 1.6, -1.3], 29, { blur: 9 }),
  K(S("l19"), [0.6, 1.0, 6.5], [0, 2.0, -4], 46, { cut: true, blur: 2 }),
  K(W("l19", 5) - 0.2, [0.6, 4.8, 13], [0, 2.6, -6], 44, { blur: 0 }),
  K(W("l19", 8) + 0.4, [-1.6, 3.0, 5.2], [5.6, 3.2, -0.5], 40, { blur: 2 }),
  K(TOTAL / FPS, [-1.4, 3.0, 4.3], [5.6, 3.25, -0.5], 36, { blur: 2 }),
];
/** câmera no quadro f: entre chaves desliza (smootherstep + um pouco linear); chave com cut = corte seco */
export const camAt = (f: number): Cam => {
  const t = f / FPS;
  let i = 0;
  while (i < KEYS.length - 1 && t >= KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  let u = b.t > a.t ? clamp01((t - a.t) / (b.t - a.t)) : 0;
  if (b.cut) u = 0;
  const w = b.cut ? 0 : 0.8 * sm(u) + 0.2 * u;
  const L3 = (x: [number, number, number], y: [number, number, number]) => V(lerp(x[0], y[0], w), lerp(x[1], y[1], w), lerp(x[2], y[2], w));
  const hits = [W("l07", 4), W("l08", 2), W("l14", 3)];
  const kick = hits.reduce((acc, k) => { const d = t - k; return d >= 0 && d < 0.23 ? acc + (1 - d / 0.23) * 0.02 * (Math.round(d * FPS) % 2 ? 1 : -1) : acc; }, 0);
  const pos = L3(a.pos, b.pos); pos.y += kick;
  return { pos, look: L3(a.look, b.look), fov: lerp(a.fov, b.fov, w), roll: lerp(a.roll ?? 0, b.roll ?? 0, w), blur: lerp(a.blur ?? 8, b.blur ?? 8, w) };
};
