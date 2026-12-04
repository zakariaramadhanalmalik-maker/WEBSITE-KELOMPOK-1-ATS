/**
 * SUPER ARIMA vs SARIMA — Interactive Platformer Presentation Engine
 */
(function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // UI Elements
  const hudWorld = document.getElementById("hud-world");
  const hudCoins = document.getElementById("hud-coins");
  const hudSlideNum = document.getElementById("hud-slide-num");
  const btnAutoRun = document.getElementById("btn-autorun");
  const btnSkipCutscene = document.getElementById("btn-skip-cutscene");
  const btnSound = document.getElementById("btn-sound");
  const btnOpenSlide = document.getElementById("btn-open-slide");
  const gameToast = document.getElementById("game-toast");
  const gameToastText = document.getElementById("game-toast-text");
  const controlsHint = document.getElementById("controls-hint");
  const stageMapEl = document.getElementById("stage-map");

  // Landing Page Elements
  const landingScreen = document.getElementById("landing-screen");
  const btnStartPresentation = document.getElementById("btn-start-presentation");
  const btnStartAuto = document.getElementById("btn-start-auto");

  // Pre-Boss Portrait Dialogue Elements
  const bossDialogueOverlay = document.getElementById("boss-dialogue-overlay");
  const dlgCardMario = document.getElementById("dlg-card-mario");
  const dlgCardBowser = document.getElementById("dlg-card-bowser");
  const dlgTextMario = document.getElementById("dlg-text-mario");
  const dlgTextBowser = document.getElementById("dlg-text-bowser");
  const portraitMario = document.getElementById("portrait-mario");
  const portraitBowser = document.getElementById("portrait-bowser");
  const btnDlgNext = document.getElementById("btn-dlg-next");
  const btnDlgSkip = document.getElementById("btn-dlg-skip");

  // Modal Elements
  const slideOverlay = document.getElementById("slide-overlay");
  const slideModal = slideOverlay.querySelector(".slide-modal");
  const slideWorldBadge = document.getElementById("slide-world-badge");
  const slideStageBadge = document.getElementById("slide-stage-badge");
  const slideCounterBadge = document.getElementById("slide-counter-badge");
  const slideContent = document.getElementById("slide-content");
  const btnCloseSlide = document.getElementById("btn-close-slide");
  const btnPrevSlide = document.getElementById("btn-prev-slide");
  const btnContinueGame = document.getElementById("btn-continue-game");

  // Touch Controls
  const touchLeft = document.getElementById("touch-left");
  const touchRight = document.getElementById("touch-right");
  const touchJump = document.getElementById("touch-jump");

  // Logical World Coordinates
  const LOGICAL_H = 600;
  const GROUND_Y = 500;
  const WORLD_W = 7800;
  const GRAVITY = 2100;
  const JUMP_VEL = -760;
  const MOVE_SPEED = 360;

  let viewW = 1000;
  let scaleFactor = 1;

  // Game State
  let onLanding = true;
  let pausedForSlide = false;
  let isClosingSlide = false;
  let activeSlideIndex = 0; // 0..8
  let autoRun = false;
  let coinsCollected = 1;
  let toastTimer = null;
  let animTime = 0;

  // Ambient Background Flying Dragons & Birds (wrap around screen-space viewW)
  const skyDragons = [
    { x: 180, y: 78, vx: 68, dir: 1, phase: 0.2, scale: 1.0, kind: "emerald" },
    { x: 760, y: 136, vx: -56, dir: -1, phase: 2.1, scale: 0.88, kind: "crimson" }
  ];
  const skyBirds = [
    { x: 90, y: 120, vx: 95, dir: 1, phase: 0.0 },
    { x: 138, y: 136, vx: 92, dir: 1, phase: 0.9 },
    { x: 480, y: 78, vx: -84, dir: -1, phase: 1.7 },
    { x: 525, y: 94, vx: -80, dir: -1, phase: 2.4 },
    { x: 840, y: 162, vx: 105, dir: 1, phase: 3.1 }
  ];

  const keys = {
    left: false,
    right: false,
    jump: false
  };

  // Player Object
  const player = {
    x: 110,
    y: GROUND_Y - 48,
    w: 42,
    h: 48,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    walkFrame: 0,
    invulnTimer: 0,
    safeX: 110
  };

  let cameraX = 0;

  // World Geometry: Pits (gaps in ground)
  const pits = [
    { x: 2490, w: 230, type: "rain" }, // Stage 4 rain flood pit
    { x: 4290, w: 170, type: "gap" },  // Stage 6 brick stairs pit
    { x: 6160, w: 230, type: "boss" }  // Stage 8 boss pit
  ];

  // Solid Platforms (Bricks & Floating Stepping Stones)
  const platforms = [
    // Zone 2 (Slide 2) step
    { x: 740, y: 420, w: 120, h: 32, kind: "brick" },
    // Zone 4 (Slide 4) rain bridge stepping bricks
    { x: 2530, y: 410, w: 150, h: 32, kind: "brick" },
    // Zone 6 (Slide 6) floating brick stairs
    { x: 4140, y: 430, w: 110, h: 32, kind: "brick" },
    { x: 4310, y: 375, w: 130, h: 32, kind: "brick" },
    { x: 4480, y: 420, w: 110, h: 32, kind: "brick" },
    // Zone 8 (Slide 8) boss pit bridge
    { x: 6195, y: 410, w: 160, h: 32, kind: "brick" }
  ];

  // Green Pipes (Solid obstacles to jump over)
  const pipes = [
    { x: 1740, w: 76, h: 92, label: "BOX-JENKINS" },
    { x: 3480, w: 76, h: 110, label: "LAG 12" },
    { x: 5470, w: 76, h: 98, label: "UJI 2025" },
    { x: 6425, w: 68, h: 86, label: "BOSS" }
  ];

  // Question Blocks (can be bumped from below for coin & re-opening slide!)
  const qBlocks = [
    { x: 240, y: 345, w: 48, h: 48, slideIdx: 0, hit: true, bounceY: 0 },
    { x: 960, y: 345, w: 48, h: 48, slideIdx: 1, hit: false, bounceY: 0 },
    { x: 1860, y: 335, w: 48, h: 48, slideIdx: 2, hit: false, bounceY: 0 },
    { x: 2770, y: 345, w: 48, h: 48, slideIdx: 3, hit: false, bounceY: 0 },
    { x: 3630, y: 335, w: 48, h: 48, slideIdx: 4, hit: false, bounceY: 0 },
    { x: 4630, y: 335, w: 48, h: 48, slideIdx: 5, hit: false, bounceY: 0 },
    { x: 5600, y: 345, w: 48, h: 48, slideIdx: 6, hit: false, bounceY: 0 },
    { x: 6590, y: 335, w: 48, h: 48, slideIdx: 7, hit: false, bounceY: 0 }
  ];

  // Patrolling Goombas
  const goombas = [
    { x: 890, y: GROUND_Y - 42, w: 42, h: 42, minX: 810, maxX: 980, vx: 85, alive: true, squashTimer: 0 },
    { x: 3360, y: GROUND_Y - 42, w: 42, h: 42, minX: 3250, maxX: 3435, vx: 100, alive: true, squashTimer: 0 },
    { x: 5250, y: GROUND_Y - 42, w: 42, h: 42, minX: 5160, maxX: 5350, vx: 95, alive: true, squashTimer: 0 },
    { x: 5390, y: GROUND_Y - 42, w: 42, h: 42, minX: 5310, maxX: 5435, vx: -95, alive: true, squashTimer: 0 },
    { x: 6040, y: GROUND_Y - 42, w: 42, h: 42, minX: 5940, maxX: 6115, vx: 105, alive: true, squashTimer: 0 }
  ];

  // Final Boss Cutscene State (Plays after clicking "Selesai & Tutup Slide" on Slide 9)
  const BOSS_ARENA_X = 6490;
  const BOSS_ARENA_W = 470;
  const boss = {
    x: 6770,
    y: GROUND_Y - 75,
    w: 84,
    h: 75,
    hp: 3,
    maxHp: 3,
    alive: false,
    defeated: false,
    hurtTimer: 0,
    facing: -1,
    roaring: false
  };
  const bossFireballs = [];
  const bossCutscene = {
    active: false,
    time: 0,
    hit1: false,
    hit2: false,
    hit3: false,
    fireShot: false,
    victoryHop: false
  };

  const BOSS_DIALOGUE_LINES = [
    { speaker: "mario", text: "Bowserr??" },
    { speaker: "bowser", text: "Halo Mario, kita bertemu akhirnya." },
    { speaker: "mario", text: "Aku disini untuk mengakhiri presentasimu" },
    { speaker: "bowser", text: "Cobalah kalau bisa" }
  ];

  const bossDialogue = {
    active: false,
    lineIdx: 0,
    charCount: 0,
    typeTimer: 0,
    holdTimer: 0
  };

  // Collectible Coins scattered along jump arcs
  const worldCoins = [
    { x: 785, y: 360, collected: false },
    { x: 1765, y: 330, collected: false },
    { x: 2590, y: 345, collected: false },
    { x: 3505, y: 300, collected: false },
    { x: 4360, y: 295, collected: false },
    { x: 5495, y: 320, collected: false },
    { x: 6260, y: 340, collected: false },
    { x: 6445, y: 315, collected: false }
  ];

  // 9 Presentation Checkpoints (Clearing obstacle passes triggerX and opens slide)
  const checkpoints = [
    { slideIdx: 0, spawnX: 110, triggerX: 150, triggered: true, label: "WORLD 1-1" },
    { slideIdx: 1, spawnX: 650, triggerX: 1045, triggered: false, label: "STAGE 1: LATAR BELAKANG" },
    { slideIdx: 2, spawnX: 1560, triggerX: 1890, triggered: false, label: "STAGE 2: METODE" },
    { slideIdx: 3, spawnX: 2360, triggerX: 2800, triggered: false, label: "STAGE 3: EKSPLORASI" },
    { slideIdx: 4, spawnX: 3180, triggerX: 3660, triggered: false, label: "STAGE 4: ARIMA" },
    { slideIdx: 5, spawnX: 4030, triggerX: 4660, triggered: false, label: "STAGE 5: SARIMA" },
    { slideIdx: 6, spawnX: 5060, triggerX: 5630, triggered: false, label: "STAGE 6: BUKTI UJI" },
    { slideIdx: 7, spawnX: 5920, triggerX: 6620, triggered: false, label: "STAGE 7: BOSS BATTLE" },
    { slideIdx: 8, spawnX: 7090, triggerX: 7440, triggered: false, label: "STAGE 8: COURSE CLEAR" }
  ];

  // Visual Particles (coins, sparks, fireworks)
  const particles = [];

  function spawnParticles(x, y, color, count = 10, speed = 220) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = speed * (0.4 + Math.random() * 0.7);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 120,
        size: 6 + Math.floor(Math.random() * 5),
        color,
        life: 0.7 + Math.random() * 0.4,
        maxLife: 1.0
      });
    }
  }

  function showToast(msg, duration = 2600) {
    gameToastText.textContent = msg;
    gameToast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      gameToast.classList.add("hidden");
    }, duration);
  }

  // Build bottom stage mini-map (1..9)
  function buildStageMap() {
    stageMapEl.innerHTML = "";
    window.SLIDES.forEach((s, idx) => {
      const btn = document.createElement("button");
      btn.className = "stage-dot";
      btn.textContent = `${idx + 1}`;
      btn.title = `${s.world} — ${s.shortTitle} (Klik untuk lompat ke stage ini)`;
      btn.addEventListener("click", () => {
        jumpToStage(idx, true);
      });
      stageMapEl.appendChild(btn);
    });
    updateHud();
  }

  function updateHud() {
    const slide = window.SLIDES[activeSlideIndex];
    hudWorld.textContent = slide.world;
    hudSlideNum.textContent = `${activeSlideIndex + 1}/9`;
    hudCoins.textContent = `× ${String(coinsCollected).padStart(2, "0")}`;

    const dots = stageMapEl.querySelectorAll(".stage-dot");
    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === activeSlideIndex);
      dot.classList.toggle("cleared", checkpoints[idx].triggered);
    });
  }

  function drawPortraitCanvases() {
    const draw = (canvasEl, spr) => {
      if (!canvasEl || !spr) return;
      const pctx = canvasEl.getContext("2d");
      pctx.imageSmoothingEnabled = false;
      pctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      pctx.drawImage(spr, 0, 0, canvasEl.width, canvasEl.height);
    };
    draw(portraitMario, window.SPRITES.marioPortrait);
    draw(portraitBowser, window.SPRITES.bowserPortrait);
  }

  function resetBossState() {
    boss.x = 6770;
    boss.y = GROUND_Y - boss.h;
    boss.hp = boss.maxHp;
    boss.alive = false;
    boss.defeated = false;
    boss.hurtTimer = 0;
    boss.facing = -1;
    boss.roaring = false;
    bossFireballs.length = 0;
    bossCutscene.active = false;
    bossCutscene.time = 0;
    bossCutscene.hit1 = false;
    bossCutscene.hit2 = false;
    bossCutscene.hit3 = false;
    bossCutscene.fireShot = false;
    bossCutscene.victoryHop = false;
    bossDialogue.active = false;
    bossDialogue.lineIdx = 0;
    bossDialogue.charCount = 0;
    bossDialogue.typeTimer = 0;
    bossDialogue.holdTimer = 0;
    bossDialogueOverlay.classList.add("hidden");
    btnSkipCutscene.classList.add("hidden");
  }

  function renderDialogueState() {
    const line = BOSS_DIALOGUE_LINES[bossDialogue.lineIdx];
    const isMario = line.speaker === "mario";
    dlgCardMario.classList.toggle("is-speaking", isMario);
    dlgCardBowser.classList.toggle("is-speaking", !isMario);

    const shown = line.text.slice(0, bossDialogue.charCount);
    if (isMario) {
      dlgTextMario.textContent = shown;
      dlgTextBowser.textContent = "...";
    } else {
      dlgTextBowser.textContent = shown;
      dlgTextMario.textContent = "...";
    }
    btnDlgNext.textContent =
      bossDialogue.lineIdx === BOSS_DIALOGUE_LINES.length - 1 ? "LAWAN BOWSER ▶" : "LANJUT ▶";
  }

  function beginBossBattleAnimation() {
    bossDialogue.active = false;
    bossDialogueOverlay.classList.add("hidden");
    bossCutscene.active = true;
    bossCutscene.time = 0;
    btnSkipCutscene.classList.remove("hidden");
    window.retroAudio.slideOpen();
  }

  function advanceBossDialogue() {
    if (!bossDialogue.active) return;
    const line = BOSS_DIALOGUE_LINES[bossDialogue.lineIdx];
    if (bossDialogue.charCount < line.text.length) {
      bossDialogue.charCount = line.text.length;
      bossDialogue.holdTimer = 0;
      renderDialogueState();
      return;
    }

    if (bossDialogue.lineIdx < BOSS_DIALOGUE_LINES.length - 1) {
      bossDialogue.lineIdx += 1;
      bossDialogue.charCount = 0;
      bossDialogue.typeTimer = 0;
      bossDialogue.holdTimer = 0;
      renderDialogueState();
    } else {
      beginBossBattleAnimation();
    }
  }

  function startBossCutscene() {
    isClosingSlide = false;
    slideModal.classList.remove("slide-modal-closing");
    slideOverlay.classList.add("hidden");
    pausedForSlide = false;
    gameToast.classList.add("hidden");

    keys.left = false;
    keys.right = false;
    keys.jump = false;

    resetBossState();
    boss.alive = true;
    boss.roaring = true;

    player.x = 6545;
    player.y = GROUND_Y - player.h;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = true;
    player.invulnTimer = 0;

    cameraX = Math.max(0, Math.min(WORLD_W - viewW, 6700 - viewW * 0.5));

    // Start with the split-portrait Mario vs Bowser dialogue before the Boss Fight!
    bossDialogue.active = true;
    bossDialogue.lineIdx = 0;
    bossDialogue.charCount = 0;
    bossDialogue.typeTimer = 0;
    bossDialogue.holdTimer = 0;
    drawPortraitCanvases();
    renderDialogueState();
    bossDialogueOverlay.classList.remove("hidden");
    window.retroAudio.dialogueBlip("mario");
  }

  function finishBossCutscene() {
    bossDialogue.active = false;
    bossDialogueOverlay.classList.add("hidden");
    bossCutscene.active = false;
    boss.alive = false;
    boss.defeated = true;
    bossFireballs.length = 0;
    btnSkipCutscene.classList.add("hidden");
    openClosingSlide();
  }

  function openSlide(idx, playSound = true) {
    if (bossCutscene.active || bossDialogue.active) {
      bossDialogue.active = false;
      bossDialogueOverlay.classList.add("hidden");
      bossCutscene.active = false;
      boss.alive = false;
      btnSkipCutscene.classList.add("hidden");
    }
    isClosingSlide = false;
    slideModal.classList.remove("slide-modal-closing");
    activeSlideIndex = Math.max(0, Math.min(window.SLIDES.length - 1, idx));
    const slide = window.SLIDES[activeSlideIndex];

    pausedForSlide = true;
    keys.left = false;
    keys.right = false;
    keys.jump = false;

    slideWorldBadge.textContent = slide.world;
    slideStageBadge.textContent = slide.stageBadge;
    slideCounterBadge.textContent = `${activeSlideIndex + 1} / 9`;
    slideContent.innerHTML = slide.html();
    slideContent.scrollTop = 0;
    if (window.bindSlideCharts) window.bindSlideCharts(slideContent);

    btnPrevSlide.disabled = activeSlideIndex === 0;
    btnPrevSlide.textContent = "◀ SLIDE SEBELUMNYA";
    if (activeSlideIndex === window.SLIDES.length - 1) {
      btnContinueGame.textContent = "SELESAI & TUTUP SLIDE ▶";
    } else {
      btnContinueGame.textContent = "LANJUT MAIN ▶";
    }

    slideOverlay.classList.remove("hidden");
    updateHud();

    if (playSound) {
      if (activeSlideIndex === window.SLIDES.length - 1) {
        window.retroAudio.courseClear();
      } else if (activeSlideIndex > 0) {
        window.retroAudio.slideOpen();
      }
    }
  }

  function openClosingSlide() {
    isClosingSlide = true;
    pausedForSlide = true;
    keys.left = false;
    keys.right = false;
    keys.jump = false;

    const closing = window.CLOSING_SLIDE;
    slideModal.classList.add("slide-modal-closing");
    slideWorldBadge.textContent = closing.world;
    slideStageBadge.textContent = closing.stageBadge;
    slideCounterBadge.textContent = closing.counterText;
    slideContent.innerHTML = closing.html();
    slideContent.scrollTop = 0;

    btnPrevSlide.disabled = false;
    btnPrevSlide.textContent = "◀ KEMBALI KE SLIDE 9";
    btnContinueGame.textContent = "MAIN ULANG ↺";

    slideOverlay.classList.remove("hidden");
    window.retroAudio.courseClear();
  }

  let tutorialShown = false;
  let tutorialFadeTimer = null;
  let tutorialHideTimer = null;

  function showControlsTutorialOnce() {
    if (tutorialShown || !controlsHint) return;
    tutorialShown = true;
    if (tutorialFadeTimer) clearTimeout(tutorialFadeTimer);
    if (tutorialHideTimer) clearTimeout(tutorialHideTimer);

    controlsHint.classList.remove("hidden", "fade-out");
    void controlsHint.offsetWidth;

    tutorialFadeTimer = setTimeout(() => {
      controlsHint.classList.add("fade-out");
      tutorialHideTimer = setTimeout(() => {
        controlsHint.classList.add("hidden");
        controlsHint.classList.remove("fade-out");
      }, 800);
    }, 5000);
  }

  function closeSlide() {
    isClosingSlide = false;
    slideModal.classList.remove("slide-modal-closing");
    slideOverlay.classList.add("hidden");
    pausedForSlide = false;
    showControlsTutorialOnce();
    if (activeSlideIndex < window.SLIDES.length - 1) {
      const nextCp = checkpoints[activeSlideIndex + 1];
      showToast(`RINTANGAN BERIKUTNYA: ${nextCp.label}`);
    } else {
      showToast("🏁 COURSE CLEAR! KLIK 📄 SLIDE ATAU MINI-MAP 1–9 UNTUK Q&A!");
    }
  }

  function jumpToStage(idx, openModalImmediately = false) {
    if (bossCutscene.active || bossDialogue.active) {
      bossDialogue.active = false;
      bossDialogueOverlay.classList.add("hidden");
      bossCutscene.active = false;
      boss.alive = false;
      btnSkipCutscene.classList.add("hidden");
    }

    const cp = checkpoints[idx];
    player.x = cp.spawnX;
    player.y = GROUND_Y - player.h;
    player.vx = 0;
    player.vy = 0;
    player.safeX = cp.spawnX;
    activeSlideIndex = idx;

    // Reset goombas in this zone if needed
    goombas.forEach((g) => {
      if (g.x >= cp.spawnX - 100) {
        g.alive = true;
        g.squashTimer = 0;
      }
    });

    updateHud();
    if (openModalImmediately) {
      openSlide(idx, false);
    } else {
      closeSlide();
    }
  }

  function resetCourse() {
    player.x = 110;
    player.y = GROUND_Y - player.h;
    player.vx = 0;
    player.vy = 0;
    player.safeX = 110;
    coinsCollected = 1;
    checkpoints.forEach((c, i) => (c.triggered = i === 0));
    qBlocks.forEach((q, i) => (q.hit = i === 0));
    goombas.forEach((g) => {
      g.alive = true;
      g.squashTimer = 0;
    });
    resetBossState();
    worldCoins.forEach((c) => (c.collected = false));
    activeSlideIndex = 0;
    tutorialShown = false;
    updateHud();
    closeSlide();
    showToast("PETUALANGAN DIMULAI! LEWATI RINTANGAN PERTAMA!");
  }

  // Resize Handler
  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.max(320, Math.floor(rect.width));
    canvas.height = Math.max(280, Math.floor(rect.height));
    scaleFactor = canvas.height / LOGICAL_H;
    viewW = canvas.width / scaleFactor;
    ctx.imageSmoothingEnabled = false;
  }

  window.addEventListener("resize", resizeCanvas);

  function startPresentation(enableAuto = false) {
    if (!onLanding) return;
    onLanding = false;
    landingScreen.classList.add("hidden");
    if (enableAuto && !autoRun) {
      autoRun = true;
      btnAutoRun.classList.add("active");
      btnAutoRun.textContent = "⏸ AUTO ON";
    }
    window.retroAudio.slideOpen();
    openSlide(0, false);
  }

  // Input Listeners
  window.addEventListener("keydown", (e) => {
    if (onLanding) {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        startPresentation(false);
      }
      return;
    }

    if (bossDialogue.active) {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        advanceBossDialogue();
      } else if (e.code === "Escape") {
        e.preventDefault();
        beginBossBattleAnimation();
      }
      return;
    }

    if (bossCutscene.active) {
      if (e.code === "Space" || e.code === "Enter" || e.code === "Escape") {
        e.preventDefault();
        finishBossCutscene();
      }
      return;
    }

    if (pausedForSlide) {
      if (e.code === "Space" || e.code === "Enter" || e.code === "Escape") {
        e.preventDefault();
        if (e.code === "Escape") {
          closeSlide();
        } else if (isClosingSlide) {
          resetCourse();
        } else if (activeSlideIndex === window.SLIDES.length - 1) {
          startBossCutscene();
        } else {
          closeSlide();
        }
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        if (isClosingSlide) return;
        if (activeSlideIndex === window.SLIDES.length - 1) {
          startBossCutscene();
        } else if (activeSlideIndex < window.SLIDES.length - 1) {
          openSlide(activeSlideIndex + 1, false);
        }
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        if (isClosingSlide) {
          openSlide(window.SLIDES.length - 1, false);
        } else if (activeSlideIndex > 0) {
          openSlide(activeSlideIndex - 1, false);
        }
      }
      return;
    }

    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      keys.left = true;
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      keys.right = true;
    } else if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      keys.jump = true;
    } else if (e.code === "KeyR") {
      toggleAutoRun();
    } else if (e.code === "KeyM") {
      toggleSound();
    } else if (e.code === "KeyS") {
      openSlide(activeSlideIndex, false);
    } else if (e.key >= "1" && e.key <= "9") {
      jumpToStage(parseInt(e.key, 10) - 1, true);
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") keys.jump = false;
  });

  // Button Events
  function toggleAutoRun() {
    autoRun = !autoRun;
    btnAutoRun.classList.toggle("active", autoRun);
    btnAutoRun.textContent = autoRun ? "⏸ AUTO ON" : "▶ AUTO";
    showToast(autoRun ? "MODE AUTO-JALAN AKTIF!" : "MODE KONTROL MANUAL");
  }

  function toggleSound() {
    const on = window.retroAudio.toggle();
    btnSound.textContent = on ? "🔊 SFX" : "🔇 MUTE";
    btnSound.classList.toggle("muted", !on);
  }

  btnStartPresentation.addEventListener("click", () => startPresentation(false));
  btnStartAuto.addEventListener("click", () => startPresentation(true));
  btnDlgNext.addEventListener("click", (e) => {
    e.stopPropagation();
    advanceBossDialogue();
  });
  btnDlgSkip.addEventListener("click", (e) => {
    e.stopPropagation();
    beginBossBattleAnimation();
  });
  bossDialogueOverlay.addEventListener("click", advanceBossDialogue);
  btnAutoRun.addEventListener("click", toggleAutoRun);
  btnSkipCutscene.addEventListener("click", finishBossCutscene);
  btnSound.addEventListener("click", toggleSound);
  btnOpenSlide.addEventListener("click", () => openSlide(activeSlideIndex, false));
  btnCloseSlide.addEventListener("click", closeSlide);
  btnPrevSlide.addEventListener("click", () => {
    if (isClosingSlide) {
      openSlide(window.SLIDES.length - 1, false);
    } else if (activeSlideIndex > 0) {
      openSlide(activeSlideIndex - 1, false);
    }
  });
  btnContinueGame.addEventListener("click", () => {
    if (isClosingSlide) {
      resetCourse();
    } else if (activeSlideIndex === window.SLIDES.length - 1) {
      startBossCutscene();
    } else {
      closeSlide();
    }
  });

  // Touch Buttons
  function bindHold(el, keyName) {
    const on = (e) => {
      e.preventDefault();
      keys[keyName] = true;
    };
    const off = (e) => {
      e.preventDefault();
      keys[keyName] = false;
    };
    el.addEventListener("touchstart", on, { passive: false });
    el.addEventListener("touchend", off, { passive: false });
    el.addEventListener("mousedown", on);
    el.addEventListener("mouseup", off);
    el.addEventListener("mouseleave", off);
  }
  bindHold(touchLeft, "left");
  bindHold(touchRight, "right");
  bindHold(touchJump, "jump");

  // Helper: Check if x is inside a pit
  function isOverPit(x, w) {
    const center = x + w / 2;
    return pits.some((p) => center > p.x + 8 && center < p.x + p.w - 8);
  }

  // Helper: Auto-run AI lookahead so presenter never fails a jump in Auto mode
  function computeAutoRunInputs() {
    let wantLeft = false;
    let wantRight = true;
    let wantJump = false;

    const frontX = player.x + player.w;

    // Jump before pits
    for (const p of pits) {
      if (frontX >= p.x - 36 && player.x < p.x + 30) {
        wantJump = true;
      }
      // Also jump off stepping brick inside pit
      if (player.x > p.x + 30 && player.x < p.x + p.w && player.onGround) {
        wantJump = true;
      }
    }

    // Jump before pipes
    for (const pipe of pipes) {
      if (frontX >= pipe.x - 68 && player.x < pipe.x + pipe.w * 0.4) {
        wantJump = true;
      }
    }

    // Jump before brick steps
    for (const plat of platforms) {
      if (frontX >= plat.x - 45 && player.x < plat.x && plat.y < GROUND_Y - 10) {
        wantJump = true;
      }
    }

    // Jump over approaching Goombas
    for (const g of goombas) {
      if (!g.alive) continue;
      const dist = g.x - frontX;
      if (dist > -10 && dist < 85) {
        wantJump = true;
      }
    }

    return { wantLeft, wantRight, wantJump };
  }

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function arcPos(t, t0, t1, x0, x1, peakY, startY, endY) {
    const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
    const x = x0 + (x1 - x0) * u;
    const linY = startY + (endY - startY) * u;
    const midBase = (startY + endY) * 0.5;
    const lift = (midBase - peakY) * 4 * u * (1 - u);
    return { x, y: linY - lift };
  }

  function updateBossCutscene(dt) {
    bossCutscene.time += dt;
    const t = bossCutscene.time;
    const groundPlayerY = GROUND_Y - player.h;
    const bossTopY = GROUND_Y - boss.h - player.h;

    if (boss.hurtTimer > 0) boss.hurtTimer -= dt;

    // Move any active cutscene fireball
    for (let i = bossFireballs.length - 1; i >= 0; i--) {
      bossFireballs[i].x += bossFireballs[i].vx * dt;
      if (bossFireballs[i].x < 6470) bossFireballs.splice(i, 1);
    }

    if (t < 0.55) {
      // Face-off: Boss strides forward roaring
      const u = t / 0.55;
      boss.x = 6770 - 30 * u;
      boss.roaring = true;
      player.x = 6545;
      player.y = groundPlayerY;
      player.onGround = true;
      player.facing = 1;
    } else if (t < 1.05) {
      // Hit 1: Opening leap onto Boss's head
      const p = arcPos(t, 0.55, 1.05, 6545, 6750, 315, groundPlayerY, bossTopY);
      player.x = p.x;
      player.y = p.y;
      player.onGround = false;
      player.facing = 1;
    } else if (t < 1.45) {
      if (!bossCutscene.hit1) {
        bossCutscene.hit1 = true;
        boss.hp = 2;
        boss.hurtTimer = 0.35;
        window.retroAudio.bossHit();
        spawnParticles(boss.x + boss.w / 2, boss.y + 8, "#FBC02D", 18, 250);
      }
      const p = arcPos(t, 1.05, 1.45, 6750, 6580, 330, bossTopY, groundPlayerY);
      player.x = p.x;
      player.y = p.y;
      player.onGround = false;
      player.facing = 1;
    } else if (t < 1.60) {
      if (!bossCutscene.fireShot) {
        bossCutscene.fireShot = true;
        bossFireballs.push({ x: boss.x - 16, y: GROUND_Y - 34, w: 24, h: 24, vx: -270 });
      }
      const u = (t - 1.45) / 0.15;
      player.x = 6580 + 20 * u;
      player.y = groundPlayerY;
      player.onGround = true;
      player.walkFrame += dt * 12;
    } else if (t < 2.15) {
      // Hit 2: Leap over fireball onto Boss's head
      const p = arcPos(t, 1.60, 2.15, 6600, 6750, 305, groundPlayerY, bossTopY);
      player.x = p.x;
      player.y = p.y;
      player.onGround = false;
    } else if (t < 2.55) {
      if (!bossCutscene.hit2) {
        bossCutscene.hit2 = true;
        boss.hp = 1;
        boss.hurtTimer = 0.4;
        bossFireballs.length = 0;
        window.retroAudio.bossHit();
        spawnParticles(boss.x + boss.w / 2, boss.y + 8, "#F97316", 22, 280);
      }
      const p = arcPos(t, 2.15, 2.55, 6750, 6565, 320, bossTopY, groundPlayerY);
      player.x = p.x;
      player.y = p.y;
      player.onGround = false;
    } else if (t < 3.15) {
      // Hit 3: Super Finisher Leap!
      const p = arcPos(t, 2.55, 3.15, 6565, 6755, 250, groundPlayerY, bossTopY);
      player.x = p.x;
      player.y = p.y;
      player.onGround = false;
    } else if (t < 3.65) {
      if (!bossCutscene.hit3) {
        bossCutscene.hit3 = true;
        boss.hp = 0;
        boss.alive = false;
        boss.defeated = true;
        bossFireballs.length = 0;
        window.retroAudio.bossDefeat();
        spawnParticles(boss.x + boss.w / 2, boss.y + 30, "#E52521", 28, 340);
        spawnParticles(boss.x + boss.w / 2, boss.y + 30, "#FBC02D", 28, 300);
        spawnParticles(boss.x + boss.w / 2, boss.y + 30, "#4ADE80", 24, 280);
      }
      boss.y += 320 * dt;
      const p = arcPos(t, 3.15, 3.65, 6755, 6655, 300, bossTopY, groundPlayerY);
      player.x = p.x;
      player.y = p.y;
      player.onGround = false;
    } else if (t < 4.55) {
      boss.y += 320 * dt;
      if (t >= 3.75 && t <= 4.25) {
        if (!bossCutscene.victoryHop) {
          bossCutscene.victoryHop = true;
          window.retroAudio.coin();
          spawnParticles(6655 + 20, 260, "#FBC02D", 20, 260);
          spawnParticles(6800, 220, "#38BDF8", 20, 260);
        }
        const p = arcPos(t, 3.75, 4.25, 6655, 6655, 355, groundPlayerY, groundPlayerY);
        player.x = p.x;
        player.y = p.y;
        player.onGround = false;
      } else {
        player.x = 6655;
        player.y = groundPlayerY;
        player.onGround = true;
      }
    } else {
      finishBossCutscene();
      return;
    }

    const targetCam = Math.max(0, Math.min(WORLD_W - viewW, 6700 - viewW * 0.5));
    cameraX += (targetCam - cameraX) * Math.min(1, dt * 8);
  }

  // Physics & Update Loop
  function update(dt) {
    animTime += dt;

    // Ambient sky dragons & birds always fly across the world
    for (const d of skyDragons) {
      d.x += d.vx * dt;
      if (d.dir > 0 && d.x > viewW + 120) d.x = -120;
      else if (d.dir < 0 && d.x < -120) d.x = viewW + 120;
    }
    for (const b of skyBirds) {
      b.x += b.vx * dt;
      if (b.dir > 0 && b.x > viewW + 80) b.x = -80;
      else if (b.dir < 0 && b.x < -80) b.x = viewW + 80;
    }

    // Update particles even while slide is open for fireworks!
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 650 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    if (onLanding) return;

    if (bossDialogue.active) {
      const line = BOSS_DIALOGUE_LINES[bossDialogue.lineIdx];
      if (bossDialogue.charCount < line.text.length) {
        bossDialogue.typeTimer += dt * 34;
        while (bossDialogue.typeTimer >= 1 && bossDialogue.charCount < line.text.length) {
          bossDialogue.typeTimer -= 1;
          bossDialogue.charCount += 1;
          if (bossDialogue.charCount % 3 === 1) {
            window.retroAudio.dialogueBlip(line.speaker);
          }
        }
        renderDialogueState();
      } else {
        bossDialogue.holdTimer += dt;
        if (bossDialogue.holdTimer >= 2.4) {
          advanceBossDialogue();
        }
      }
      return;
    }

    if (bossCutscene.active) {
      updateBossCutscene(dt);
      return;
    }

    if (pausedForSlide) return;

    if (player.invulnTimer > 0) player.invulnTimer -= dt;

    // Determine movement inputs
    let moveLeft = keys.left;
    let moveRight = keys.right;
    let doJump = keys.jump;

    if (autoRun && !moveLeft && !moveRight) {
      const ai = computeAutoRunInputs();
      moveLeft = ai.wantLeft;
      moveRight = ai.wantRight;
      if (ai.wantJump) doJump = true;
    }

    // Horizontal velocity
    if (moveLeft && !moveRight) {
      player.vx = -MOVE_SPEED;
      player.facing = -1;
    } else if (moveRight && !moveLeft) {
      player.vx = MOVE_SPEED;
      player.facing = 1;
    } else {
      player.vx *= 0.72;
      if (Math.abs(player.vx) < 8) player.vx = 0;
    }

    // Jump
    if (doJump && player.onGround) {
      player.vy = JUMP_VEL;
      player.onGround = false;
      window.retroAudio.jump();
    }

    // Apply gravity
    player.vy = Math.min(1150, player.vy + GRAVITY * dt);

    // Move X & resolve pipe horizontal collisions
    player.x += player.vx * dt;
    player.x = Math.max(20, Math.min(WORLD_W - player.w - 20, player.x));

    for (const pipe of pipes) {
      const pipeRect = { x: pipe.x, y: GROUND_Y - pipe.h, w: pipe.w, h: pipe.h };
      if (aabb(player, pipeRect)) {
        if (player.vx > 0) player.x = pipeRect.x - player.w;
        else if (player.vx < 0) player.x = pipeRect.x + pipeRect.w;
      }
    }

    // Move Y & resolve vertical collisions
    const prevY = player.y;
    player.y += player.vy * dt;
    player.onGround = false;

    // Ground collision (except pits)
    if (!isOverPit(player.x, player.w)) {
      if (player.y + player.h >= GROUND_Y && prevY + player.h <= GROUND_Y + 26) {
        player.y = GROUND_Y - player.h;
        player.vy = 0;
        player.onGround = true;
        // Record safe ground position before hazards
        const nearPit = pits.some((p) => Math.abs(player.x - p.x) < 60);
        if (!nearPit) player.safeX = player.x;
      }
    }

    // Pipe top collisions
    for (const pipe of pipes) {
      const pipeTop = GROUND_Y - pipe.h;
      if (
        player.x + player.w > pipe.x + 4 &&
        player.x < pipe.x + pipe.w - 4 &&
        player.vy >= 0 &&
        prevY + player.h <= pipeTop + 14 &&
        player.y + player.h >= pipeTop
      ) {
        player.y = pipeTop - player.h;
        player.vy = 0;
        player.onGround = true;
      }
    }

    // Brick Platforms
    for (const plat of platforms) {
      if (aabb(player, plat)) {
        if (player.vy >= 0 && prevY + player.h <= plat.y + 16) {
          player.y = plat.y - player.h;
          player.vy = 0;
          player.onGround = true;
        } else if (player.vy < 0 && prevY >= plat.y + plat.h - 12) {
          player.y = plat.y + plat.h;
          player.vy = 60;
          window.retroAudio.bump();
        }
      }
    }

    // Question Blocks (solid + bump from below to open slide!)
    for (const qb of qBlocks) {
      if (qb.bounceY < 0) qb.bounceY = Math.min(0, qb.bounceY + 90 * dt);
      if (aabb(player, qb)) {
        if (player.vy >= 0 && prevY + player.h <= qb.y + 16) {
          player.y = qb.y - player.h;
          player.vy = 0;
          player.onGround = true;
        } else if (player.vy < 0 && prevY >= qb.y + qb.h - 16) {
          player.y = qb.y + qb.h;
          player.vy = 80;
          qb.bounceY = -12;
          if (!qb.hit) {
            qb.hit = true;
            coinsCollected++;
            window.retroAudio.coin();
            spawnParticles(qb.x + qb.w / 2, qb.y, "#FBC02D", 12, 240);
          } else {
            window.retroAudio.bump();
          }
          // Mark checkpoint triggered & open slide!
          checkpoints[qb.slideIdx].triggered = true;
          openSlide(qb.slideIdx, true);
          return;
        }
      }
    }

    // Pit recovery (forgiving spring bounce so presentation never soft-locks!)
    if (player.y > LOGICAL_H + 30) {
      window.retroAudio.bump();
      player.x = Math.max(40, player.safeX - 50);
      player.y = GROUND_Y - player.h - 120;
      player.vy = 0;
      showToast("UPS! LOMPATI RINTANGANNYA!");
    }

    // Goombas update & collision
    for (const g of goombas) {
      if (!g.alive) {
        if (g.squashTimer > 0) g.squashTimer -= dt;
        continue;
      }
      g.x += g.vx * dt;
      if (g.x <= g.minX) {
        g.x = g.minX;
        g.vx = Math.abs(g.vx);
      } else if (g.x >= g.maxX) {
        g.x = g.maxX;
        g.vx = -Math.abs(g.vx);
      }

      if (aabb(player, g)) {
        // Stomp from above
        if (player.vy > 0 && prevY + player.h <= g.y + 20) {
          g.alive = false;
          g.squashTimer = 0.6;
          player.vy = -480;
          coinsCollected++;
          window.retroAudio.stomp();
          spawnParticles(g.x + g.w / 2, g.y + 10, "#FBC02D", 10, 200);
          updateHud();
        } else if (player.invulnTimer <= 0) {
          // Gentle knockback (no game over!)
          player.invulnTimer = 1.0;
          player.vy = -340;
          player.x = Math.max(30, player.x - 55);
          window.retroAudio.bump();
          showToast("HATI-HATI GOOMBA! LOMPATI DARI ATAS!");
        }
      }
    }

    // Collectible Coins
    for (const c of worldCoins) {
      if (c.collected) continue;
      const coinRect = { x: c.x, y: c.y, w: 30, h: 36 };
      if (aabb(player, coinRect)) {
        c.collected = true;
        coinsCollected++;
        window.retroAudio.coin();
        spawnParticles(c.x + 15, c.y + 15, "#FBC02D", 8, 170);
        updateHud();
      }
    }

    // Checkpoints (Passing obstacle triggers slide!)
    for (const cp of checkpoints) {
      if (!cp.triggered && player.x + player.w / 2 >= cp.triggerX) {
        cp.triggered = true;
        coinsCollected++;
        if (qBlocks[cp.slideIdx]) qBlocks[cp.slideIdx].hit = true;
        spawnParticles(player.x + player.w / 2, player.y, "#FBC02D", 18, 280);
        if (cp.slideIdx === 8) {
          // Course clear fireworks!
          spawnParticles(7440, 210, "#E52521", 22, 340);
          spawnParticles(7500, 170, "#4ADE80", 22, 340);
          spawnParticles(7380, 180, "#FBC02D", 22, 340);
        }
        openSlide(cp.slideIdx, true);
        return;
      }
    }

    // Walk animation
    if (player.onGround && Math.abs(player.vx) > 25) {
      player.walkFrame += dt * 11;
    } else {
      player.walkFrame = 0;
    }

    // Smooth camera follow
    const targetCam = Math.max(0, Math.min(WORLD_W - viewW, player.x - viewW * 0.34));
    cameraX += (targetCam - cameraX) * Math.min(1, dt * 8);
  }

  // Drawing Helpers
  function drawBrickGround() {
    const tileW = 48;
    const startCol = Math.floor(cameraX / tileW);
    const endCol = Math.ceil((cameraX + viewW) / tileW);

    for (let col = startCol; col <= endCol; col++) {
      const tx = col * tileW;
      // Check if this column is inside a pit
      const inPit = pits.some((p) => tx + tileW * 0.5 > p.x && tx + tileW * 0.5 < p.x + p.w);
      if (inPit) continue;

      // Brick surface at GROUND_Y to LOGICAL_H
      ctx.fillStyle = "#D84315";
      ctx.fillRect(tx, GROUND_Y, tileW, LOGICAL_H - GROUND_Y);

      // Top dark highlight & brick lines
      ctx.fillStyle = "#111111";
      ctx.fillRect(tx, GROUND_Y, tileW, 4);
      ctx.fillRect(tx, GROUND_Y + 46, tileW, 4);
      ctx.fillRect(tx + 22, GROUND_Y, 4, 48);
      ctx.fillRect(tx + tileW - 4, GROUND_Y + 48, 4, 52);

      // Brick light top bevel
      ctx.fillStyle = "#F4511E";
      ctx.fillRect(tx + 2, GROUND_Y + 6, tileW - 6, 6);
    }

    // Draw Pit Hazards (Rain flood water / Boss lava-water)
    for (const p of pits) {
      if (p.x + p.w < cameraX || p.x > cameraX + viewW) continue;
      if (p.type === "rain") {
        // Animated rain drops & water waves
        ctx.fillStyle = "#0284C7";
        ctx.fillRect(p.x, GROUND_Y + 26, p.w, LOGICAL_H - GROUND_Y);
        ctx.fillStyle = "#38BDF8";
        ctx.fillRect(p.x, GROUND_Y + 22, p.w, 8);
        for (let wx = p.x; wx < p.x + p.w - 32; wx += 64) {
          ctx.drawImage(window.SPRITES.rainWave, wx, GROUND_Y - 6 + Math.sin(animTime * 4 + wx) * 3);
        }
      } else if (p.type === "boss") {
        ctx.fillStyle = "#B91C1C";
        ctx.fillRect(p.x, GROUND_Y + 30, p.w, LOGICAL_H - GROUND_Y);
        ctx.fillStyle = "#F59E0B";
        ctx.fillRect(p.x, GROUND_Y + 24, p.w, 8);
      }
    }
  }

  function drawPipe(pipe) {
    const px = pipe.x;
    const py = GROUND_Y - pipe.h;
    const pw = pipe.w;
    const ph = pipe.h;
    const lipH = 26;

    // Pipe body
    ctx.fillStyle = "#00A800";
    ctx.fillRect(px + 6, py + lipH, pw - 12, ph - lipH);
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(px + 12, py + lipH, 14, ph - lipH);
    ctx.fillStyle = "#006400";
    ctx.fillRect(px + pw - 18, py + lipH, 10, ph - lipH);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    ctx.strokeRect(px + 6, py + lipH, pw - 12, ph - lipH);

    // Pipe lip
    ctx.fillStyle = "#00A800";
    ctx.fillRect(px, py, pw, lipH);
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(px + 8, py + 4, 16, lipH - 8);
    ctx.strokeRect(px, py, pw, lipH);

    // Label on pipe
    if (pipe.label) {
      ctx.fillStyle = "#FFF8E7";
      ctx.font = "bold 9px 'Press Start 2P', monospace";
      ctx.textAlign = "center";
      ctx.fillText(pipe.label, px + pw / 2, py + lipH + 26);
    }
  }

  function drawCheckpointMarkers() {
    checkpoints.forEach((cp, idx) => {
      if (idx === 0) return; // Cover is start arch
      const mx = cp.triggerX;
      if (mx < cameraX - 160 || mx > cameraX + viewW + 160) return;

      if (idx < 8) {
        // Checkpoint Pole + Banner
        ctx.fillStyle = "#111111";
        ctx.fillRect(mx - 3, GROUND_Y - 120, 6, 120);
        const flagColor = cp.triggered ? "#00A800" : "#FBC02D";
        ctx.fillStyle = flagColor;
        ctx.fillRect(mx + 3, GROUND_Y - 116, 48, 28);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 3;
        ctx.strokeRect(mx + 3, GROUND_Y - 116, 48, 28);

        ctx.fillStyle = "#111111";
        ctx.font = "bold 10px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${idx + 1}/9`, mx + 27, GROUND_Y - 97);

        // Stage Label Pill above checkpoint
        ctx.fillStyle = "rgba(17, 17, 17, 0.85)";
        ctx.fillRect(mx - 64, GROUND_Y - 152, 134, 22);
        ctx.fillStyle = "#FFF8E7";
        ctx.font = "8px 'Press Start 2P', monospace";
        ctx.fillText(window.SLIDES[idx].shortTitle.toUpperCase(), mx + 3, GROUND_Y - 137);
      } else {
        // Final Goal Flagpole + Super Star
        ctx.fillStyle = "#E5E7EB";
        ctx.fillRect(mx - 4, GROUND_Y - 290, 8, 290);
        ctx.strokeStyle = "#111111";
        ctx.lineWidth = 3;
        ctx.strokeRect(mx - 4, GROUND_Y - 290, 8, 290);

        // Flag
        const flagY = cp.triggered ? GROUND_Y - 278 : GROUND_Y - 165;
        ctx.fillStyle = "#E52521";
        ctx.beginPath();
        ctx.moveTo(mx + 4, flagY);
        ctx.lineTo(mx + 78, flagY + 22);
        ctx.lineTo(mx + 4, flagY + 44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Spinning Star on top
        const bob = Math.sin(animTime * 4) * 5;
        ctx.drawImage(window.SPRITES.star, mx - 21, GROUND_Y - 336 + bob);
      }
    });
  }

  function drawBackgroundScenery() {
    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    skyGrad.addColorStop(0, "#4A86F7");
    skyGrad.addColorStop(1, "#7BB4FF");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, viewW, LOGICAL_H);

    // Pixel Sun with gentle halo
    const sunBob = Math.sin(animTime * 2) * 2;
    ctx.fillStyle = "rgba(253, 224, 71, 0.22)";
    ctx.beginPath();
    ctx.arc(96, 68 + sunBob, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(window.SPRITES.sun, 68, 40 + sunBob);

    // Distant Gunung Lawu Mountain Silhouettes (far parallax)
    const mtnOffset = -(cameraX * 0.14) % 480;
    for (let mx = mtnOffset - 320; mx < viewW + 320; mx += 480) {
      ctx.fillStyle = "#3E6AD4";
      ctx.beginPath();
      ctx.moveTo(mx, GROUND_Y);
      ctx.lineTo(mx + 140, GROUND_Y - 195);
      ctx.lineTo(mx + 290, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#3359B8";
      ctx.beginPath();
      ctx.moveTo(mx + 180, GROUND_Y);
      ctx.lineTo(mx + 330, GROUND_Y - 155);
      ctx.lineTo(mx + 480, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }

    // Parallax Clouds (plus slow ambient drift)
    const cloudOffset = -((cameraX * 0.28 + animTime * 10) % 440);
    for (let cx = cloudOffset - 220; cx < viewW + 220; cx += 440) {
      ctx.drawImage(window.SPRITES.cloud, cx, 66);
      ctx.drawImage(window.SPRITES.cloud, cx + 210, 122);
    }

    // Flying Pixel Dragons across the sky (Emerald & Crimson variants with fire-breath puff)
    for (const d of skyDragons) {
      const bobY = d.y + Math.sin(animTime * 4 + d.phase) * 9;
      const flapUp = Math.floor(animTime * 5.5 + d.phase) % 2 === 0;
      const dSpr = d.kind === "crimson"
        ? (flapUp ? window.SPRITES.dragonRed1 : window.SPRITES.dragonRed2)
        : (flapUp ? window.SPRITES.dragon1 : window.SPRITES.dragon2);
      const dw = dSpr.width * d.scale;
      const dh = dSpr.height * d.scale;

      ctx.save();
      if (d.dir === -1) {
        ctx.translate(d.x + dw, bobY);
        ctx.scale(-1, 1);
      } else {
        ctx.translate(d.x, bobY);
      }
      ctx.drawImage(dSpr, 0, 0, dw, dh);

      // Periodic flickering fire breath puff from snout
      const breathPhase = (animTime + d.phase) % 3.2;
      if (breathPhase < 0.75) {
        const puffX = dw + 2 + breathPhase * 24;
        const puffY = dh * 0.38 + Math.sin(animTime * 28) * 2;
        const fSpr = Math.floor(animTime * 16) % 2 === 0 ? window.SPRITES.fireball1 : window.SPRITES.fireball2;
        ctx.globalAlpha = Math.max(0.25, 1 - breathPhase / 0.75);
        ctx.drawImage(fSpr, puffX, puffY, 18 * d.scale, 16 * d.scale);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    // Flying Pixel Birds
    for (const b of skyBirds) {
      const bobY = b.y + Math.sin(animTime * 6 + b.phase) * 5;
      const bSpr = Math.floor(animTime * 9 + b.phase) % 2 === 0 ? window.SPRITES.bird1 : window.SPRITES.bird2;
      ctx.save();
      if (b.dir === -1) {
        ctx.translate(b.x + bSpr.width, bobY);
        ctx.scale(-1, 1);
        ctx.drawImage(bSpr, 0, 0);
      } else {
        ctx.drawImage(bSpr, b.x, bobY);
      }
      ctx.restore();
    }

    // Parallax Hills, Pine Trees & Bushes
    const hillOffset = -(cameraX * 0.45) % 520;
    for (let hx = hillOffset - 260; hx < viewW + 260; hx += 520) {
      ctx.drawImage(window.SPRITES.hill, hx, GROUND_Y - 64);
      ctx.drawImage(window.SPRITES.hill, hx + 250, GROUND_Y - 52, 110, 52);
      ctx.drawImage(window.SPRITES.pineTree, hx + 165, GROUND_Y - window.SPRITES.pineTree.height);
      ctx.drawImage(window.SPRITES.bush, hx + 375, GROUND_Y - window.SPRITES.bush.height + 4);
    }
  }

  function render() {
    ctx.save();
    ctx.scale(scaleFactor, scaleFactor);
    ctx.imageSmoothingEnabled = false;

    drawBackgroundScenery();

    // World Space Translation
    ctx.save();
    ctx.translate(-cameraX, 0);

    // Welcome Title Board in World 1-1
    ctx.fillStyle = "#111111";
    ctx.fillRect(62, GROUND_Y - 170, 260, 72);
    ctx.fillStyle = "#FFF8E7";
    ctx.fillRect(66, GROUND_Y - 166, 252, 64);
    ctx.fillStyle = "#E52521";
    ctx.font = "bold 11px 'Press Start 2P', monospace";
    ctx.textAlign = "center";
    ctx.fillText("SUPER ARIMA vs SARIMA", 192, GROUND_Y - 140);
    ctx.fillStyle = "#111111";
    ctx.font = "8px 'Press Start 2P', monospace";
    ctx.fillText("JALAN KE KANAN ▶", 192, GROUND_Y - 116);

    // Boss Castle Arena Backdrop (dark fortress wall & torches)
    if (cameraX + viewW >= BOSS_ARENA_X - 30 && cameraX <= BOSS_ARENA_X + BOSS_ARENA_W + 60) {
      const castleX = BOSS_ARENA_X;
      const castleW = BOSS_ARENA_W;
      ctx.fillStyle = "#1E1B2E";
      ctx.fillRect(castleX, GROUND_Y - 260, castleW, 260);
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 4;
      ctx.strokeRect(castleX, GROUND_Y - 260, castleW, 260);

      // Castle Battlements (Merlons) along top
      for (let mx = castleX; mx < castleX + castleW - 20; mx += 44) {
        ctx.fillStyle = "#312E4A";
        ctx.fillRect(mx, GROUND_Y - 284, 28, 24);
        ctx.strokeRect(mx, GROUND_Y - 284, 28, 24);
      }

      // Stone Brick Pillars & Flickering Torches
      const torchPositions = [6565, 6725, 6885];
      for (const tx of torchPositions) {
        ctx.fillStyle = "#2A263D";
        ctx.fillRect(tx - 16, GROUND_Y - 256, 32, 256);
        // Torch holder
        ctx.fillStyle = "#78350F";
        ctx.fillRect(tx - 5, GROUND_Y - 175, 10, 26);
        // Animated flame
        const flicker = Math.sin(animTime * 16 + tx) * 3;
        ctx.fillStyle = "#F97316";
        ctx.fillRect(tx - 8, GROUND_Y - 196 + flicker * 0.4, 16, 20);
        ctx.fillStyle = "#FDE047";
        ctx.fillRect(tx - 4, GROUND_Y - 190 + flicker * 0.5, 8, 12);
      }
    }

    // Ground & Pits
    drawBrickGround();

    // Brick Platforms
    for (const plat of platforms) {
      if (plat.x + plat.w < cameraX || plat.x > cameraX + viewW) continue;
      ctx.fillStyle = "#D84315";
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 3;
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = "#F4511E";
      ctx.fillRect(plat.x + 3, plat.y + 3, plat.w - 6, 5);
    }

    // Pipes
    for (const pipe of pipes) {
      if (pipe.x + pipe.w < cameraX || pipe.x > cameraX + viewW) continue;
      drawPipe(pipe);
    }

    // Question Blocks
    for (const qb of qBlocks) {
      if (qb.x + qb.w < cameraX || qb.x > cameraX + viewW) continue;
      const spr = qb.hit ? window.SPRITES.usedBlock : window.SPRITES.qBlock;
      ctx.drawImage(spr, qb.x, qb.y + qb.bounceY);
    }

    // Collectible Coins
    for (const c of worldCoins) {
      if (c.collected) continue;
      if (c.x + 30 < cameraX || c.x > cameraX + viewW) continue;
      const bob = Math.sin(animTime * 5 + c.x) * 4;
      ctx.drawImage(window.SPRITES.coin, c.x, c.y + bob);
    }

    // Checkpoints & Goal Flagpole
    drawCheckpointMarkers();

    // Goombas
    for (const g of goombas) {
      if (g.x + g.w < cameraX || g.x > cameraX + viewW) continue;
      if (g.alive) {
        ctx.drawImage(window.SPRITES.goomba, g.x, g.y);
      } else if (g.squashTimer > 0) {
        ctx.drawImage(window.SPRITES.goomba, g.x, g.y + 24, g.w, 16);
      }
    }

    // Cutscene Boss ("BOSS LAG-12")
    if ((bossCutscene.active || bossDialogue.active) && boss.y < LOGICAL_H + 100) {
      if (boss.alive) {
        const shadowScale = Math.max(0.45, 1 - (GROUND_Y - (boss.y + boss.h)) / 240);
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.ellipse(boss.x + boss.w / 2, GROUND_Y - 2, (boss.w * 0.45) * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (boss.alive && boss.hp <= 1) {
        const auraPulse = 0.25 + 0.18 * Math.sin(animTime * 18);
        ctx.fillStyle = `rgba(239, 68, 68, ${auraPulse})`;
        ctx.beginPath();
        ctx.ellipse(boss.x + boss.w / 2, boss.y + boss.h / 2 + 4, boss.w * 0.62, boss.h * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (boss.hurtTimer <= 0 || Math.floor(animTime * 22) % 2 === 0) {
        let bossSpr = Math.floor(animTime * 6) % 2 === 0 ? window.SPRITES.boss1 : window.SPRITES.boss2;
        if (boss.roaring || bossFireballs.length > 0) bossSpr = window.SPRITES.boss2;
        if (boss.hp <= 1) bossSpr = window.SPRITES.bossEnraged;

        ctx.save();
        if (boss.facing === 1) {
          ctx.translate(boss.x + boss.w, boss.y);
          ctx.scale(-1, 1);
          ctx.drawImage(bossSpr, 0, 0);
        } else {
          ctx.drawImage(bossSpr, boss.x, boss.y);
        }
        ctx.restore();
      }

      if (boss.alive) {
        ctx.fillStyle = "rgba(17, 17, 17, 0.88)";
        ctx.fillRect(boss.x - 20, boss.y - 44, boss.w + 40, 34);
        ctx.fillStyle = boss.hp <= 1 ? "#F87171" : "#FBC02D";
        ctx.font = "7.5px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.fillText("BOSS LAG-12", boss.x + boss.w / 2, boss.y - 29);

        for (let i = 0; i < boss.maxHp; i++) {
          const pipX = boss.x + boss.w / 2 - 27 + i * 19;
          ctx.fillStyle = i < boss.hp ? "#E52521" : "#3F3F46";
          ctx.fillRect(pipX, boss.y - 22, 14, 8);
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(pipX, boss.y - 22, 14, 8);
        }
      }
    }

    // Cutscene Fireballs (animated flickering frames)
    const fbSpr = Math.floor(animTime * 14) % 2 === 0 ? window.SPRITES.fireball1 : window.SPRITES.fireball2;
    for (const fb of bossFireballs) {
      ctx.drawImage(fbSpr, fb.x, fb.y);
    }

    // Player (Mario)
    if (player.invulnTimer <= 0 || Math.floor(animTime * 16) % 2 === 0) {
      let spr = window.SPRITES.marioIdle;
      if (!player.onGround) {
        spr = window.SPRITES.marioJump;
      } else if (Math.abs(player.vx) > 25 || (bossCutscene.active && bossCutscene.time >= 1.45 && bossCutscene.time < 1.60)) {
        spr = Math.floor(player.walkFrame) % 2 === 0 ? window.SPRITES.marioWalk1 : window.SPRITES.marioWalk2;
      }

      ctx.save();
      if (player.facing === -1) {
        ctx.translate(player.x + player.w, player.y);
        ctx.scale(-1, 1);
        ctx.drawImage(spr, 0, 0);
      } else {
        ctx.drawImage(spr, player.x, player.y);
      }
      ctx.restore();
    }

    // Particles
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Cinema Letterbox Bars & Banner during Final Boss Defeat Cutscene
    if (bossCutscene.active) {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, viewW, 56);
      ctx.fillRect(0, LOGICAL_H - 42, viewW, 42);

      const bannerText = boss.defeated
        ? "🏆 BOSS LAG-12 DIKALAHKAN! SARIMA MENANG!"
        : "⚔ FINAL CUTSCENE: MENGALAHKAN BOSS LAG-12!";
      ctx.fillStyle = boss.defeated ? "#4ADE80" : "#FBC02D";
      ctx.font = "10px 'Press Start 2P', monospace";
      ctx.textAlign = "center";
      ctx.fillText(bannerText, viewW / 2, 34);
    }

    ctx.restore();
  }

  // Main Animation Loop
  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }

  // Boot Sequence (starts on Retro 2D Landing Page)
  resizeCanvas();
  buildStageMap();
  requestAnimationFrame(frame);
})();
