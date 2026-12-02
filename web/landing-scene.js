(() => {
  "use strict";

  const scene = document.querySelector("#scene");
  const canvas = scene.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const tabs = scene.querySelector(".scene-tabs");
  const views = [...tabs.querySelectorAll("button")];
  const control = scene.querySelector(".motion-control");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 4200;
  const colors = ["#477e69", "#55977b", "#65b08d", "#77c39c", "#91d7ad", "#afeac2", "#d5f7df"];
  const angles = Array.from({length: 72}, (_, i) => {
    const a = i * Math.PI / 36;
    const c = Math.cos(a), s = Math.sin(a);
    const corner = 1 / Math.pow(c ** 8 + s ** 8, 1 / 8);
    return {a, c, s, corner};
  });
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };

  let elapsed = 0, lastTime = null, frame = 0;
  let view = 0, playing = !reduce.matches, visible = false;
  let canResume = false;

  function draw() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
    if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const morph = smooth((elapsed - 1050) / 2650);
    const voice = 1 - morph;
    const phase = (elapsed / 520) * voice;
    const scale = Math.min(width / 485, height / 335);
    const rx = mix(.29, .48, morph);
    const ry = mix(-.37, -.46, morph);
    const rz = mix(-.22, -.13, morph);
    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const cosZ = Math.cos(rz), sinZ = Math.sin(rz);

    // Rotate model coordinates, then project with a fixed camera distance.
    function project(x, y, z) {
      const py = y * cosX - z * sinX, pz = y * sinX + z * cosX;
      const px = x * cosY + pz * sinY;
      const zoom = scale * 540 / (540 - (pz * cosY - x * sinY));
      return [width / 2 + (px * cosZ - py * sinZ) * zoom,
        height * .49 + (px * sinZ + py * cosZ) * zoom];
    }

    function path(points, color, weight = 1, fill = null) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
      if (fill) {
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.lineWidth = weight * scale;
      ctx.strokeStyle = color;
      ctx.stroke();
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([2 * scale, 6 * scale]);
    ctx.beginPath();
    ctx.ellipse(width / 2, height * .84, 149 * scale, 16 * scale, 0, 0, 2 * Math.PI);
    ctx.lineWidth = scale;
    ctx.strokeStyle = "#385a4f";
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw back to front so the top sheet occludes the stack.
    for (let i = 0; i < colors.length; i++) {
      const z = mix(-97 + i * 29, -37 + i * 11, morph);
      const points = angles.map(({a, c, s, corner}) => {
        const ripple = Math.sin(3 * a + i * .65 - phase) * 9
          + Math.cos(5 * a - i * .24 + phase) * 5;
        const size = 1 - .105 * Math.abs(i - 2);
        const x = c * mix(167 * size + ripple, 144 * corner, morph);
        const y = s * mix(99 * size + ripple, 91 * corner, morph);
        return project(x, y, z);
      });
      points.push(points[0]);
      const front = i === colors.length - 1;
      const paper = smooth((morph - .56) / .44);
      ctx.globalAlpha = paper;
      path(points, colors[i], 1.8, front ? "#d8f1df" : "#1e4234");
      ctx.globalAlpha = 1;
      path(points, colors[i], front ? 2.4 : 1.55);

      if (!front) continue;
      if (voice > 0) {
        ctx.globalAlpha = voice;
        const signal = Array.from({length: 97}, (_, j) => {
          const u = j / 96;
          const amplitude = 5 + 24 * Math.sin(u * Math.PI) ** 2;
          const cycle = Math.sin(u * 55 - phase * 3) * Math.sin(u * 18 + 1);
          return project((u - .5) * 232, amplitude * cycle, z + 1);
        });
        path(signal, "#d5f7df", 2.3);
      }
      if (paper > 0) {
        ctx.globalAlpha = paper;
        const line = (x, y, end, color, weight) =>
          path([project(x, y, z + 1), project(end, y, z + 1)], color, weight);
        line(-111, -58, -85, "#28744e", 4);
        line(-111, -37, 68, "#183828", 7);
        line(-111, -21, 37, "#2b5943", 5);
        for (let row = 0; row < 3; row++) {
          const y = 7 + 21 * row;
          line(-110, y, -94, "#28744e", 5);
          line(-78, y, 105 - row * 22, "#5e8f72", 3);
        }
      }
      ctx.globalAlpha = 1;
    }
    scene.dataset.drawn = "";
  }

  function showView(index) {
    view = index;
    views.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  }

  function syncControl() {
    control.hidden = reduce.matches;
    control.textContent = playing ? "Pause motion" : canResume ? "Resume motion" : "Replay motion";
  }

  function queue() {
    if (frame || !playing || !visible || document.hidden) return;
    frame = requestAnimationFrame(tick);
  }

  function park() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = null;
  }

  function tick(now) {
    frame = 0;
    elapsed = Math.min(duration, elapsed + (lastTime === null ? 0 : now - lastTime));
    lastTime = now;
    draw();
    if (elapsed === duration) {
      playing = false;
      showView(1);
      syncControl();
      lastTime = null;
    } else {
      queue();
    }
  }

  function select(index) {
    park();
    playing = canResume = false;
    elapsed = index ? duration : 0;
    showView(index);
    syncControl();
    draw();
  }

  views.forEach((button, index) => button.addEventListener("click", () => select(index)));
  control.addEventListener("click", () => {
    if (reduce.matches) return;
    if (playing) {
      park();
      playing = false;
      canResume = true;
    } else {
      if (!canResume) select(0);
      playing = true;
      canResume = false;
      queue();
    }
    syncControl();
  });
  reduce.addEventListener("change", () => select(view));
  document.addEventListener("visibilitychange", () => document.hidden ? park() : queue());
  if ("ResizeObserver" in window) new ResizeObserver(draw).observe(canvas);
  else window.addEventListener("resize", draw);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) queue();
      else park();
    }).observe(canvas);
  } else {
    visible = true;
  }

  draw();
  tabs.hidden = false;
  scene.querySelector(".scene-key").hidden = true;
  syncControl();
  queue();
})();

(() => {
  "use strict";

  const surfaces = document.querySelectorAll("[data-depth]");
  const reveal = document.querySelectorAll("[data-reveal]");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const pointer = matchMedia("(hover: hover) and (pointer: fine)");

  function reset(surface) {
    surface.style.removeProperty("--pitch");
    surface.style.removeProperty("--yaw");
  }

  for (const surface of surfaces) {
    surface.addEventListener("pointermove", (event) => {
      if (!motion.matches || !pointer.matches || event.pointerType !== "mouse") return;
      // The scene itself tilts; use its untransformed parent as the pointer reference.
      const reference = surface.id === "scene" ? surface.parentElement : surface;
      const {left, top, width, height} = reference.getBoundingClientRect();
      if (!width || !height) return;
      const offset = (value) => Math.max(-1, Math.min(1, 2 * value - 1));
      surface.style.setProperty("--pitch", `${-9 * offset((event.clientY - top) / height)}deg`);
      surface.style.setProperty("--yaw", `${9 * offset((event.clientX - left) / width)}deg`);
    }, {passive: true});
    surface.addEventListener("pointerleave", () => reset(surface));
    surface.addEventListener("pointercancel", () => reset(surface));
  }

  const observer = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !motion.matches || entry.target.hasAttribute("data-revealed")) continue;
      entry.target.dataset.revealed = "";
      entry.target.dataset.arrived = "";
      observer.unobserve(entry.target);
    }
  }, {threshold: .28}) : null;

  for (const surface of reveal) {
    surface.addEventListener("animationend", (event) => {
      if (event.animationName === "unfold" || event.animationName === "turn-orbit" ||
          (event.animationName === "separate-paper" && event.target.matches(".case-layers span:last-child"))) {
        surface.removeAttribute("data-arrived");
      }
    });
  }

  function syncMotion() {
    if (motion.matches) {
      for (const surface of reveal) {
        if (!surface.hasAttribute("data-revealed")) observer?.observe(surface);
      }
    } else {
      observer?.disconnect();
      for (const surface of reveal) surface.removeAttribute("data-arrived");
      for (const surface of surfaces) reset(surface);
    }
  }

  motion.addEventListener("change", syncMotion);
  pointer.addEventListener("change", () => surfaces.forEach(reset));
  syncMotion();
})();
