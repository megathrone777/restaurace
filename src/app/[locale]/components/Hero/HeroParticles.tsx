"use client";
import React, { useMemo } from "react";
import Particles, { ParticlesProvider } from "@tsparticles/react";
import type { ISourceOptions } from "@tsparticles/engine";

import { registerParticles } from "./registerParticles";
import { StyledParticles } from "./Hero.styled";

const HeroParticles: React.FC = () => {
  const snowOptions = useMemo<ISourceOptions>(
    () => ({
      fullScreen: { enable: false },
      fpsLimit: 60,
      detectRetina: true,
      particles: {
        color: {
          value: ["#ff4d6d", "#ffd166", "#06d6a0", "#4cc9f0", "#ffffff"],
        },
        size: { value: { min: 2, max: 6 } },
        opacity: { value: { min: 0.5, max: 0.9 } },

        number: { value: 80, density: { enable: true } },
        shape: { type: "circle" },

        move: {
          enable: true,
          direction: "bottom",
          speed: { min: 0.5, max: 1.5 },
          outModes: { default: "out" },
        },
        wobble: { enable: true, distance: 10, speed: { min: -2, max: 2 } },
      },
    }),
    [],
  );

  return (
    <ParticlesProvider init={registerParticles}>
      <StyledParticles aria-hidden="true">
        <Particles id="hero-snow" options={snowOptions} />
      </StyledParticles>
    </ParticlesProvider>
  );
};

export { HeroParticles };
