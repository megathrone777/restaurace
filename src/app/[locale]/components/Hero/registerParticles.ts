import type { Engine } from "@tsparticles/engine";

const registerParticles = async (engine: Engine): Promise<void> => {
  const { loadSlim } = await import("@tsparticles/slim");

  await loadSlim(engine);
};

export { registerParticles };
