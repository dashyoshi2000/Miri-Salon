/**
 * “Miri” Salón — Script Principal (Edición Navideña)
 * Estado de horario, luces navideñas interactivas, nieve en canvas y cuenta regresiva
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

    if (themeText) {
      themeText.textContent = isDark ? "Invernal" : "Nochebuena";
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
  // 1c. Control Interactivo de Luces Navideñas (Clásicas / Doradas / Apagadas)
  // ==========================================================================
  const lightsBar = document.getElementById("christmas-lights");
  const lightsToggle = document.getElementById("lights-toggle");
  const lightsText = document.getElementById("lights-toggle-text");
  const lightModes = [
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
  // 4. Animación suave al hacer scroll (IntersectionObserver)
  // ==========================================================================
  const revealElements = document.querySelectorAll(".reveal");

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
      { threshold: 0.12 }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("visible"));
  }
});
