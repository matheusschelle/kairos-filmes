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

export const CONFEITARIA_FRAMES = TOTAL;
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
const Fim: React.FC<{ titulo: string; sub: string }> = ({ titulo, sub }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14 } });
  const s2 = spring({ frame: f - 10, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: "#05050b", alignItems: "center", justifyContent: "center", opacity: interpolate(f, [0, 8], [0, 1], clamp) }}>
      <Img src={staticFile("logo-kairos.jpg")} style={{ position: "absolute", top: 150, width: 760, left: 160, transform: `scale(${0.9 + 0.1 * s})`, opacity: s, mixBlendMode: "screen", WebkitMaskImage: "radial-gradient(circle at 50% 48%, #000 42%, transparent 68%)", maskImage: "radial-gradient(circle at 50% 48%, #000 42%, transparent 68%)" }} />
      <div style={{ position: "absolute", top: 1010, left: 60, right: 60, fontFamily: michroma, fontSize: 52, color: "#fff", textAlign: "center", lineHeight: 1.35, letterSpacing: 1, transform: `translateY(${(1 - s2) * 50}px)`, opacity: s2, textTransform: "uppercase" }}>{titulo}</div>
      <div style={{ position: "absolute", top: 1340, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: michroma, fontSize: 40, color: "#fff", background: `linear-gradient(90deg, ${AZUL}, ${ROSA})`, padding: "24px 46px", borderRadius: 999, boxShadow: `0 0 50px ${ROSA}88`, transform: `scale(${s2})` }}>{sub}</div>
      </div>
    </AbsoluteFill>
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

export const ConfeitariaKairos: React.FC = () => {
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
          {f < INTRO + 4 && <AbsoluteFill style={{ opacity: interpolate(f, [INTRO - 4, INTRO + 4], [1, 0], clamp) }}><Icons likes="9.870" /></AbsoluteFill>}
        </AbsoluteFill>
      )}
      {f < INTRO && <Feed />}
      {f >= INTRO - 4 && f < STORY_END && <Marca o={interpolate(f, [INTRO - 4, INTRO + 6, STORY_END - 6, STORY_END], [0, 1, 1, 0], clamp)} />}
      {f >= INTRO && f < STORY_END && <Selo />}
      {f >= INTRO && f < STORY_END && <Legenda />}
      <Sequence from={STORY_END} durationInFrames={FIM}><Fim titulo="Quer uma IA feita sob medida pro seu negócio?" sub="Manda um oi no direct" /></Sequence>
    </AbsoluteFill>
  );
};
