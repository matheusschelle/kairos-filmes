import React from "react";
import { Composition } from "remotion";
import { PisaShort, PISA_FRAMES } from "./videos/pisa/Pisa";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { DumontShort, DUMONT_FRAMES } from "./videos/dumont3d/Dumont";
import { PizzariaKairos, PIZZARIA_FRAMES } from "./videos/pizzaria/Pizzaria";
import { ConfeitariaKairos, CONFEITARIA_FRAMES } from "./videos/confeitaria/Confeitaria";
import { ConfeitariaPreco, CONFEITARIA2_FRAMES } from "./videos/confeitaria2/Confeitaria";
import { ConfeitariaEncomenda, CONFEITARIA3_FRAMES } from "./videos/confeitaria3/Confeitaria";
import { FilmeNicho, NICHO_FRAMES } from "./videos/nicho/Filme";
// Cada desenho novo: copie templates/pisa/ (2D) ou templates/dumont3d/ (3D) para src/videos/<nome>/, renomeie e registre aqui.
export const Root: React.FC = () => (
  <>
    <Composition id="PisaShort" component={PisaShort} durationInFrames={PISA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Dumont3D" component={DumontShort} durationInFrames={DUMONT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PizzariaKairos" component={PizzariaKairos} durationInFrames={PIZZARIA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ConfeitariaKairos" component={ConfeitariaKairos} durationInFrames={CONFEITARIA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ConfeitariaPreco" component={ConfeitariaPreco} durationInFrames={CONFEITARIA2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ConfeitariaEncomenda" component={ConfeitariaEncomenda} durationInFrames={CONFEITARIA3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FilmeNicho" component={FilmeNicho} durationInFrames={NICHO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
