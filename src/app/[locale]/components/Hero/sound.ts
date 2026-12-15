import type { Howl as HowlType } from "howler";

let enabled = true;
let lastPlayed = 0;
let introStarted = false;
let clinkPromise: Promise<HowlType> | null = null;

const getClink = (): Promise<HowlType> =>
  (clinkPromise ??= import("howler").then(
    ({ Howl }) => new Howl({ src: ["/bell.wav"], volume: 0.6 }),
  ));

export const setSoundEnabled = (value: boolean): void => {
  enabled = value;
};

export const playClink = async (): Promise<void> => {
  const now = Date.now();

  if (!enabled || now - lastPlayed < 150) return;
  lastPlayed = now;

  const clink = await getClink();
  const id = clink.play();

  clink.rate(0.85 + Math.random() * 0.4, id);
};

export const playSwingIntro = async (): Promise<void> => {
  if (typeof window === "undefined" || introStarted) return;
  if (sessionStorage.getItem("swing-intro")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  introStarted = true;

  const [{ Howler }, clink] = await Promise.all([import("howler"), getClink()]);

  const run = (): void => {
    if (!enabled || sessionStorage.getItem("swing-intro")) return;
    sessionStorage.setItem("swing-intro", "1");

    [0, 350, 800, 1300, 1900].forEach((delay) => {
      window.setTimeout(() => {
        const id = clink.play();

        clink.rate(0.85 + Math.random() * 0.4, id);
        clink.volume(0.2 + Math.random() * 0.25, id);
      }, delay);
    });
  };

  if (Howler.ctx?.state === "running") {
    run();

    return;
  }

  const events = ["pointerdown", "keydown", "touchend"] as const;
  const onGesture = (): void => {
    events.forEach((e) => window.removeEventListener(e, onGesture));
    run();
  };

  events.forEach((e) =>
    window.addEventListener(e, onGesture, { passive: true }),
  );
};
