"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Plays a recording and reports how loud it is right now, so the orb can
 * speak with it. Nothing is fetched until it is first played.
 */
export function useVoice(src: string) {
  const level = useRef(0);
  const [playing, setPlaying] = useState(false);
  /** Seconds in, refreshed about fifteen times a second while it plays. */
  const [time, setTime] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const meter = useRef<{ context: AudioContext; node: AnalyserNode; data: Uint8Array<ArrayBuffer> } | null>(null);
  const frame = useRef(0);

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    level.current = 0;
    const a = audio.current;
    if (a) {
      a.pause();
      a.currentTime = 0;
    }
    setPlaying(false);
  }, []);

  const play = useCallback(async () => {
    if (!audio.current) {
      const a = new Audio(src);
      a.preload = "auto";
      audio.current = a;
      a.addEventListener("ended", () => {
        cancelAnimationFrame(frame.current);
        level.current = 0;
        setPlaying(false);
        setTime(a.duration || 0);
      });
      try {
        const context = new AudioContext();
        const node = context.createAnalyser();
        node.fftSize = 512;
        context.createMediaElementSource(a).connect(node);
        node.connect(context.destination);
        meter.current = { context, node, data: new Uint8Array(node.fftSize) };
      } catch {
        // No meter: it still plays, the orb just doesn't move with it.
      }
    }
    const a = audio.current;
    a.currentTime = 0;
    setTime(0);
    await meter.current?.context.resume().catch(() => {});
    try {
      await a.play();
    } catch {
      setPlaying(false);
      return;
    }
    setPlaying(true);
    let shown = -1;
    const run = () => {
      const m = meter.current;
      if (m) {
        m.node.getByteTimeDomainData(m.data);
        let sum = 0;
        for (let i = 0; i < m.data.length; i++) sum += ((m.data[i] - 128) / 128) ** 2;
        level.current = Math.min(1, Math.sqrt(sum / m.data.length) * 4.6);
      }
      const tick = Math.floor(a.currentTime * 15);
      if (tick !== shown) {
        shown = tick;
        setTime(a.currentTime);
      }
      frame.current = requestAnimationFrame(run);
    };
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(run);
  }, [src]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      audio.current?.pause();
      void meter.current?.context.close().catch(() => {});
      audio.current = null;
      meter.current = null;
    },
    []
  );

  return { playing, time, level, play, stop };
}
