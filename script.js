/**
 * “Miri” Salón — Script Principal (Edición Navideña & Año Nuevo)
 * Estado de horario, luces festivas, nieve, fuegos artificiales en canvas y cuenta regresiva
 */

document.addEventListener("DOMContentLoaded", () => {
  // Inicializar iconos Lucide
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Actualizar año del footer
  const yearSpan = document.getElementById("current-year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // ==========================================================================
  // 1. Menú móvil y barra de navegación pegajosa
  // ==========================================================================
  const navbar = document.getElementById("navbar");
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");

  window.addEventListener("scroll", () => {
    if (!navbar) return;
    if (window.scrollY > 30) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener("click", () => {
      navLinks.classList.toggle("active");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
      });
    });
  }

  // ==========================================================================
  // 1b. Cambio de tema (Invernal Claro / Nochebuena Oscuro)
  // ==========================================================================
  const root = document.documentElement;

  const syncThemeUI = () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    const themeToggle = document.getElementById("theme-toggle");
    const themeText = document.getElementById("theme-toggle-text");
    const nyNightText = document.getElementById("ny-night-btn-text");

    if (themeText) {
      themeText.textContent = isDark ? "Invernal" : "Nochebuena";
    }
    if (nyNightText) {
      nyNightText.textContent = isDark ? "Ver en Modo Claro" : "Ver en Noche de Fuegos";
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Cambiar a tema invernal claro" : "Cambiar a tema nochebuena oscuro"
      );
      themeToggle.setAttribute(
        "title",
        isDark ? "Cambiar a tema invernal claro" : "Cambiar a tema nochebuena oscuro"
      );
    }
  };

  window.toggleMiriTheme = () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    if (isDark) {
      root.removeAttribute("data-theme");
      document.body.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", "dark");
      document.body.setAttribute("data-theme", "dark");
    }
    try {
      localStorage.setItem("miri-theme", isDark ? "light" : "dark");
    } catch (e) {}
    syncThemeUI();
  };

  syncThemeUI();

  // ==========================================================================
  // 1c. Control Interactivo de Luces Festivas (Gala 2027 / Clásicas / Doradas / Apagadas)
  // ==========================================================================
  const lightsBar = document.getElementById("christmas-lights");
  const footerLights = document.getElementById("footer-lights");
  const lightsToggle = document.getElementById("lights-toggle");
  const lightsText = document.getElementById("lights-toggle-text");
  const lightModes = [
    { key: "newyear", label: "Gala 2027" },
    { key: "classic", label: "Luces" },
    { key: "warm", label: "Doradas" },
    { key: "off", label: "Apagadas" }
  ];

  let currentLightIdx = 0;
  try {
    const savedMode = localStorage.getItem("miri-lights");
    const foundIdx = lightModes.findIndex((m) => m.key === savedMode);
    if (foundIdx !== -1) currentLightIdx = foundIdx;
  } catch (e) {}

  const applyLightMode = (idx) => {
    const mode = lightModes[idx];
    if (lightsBar) {
      lightsBar.setAttribute("data-lights-mode", mode.key);
    }
    if (footerLights) {
      footerLights.setAttribute("data-lights-mode", mode.key);
    }
    if (lightsToggle) {
      lightsToggle.setAttribute("data-mode", mode.key);
    }
    if (lightsText) {
      lightsText.textContent = mode.label;
    }
  };

  applyLightMode(currentLightIdx);

  if (lightsToggle) {
    lightsToggle.addEventListener("click", () => {
      currentLightIdx = (currentLightIdx + 1) % lightModes.length;
      applyLightMode(currentLightIdx);
      try {
        localStorage.setItem("miri-lights", lightModes[currentLightIdx].key);
      } catch (e) {}
    });
  }

  // ==========================================================================
  // 1d. Efecto de Nieve Navideña en Canvas + Botón Activar/Pausar
  // ==========================================================================
  const snowCanvas = document.getElementById("snow-canvas");
  const snowToggle = document.getElementById("snow-toggle");
  const snowToggleText = document.getElementById("snow-toggle-text");
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let snowEnabled = !prefersReducedMotion;
  try {
    const savedSnow = localStorage.getItem("miri-snow");
    if (savedSnow === "off") snowEnabled = false;
    if (savedSnow === "on" && !prefersReducedMotion) snowEnabled = true;
  } catch (e) {}

  if (snowCanvas && snowCanvas.getContext) {
    const ctx = snowCanvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let animId = null;

    const createFlakes = () => {
      const count = Math.min(145, Math.max(70, Math.floor(window.innerWidth / 9)));
      flakes = Array.from({ length: count }, () => {
        const rand = Math.random();
        const type = rand < 0.36 ? "crystal" : rand < 0.86 ? "soft" : "gold";
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: type === "crystal" ? Math.random() * 4.5 + 4.5 : Math.random() * 2.8 + 1.3,
          speedY: type === "crystal" ? Math.random() * 0.75 + 0.45 : Math.random() * 0.85 + 0.35,
          speedX: (Math.random() - 0.5) * 0.55,
          alpha: type === "crystal" ? Math.random() * 0.4 + 0.45 : Math.random() * 0.5 + 0.32,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.018,
          swayOffset: Math.random() * Math.PI * 2,
          type
        };
      });
    };

    const drawCrystalFlake = (x, y, radius, angle, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.25;
      ctx.lineCap = "round";
      ctx.beginPath();

      for (let arm = 0; arm < 6; arm++) {
        const a = (arm * Math.PI) / 3;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        const ex = cos * radius;
        const ey = sin * radius;

        ctx.moveTo(0, 0);
        ctx.lineTo(ex, ey);

        // Ramitas laterales del copo
        const branchStart = radius * 0.55;
        const bx = cos * branchStart;
        const by = sin * branchStart;
        const branchLen = radius * 0.34;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.65) * branchLen, by + Math.sin(a + 0.65) * branchLen);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.65) * branchLen, by + Math.sin(a - 0.65) * branchLen);
      }

      ctx.stroke();
      ctx.restore();
    };

    const resizeCanvas = () => {
      width = snowCanvas.width = window.innerWidth;
      height = snowCanvas.height = window.innerHeight;
      createFlakes();
    };

    const renderSnow = () => {
      if (!snowEnabled) {
        ctx.clearRect(0, 0, width, height);
        animId = null;
        return;
      }

      const isDark = root.getAttribute("data-theme") === "dark";
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.y * 0.012 + f.swayOffset) * 0.32;
        f.angle += f.spin;

        if (f.y > height + 14) {
          f.y = -14;
          f.x = Math.random() * width;
        }
        if (f.x > width + 14) f.x = -14;
        if (f.x < -14) f.x = width + 14;

        if (f.type === "crystal") {
          const color = isDark
            ? `rgba(235, 246, 255, ${f.alpha})`
            : `rgba(148, 174, 202, ${Math.min(0.85, f.alpha + 0.15)})`;
          drawCrystalFlake(f.x, f.y, f.r, f.angle, color);
        } else if (f.type === "gold") {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(222, 170, 68, ${f.alpha})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = isDark
            ? `rgba(255, 255, 255, ${f.alpha})`
            : `rgba(168, 190, 214, ${Math.min(0.82, f.alpha + 0.18)})`;
          ctx.fill();
        }
      }

      animId = window.requestAnimationFrame(renderSnow);
    };

    const syncSnowUI = () => {
      if (snowEnabled) {
        snowCanvas.classList.remove("snow-paused");
        if (snowToggle) snowToggle.setAttribute("aria-pressed", "true");
        if (snowToggleText) snowToggleText.textContent = "Nieve";
        if (!animId) renderSnow();
      } else {
        snowCanvas.classList.add("snow-paused");
        if (snowToggle) snowToggle.setAttribute("aria-pressed", "false");
        if (snowToggleText) snowToggleText.textContent = "Sin nieve";
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    syncSnowUI();

    if (snowToggle) {
      snowToggle.addEventListener("click", () => {
        snowEnabled = !snowEnabled;
        try {
          localStorage.setItem("miri-snow", snowEnabled ? "on" : "off");
        } catch (e) {}
        syncSnowUI();
      });
    }
  }

  // ==========================================================================
  // 1d-bis. Fuegos Artificiales de Año Nuevo en Canvas + Lanzamiento Interactivo
  // ==========================================================================
  const fireworksCanvas = document.getElementById("fireworks-canvas");
  const fireworksToggle = document.getElementById("fireworks-toggle");
  const fireworksToggleText = document.getElementById("fireworks-toggle-text");
  const heroFireworksBtn = document.getElementById("hero-fireworks-btn");
  const nySalvoBtn = document.getElementById("ny-salvo-btn");
  const nyNightBtn = document.getElementById("ny-night-btn");

  let fireworksEnabled = !prefersReducedMotion;
  try {
    const savedFw = localStorage.getItem("miri-fireworks");
    if (savedFw === "off") fireworksEnabled = false;
    if (savedFw === "on") fireworksEnabled = true;
  } catch (e) {}

  let launchCelebrationSalvo = () => {};

  if (fireworksCanvas && fireworksCanvas.getContext) {
    const fwCtx = fireworksCanvas.getContext("2d");
    let fwW = 0;
    let fwH = 0;
    let fwDpr = 1;
    let rockets = [];
    let sparks = [];
    let flashes = [];
    let fwAnimId = null;
    let nextAutoLaunchAt = 0;

    const DARK_PALETTES = [
      ["#FFF8DF", "#FFE066", "#FFB703", "#FFFFFF"], // Champagne Oro & Diamante
      ["#FF3366", "#FFD166", "#06D6A0", "#118AB2", "#FF7F50", "#E066FF"], // Fiesta Multicolor
      ["#FF4D6D", "#FF9E00", "#FFEA00", "#2EC4B6", "#3A86FF", "#C77DFF"], // Arcoíris Gala
      ["#FF4D6D", "#FF758F", "#FFB3C1", "#FFD166", "#FF9F1C"], // Rubí, Coral & Oro Rosa
      ["#00F5D4", "#00BBF9", "#B5E48C", "#FEE440", "#FFFFFF"], // Turquesa Eléctrico & Lima
      ["#F72585", "#B5179E", "#7209B7", "#4CC9F0", "#FFE066"], // Magenta, Violeta & Cian
      ["#FF5400", "#FF7B00", "#FFBD00", "#FFE169", "#FFFFFF"], // Fuego Naranja & Ámbar
      ["#3A86FF", "#4CC9F0", "#90E0EF", "#E0FBFC", "#FFD166"], // Zafiro, Cielo & Oro
      ["#2DE28B", "#72EFDD", "#80FFDB", "#FFE082", "#FFFFFF"], // Esmeralda, Menta & Champagne
      ["#FF2A85", "#FF70A6", "#FF9770", "#FFD670", "#E9FF70"] // Puesta de Sol Tropical
    ];

    const LIGHT_PALETTES = [
      ["#D90429", "#F77F00", "#2A9D8F", "#2563EB", "#7C3AED", "#DB2777"], // Arcoíris Multicolor
      ["#E11D48", "#EC4899", "#F59E0B", "#FB7185", "#D97706"], // Coral, Fucsia & Ámbar
      ["#0284C7", "#0D9488", "#059669", "#2563EB", "#D99526"], // Turquesa, Zafiro & Esmeralda
      ["#7C3AED", "#C026D3", "#DB2777", "#4F46E5", "#E69F00"], // Amatista, Violeta & Magenta
      ["#B7791F", "#EA580C", "#DC2626", "#D97706", "#F59E0B"], // Oro Imperial, Naranja & Rubí
      ["#E63946", "#F4A261", "#06A77D", "#1D4ED8", "#9333EA"], // Carnaval Tropical
      ["#E11D48", "#EA580C", "#CA8A04", "#16A34A", "#0891B2"], // Cítrico & Frambuesa
      ["#9E1B32", "#D63447", "#C78A28", "#EC4899", "#7C3AED"] // Rubí, Rosa & Amatista
    ];

    const pickPalette = () => {
      const isDark = root.getAttribute("data-theme") === "dark";
      const list = isDark ? DARK_PALETTES : LIGHT_PALETTES;
      return list[Math.floor(Math.random() * list.length)];
    };

    const resizeFireworksCanvas = () => {
      fwDpr = Math.min(window.devicePixelRatio || 1, 2);
      fwW = window.innerWidth;
      fwH = window.innerHeight;
      fireworksCanvas.width = Math.floor(fwW * fwDpr);
      fireworksCanvas.height = Math.floor(fwH * fwDpr);
      fwCtx.setTransform(fwDpr, 0, 0, fwDpr, 0, 0);
    };

    const spawnBurst = (x, y, styleOverride) => {
      if (sparks.length > 820) return;
      const palette = pickPalette();
      const styles = [
        "chrysanthemum",
        "willow",
        "doubleRing",
        "starburst",
        "peonyTwinkle",
        "kaleidoscope"
      ];
      const style = styleOverride || styles[Math.floor(Math.random() * styles.length)];

      flashes.push({
        x,
        y,
        radius: style === "willow" ? 60 : 48,
        alpha: 0.46,
        color: palette[0]
      });

      const addSpark = (vx, vy, color, opts = {}) => {
        sparks.push({
          x,
          y,
          vx,
          vy,
          color,
          drag: opts.drag ?? 0.964,
          gravity: opts.gravity ?? 0.048,
          alpha: 1,
          decay: opts.decay ?? (Math.random() * 0.008 + 0.013),
          size: opts.size ?? (Math.random() * 1.4 + 1.5),
          trail: [{ x, y }],
          maxTrail: opts.maxTrail ?? 6,
          twinkle: opts.twinkle ?? false,
          phase: Math.random() * Math.PI * 2,
          age: 0
        });
      };

      if (style === "doubleRing") {
        const outerCount = 36;
        const outerSpeed = Math.random() * 1.6 + 4.2;
        const outerColor = palette[0];
        const innerColor = palette[2 % palette.length];
        const coreColor = palette[4 % palette.length] || palette[1];
        for (let i = 0; i < outerCount; i++) {
          const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.06;
          const speed = outerSpeed * (0.94 + Math.random() * 0.12);
          const c = i % 2 === 0 ? outerColor : palette[1 % palette.length];
          addSpark(Math.cos(angle) * speed, Math.sin(angle) * speed, c, {
            drag: 0.962,
            gravity: 0.042,
            maxTrail: 7
          });
        }
        const innerCount = 24;
        const innerSpeed = outerSpeed * 0.56;
        for (let i = 0; i < innerCount; i++) {
          const angle = (Math.PI * 2 * i) / innerCount;
          addSpark(Math.cos(angle) * innerSpeed, Math.sin(angle) * innerSpeed, innerColor, {
            drag: 0.96,
            gravity: 0.04,
            twinkle: true,
            maxTrail: 5
          });
        }
        for (let i = 0; i < 12; i++) {
          const angle = (Math.PI * 2 * i) / 12;
          const speed = outerSpeed * 0.28;
          addSpark(Math.cos(angle) * speed, Math.sin(angle) * speed, coreColor, {
            drag: 0.95,
            gravity: 0.035,
            twinkle: true,
            maxTrail: 4
          });
        }
      } else if (style === "willow") {
        const count = 52;
        const isMulticolorWillow = Math.random() < 0.6;
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 3.5 + 1.4;
          const color = isMulticolorWillow
            ? palette[i % palette.length]
            : i % 3 === 0
              ? palette[1 % palette.length]
              : palette[0];
          addSpark(Math.cos(angle) * speed, Math.sin(angle) * speed - 0.4, color, {
            drag: 0.956,
            gravity: 0.068,
            decay: Math.random() * 0.005 + 0.0085,
            size: Math.random() * 1.1 + 1.4,
            maxTrail: 10,
            twinkle: i % 4 === 0
          });
        }
      } else if (style === "kaleidoscope") {
        const arms = 12;
        const perArm = 5;
        for (let arm = 0; arm < arms; arm++) {
          const baseAngle = (Math.PI * 2 * arm) / arms;
          const armColor = palette[arm % palette.length];
          for (let j = 0; j < perArm; j++) {
            const angle = baseAngle + (Math.random() - 0.5) * 0.14;
            const speed = 1.6 + j * 0.85 + Math.random() * 0.35;
            addSpark(Math.cos(angle) * speed, Math.sin(angle) * speed, armColor, {
              drag: 0.964,
              gravity: 0.045,
              maxTrail: 7,
              twinkle: j >= 3
            });
          }
        }
      } else if (style === "starburst") {
        const points = 42;
        const baseRot = Math.random() * Math.PI;
        for (let i = 0; i < points; i++) {
          const angle = (Math.PI * 2 * i) / points;
          const starEnv = 0.62 + 0.45 * Math.cos(8 * (angle - baseRot));
          const speed = (Math.random() * 0.7 + 3.6) * starEnv;
          addSpark(Math.cos(angle) * speed, Math.sin(angle) * speed, palette[i % palette.length], {
            drag: 0.964,
            gravity: 0.044,
            maxTrail: 7,
            twinkle: true
          });
        }
      } else {
        const isTwinkle = style === "peonyTwinkle";
        const count = isTwinkle ? 60 : 54;
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 3.8 + 1.6;
          addSpark(Math.cos(angle) * speed, Math.sin(angle) * speed, palette[i % palette.length], {
            drag: 0.965,
            gravity: 0.048,
            decay: isTwinkle ? Math.random() * 0.007 + 0.011 : Math.random() * 0.009 + 0.013,
            maxTrail: isTwinkle ? 5 : 7,
            twinkle: isTwinkle || i % 3 === 0
          });
        }
      }
    };

    const launchRocket = (targetX, targetY, styleOverride) => {
      if (!fireworksEnabled || document.hidden || rockets.length > 14) return;
      const tx = typeof targetX === "number" ? targetX : fwW * (0.14 + Math.random() * 0.72);
      const ty = typeof targetY === "number" ? targetY : fwH * (0.12 + Math.random() * 0.36);
      const startX = tx + (Math.random() - 0.5) * Math.min(160, fwW * 0.2);
      const startY = fwH + 12;
      const dy = Math.max(120, startY - ty);
      const gravity = 0.115;
      const speedY = -Math.sqrt(2 * gravity * dy);
      const frames = Math.abs(speedY / gravity);
      const speedX = (tx - startX) / Math.max(18, frames);
      const palette = pickPalette();

      rockets.push({
        x: startX,
        y: startY,
        vx: speedX,
        vy: speedY,
        gravity,
        targetY: ty,
        color: palette[0],
        style: styleOverride,
        trail: [{ x: startX, y: startY }]
      });
    };

    launchCelebrationSalvo = (count = 6) => {
      if (!fireworksEnabled) {
        fireworksEnabled = true;
        try {
          localStorage.setItem("miri-fireworks", "on");
        } catch (e) {}
        syncFireworksUI();
      }
      for (let i = 0; i < count; i++) {
        window.setTimeout(() => {
          if (!fireworksEnabled) return;
          const x = fwW * (0.12 + (0.76 * i) / Math.max(1, count - 1) + (Math.random() - 0.5) * 0.08);
          const y = fwH * (0.14 + Math.random() * 0.28);
          const styles = ["kaleidoscope", "willow", "doubleRing", "starburst", "peonyTwinkle", "chrysanthemum"];
          launchRocket(x, y, styles[i % styles.length]);
        }, i * 165);
      }
    };

    const renderFireworks = (now) => {
      if (!fireworksEnabled) {
        fwCtx.clearRect(0, 0, fwW, fwH);
        rockets = [];
        sparks = [];
        flashes = [];
        fwAnimId = null;
        return;
      }

      if (!document.hidden && now >= nextAutoLaunchAt) {
        launchRocket();
        if (Math.random() < 0.34) {
          window.setTimeout(() => launchRocket(), 220);
        }
        nextAutoLaunchAt = now + 1500 + Math.random() * 1400;
      }

      fwCtx.clearRect(0, 0, fwW, fwH);
      const isDark = root.getAttribute("data-theme") === "dark";

      // Destellos radiales breves al explotar
      for (let i = flashes.length - 1; i >= 0; i--) {
        const fl = flashes[i];
        fl.alpha -= 0.036;
        if (fl.alpha <= 0) {
          flashes.splice(i, 1);
          continue;
        }
        const grad = fwCtx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.radius);
        grad.addColorStop(0, fl.color);
        grad.addColorStop(1, "transparent");
        fwCtx.save();
        fwCtx.globalAlpha = fl.alpha * (isDark ? 0.65 : 0.32);
        fwCtx.fillStyle = grad;
        fwCtx.beginPath();
        fwCtx.arc(fl.x, fl.y, fl.radius, 0, Math.PI * 2);
        fwCtx.fill();
        fwCtx.restore();
      }

      // Cohetes ascendiendo
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += r.gravity;
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        fwCtx.save();
        fwCtx.lineCap = "round";
        for (let t = 1; t < r.trail.length; t++) {
          const p0 = r.trail[t - 1];
          const p1 = r.trail[t];
          const ratio = t / r.trail.length;
          fwCtx.globalAlpha = ratio * (isDark ? 0.85 : 0.72);
          fwCtx.strokeStyle = r.color;
          fwCtx.lineWidth = 1.2 + ratio * 1.6;
          fwCtx.beginPath();
          fwCtx.moveTo(p0.x, p0.y);
          fwCtx.lineTo(p1.x, p1.y);
          fwCtx.stroke();
        }
        fwCtx.globalAlpha = 1;
        fwCtx.fillStyle = isDark ? "#FFFFFF" : r.color;
        fwCtx.beginPath();
        fwCtx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
        fwCtx.fill();
        fwCtx.restore();

        if (r.vy >= -0.9 || r.y <= r.targetY) {
          spawnBurst(r.x, r.y, r.style);
          rockets.splice(i, 1);
        }
      }

      // Chispas de explosión
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.age += 1;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > s.maxTrail) s.trail.shift();

        const flicker = s.twinkle ? 0.55 + 0.45 * Math.sin(s.age * 0.55 + s.phase) : 1;
        const drawAlpha = Math.max(0, Math.min(1, s.alpha * flicker));

        fwCtx.save();
        fwCtx.lineCap = "round";

        for (let t = 1; t < s.trail.length; t++) {
          const p0 = s.trail[t - 1];
          const p1 = s.trail[t];
          const ratio = t / s.trail.length;
          fwCtx.globalAlpha = drawAlpha * ratio * (isDark ? 0.9 : 0.88);
          fwCtx.strokeStyle = s.color;
          fwCtx.lineWidth = (s.size + (isDark ? 0 : 0.55)) * ratio;
          fwCtx.beginPath();
          fwCtx.moveTo(p0.x, p0.y);
          fwCtx.lineTo(p1.x, p1.y);
          fwCtx.stroke();
        }

        // Halo suave y núcleo brillante
        fwCtx.globalAlpha = drawAlpha * (isDark ? 0.25 : 0.22);
        fwCtx.fillStyle = s.color;
        fwCtx.beginPath();
        fwCtx.arc(s.x, s.y, s.size * 2.4, 0, Math.PI * 2);
        fwCtx.fill();

        fwCtx.globalAlpha = drawAlpha;
        fwCtx.fillStyle = isDark ? "#FFFFFF" : s.color;
        fwCtx.beginPath();
        fwCtx.arc(s.x, s.y, s.size * (isDark ? 0.85 : 1.05), 0, Math.PI * 2);
        fwCtx.fill();
        fwCtx.restore();
      }

      fwAnimId = window.requestAnimationFrame(renderFireworks);
    };

    const syncFireworksUI = () => {
      if (fireworksEnabled) {
        fireworksCanvas.classList.remove("fireworks-paused");
        if (fireworksToggle) fireworksToggle.setAttribute("aria-pressed", "true");
        if (fireworksToggleText) fireworksToggleText.textContent = "Fuegos";
        if (!fwAnimId) {
          nextAutoLaunchAt = performance.now() + 900;
          fwAnimId = window.requestAnimationFrame(renderFireworks);
        }
      } else {
        fireworksCanvas.classList.add("fireworks-paused");
        if (fireworksToggle) fireworksToggle.setAttribute("aria-pressed", "false");
        if (fireworksToggleText) fireworksToggleText.textContent = "Sin fuegos";
      }
    };

    resizeFireworksCanvas();
    window.addEventListener("resize", resizeFireworksCanvas);
    syncFireworksUI();

    if (fireworksEnabled) {
      window.setTimeout(() => launchCelebrationSalvo(3), 120);
    }

    if (fireworksToggle) {
      fireworksToggle.addEventListener("click", () => {
        fireworksEnabled = !fireworksEnabled;
        try {
          localStorage.setItem("miri-fireworks", fireworksEnabled ? "on" : "off");
        } catch (e) {}
        syncFireworksUI();
        if (fireworksEnabled) {
          launchCelebrationSalvo(3);
        }
      });
    }

    if (heroFireworksBtn) {
      heroFireworksBtn.addEventListener("click", () => launchCelebrationSalvo(6));
    }

    if (nySalvoBtn) {
      nySalvoBtn.addEventListener("click", () => launchCelebrationSalvo(7));
    }

    if (nyNightBtn) {
      nyNightBtn.addEventListener("click", () => {
        if (typeof window.toggleMiriTheme === "function") {
          window.toggleMiriTheme();
        }
        launchCelebrationSalvo(5);
      });
    }

    // Clic interactivo en áreas libres de la página para lanzar fuego artificial hacia el cursor
    document.addEventListener("click", (e) => {
      if (!fireworksEnabled) return;
      const selection = window.getSelection && window.getSelection().toString();
      if (selection && selection.length > 0) return;
      const interactive = e.target.closest(
        'a, button, input, select, textarea, iframe, label, summary, [role="button"]'
      );
      if (interactive) return;
      const targetY = Math.max(70, Math.min(fwH * 0.72, e.clientY));
      launchRocket(e.clientX, targetY);
    });
  }

  // ==========================================================================
  // 1e. Música Navideña (Autoplay al abrir + Botón Play / Stop)
  // ==========================================================================
  const christmasAudio = document.getElementById("christmas-audio");
  const musicNavBtn = document.getElementById("music-nav-toggle");
  const musicNavText = document.getElementById("music-nav-text");
  const musicFloatBtn = document.getElementById("music-floating-btn");
  const musicFloatState = document.getElementById("music-floating-state");

  if (christmasAudio) {
    christmasAudio.volume = 0.55;
    let userStopped = false;
    let waitingFirstGesture = false;

    const syncMusicUI = (playing) => {
      if (musicNavBtn) {
        musicNavBtn.classList.toggle("is-playing", playing);
        musicNavBtn.setAttribute("aria-pressed", String(playing));
      }
      if (musicNavText) {
        musicNavText.textContent = playing ? "Stop" : "Play";
      }
      if (musicFloatBtn) {
        musicFloatBtn.classList.toggle("is-playing", playing);
        musicFloatBtn.setAttribute("aria-pressed", String(playing));
      }
      if (musicFloatState) {
        musicFloatState.textContent = playing
          ? "Stop · Reproduciendo"
          : "Play · Música Navideña";
      }
    };

    const removeGestureListeners = () => {
      if (!waitingFirstGesture) return;
      waitingFirstGesture = false;
      document.removeEventListener("pointerdown", handleFirstGesture);
      document.removeEventListener("keydown", handleFirstGesture);
    };

    const handleFirstGesture = (e) => {
      if (userStopped) {
        removeGestureListeners();
        return;
      }
      const clickedMusicBtn =
        (musicNavBtn && musicNavBtn.contains(e.target)) ||
        (musicFloatBtn && musicFloatBtn.contains(e.target));
      if (clickedMusicBtn) return;

      removeGestureListeners();
      startMusic();
    };

    const startMusic = () => {
      const playPromise = christmasAudio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            syncMusicUI(true);
            removeGestureListeners();
          })
          .catch(() => {
            syncMusicUI(false);
            if (!userStopped && !waitingFirstGesture) {
              waitingFirstGesture = true;
              document.addEventListener("pointerdown", handleFirstGesture);
              document.addEventListener("keydown", handleFirstGesture);
            }
          });
      } else {
        syncMusicUI(!christmasAudio.paused);
      }
    };

    const stopMusic = () => {
      userStopped = true;
      removeGestureListeners();
      christmasAudio.pause();
      christmasAudio.currentTime = 0;
      syncMusicUI(false);
    };

    const toggleMusic = () => {
      if (!christmasAudio.paused) {
        stopMusic();
      } else {
        userStopped = false;
        startMusic();
      }
    };

    if (musicNavBtn) musicNavBtn.addEventListener("click", toggleMusic);
    if (musicFloatBtn) musicFloatBtn.addEventListener("click", toggleMusic);

    christmasAudio.addEventListener("play", () => syncMusicUI(true));
    christmasAudio.addEventListener("pause", () => syncMusicUI(false));

    // Intentar reproducir automáticamente al abrir la página
    startMusic();
  }

  // ==========================================================================
  // 2. Cuenta Regresiva Navideña Dinámica
  // ==========================================================================
  const updateChristmasCountdown = () => {
    const countdownEl = document.getElementById("christmas-countdown-text");
    if (!countdownEl) return;

    const now = new Date();
    const year = now.getFullYear();
    const todayStart = new Date(year, now.getMonth(), now.getDate());
    const xmasDate = new Date(year, 11, 25); // 25 de diciembre

    const diffMs = xmasDate.getTime() - todayStart.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays > 1) {
      countdownEl.textContent = `Faltan ${diffDays} días para Navidad · Luce espectacular`;
    } else if (diffDays === 1) {
      countdownEl.textContent = "¡Mañana es Navidad! Prepara tu mejor look";
    } else if (diffDays === 0) {
      countdownEl.textContent = "¡Feliz Navidad! Te desea “Miri” Salón";
    } else if (now.getMonth() === 11 && now.getDate() > 25) {
      countdownEl.textContent = "Brilla rumbo al Año Nuevo en “Miri” Salón";
    } else {
      countdownEl.textContent = "Edición Navideña · Celebra tu belleza";
    }
  };

  updateChristmasCountdown();

  // ==========================================================================
  // 2b. Cuenta Regresiva Dinámica de Año Nuevo (Con Salva al Llegar a 00:00:00)
  // ==========================================================================
  const nyHeroText = document.getElementById("newyear-countdown-text");
  const nyDaysEl = document.getElementById("ny-days");
  const nyHoursEl = document.getElementById("ny-hours");
  const nyMinsEl = document.getElementById("ny-mins");
  const nySecsEl = document.getElementById("ny-secs");
  const nyTitleYear = document.getElementById("ny-title-year");
  const nyWishYear = document.getElementById("ny-wish-year");
  const heroMedallionYear = document.getElementById("hero-medallion-year");
  const nyPanelBadge = document.getElementById("ny-panel-badge");
  const nyPanelHeading = document.getElementById("ny-panel-heading");

  let celebratedMidnight = false;
  const pad2 = (n) => String(Math.max(0, n)).padStart(2, "0");

  const updateNewYearCountdown = () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const isCelebrationWeek = now.getMonth() === 0 && now.getDate() <= 7;
    const displayYear = isCelebrationWeek ? currentYear : currentYear + 1;

    if (nyTitleYear) nyTitleYear.textContent = displayYear;
    if (nyWishYear) nyWishYear.textContent = displayYear;
    if (heroMedallionYear) heroMedallionYear.textContent = displayYear;

    if (isCelebrationWeek) {
      if (nyHeroText) {
        nyHeroText.textContent = `¡Feliz Año Nuevo ${displayYear}! · Fuegos y Gala`;
      }
      if (nyPanelBadge) {
        nyPanelBadge.textContent = `¡Bienvenido ${displayYear}! · Edición Gala`;
      }
      if (nyPanelHeading) {
        nyPanelHeading.textContent = `¡Feliz Año Nuevo ${displayYear} te desea “Miri” Salón!`;
      }
      if (nyDaysEl) nyDaysEl.textContent = "20";
      if (nyHoursEl) nyHoursEl.textContent = pad2(displayYear % 100);
      if (nyMinsEl) nyMinsEl.textContent = "✨";
      if (nySecsEl) nySecsEl.textContent = "🎆";

      if (!celebratedMidnight && now.getDate() === 1 && now.getHours() === 0 && now.getMinutes() < 2) {
        celebratedMidnight = true;
        launchCelebrationSalvo(9);
      }
      return;
    }

    const target = new Date(displayYear, 0, 1, 0, 0, 0, 0);
    const diffMs = Math.max(0, target.getTime() - now.getTime());
    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (nyDaysEl) nyDaysEl.textContent = pad2(days);
    if (nyHoursEl) nyHoursEl.textContent = pad2(hours);
    if (nyMinsEl) nyMinsEl.textContent = pad2(mins);
    if (nySecsEl) nySecsEl.textContent = pad2(secs);

    if (nyHeroText) {
      if (days >= 1) {
        nyHeroText.textContent = `Año Nuevo ${displayYear} · ${days}d ${pad2(hours)}h ${pad2(mins)}m`;
      } else {
        nyHeroText.textContent = `¡Hoy recibimos el ${displayYear}! · ${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;
      }
    }
    if (nyPanelBadge) {
      nyPanelBadge.textContent = `Cuenta Regresiva Rumbo al ${displayYear}`;
    }
  };

  updateNewYearCountdown();
  window.setInterval(updateNewYearCountdown, 1000);

  // ==========================================================================
  // 3. Estado de Horario en Vivo (Lun–Sáb 9:00 a.m. – 5:00 p.m., Dom Cerrado)
  // ==========================================================================
  const updateOpenStatus = () => {
    const now = new Date();
    const day = now.getDay(); // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
    const hour = now.getHours() + now.getMinutes() / 60;

    const statusText = document.getElementById("open-status-text");
    const statusDot = document.querySelector(".status-dot");

    // Resaltar el día actual en la tabla de horarios
    const scheduleItems = document.querySelectorAll("#schedule-list li");
    scheduleItems.forEach((li) => {
      if (parseInt(li.getAttribute("data-day"), 10) === day) {
        li.classList.add("today-active");
      }
    });

    const isOpenDay = day >= 1 && day <= 6;
    const isOpenHour = hour >= 9 && hour < 17;

    if (statusText && statusDot) {
      if (isOpenDay && isOpenHour) {
        statusDot.classList.remove("closed");
        statusText.textContent = "Abierto ahora · Cierra a las 5:00 p.m.";
      } else if (day === 0) {
        statusDot.classList.add("closed");
        statusText.textContent = "Cerrado hoy domingo · Abrimos lunes 9:00 a.m.";
      } else if (hour < 9) {
        statusDot.classList.add("closed");
        statusText.textContent = "Abierto hoy de 9:00 a.m. a 5:00 p.m.";
      } else {
        statusDot.classList.add("closed");
        statusText.textContent =
          day === 6
            ? "Cerrado ahora · Abrimos el lunes a las 9:00 a.m."
            : "Cerrado ahora · Abrimos mañana a las 9:00 a.m.";
      }
    }
  };

  updateOpenStatus();

  // ==========================================================================
  // 4. Animación suave al hacer scroll (IntersectionObserver + respaldo por vista/ancla)
  // ==========================================================================
  const revealElements = Array.from(document.querySelectorAll(".reveal"));

  const revealInViewport = () => {
    const triggerBottom = window.innerHeight * 0.98;
    const activeHash = window.location.hash;
    const hashSection = activeHash ? document.querySelector(activeHash) : null;

    revealElements.forEach((el) => {
      if (el.classList.contains("visible")) return;
      const rect = el.getBoundingClientRect();
      const inTargetHash = hashSection && (hashSection === el || hashSection.contains(el));
      if (rect.top <= triggerBottom || inTargetHash) {
        el.classList.add("visible");
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 80px 0px" }
    );

    revealElements.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", revealInViewport, { passive: true });
    window.addEventListener("hashchange", revealInViewport);
    window.addEventListener("load", revealInViewport);
    window.setTimeout(revealInViewport, 80);
    revealInViewport();
  } else {
    revealElements.forEach((el) => el.classList.add("visible"));
  }
});
