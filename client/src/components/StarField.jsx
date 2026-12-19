/**
 * StarField.jsx
 * Lightweight high-DPI canvas with subtle twinkling stars & shooting stars.
 * Tuned for the cool-slate + teal palette (no purple).
 */
import { useEffect, useRef } from "react";

function rand(min, max) {
  return min + Math.random() * (max - min);
}

export default function StarField({
  variant = "light",
  density = 1,
  fixed = false,
  showLines = true,
  showMeteors = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const isWorkspace = variant === "workspace";
    const isLight = variant === "light" || isWorkspace;
    const count = isWorkspace
      ? Math.round(Math.min(82, Math.max(34, ((width * height) / 21000) * density)))
      : Math.round(Math.min(115, Math.max(45, ((width * height) / 16500) * density)));

    const colors = isLight
      ? isWorkspace
        ? ["15, 118, 110", "71, 85, 105", "56, 132, 128", "100, 116, 139"]
        : ["15, 118, 110", "71, 85, 105", "56, 132, 128", "100, 116, 139"]
      : ["226, 232, 240", "148, 210, 204", "94, 234, 212", "203, 213, 225"];

    const stars = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: rand(-0.000018, 0.000018),
      vy: rand(-0.000014, 0.00002),
      r: isWorkspace ? rand(0.55, 1.45) : rand(1.1, 2.3),
      speed: rand(0.012, 0.03),
      phase: rand(0, Math.PI * 2),
      rgb: colors[Math.floor(Math.random() * colors.length)],
      glint: isWorkspace && Math.random() > 0.88,
      baseAlpha: isWorkspace
        ? rand(0.24, 0.58)
        : isLight
          ? rand(0.18, 0.44)
          : rand(0.32, 0.85),
    }));

    const meteors = [];
    let nextMeteorAt = rand(220, 420);
    let raf;
    let frame = 0;

    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      const coords = stars.map((s) => {
        if (!prefersReduced) {
          s.x = (s.x + s.vx + 1) % 1;
          s.y = (s.y + s.vy + 1) % 1;
        }
        return { px: s.x * width, py: s.y * height, s };
      });

      if (showLines) {
        const maxDist = 110;
        const maxDistSq = maxDist * maxDist;
        ctx.lineWidth = 0.65;
        for (let i = 0; i < coords.length; i++) {
          const a = coords[i];
          let links = 0;
          for (let j = i + 1; j < coords.length && links < 2; j++) {
            const b = coords[j];
            const dx = a.px - b.px;
            const dy = a.py - b.py;
            const dSq = dx * dx + dy * dy;
            if (dSq < maxDistSq) {
              const alpha = (1 - Math.sqrt(dSq) / maxDist) * (isLight ? 0.11 : 0.14);
              ctx.strokeStyle = isLight
                ? `rgba(15, 118, 110, ${alpha})`
                : `rgba(148, 210, 204, ${alpha})`;
              ctx.beginPath();
              ctx.moveTo(a.px, a.py);
              ctx.lineTo(b.px, b.py);
              ctx.stroke();
              links += 1;
            }
          }
        }
      }

      for (const { px, py, s } of coords) {
        const pulse = prefersReduced
          ? s.glint ? 0.9 : 0.75
          : s.glint
            ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(frame * s.speed * 0.72 + s.phase))
            : 0.58 + 0.42 * (0.5 + 0.5 * Math.sin(frame * s.speed + s.phase));
        const alpha = s.baseAlpha * pulse;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.rgb}, ${alpha})`;
        ctx.fill();

        if (s.glint && s.r > 1 && !prefersReduced) {
          ctx.strokeStyle = `rgba(${s.rgb}, ${alpha * 0.65})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(px - s.r * 2.2, py);
          ctx.lineTo(px + s.r * 2.2, py);
          ctx.moveTo(px, py - s.r * 2.2);
          ctx.lineTo(px, py + s.r * 2.2);
          ctx.stroke();
        }
      }

      if (showMeteors && !prefersReduced) {
        if (frame >= nextMeteorAt) {
          meteors.push({
            x: rand(width * 0.08, width * 0.85),
            y: rand(-10, height * 0.32),
            len: rand(65, 115),
            speed: rand(5, 7.5),
            life: 0,
            maxLife: rand(36, 54),
          });
          nextMeteorAt = frame + rand(260, 520);
        }

        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.life += 1;
          m.x += m.speed;
          m.y += m.speed * 0.48;
          const fade = Math.sin((m.life / m.maxLife) * Math.PI);
          const tailX = m.x - m.len;
          const tailY = m.y - m.len * 0.48;

          const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          grad.addColorStop(0, isLight ? `rgba(15, 118, 110, ${0.42 * fade})` : `rgba(226, 232, 240, ${0.78 * fade})`);
          grad.addColorStop(1, "rgba(15, 118, 110, 0)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          if (m.life >= m.maxLife) meteors.splice(i, 1);
        }
      }

      if (!prefersReduced) raf = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [variant, density, showLines, showMeteors]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: fixed ? "fixed" : "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
