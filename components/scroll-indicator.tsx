"use client";

import { useEffect, useRef } from "react";

const IDLE_MS = 900;
const MARGIN = 4; // folga no topo e embaixo
const MIN_THUMB = 40;

/**
 * Indicador de rolagem próprio: só o "polegar", por cima da página, que some quando parado.
 * A barra nativa fica escondida no globals.css; aqui só há o desenho para quem usa mouse.
 */
export function ScrollIndicator() {
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const thumb = thumbRef.current;
    if (!thumb) return;

    const root = document.documentElement;
    let timer = 0;
    let hovering = false;
    let drag: { y: number; scroll: number } | null = null;
    // quanto a página rola e quanto o polegar anda, em px
    let scrollRange = 0;
    let thumbRange = 0;

    const update = () => {
      const view = root.clientHeight;
      scrollRange = root.scrollHeight - view;
      thumb.hidden = scrollRange <= 0;
      if (thumb.hidden) return;

      const track = view - MARGIN * 2;
      const height = Math.max(MIN_THUMB, (view / root.scrollHeight) * track);
      thumbRange = track - height;
      thumb.style.height = `${height}px`;
      thumb.style.transform = `translateY(${(window.scrollY / scrollRange) * thumbRange}px)`;
    };

    const show = () => {
      thumb.dataset.visible = "";
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!hovering && !drag) delete thumb.dataset.visible;
      }, IDLE_MS);
    };

    const onScroll = () => {
      update();
      show();
    };
    const onEnter = () => {
      hovering = true;
      show();
    };
    const onLeave = () => {
      hovering = false;
      show();
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault(); // não seleciona texto enquanto arrasta
      thumb.setPointerCapture(e.pointerId);
      drag = { y: e.clientY, scroll: window.scrollY };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || thumbRange <= 0) return;
      window.scrollTo({ top: drag.scroll + ((e.clientY - drag.y) / thumbRange) * scrollRange, behavior: "instant" });
    };
    const onUp = () => {
      drag = null;
      show();
    };

    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    thumb.addEventListener("pointerenter", onEnter);
    thumb.addEventListener("pointerleave", onLeave);
    thumb.addEventListener("pointerdown", onDown);
    thumb.addEventListener("pointermove", onMove);
    thumb.addEventListener("lostpointercapture", onUp);
    update();

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      thumb.removeEventListener("pointerenter", onEnter);
      thumb.removeEventListener("pointerleave", onLeave);
      thumb.removeEventListener("pointerdown", onDown);
      thumb.removeEventListener("pointermove", onMove);
      thumb.removeEventListener("lostpointercapture", onUp);
    };
  }, []);

  return <div ref={thumbRef} className="scroll-indicator" aria-hidden="true" hidden />;
}
