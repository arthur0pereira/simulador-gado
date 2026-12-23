"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const FAILSAFE_MS = 4200;
// precisa cobrir a animação mais longa da cortina (motion.css: atraso + duração)
const EXIT_TOTAL_MS = 1350;
// borda de baixo da cortina: ondulação de pasto, sem emendas
const HILL = "M0 0H1440V40C1200 130 960 150 720 92C480 34 240 40 0 112Z";

function CurtainLayer({ className, fill }: { className: string; fill: string }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <div className={`absolute inset-0 ${fill === "paper" ? "bg-background" : "bg-accent"}`} />
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 top-[calc(100%-1px)] h-[18vh] w-full ${
          fill === "paper" ? "fill-background" : "fill-accent"
        }`}
      >
        <path d={HILL} />
      </svg>
    </div>
  );
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function Preloader() {
  const [phase, setPhase] = useState<"hidden" | "playing" | "exiting">("playing");
  const videoRef = useRef<HTMLVideoElement>(null);
  const dismissedRef = useRef(false);

  const dismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setPhase("exiting");
    window.setTimeout(() => setPhase("hidden"), EXIT_TOTAL_MS);
  };

  // Já vem no HTML do servidor (a página não "pisca" antes); aqui só dispensamos quem prefere menos movimento.
  useIsomorphicLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPhase("hidden");
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;

    const timer = window.setTimeout(dismiss, FAILSAFE_MS);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") dismiss();
    };
    window.addEventListener("keydown", onKeyDown);

    const video = videoRef.current;
    if (video) {
      // o autoplay pode ter terminado antes de a página ficar interativa
      if (video.ended) dismiss();
      else video.play().catch(() => {
        // Se o navegador bloquear autoplay mesmo mudo, o failsafe libera a tela suavemente
      });
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [phase]);

  if (phase === "hidden") return null;

  const isExiting = phase === "exiting";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando Arroba Real"
      onClick={dismiss}
      className={`preloader fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${
        isExiting ? "pointer-events-none" : "cursor-pointer"
      }`}
    >
      <noscript>
        <style>{".preloader{display:none!important}"}</style>
      </noscript>

      {/* Cortina em duas camadas: a clara sobe primeiro e a verde vem logo atrás */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <CurtainLayer fill="green" className={isExiting ? "preloader-curtain preloader-curtain--back" : ""} />
        <CurtainLayer fill="paper" className={isExiting ? "preloader-curtain" : ""} />
      </div>

      {/* Vídeo motion centralizado */}
      <div className={`preloader-video-layer relative z-10 flex flex-col items-center ${isExiting ? "preloader-video-exit" : ""}`}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={dismiss}
          className="preloader-video aspect-square w-[min(84vw,400px)] object-contain select-none"
        >
          <source src="/brand/arroba-real-preloader.webm" type="video/webm" />
          <source src="/brand/arroba-real-preloader.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
