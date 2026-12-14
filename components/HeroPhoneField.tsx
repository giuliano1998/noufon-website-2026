'use client';

import { useEffect, useRef } from 'react';

/*
 * Fondo animado del hero de la home (canvas 2D, sin video ni librerías).
 *
 * La historia, en un loop de ~13 s:
 *   1. Una sala llena de celulares encendidos: pantallas prendidas y
 *      notificaciones que saltan.
 *   2. Una ola que sale desde el título: a cada celular se le cierra la
 *      funda NOUFON (sube desde abajo), la pantalla se apaga y queda un
 *      pulso turquesa.
 *   3. Calma: todos guardados, respiración suave.
 *   4. Algunos se vuelven a encender y el ciclo arranca de nuevo.
 *
 * Rendimiento:
 *   - DPR con tope 1.75 y menos celulares en pantallas chicas.
 *   - Se pausa cuando el hero sale de la vista o la pestaña está oculta.
 *   - Con prefers-reduced-motion se dibuja un solo cuadro quieto (todos
 *     guardados) y no corre ninguna animación.
 */

type Phone = {
  x: number;
  y: number;
  scale: number;
  rot: number;
  depth: number; // 0.45–1, opacidad general
  phase: number;
  offAt: number; // segundo del loop en que se cierra la funda
  onAt: number; // segundo del loop en que se vuelve a abrir
  pings: { t: number; side: number; kind: number }[];
  nextPing: number;
};

const LOOP = 13.2;
const BUSY = 2.4; // primeros segundos con todo encendido
const WAVE = 4.2; // duración de la ola de apagado
const CALM_END = 10.6;
const RELIGHT = 1.8;
const CLOSE_DUR = 0.75;
const OPEN_DUR = 0.55;

const TEAL = '45,212,191';

function rand(seed: number) {
  // pseudo-aleatorio estable por índice
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export default function HeroPhoneField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 0;
    let H = 0;
    let unit = 40; // alto base de un celular en px CSS
    let phones: Phone[] = [];
    let raf = 0;
    let running = false;
    let visible = true;
    let start = performance.now();
    let lastLoop = -1;

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      if (!W || !H) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const mobile = W < 720;
      const cols = mobile ? 4 : Math.max(6, Math.round(W / 190));
      const rows = mobile ? 6 : Math.max(4, Math.round(H / 170));
      const cw = W / cols;
      const ch = H / rows;
      unit = Math.min(ch * 0.62, cw * 1.05, mobile ? 86 : 120);

      // origen de la ola: el título (izquierda en desktop, arriba en mobile)
      const ox = mobile ? W * 0.5 : W * 0.24;
      const oy = mobile ? H * 0.35 : H * 0.48;
      const maxD = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy));

      phones = [];
      let i = 0;
      for (let r = 0; r < rows + 1; r++) {
        for (let c = 0; c < cols + 1; c++) {
          i++;
          const jx = (rand(i) - 0.5) * cw * 0.55;
          const jy = (rand(i + 99) - 0.5) * ch * 0.45;
          const x = (c + (r % 2 ? 0.0 : 0.5)) * cw + jx;
          const y = (r + 0.25) * ch + jy;
          if (x < -unit || x > W + unit || y < -unit || y > H + unit) continue;
          const depth = 0.45 + rand(i + 7) * 0.55;
          const d = Math.hypot(x - ox, y - oy) / maxD;
          phones.push({
            x,
            y,
            scale: 0.72 + depth * 0.38,
            rot: (rand(i + 3) - 0.5) * 0.28,
            depth,
            phase: rand(i + 11) * Math.PI * 2,
            offAt: BUSY + d * WAVE + (rand(i + 21) - 0.5) * 0.35,
            onAt: CALM_END + rand(i + 31) * RELIGHT,
            pings: [],
            nextPing: rand(i + 41) * 1.4,
          });
        }
      }
      // los lejanos primero, así los cercanos quedan arriba
      phones.sort((a, b) => a.depth - b.depth);
    };

    // 1 = pantalla encendida, 0 = guardado en la funda
    const levelAt = (p: Phone, t: number) => {
      if (t < p.offAt) return 1;
      if (t < p.offAt + CLOSE_DUR) return 1 - easeInOut((t - p.offAt) / CLOSE_DUR);
      if (t < p.onAt) return 0;
      return easeInOut(clamp01((t - p.onAt) / OPEN_DUR));
    };

    const drawPhone = (p: Phone, t: number, abs: number, dt: number) => {
      const s = reduced ? 0 : levelAt(p, t);
      const h = unit * p.scale;
      const w = h * 0.5;
      const r = w * 0.2;
      const bob = reduced ? 0 : Math.sin(abs * 0.5 + p.phase) * 3;
      const a = p.depth;
      const flick = reduced ? 1 : 0.82 + 0.18 * Math.sin(abs * 2.6 + p.phase * 3);

      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.rotate(p.rot);

      // halo de pantalla encendida
      if (s > 0.02) {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, h * 0.95);
        g.addColorStop(0, `rgba(190,245,238,${0.16 * s * a * flick})`);
        g.addColorStop(1, 'rgba(190,245,238,0)');
        ctx.fillStyle = g;
        ctx.fillRect(-h, -h, h * 2, h * 2);
      }

      // cuerpo
      roundRect(ctx, -w / 2, -h / 2, w, h, r);
      ctx.fillStyle = `rgba(8,28,38,${0.85 * a})`;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(255,255,255,${(0.07 + 0.12 * s) * a})`;
      ctx.stroke();

      // pantalla
      const inset = w * 0.08;
      const sw = w - inset * 2;
      const sh = h - inset * 2;
      roundRect(ctx, -sw / 2, -sh / 2, sw, sh, r * 0.7);
      ctx.fillStyle = `rgba(170,236,228,${(0.03 + 0.3 * s * flick) * a})`;
      ctx.fill();

      // "feed" en pantalla
      if (s > 0.05) {
        ctx.fillStyle = `rgba(255,255,255,${0.45 * s * a})`;
        const bx = -sw / 2 + sw * 0.14;
        for (let k = 0; k < 4; k++) {
          const lw = sw * (k % 2 ? 0.48 : 0.72);
          roundRect(ctx, bx, -sh / 2 + sh * (0.16 + k * 0.17), lw, Math.max(2, sh * 0.045), 2);
          ctx.fill();
        }
      }

      // funda que sube desde abajo y tapa el celular
      const cover = 1 - s;
      if (cover > 0.01) {
        const pw = w * 1.14;
        const ph = h * 1.08;
        const top = ph / 2 - ph * cover;
        ctx.save();
        roundRect(ctx, -pw / 2, -ph / 2, pw, ph, r * 1.15);
        ctx.clip();
        ctx.fillStyle = `rgba(6,22,30,${0.96 * a})`;
        ctx.fillRect(-pw / 2, top, pw, ph * cover);
        // borde magnético turquesa en la boca de la funda
        ctx.fillStyle = `rgba(${TEAL},${0.75 * a})`;
        ctx.fillRect(-pw / 2, top, pw, Math.max(1.5, h * 0.025));
        ctx.restore();
        // contorno de la funda cerrada
        roundRect(ctx, -pw / 2, -ph / 2, pw, ph, r * 1.15);
        ctx.strokeStyle = `rgba(${TEAL},${0.32 * cover * a})`;
        ctx.stroke();

        // respiración suave en calma
        if (cover > 0.99 && !reduced) {
          const breath = 0.5 + 0.5 * Math.sin(abs * 1.1 + p.phase);
          ctx.fillStyle = `rgba(${TEAL},${(0.25 + 0.35 * breath) * a})`;
          ctx.beginPath();
          ctx.arc(0, -h * 0.28, Math.max(1.6, w * 0.06), 0, Math.PI * 2);
          ctx.fill();
        } else if (reduced) {
          ctx.fillStyle = `rgba(${TEAL},${0.5 * a})`;
          ctx.beginPath();
          ctx.arc(0, -h * 0.28, Math.max(1.6, w * 0.06), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // pulso al terminar de cerrarse
      if (!reduced) {
        const since = t - (p.offAt + CLOSE_DUR * 0.8);
        if (since > 0 && since < 1.1) {
          const k = since / 1.1;
          ctx.beginPath();
          ctx.arc(0, 0, h * (0.55 + k * 0.9), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${TEAL},${0.45 * (1 - k) * a})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.lineWidth = 1;
        }
      }

      ctx.restore();

      // notificaciones (fuera de la rotación, suben derecho)
      if (!reduced) {
        if (s > 0.9) {
          p.nextPing -= dt;
          if (p.nextPing <= 0) {
            p.pings.push({ t: 0, side: Math.random() < 0.5 ? -1 : 1, kind: Math.random() < 0.3 ? 1 : 0 });
            p.nextPing = 0.5 + Math.random() * 1.6;
          }
        }
        for (const n of p.pings) n.t += dt;
        p.pings = p.pings.filter((n) => n.t < 1.3);
        for (const n of p.pings) {
          const k = n.t / 1.3;
          const alpha = (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85) * a * Math.max(s, 0.2);
          const nx = p.x + n.side * w * 0.55;
          const ny = p.y + bob - h * 0.5 - k * h * 0.35;
          if (n.kind === 1) {
            // globito de mensaje
            const bw = w * 0.9;
            const bh = Math.max(6, h * 0.12);
            roundRect(ctx, nx - bw / 2, ny - bh / 2, bw, bh, bh / 2);
            ctx.fillStyle = `rgba(255,255,255,${0.55 * alpha})`;
            ctx.fill();
          } else {
            // badge rojo de notificación
            ctx.beginPath();
            ctx.arc(nx, ny, Math.max(2.5, w * 0.11), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,107,107,${0.85 * alpha})`;
            ctx.fill();
          }
        }
      }
    };

    let prev = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const abs = (now - start) / 1000;
      const t = abs % LOOP;
      const loopN = Math.floor(abs / LOOP);
      if (loopN !== lastLoop) {
        lastLoop = loopN;
        for (const p of phones) p.pings = [];
      }
      ctx.clearRect(0, 0, W, H);
      for (const p of phones) drawPhone(p, t, abs, dt);
      if (running) raf = requestAnimationFrame(frame);
    };

    const play = () => {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      prev = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of phones) drawPhone(p, CALM_END - 1, 0, 0);
    };

    layout();
    if (reduced) {
      drawStatic();
    } else {
      start = performance.now();
      play();
    }

    // En el celular la barra del navegador cambia el alto del hero al hacer
    // scroll: solo se rearma la sala si cambia el ancho o el alto cambia mucho,
    // así la animación no salta.
    let lastW = W;
    let lastH = H;
    const ro = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === lastW && Math.abs(rect.height - lastH) < lastH * 0.15) return;
      lastW = rect.width;
      lastH = rect.height;
      layout();
      if (reduced) drawStatic();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) play();
        else pause();
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVis = () => (document.hidden ? pause() : play());
    document.addEventListener('visibilitychange', onVis);

    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-field" aria-hidden="true" />;
}
