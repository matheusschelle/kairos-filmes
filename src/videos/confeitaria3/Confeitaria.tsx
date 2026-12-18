// Filme 3D "Doces da Sônia x Confeitaria da Bia" — IA pronta x IA sob medida — KAIROS DIGITAL (1080x1920, 30 fps).
// Camadas: abertura de feed (polegar rolando) → mundo 3D (mesma cadeia da Torre de Pisa: contorno → lente → bloom →
// tone map NEUTRAL → cor) → flash nas trocas de lugar → legenda palavra a palavra → selo KAIROS → cartão final.
// O som NÃO sai daqui: é montado por mix.py (voz.json + sfx_eventos.json + música) e juntado no fim.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Img, Sequence, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { loadFont as loadMichroma } from "@remotion/google-fonts/Michroma";
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";
import { InkPass, noInkFallback } from "../pisa/ink";
import { LensBlur } from "../pisa/lensblur";
import { GradeEffect, GRADES, gradeFor } from "../pisa/grade";
import { ConfeitariaWorld, FLASHES, sceneAt, camAt } from "./scene";
import { INTRO, LINHAS, STORY_END, TOTAL, FIM } from "./timeline";

export const CONFEITARIA3_FRAMES = TOTAL;
const { fontFamily: michroma } = loadMichroma();
const { fontFamily: mont } = loadMont("normal", { weights: ["800", "900"] });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const AZUL = "#4f7cff", ROSA = "#e44fd8";
const COR: Record<string, string> = { sonia: "#ffb08a", bia: "#ff8ac0", paula: "#c7a5ff", robo: "#c8ccd6", ia: "#5fd4ff", narrador: "#ffd84a" };
const NOME: Record<string, string> = { sonia: "SÔNIA", bia: "BIA", paula: "PAULA", robo: "ROBÔ PRONTO", ia: "IA KAIROS" };

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3();

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new ConfeitariaWorld(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.golden, 1),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const gl = useThree((st) => st.gl);
  const size = useThree((st) => st.size);
  const nopost = (getInputProps() as { nopost?: boolean }).nopost;
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(fx.ink);
    c.addPass(new EffectPass(camera, fx.lens.pre));
    c.addPass(new EffectPass(camera, fx.lens.main));
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    return c;
  }, [gl, scene, camera, fx]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useEffect(() => () => { composer.removeAllPasses(); }, [composer]);
  useFrame((_, dt) => { if (nopost) gl.render(scene, camera); else composer.render(dt); }, 1);
  const cam = camera as THREE.PerspectiveCamera;
  const fp = world.update(f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, fp.clone().sub(cam.position).dot(fwd));
  const c = camAt(f);
  fx.lens.cInf = c.blur;
  const fundo = sceneAt(f).fundo;
  gradeFor(fx.grade, fundo === "lojaA" ? "golden" : "day");
  return <primitive object={world.root} dispose={null} />;
};

// ------------------------------------------------------------------ abertura: feed genérico rolando
const scrollAt = (f: number) => {
  // 0 → 1 (primeiro arraste), 1 → 2 (segundo) com um quique pequeno no fim
  const e = (x: number) => 1 - (1 - x) ** 3;
  if (f < 7) return 0;
  if (f < 14) return e((f - 7) / 7);
  if (f < 18) return 1;
  if (f < 26) return 1 + e((f - 18) / 8) * 1.035;
  if (f < 32) return 2.035 - 0.035 * Math.sin(((f - 26) / 6) * Math.PI / 2);
  return 2;
};
const Icons: React.FC<{ likes: string }> = ({ likes }) => (
  <div style={{ position: "absolute", right: 34, bottom: 420, display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
    <svg width="92" height="84" viewBox="0 0 24 22"><path d="M12 21s-9-6.2-9-12.2C3 5 5.6 3 8.2 3c1.7 0 3 .9 3.8 2.2C12.8 3.9 14.1 3 15.8 3 18.4 3 21 5 21 8.8 21 14.8 12 21 12 21z" fill="#fff" /></svg>
    <div style={{ fontFamily: mont, fontWeight: 800, fontSize: 30, color: "#fff", marginTop: -36 }}>{likes}</div>
    <svg width="84" height="84" viewBox="0 0 24 24"><path d="M12 3C7 3 3 6.6 3 11c0 2.2 1 4.2 2.7 5.6L5 21l4.2-2.2c.9.2 1.8.3 2.8.3 5 0 9-3.6 9-8S17 3 12 3z" fill="#fff" /></svg>
    <svg width="84" height="84" viewBox="0 0 24 24"><path d="M3 11l18-8-6 18-3-7-9-3z" fill="#fff" /></svg>
    <div style={{ width: 70, height: 70, borderRadius: 14, border: "6px solid #fff" }} />
  </div>
);
const FakeReel: React.FC<{ a: string; b: string; c: string; shapes: "praia" | "comida"; likes: string }> = ({ a, b, c, shapes, likes }) => (
  <AbsoluteFill style={{ background: `linear-gradient(160deg, ${a}, ${b})`, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: -80, filter: "blur(38px)" }}>
      {shapes === "praia" ? (<>
        <div style={{ position: "absolute", left: 120, top: 300, width: 520, height: 520, borderRadius: "50%", background: "#ffd36b" }} />
        <div style={{ position: "absolute", left: -100, top: 1150, width: 1400, height: 900, background: c }} />
        <div style={{ position: "absolute", left: 500, top: 900, width: 260, height: 600, borderRadius: 130, background: "#3a2a5a" }} />
      </>) : (<>
        <div style={{ position: "absolute", left: 180, top: 520, width: 820, height: 820, borderRadius: "50%", background: c }} />
        <div style={{ position: "absolute", left: 330, top: 660, width: 520, height: 520, borderRadius: "50%", background: "#ffe6b0" }} />
        <div style={{ position: "absolute", left: 60, top: 160, width: 300, height: 300, borderRadius: 60, background: "#2f9a5f" }} />
      </>)}
    </div>
    <Icons likes={likes} />
    <div style={{ position: "absolute", left: 40, bottom: 300, display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ width: 84, height: 84, borderRadius: "50%", background: "rgba(255,255,255,.85)" }} />
      <div style={{ width: 260, height: 30, borderRadius: 15, background: "rgba(255,255,255,.85)" }} />
    </div>
    <div style={{ position: "absolute", left: 40, bottom: 230, width: 620, height: 26, borderRadius: 13, background: "rgba(255,255,255,.6)" }} />
    <div style={{ position: "absolute", left: 40, bottom: 186, width: 420, height: 26, borderRadius: 13, background: "rgba(255,255,255,.45)" }} />
  </AbsoluteFill>
);
/** polegar de desenho (pele, unha, contorno preto) */
const Thumb: React.FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => (
  <svg width="420" height="760" viewBox="0 0 420 760" style={{ position: "absolute", left: x, top: y, transform: `rotate(-18deg) scale(${1 - press * 0.06})`, transformOrigin: "50% 20%", filter: "drop-shadow(0 18px 24px rgba(0,0,0,.45))" }}>
    <path d="M110 760 L120 260 C120 150 170 60 230 60 C300 60 330 150 325 260 L320 760 Z" fill="#f1c7a0" stroke="#141014" strokeWidth="12" strokeLinejoin="round" />
    <path d="M170 150 C170 100 200 80 228 80 C262 80 282 105 280 150 L276 205 C250 222 200 222 172 205 Z" fill="#fbe3d0" stroke="#141014" strokeWidth="9" />
    <path d="M150 380 C190 395 250 395 290 380" stroke="#c99a7a" strokeWidth="9" fill="none" strokeLinecap="round" />
  </svg>
);
const Feed: React.FC = () => {
  const f = useCurrentFrame();
  const s = scrollAt(f);
  // polegar: entra, arrasta pra cima em cada rolagem, sai no fim
  const swipe = (a: number, b: number) => interpolate(f, [a - 3, a, b, b + 3], [0, 1, 1, 0], clamp);
  const press = Math.max(swipe(7, 13), swipe(18, 25));
  const drag = f < 16 ? interpolate(f, [7, 13], [0, 1], clamp) : interpolate(f, [18, 25], [0, 1], clamp);
  const ty = 1180 - drag * 520 + (1 - press) * 120 + interpolate(f, [26, 36], [0, 900], clamp) + interpolate(f, [0, 5], [500, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ transform: `translateY(${-s * 1920}px)` }}>
        <FakeReel a="#ff7a59" b="#6a3fd8" c="#1fb0c8" shapes="praia" likes="18,2 mil" />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateY(${(1 - s) * 1920}px)` }}>
        <FakeReel a="#3a1a2a" b="#e86a9a" c="#f6c6d6" shapes="comida" likes="4.311" />
      </AbsoluteFill>
      {f < 36 && <Thumb x={560} y={ty} press={press} />}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ legenda palavra a palavra
type Chunk = { a: number; b: number; lb: number; words: { w: string; t: number }[]; quem: string };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (const l of LINHAS) {
    let cur: Chunk | null = null, brk = false;
    l.w.forEach(([w, t, , p], i) => {
      const len = cur ? cur.words.reduce((s, x) => s + x.w.length + 1, 0) : 0;
      if (!cur || brk || cur.words.length >= 3 || (cur.words.length >= 2 && len + w.length > 13) || len + w.length > 16) {
        if (cur) out.push(cur);
        cur = { a: Math.round(t) - 1, b: 0, lb: l.b, words: [], quem: l.quem };
      }
      cur.words.push({ w, t }); brk = p === 1;
      void i;
    });
    if (cur) out.push(cur);
  }
  for (let i = 0; i < out.length; i++) {
    const nx = out[i + 1];
    out[i].b = nx && nx.a < out[i].lb ? nx.a : out[i].lb - 2;
  }
  return out;
})();
const Legenda: React.FC = () => {
  const f = useCurrentFrame();
  const ch = CHUNKS.find((c) => f >= c.a && f < c.b);
  if (!ch) return null;
  const cor = COR[ch.quem] ?? "#ffffff";
  const pop = interpolate(f - ch.a, [0, 3], [0.86, 1], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {NOME[ch.quem] && (
        <div style={{ position: "absolute", top: 1392, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 32, letterSpacing: 3, color: "#111", background: cor, padding: "6px 22px", borderRadius: 14, border: "4px solid #111" }}>{NOME[ch.quem]}</div>
        </div>
      )}
      <div style={{ position: "absolute", top: 1460, left: 50, right: 50, textAlign: "center", transform: `scale(${pop})` }}>
        {ch.words.map((w, i) => {
          const active = f >= Math.round(w.t) - 1 && (i === ch.words.length - 1 || f < Math.round(ch.words[i + 1].t) - 1);
          return (
            <span key={i} style={{ fontFamily: mont, fontWeight: 900, fontSize: 92, lineHeight: 1.1, color: active ? cor : "#ffffff", WebkitTextStroke: "11px #000", paintOrder: "stroke fill",
              textShadow: "0 6px 14px rgba(0,0,0,.55)", textTransform: "uppercase", marginRight: i < ch.words.length - 1 ? 22 : 0, display: "inline-block" }}>{w.w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ marca KAIROS (como o Filme.tsx)
const Icone: React.FC<{ w: number }> = ({ w }) => {
  const k = w / 530;
  return <div style={{ width: w, height: 620 * k, backgroundImage: `url(${staticFile("logo-kairos.jpg")})`, backgroundSize: `${1248 * k}px ${1248 * k}px`, backgroundPosition: `${-360 * k}px ${-225 * k}px`, mixBlendMode: "screen" }} />;
};
const Marca: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ position: "absolute", top: 80, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", opacity: o }}>
    <div style={{ background: "rgba(6,6,14,.72)", borderRadius: 22, padding: "10px 26px 10px 16px", display: "flex", alignItems: "center", gap: 16, border: "1px solid rgba(160,120,255,.35)" }}>
      <Icone w={62} />
      <div>
        <div style={{ fontFamily: michroma, fontSize: 36, letterSpacing: 6, color: "#e9ebf5", lineHeight: 1 }}>KAIROS</div>
        <div style={{ fontFamily: michroma, fontSize: 15, letterSpacing: 9, color: ROSA, marginTop: 8, textAlign: "center" }}>DIGITAL</div>
      </div>
    </div>
  </div>
);
const Fim: React.FC<{ titulo: string; sub: string; extra?: string }> = ({ titulo, sub, extra }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14 } });
  const s2 = spring({ frame: f - 10, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: "#05050b", alignItems: "center", justifyContent: "center", opacity: interpolate(f, [0, 8], [0, 1], clamp) }}>
      <Img src={staticFile("logo-kairos.jpg")} style={{ position: "absolute", top: 150, width: 760, left: 160, transform: `scale(${0.9 + 0.1 * s})`, opacity: s, mixBlendMode: "screen", WebkitMaskImage: "radial-gradient(circle at 50% 48%, #000 42%, transparent 68%)", maskImage: "radial-gradient(circle at 50% 48%, #000 42%, transparent 68%)" }} />
      <div style={{ position: "absolute", top: 1010, left: 60, right: 60, fontFamily: michroma, fontSize: 52, color: "#fff", textAlign: "center", lineHeight: 1.35, letterSpacing: 1, transform: `translateY(${(1 - s2) * 50}px)`, opacity: s2, textTransform: "uppercase" }}>{titulo}</div>
      {extra && <div style={{ position: "absolute", top: 1235, left: 0, right: 0, textAlign: "center", fontFamily: mont, fontWeight: 900, fontSize: 40, color: "#ffd84a", opacity: s2, letterSpacing: 1 }}>{extra}</div>}
      <div style={{ position: "absolute", top: 1340, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: michroma, fontSize: 40, color: "#fff", background: `linear-gradient(90deg, ${AZUL}, ${ROSA})`, padding: "24px 46px", borderRadius: 999, boxShadow: `0 0 50px ${ROSA}88`, transform: `scale(${s2})` }}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};


// ---------------------------------------------------------------- quem assiste interage com o post (curte, comenta, compartilha, salva)
const HEART = "M12 21s-9-6.2-9-12.2C3 5 5.6 3 8.2 3c1.7 0 3 .9 3.8 2.2C12.8 3.9 14.1 3 15.8 3 18.4 3 21 5 21 8.8 21 14.8 12 21 12 21z";
const ICX = 1000, ICY = [1082, 1212, 1342, 1465];
const TAPS = [24, 52, 112, 140]; // curtir, comentar, compartilhar, salvar (quadros depois do INTRO)
const COMENTARIO = "Quero uma dessas na minha loja!";
const Chip: React.FC<{ txt: string; k: number; y: number }> = ({ txt, k, y }) => (
  <div style={{ position: "absolute", right: 140, top: y - 34, opacity: k, transform: `translateX(${(1 - k) * 40}px)`, fontFamily: mont, fontWeight: 900, fontSize: 30,
    color: "#fff", background: "rgba(10,10,20,.82)", padding: "12px 24px", borderRadius: 999, border: "2px solid rgba(255,255,255,.25)", whiteSpace: "nowrap" }}>{txt}</div>
);
const Engaja: React.FC = () => {
  const f = useCurrentFrame() - INTRO;
  if (f < 0 || f > 180) return null;
  const fade = interpolate(f, [0, 6, 160, 178], [0, 1, 1, 0], clamp);
  const on = (i: number) => f >= TAPS[i];
  const pop = (i: number) => { const d = f - TAPS[i]; return d < 0 ? 1 : 1 + 0.45 * Math.exp(-d / 4) * Math.sin(Math.min(d, 12) / 12 * Math.PI); };
  const ch = (i: number, dur = 26) => interpolate(f - TAPS[i], [0, 5, dur, dur + 6], [0, 1, 1, 0], clamp);
  // polegar: vai de ícone em ícone e aperta
  const way: [number, number, number][] = [[-10, 1080 + 260, 1700], [14, ICX, ICY[0]], [TAPS[0] + 8, ICX, ICY[0]], [TAPS[1] - 8, ICX, ICY[1]], [TAPS[1] + 6, ICX, ICY[1]],
    [TAPS[2] - 10, ICX, ICY[2]], [TAPS[2] + 8, ICX, ICY[2]], [TAPS[3] - 9, ICX, ICY[3]], [TAPS[3] + 8, ICX, ICY[3]], [168, 1080 + 300, 1900]];
  let k = 0; while (k < way.length - 2 && f >= way[k + 1][0]) k++;
  const [ta, xa, ya] = way[k], [tb, xb, yb] = way[k + 1];
  const u = interpolate(f, [ta, tb], [0, 1], clamp), e = u * u * (3 - 2 * u);
  const tx = xa + (xb - xa) * e, ty = ya + (yb - ya) * e;
  const press = Math.max(...TAPS.map((t) => interpolate(f, [t - 3, t, t + 4], [0, 1, 0], clamp)));
  // comentário digitado
  const nTyped = Math.round(interpolate(f, [TAPS[1] + 6, TAPS[1] + 44], [0, COMENTARIO.length], clamp));
  const sent = f >= TAPS[1] + 50;
  const cBox = interpolate(f, [TAPS[1] + 2, TAPS[1] + 8, 160, 172], [0, 1, 1, 0], clamp);
  const burst = interpolate(f - TAPS[0], [0, 14], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: fade, pointerEvents: "none" }}>
      <div style={{ position: "absolute", right: 0, top: 960, width: 200, height: 620, background: "linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,.28))" }} />
      {/* ícones do Reel */}
      <svg width="92" height="84" viewBox="0 0 24 22" style={{ position: "absolute", left: ICX - 46, top: ICY[0] - 42, transform: `scale(${pop(0)})`, filter: "drop-shadow(0 4px 8px rgba(0,0,0,.5))" }}>
        <path d={HEART} fill={on(0) ? "#ff3040" : "#fff"} />
      </svg>
      {on(0) && burst < 1 && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = i / 8 * Math.PI * 2, r = 40 + burst * 70;
        return <div key={i} style={{ position: "absolute", left: ICX + Math.cos(a) * r - 7, top: ICY[0] + Math.sin(a) * r - 7, width: 14, height: 14, borderRadius: 7, background: i % 2 ? "#ff3040" : "#ffd84a", opacity: 1 - burst }} />;
      })}
      <svg width="84" height="84" viewBox="0 0 24 24" style={{ position: "absolute", left: ICX - 42, top: ICY[1] - 42, transform: `scale(${pop(1)})`, filter: "drop-shadow(0 4px 8px rgba(0,0,0,.5))" }}>
        <path d="M12 3C7 3 3 6.6 3 11c0 2.2 1 4.2 2.7 5.6L5 21l4.2-2.2c.9.2 1.8.3 2.8.3 5 0 9-3.6 9-8S17 3 12 3z" fill={on(1) ? "#5fd4ff" : "#fff"} />
      </svg>
      <svg width="84" height="84" viewBox="0 0 24 24" style={{ position: "absolute", left: ICX - 42, top: ICY[2] - 42, transform: `scale(${pop(2)}) rotate(${on(2) ? -12 : 0}deg)`, filter: "drop-shadow(0 4px 8px rgba(0,0,0,.5))" }}>
        <path d="M3 11l18-8-6 18-3-7-9-3z" fill={on(2) ? "#7ee081" : "#fff"} />
      </svg>
      <svg width="76" height="84" viewBox="0 0 20 24" style={{ position: "absolute", left: ICX - 38, top: ICY[3] - 42, transform: `scale(${pop(3)})`, filter: "drop-shadow(0 4px 8px rgba(0,0,0,.5))" }}>
        <path d="M3 2h14v20l-7-5-7 5z" fill={on(3) ? "#ffd84a" : "none"} stroke={on(3) ? "#ffd84a" : "#fff"} strokeWidth="2.6" strokeLinejoin="round" />
      </svg>
      <Chip txt="Curtido" k={ch(0, 18)} y={ICY[0]} />
      <Chip txt="Enviado pro amigo que tem loja" k={ch(2)} y={ICY[2]} />
      <Chip txt="Salvo pra ver depois" k={ch(3)} y={ICY[3]} />
      {/* caixa de comentário */}
      <div style={{ position: "absolute", left: 40, right: 150, top: 1130, opacity: cBox, transform: `translateY(${(1 - cBox) * 40}px)`, background: "rgba(255,255,255,.96)", borderRadius: 26,
        padding: "20px 24px", display: "flex", alignItems: "center", gap: 18, boxShadow: "0 12px 30px rgba(0,0,0,.35)", border: "3px solid #111" }}>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: `linear-gradient(135deg, ${AZUL}, ${ROSA})`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mont, fontWeight: 900, fontSize: 26, color: "#fff" }}>você</div>
        <div style={{ fontFamily: mont, fontWeight: 800, fontSize: 34, color: "#111", lineHeight: 1.2, flex: 1 }}>
          {COMENTARIO.slice(0, nTyped)}{!sent && f % 16 < 9 ? <span style={{ color: AZUL }}>|</span> : null}
        </div>
        <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 30, color: sent ? "#7ee081" : AZUL }}>{sent ? "✓" : "Publicar"}</div>
      </div>
      {/* polegar por cima de tudo */}
      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${tx - 215}px, ${ty - 70}px)` }}>
        <Thumb x={0} y={0} press={press} />
      </div>
    </AbsoluteFill>
  );
};
/** gancho de curiosidade no começo da história */
const Gancho: React.FC = () => {
  const f = useCurrentFrame() - INTRO;
  if (f < 0 || f > 100) return null;
  const k = interpolate(f, [2, 9, 88, 100], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 250, left: 50, right: 50, display: "flex", justifyContent: "center", opacity: k, transform: `scale(${0.85 + 0.15 * k}) rotate(-2deg)` }}>
      <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 56, lineHeight: 1.1, textAlign: "center", color: "#111", background: "#ffd84a", padding: "16px 30px", borderRadius: 18, border: "5px solid #111", boxShadow: "8px 8px 0 #111" }}>
        O ROBÔ DELA PROMETEU DEMAIS
      </div>
    </div>
  );
};
/** selo do lado: qual IA está em cena */
const Selo: React.FC = () => {
  const f = useCurrentFrame();
  const sc = sceneAt(f);
  const pronta = sc.fundo === "lojaA" || (sc.fundo === "sala" && sc.id === 2);
  const medida = sc.fundo === "lojaB" || (sc.fundo === "sala" && sc.id === 5);
  if (!pronta && !medida) return null;
  const k = interpolate(f - sc.a, [0, 6], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k, transform: `scale(${0.9 + 0.1 * k})` }}>
      <div style={{ fontFamily: mont, fontWeight: 900, fontSize: 34, letterSpacing: 3, color: pronta ? "#2a2e38" : "#fff", padding: "10px 26px", borderRadius: 14, border: "4px solid #111",
        background: pronta ? "#c8ccd6" : `linear-gradient(90deg, ${AZUL}, ${ROSA})` }}>{pronta ? "IA PRONTA, IGUAL PRA TODO MUNDO" : "IA SOB MEDIDA · KAIROS"}</div>
    </div>
  );
};

export const ConfeitariaEncomenda: React.FC = () => {
  const f = useCurrentFrame();
  const s = scrollAt(f);
  const flash = FLASHES.reduce((a, F) => (f >= F && f < F + 4 ? [0.9, 0.6, 0.32, 0.12][f - F] : a), 0);
  const story = f < STORY_END + 10;
  return (
    <AbsoluteFill style={{ background: "#05050b" }}>
      {story && (
        <AbsoluteFill style={{ transform: f < INTRO ? `translateY(${(2 - s) * 1920}px)` : undefined }}>
          <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
            camera={{ fov: 40, near: 0.1, far: 1500 }}>
            <Inner />
          </ThreeCanvas>
          {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
          {f < INTRO + 4 && <AbsoluteFill style={{ opacity: interpolate(f, [INTRO - 4, INTRO + 4], [1, 0], clamp) }}><Icons likes="" /></AbsoluteFill>}
        </AbsoluteFill>
      )}
      {f < INTRO && <Feed />}
      {f >= INTRO - 4 && f < STORY_END && <Marca o={interpolate(f, [INTRO - 4, INTRO + 6, STORY_END - 6, STORY_END], [0, 1, 1, 0], clamp)} />}
      {f >= INTRO && f < STORY_END && <Selo />}
      {f >= INTRO && f < STORY_END && <Legenda />}
      {f >= INTRO && f < INTRO + 182 && <Gancho />}
      {f >= INTRO && f < INTRO + 182 && <Engaja />}
      <Sequence from={STORY_END} durationInFrames={FIM}><Fim titulo="Quer ver uma IA dessas funcionando no seu negócio?" extra="NATAL: IMPLANTAÇÃO R$ 297 ATÉ 23/12" sub="Manda um oi no direct" /></Sequence>
    </AbsoluteFill>
  );
};
