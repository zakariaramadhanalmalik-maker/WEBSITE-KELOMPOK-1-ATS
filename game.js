/**
 * SUPER ARIMA vs SARIMA — Interactive Platformer Presentation Engine
 */
(function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // UI Elements
  const hudWorld = document.getElementById("hud-world");
  const hudCharBadge = document.getElementById("hud-char-badge");
  const hudCoins = document.getElementById("hud-coins");
  const hudSlideNum = document.getElementById("hud-slide-num");
  const btnAutoRun = document.getElementById("btn-autorun");
  const btnSkipCutscene = document.getElementById("btn-skip-cutscene");
  const btnSound = document.getElementById("btn-sound");
  const btnOpenSlide = document.getElementById("btn-open-slide");
  const btnCastleDoor = document.getElementById("btn-castle-door");
  const gameToast = document.getElementById("game-toast");
  const gameToastText = document.getElementById("game-toast-text");
  const controlsHint = document.getElementById("controls-hint");
  const stageMapEl = document.getElementById("stage-map");

  // Landing Page Elements
  const landingScreen = document.getElementById("landing-screen");
  const characterGrid = document.getElementById("character-grid");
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
  const dlgTagMario = dlgCardMario.querySelector(".dlg-speaker-tag");
  const dlgTagBowser = dlgCardBowser.querySelector(".dlg-speaker-tag");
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
  const WORLD_W = 7860;
  const GRAVITY = 2100;
  const JUMP_VEL = -760;
  const MOVE_SPEED = 360;
  let activeJumpVel = JUMP_VEL;
  let activeMoveSpeed = MOVE_SPEED;
  let activeVaultDelay = 0.22;
  let selectedChar = (window.CHARACTERS && window.CHARACTERS[0]) || null;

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
  const skyButterflies = [
    { x: 160, y: GROUND_Y - 58, vx: 36, dir: 1, phase: 0.4 },
    { x: 420, y: GROUND_Y - 38, vx: -32, dir: -1, phase: 1.5 },
    { x: 690, y: GROUND_Y - 68, vx: 40, dir: 1, phase: 2.3 },
    { x: 910, y: GROUND_Y - 46, vx: -35, dir: -1, phase: 3.1 }
  ];
  const ambientSparkles = Array.from({ length: 18 }, (_, idx) => ({
    x: (idx * 67) % 1000,
    y: 70 + ((idx * 53) % 340),
    vx: 10 + (idx % 4) * 5,
    vy: -8 - (idx % 3) * 4,
    phase: idx * 0.7,
    size: idx % 3 === 0 ? 4 : 3
  }));
  const SKY_MOOD_STOPS = [
    { x: 1200, top: "#4A86F7", bottom: "#87C5FF", mtnFar: "#3E6AD4", mtnNear: "#3359B8", rain: 0 },
    { x: 3000, top: "#3878DF", bottom: "#A5D8FF", mtnFar: "#3B6EB8", mtnNear: "#2E5696", rain: 0 },
    { x: 4900, top: "#3B5B9D", bottom: "#7C9ED9", mtnFar: "#344E86", mtnNear: "#283D6E", rain: 0.75 },
    { x: 6600, top: "#4C2A6E", bottom: "#F97316", mtnFar: "#5A2D6E", mtnNear: "#3E1F4D", rain: 0 }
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
    pipePushTimer: 0,
    vaultTimer: 0,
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
    { x: 6465, w: 68, h: 86, label: "BOSS" }
  ];

  // Question Blocks (can be bumped from below for coin & re-opening slide!)
  const qBlocks = [
    { x: 375, y: 345, w: 48, h: 48, slideIdx: 0, hit: true, bounceY: 0 },
    { x: 960, y: 345, w: 48, h: 48, slideIdx: 1, hit: false, bounceY: 0 },
    { x: 1860, y: 335, w: 48, h: 48, slideIdx: 2, hit: false, bounceY: 0 },
    { x: 2770, y: 345, w: 48, h: 48, slideIdx: 3, hit: false, bounceY: 0 },
    { x: 3630, y: 335, w: 48, h: 48, slideIdx: 4, hit: false, bounceY: 0 },
    { x: 4630, y: 335, w: 48, h: 48, slideIdx: 5, hit: false, bounceY: 0 },
    { x: 5600, y: 345, w: 48, h: 48, slideIdx: 6, hit: false, bounceY: 0 },
    { x: 6635, y: 335, w: 48, h: 48, slideIdx: 7, hit: false, bounceY: 0 }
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
  const BOSS_ARENA_X = 6555;
  const BOSS_ARENA_W = 470;
  const boss = {
    x: 6835,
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

  let dialogueMode = "bowser"; // "bowser" | "peach"
  const PEACH_DIALOGUE_LINES = [
    { speaker: "peach", text: "Mario!! Kamu datang menyelamatkanku!" },
    { speaker: "mario", text: "Tentu saja, Princess! Rintangan lava tak akan menghentikanku!" },
    { speaker: "peach", text: "Terima kasih banyak, Mario! Kamu pahlawan sejati!" }
  ];

  // Enterable Castle Interior State (Lava Parkour + Princess Peach Hanging Cage Rescue)
  const CASTLE_W = 1480;
  const CASTLE_LAVA_Y = 514;
  let inCastle = false;
  let princessRescued = false;
  let castleSafeX = 85;
  let castleSafeY = GROUND_Y - player.h;
  let standingCastlePlat = null;
  const castleLedges = [
    { x: 0, y: GROUND_Y, w: 200, h: LOGICAL_H - GROUND_Y },
    { x: 1220, y: GROUND_Y, w: 260, h: LOGICAL_H - GROUND_Y }
  ];
  const castleStep = { x: 1235, y: 418, w: 85, h: 28, dx: 0, dy: 0, safe: true };
  const castlePlatforms = [
    { id: "c1", baseX: 245, baseY: 435, x: 245, y: 435, w: 115, h: 24, ampX: 0, ampY: 0, speed: 0, phase: 0, dx: 0, dy: 0, safe: true },
    { id: "c2", baseX: 435, baseY: 385, x: 435, y: 385, w: 112, h: 24, ampX: 52, ampY: 0, speed: 1.45, phase: 0, dx: 0, dy: 0, safe: false },
    { id: "c3", baseX: 645, baseY: 335, x: 645, y: 335, w: 112, h: 24, ampX: 0, ampY: 46, speed: 1.6, phase: 1.1, dx: 0, dy: 0, safe: false },
    { id: "c4", baseX: 835, baseY: 365, x: 835, y: 365, w: 105, h: 24, ampX: 0, ampY: 0, speed: 0, phase: 0, dx: 0, dy: 0, safe: true },
    { id: "c5", baseX: 1020, baseY: 315, x: 1020, y: 315, w: 112, h: 24, ampX: 46, ampY: 18, speed: 1.7, phase: 2.2, dx: 0, dy: 0, safe: false }
  ];
  const castleBonusCoin = { x: 872, y: 315, collected: false };
  const castleCutscene = {
    active: false,
    time: 0,
    lockBroken: false,
    heartsTimer: 0,
    cageLiftY: 0,
    peachY: 286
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
    { x: 6485, y: 315, collected: false }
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
    { slideIdx: 7, spawnX: 5920, triggerX: 6665, triggered: false, label: "STAGE 7: BOSS BATTLE" },
    { slideIdx: 8, spawnX: 7155, triggerX: 7500, triggered: false, label: "STAGE 8: COURSE CLEAR" }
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
    if (inCastle) {
      hudWorld.textContent = "CASTLE DUNGEON";
      hudSlideNum.textContent = princessRescued ? "SAVED ♥" : "RESCUE";
    } else {
      const slide = window.SLIDES[activeSlideIndex];
      hudWorld.textContent = slide.world;
      hudSlideNum.textContent = `${activeSlideIndex + 1}/9`;
    }
    hudCoins.textContent = `× ${String(coinsCollected).padStart(2, "0")}`;

    const dots = stageMapEl.querySelectorAll(".stage-dot");
    dots.forEach((dot, idx) => {
      dot.classList.toggle("active", !inCastle && idx === activeSlideIndex);
      dot.classList.toggle("cleared", checkpoints[idx].triggered);
    });
  }

  function activeDialogueLines() {
    const hero = selectedChar ? selectedChar.name : "Mario";
    if (dialogueMode === "peach") {
      return [
        { speaker: "peach", text: `${hero}!! Kamu datang menyelamatkanku!` },
        { speaker: "mario", text: "Tentu saja, Princess! Rintangan lava tak akan menghentikanku!" },
        { speaker: "peach", text: `Terima kasih banyak, ${hero}! Kamu pahlawan sejati!` }
      ];
    }
    return [
      { speaker: "mario", text: "Bowserr??" },
      { speaker: "bowser", text: `Halo ${hero}, kita bertemu akhirnya.` },
      { speaker: "mario", text: "Aku disini untuk mengakhiri presentasimu" },
      { speaker: "bowser", text: "Cobalah kalau bisa" }
    ];
  }

  function drawPortraitCanvases() {
    const draw = (canvasEl, spr) => {
      if (!canvasEl || !spr) return;
      const pctx = canvasEl.getContext("2d");
      pctx.imageSmoothingEnabled = false;
      pctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      pctx.drawImage(spr, 0, 0, canvasEl.width, canvasEl.height);
    };

    const drawBust = (canvasEl, spr, wRatio, hRatio, flip) => {
      const pctx = canvasEl.getContext("2d");
      pctx.imageSmoothingEnabled = false;
      pctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      const srcW = Math.max(1, Math.round(spr.width * wRatio));
      const srcH = Math.max(1, Math.round(spr.height * hRatio));
      const scale = Math.min(
        (canvasEl.width - 12) / srcW,
        (canvasEl.height - 6) / srcH
      );
      const dw = Math.round(srcW * scale);
      const dh = Math.round(srcH * scale);
      const dx = Math.round((canvasEl.width - dw) / 2);
      const dy = canvasEl.height - dh;

      pctx.save();
      if (flip === -1) {
        pctx.translate(dx + dw, dy);
        pctx.scale(-1, 1);
        pctx.drawImage(spr, 0, 0, srcW, srcH, 0, 0, dw, dh);
      } else {
        pctx.drawImage(spr, 0, 0, srcW, srcH, dx, dy, dw, dh);
      }
      pctx.restore();
    };

    const customSpr = selectedChar && selectedChar.spriteCanvas;
    if (portraitMario && customSpr) {
      drawBust(portraitMario, customSpr, 1, 0.46, selectedChar.naturalFlip ? -1 : 1);
    } else {
      draw(portraitMario, window.SPRITES.marioPortrait);
    }

    const customBossSpr = window.BOSS_ASSET && window.BOSS_ASSET.spriteCanvas;
    if (dialogueMode === "peach") {
      draw(portraitBowser, window.SPRITES.peachPortrait);
    } else if (portraitBowser && customBossSpr) {
      drawBust(portraitBowser, customBossSpr, 0.84, 0.72, 1);
    } else {
      draw(portraitBowser, window.SPRITES.bowserPortrait);
    }
  }

  function resetBossState() {
    boss.x = 6835;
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
    dialogueMode = "bowser";
    bossDialogue.active = false;
    bossDialogue.lineIdx = 0;
    bossDialogue.charCount = 0;
    bossDialogue.typeTimer = 0;
    bossDialogue.holdTimer = 0;
    bossDialogueOverlay.classList.add("hidden");
    bossDialogueOverlay.classList.remove("is-peach-mode");
    if (dlgTagBowser) dlgTagBowser.textContent = "BOWSER";
    btnSkipCutscene.classList.add("hidden");
  }

  function renderDialogueState() {
    const lines = activeDialogueLines();
    const line = lines[bossDialogue.lineIdx];
    const isMario = line.speaker === "mario";
    bossDialogueOverlay.classList.toggle("is-peach-mode", dialogueMode === "peach");
    if (dlgTagMario) {
      dlgTagMario.textContent = selectedChar ? selectedChar.name.toUpperCase() : "MARIO";
    }
    if (dlgTagBowser) {
      dlgTagBowser.textContent = dialogueMode === "peach" ? "PRINCESS PEACH" : "BOWSER";
    }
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
    if (bossDialogue.lineIdx === lines.length - 1) {
      btnDlgNext.textContent = dialogueMode === "peach" ? "SELESAI ♥" : "LAWAN BOWSER ▶";
    } else {
      btnDlgNext.textContent = "LANJUT ▶";
    }
  }

  function beginBossBattleAnimation() {
    bossDialogue.active = false;
    bossDialogueOverlay.classList.add("hidden");
    bossDialogueOverlay.classList.remove("is-peach-mode");
    bossCutscene.active = true;
    bossCutscene.time = 0;
    btnSkipCutscene.classList.remove("hidden");
    window.retroAudio.slideOpen();
  }

  function finishPeachRescue() {
    bossDialogue.active = false;
    bossDialogueOverlay.classList.add("hidden");
    bossDialogueOverlay.classList.remove("is-peach-mode");
    dialogueMode = "bowser";
    if (dlgTagBowser) dlgTagBowser.textContent = "BOWSER";
    castleCutscene.active = false;
    btnSkipCutscene.classList.add("hidden");

    if (!princessRescued) {
      princessRescued = true;
      coinsCollected += 10;
      window.retroAudio.courseClear();
      spawnParticles(1345, GROUND_Y - 40, "#F472B6", 20, 260);
      spawnParticles(1310, GROUND_Y - 60, "#FBC02D", 20, 260);
    }
    updateHud();
    showToast("💖 PRINCESS PEACH SELAMAT! (+10 KOIN) KELUAR KASTIL UNTUK LANJUT!", 3600);
  }

  function openPeachDialogue() {
    castleCutscene.active = false;
    btnSkipCutscene.classList.add("hidden");
    dialogueMode = "peach";
    bossDialogue.active = true;
    bossDialogue.lineIdx = 0;
    bossDialogue.charCount = 0;
    bossDialogue.typeTimer = 0;
    bossDialogue.holdTimer = 0;
    drawPortraitCanvases();
    renderDialogueState();
    bossDialogueOverlay.classList.remove("hidden");
    window.retroAudio.dialogueBlip("peach");
  }

  function startPeachRescueCutscene() {
    if (castleCutscene.active || princessRescued) return;
    keys.left = false;
    keys.right = false;
    keys.jump = false;
    castleCutscene.active = true;
    castleCutscene.time = 0;
    castleCutscene.lockBroken = false;
    castleCutscene.heartsTimer = 0;
    castleCutscene.cageLiftY = 0;
    castleCutscene.peachY = 286;
    player.vx = 0;
    player.vy = 0;
    standingCastlePlat = null;
    btnSkipCutscene.classList.remove("hidden");
    window.retroAudio.coin();
    spawnParticles(1345, 315, "#FBC02D", 20, 260);
    spawnParticles(1345, 305, "#F472B6", 16, 220);
  }

  function advanceBossDialogue() {
    if (!bossDialogue.active) return;
    const lines = activeDialogueLines();
    const line = lines[bossDialogue.lineIdx];
    if (bossDialogue.charCount < line.text.length) {
      bossDialogue.charCount = line.text.length;
      bossDialogue.holdTimer = 0;
      renderDialogueState();
      return;
    }

    if (bossDialogue.lineIdx < lines.length - 1) {
      bossDialogue.lineIdx += 1;
      bossDialogue.charCount = 0;
      bossDialogue.typeTimer = 0;
      bossDialogue.holdTimer = 0;
      renderDialogueState();
    } else if (dialogueMode === "peach") {
      finishPeachRescue();
    } else {
      beginBossBattleAnimation();
    }
  }

  function startBossCutscene() {
    inCastle = false;
    standingCastlePlat = null;
    castleCutscene.active = false;
    isClosingSlide = false;
    slideModal.classList.remove("slide-modal-closing");
    slideOverlay.classList.add("hidden");
    pausedForSlide = false;
    gameToast.classList.add("hidden");
    updateHud();
    syncCastleDoorButton();

    keys.left = false;
    keys.right = false;
    keys.jump = false;

    resetBossState();
    boss.alive = true;
    boss.roaring = true;

    player.x = 6610;
    player.y = GROUND_Y - player.h;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = true;
    player.invulnTimer = 0;

    cameraX = Math.max(0, Math.min(WORLD_W - viewW, 6770 - viewW * 0.5));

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
    if (bossCutscene.active || bossDialogue.active || castleCutscene.active) {
      bossDialogue.active = false;
      bossDialogueOverlay.classList.add("hidden");
      bossDialogueOverlay.classList.remove("is-peach-mode");
      dialogueMode = "bowser";
      if (dlgTagBowser) dlgTagBowser.textContent = "BOWSER";
      bossCutscene.active = false;
      castleCutscene.active = false;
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

  function snapCameraToPlayer() {
    cameraX = Math.max(0, Math.min(WORLD_W - viewW, player.x - viewW * 0.34));
  }

  function isAtOverworldCastleGate() {
    return (
      !inCastle &&
      !pausedForSlide &&
      !bossDialogue.active &&
      !bossCutscene.active &&
      player.onGround &&
      player.x + player.w > 6715 &&
      player.x < 6865
    );
  }

  function syncCastleDoorButton() {
    if (!btnCastleDoor) return;
    if (
      onLanding ||
      pausedForSlide ||
      bossDialogue.active ||
      bossCutscene.active ||
      castleCutscene.active
    ) {
      btnCastleDoor.classList.add("hidden");
      return;
    }
    if (inCastle) {
      btnCastleDoor.classList.remove("hidden");
      btnCastleDoor.classList.add("in-castle");
      btnCastleDoor.textContent =
        player.x < 95 && player.onGround ? "🚪 KELUAR KASTIL [↑ / E]" : "🚪 KELUAR KASTIL";
    } else if (isAtOverworldCastleGate()) {
      btnCastleDoor.classList.remove("hidden", "in-castle");
      btnCastleDoor.textContent = "🏰 MASUK KASTIL [↑ / E]";
    } else {
      btnCastleDoor.classList.add("hidden");
    }
  }

  function enterCastleInterior() {
    if (inCastle || pausedForSlide || bossDialogue.active || bossCutscene.active) return;
    inCastle = true;
    castleCutscene.active = false;
    castleCutscene.time = 0;
    castleCutscene.cageLiftY = 0;
    castleCutscene.peachY = 286;
    standingCastlePlat = null;
    castleSafeX = 85;
    castleSafeY = GROUND_Y - player.h;

    player.x = 85;
    player.y = GROUND_Y - player.h;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = true;
    player.pipePushTimer = 0;
    player.vaultTimer = 0;
    keys.left = false;
    keys.right = false;
    keys.jump = false;
    cameraX = 0;

    window.retroAudio.slideOpen();
    updateHud();
    syncCastleDoorButton();
    showToast(
      princessRescued
        ? "🏰 KASTIL SUDAH AMAN! PRINCESS PEACH MENYAPAMU!"
        : "🔥 SELAMATKAN PRINCESS PEACH! LEWATI PARKOUR LAVA!",
      3200
    );
  }

  function exitCastleInterior() {
    if (!inCastle) return;
    inCastle = false;
    castleCutscene.active = false;
    standingCastlePlat = null;
    if (dialogueMode === "peach" && bossDialogue.active) {
      bossDialogue.active = false;
      bossDialogueOverlay.classList.add("hidden");
      bossDialogueOverlay.classList.remove("is-peach-mode");
      dialogueMode = "bowser";
      if (dlgTagBowser) dlgTagBowser.textContent = "BOWSER";
    }
    btnSkipCutscene.classList.add("hidden");

    player.x = 6770;
    player.y = GROUND_Y - player.h;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = true;
    player.pipePushTimer = 0;
    player.vaultTimer = 0;
    player.safeX = 6770;
    keys.left = false;
    keys.right = false;
    keys.jump = false;
    snapCameraToPlayer();

    window.retroAudio.slideOpen();
    updateHud();
    syncCastleDoorButton();
  }

  function jumpToStage(idx, openModalImmediately = false) {
    if (bossCutscene.active || bossDialogue.active || castleCutscene.active) {
      bossDialogue.active = false;
      bossDialogueOverlay.classList.add("hidden");
      bossDialogueOverlay.classList.remove("is-peach-mode");
      dialogueMode = "bowser";
      if (dlgTagBowser) dlgTagBowser.textContent = "BOWSER";
      bossCutscene.active = false;
      castleCutscene.active = false;
      boss.alive = false;
      btnSkipCutscene.classList.add("hidden");
    }
    inCastle = false;
    standingCastlePlat = null;

    const cp = checkpoints[idx];
    player.x = cp.spawnX;
    player.y = GROUND_Y - player.h;
    player.vx = 0;
    player.vy = 0;
    player.pipePushTimer = 0;
    player.vaultTimer = 0;
    player.safeX = cp.spawnX;
    activeSlideIndex = idx;
    snapCameraToPlayer();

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
    inCastle = false;
    princessRescued = false;
    castleCutscene.active = false;
    castleCutscene.cageLiftY = 0;
    castleCutscene.peachY = 286;
    standingCastlePlat = null;
    castleBonusCoin.collected = false;
    player.x = 110;
    player.y = GROUND_Y - player.h;
    player.vx = 0;
    player.vy = 0;
    player.pipePushTimer = 0;
    player.vaultTimer = 0;
    player.safeX = 110;
    snapCameraToPlayer();
    coinsCollected = 1 + (selectedChar && selectedChar.physics ? selectedChar.physics.bonusCoins : 0);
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

  const charCardRefs = [];

  function drawPreviewAvatar(previewCanvas, charObj) {
    if (!previewCanvas) return;
    const pctx = previewCanvas.getContext("2d");
    pctx.imageSmoothingEnabled = false;
    pctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);

    const spr = charObj && charObj.spriteCanvas;
    if (!spr) {
      if (window.SPRITES && window.SPRITES.marioIdle) {
        pctx.drawImage(window.SPRITES.marioIdle, 24, 34, 42, 48);
      }
      return;
    }
    const maxH = previewCanvas.height - 6;
    const maxW = previewCanvas.width - 8;
    const scale = Math.min(maxW / spr.width, maxH / spr.height);
    const dw = Math.round(spr.width * scale);
    const dh = Math.round(spr.height * scale);
    const dx = Math.round((previewCanvas.width - dw) / 2);
    const dy = previewCanvas.height - dh - 2;
    pctx.drawImage(spr, dx, dy, dw, dh);
  }

  function applyCharacterStats(charObj) {
    if (!charObj || !charObj.physics) return;
    selectedChar = charObj;
    activeMoveSpeed = charObj.physics.moveSpeed;
    activeJumpVel = charObj.physics.jumpVel;
    activeVaultDelay = charObj.physics.vaultDelay;
    if (hudCharBadge) {
      hudCharBadge.textContent = `P1: ${charObj.name.toUpperCase()}`;
      hudCharBadge.style.borderColor = charObj.accent || "#38bdf8";
      hudCharBadge.style.color = charObj.accent || "#38bdf8";
    }
  }

  function selectCharacter(charId, playAudio = true) {
    const list = window.CHARACTERS || [];
    const found = list.find((c) => c.id === charId);
    if (!found) return;
    applyCharacterStats(found);
    charCardRefs.forEach(({ charObj, cardEl }) => {
      const active = charObj.id === found.id;
      cardEl.classList.toggle("is-selected", active);
      cardEl.setAttribute("aria-checked", active ? "true" : "false");
    });
    if (playAudio && window.retroAudio) {
      window.retroAudio.coin();
    }
  }

  function buildCharacterSelector() {
    if (!characterGrid || !window.CHARACTERS) return;
    characterGrid.innerHTML = "";
    charCardRefs.length = 0;

    window.CHARACTERS.forEach((charObj, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "char-card" + (idx === 0 ? " is-selected" : "");
      card.setAttribute("role", "radio");
      card.setAttribute("aria-checked", idx === 0 ? "true" : "false");
      card.setAttribute("data-char-id", charObj.id);
      card.title = `${charObj.fullName} (${charObj.nim}) — ${charObj.ability}`;

      card.innerHTML = `
        <span class="char-picked-tag">DIPILIH ✓</span>
        <div class="char-avatar-box">
          <canvas class="char-preview-canvas" width="84" height="90"></canvas>
        </div>
        <div class="char-name">${charObj.name.toUpperCase()}</div>
        <div class="char-role">${charObj.role}</div>
        <div class="char-stats">
          <div class="char-stat-row"><span>SPD</span><div class="char-stat-track"><div class="char-stat-fill" style="width:${charObj.stats.spd}%;background:#38BDF8"></div></div></div>
          <div class="char-stat-row"><span>JMP</span><div class="char-stat-track"><div class="char-stat-fill" style="width:${charObj.stats.jmp}%;background:#FBC02D"></div></div></div>
          <div class="char-stat-row"><span>AGL</span><div class="char-stat-track"><div class="char-stat-fill" style="width:${charObj.stats.agl}%;background:#4ADE80"></div></div></div>
        </div>
        <div class="char-ability">${charObj.ability}</div>
      `;

      const previewCanvas = card.querySelector(".char-preview-canvas");
      drawPreviewAvatar(previewCanvas, charObj);
      card.addEventListener("click", () => selectCharacter(charObj.id, true));

      characterGrid.appendChild(card);
      charCardRefs.push({ charObj, cardEl: card, previewCanvas });
    });

    applyCharacterStats(window.CHARACTERS[0]);
    if (window.loadCharacterSprites) {
      window.loadCharacterSprites((loadedChar) => {
        if (loadedChar.id === "bos") {
          if (bossDialogue.active && dialogueMode === "bowser") drawPortraitCanvases();
          return;
        }
        const ref = charCardRefs.find((r) => r.charObj.id === loadedChar.id);
        if (ref) drawPreviewAvatar(ref.previewCanvas, loadedChar);
      });
    }
  }

  function startPresentation(enableAuto = false) {
    if (!onLanding) return;
    if (selectedChar) applyCharacterStats(selectedChar);
    coinsCollected = 1 + (selectedChar && selectedChar.physics ? selectedChar.physics.bonusCoins : 0);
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
      if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
        const list = window.CHARACTERS || [];
        if (list.length > 0 && selectedChar) {
          e.preventDefault();
          const curIdx = list.findIndex((c) => c.id === selectedChar.id);
          const dir = e.code === "ArrowRight" ? 1 : -1;
          const next = list[(curIdx + dir + list.length) % list.length];
          selectCharacter(next.id, true);
        }
      } else if (e.code === "Space" || e.code === "Enter") {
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
        if (dialogueMode === "peach") {
          finishPeachRescue();
        } else {
          beginBossBattleAnimation();
        }
      }
      return;
    }

    if (castleCutscene.active) {
      if (e.code === "Space" || e.code === "Enter" || e.code === "Escape") {
        e.preventDefault();
        openPeachDialogue();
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
    } else if (e.code === "KeyE") {
      if (!e.repeat) {
        if (isAtOverworldCastleGate()) {
          e.preventDefault();
          enterCastleInterior();
        } else if (inCastle && player.x < 95 && player.onGround) {
          e.preventDefault();
          exitCastleInterior();
        }
      }
    } else if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      e.preventDefault();
      if (!e.repeat && (e.code === "ArrowUp" || e.code === "KeyW")) {
        if (isAtOverworldCastleGate()) {
          enterCastleInterior();
          return;
        }
        if (inCastle && player.x < 95 && player.onGround) {
          exitCastleInterior();
          return;
        }
      }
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
    if (dialogueMode === "peach") {
      finishPeachRescue();
    } else {
      beginBossBattleAnimation();
    }
  });
  bossDialogueOverlay.addEventListener("click", advanceBossDialogue);
  btnAutoRun.addEventListener("click", toggleAutoRun);
  btnSkipCutscene.addEventListener("click", () => {
    if (castleCutscene.active) {
      openPeachDialogue();
    } else {
      finishBossCutscene();
    }
  });
  if (btnCastleDoor) {
    btnCastleDoor.addEventListener("click", () => {
      btnCastleDoor.blur();
      if (inCastle) exitCastleInterior();
      else enterCastleInterior();
    });
  }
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

    // Jump before brick steps (only when not already standing on top of the platform)
    for (const plat of platforms) {
      if (
        frontX >= plat.x - 45 &&
        player.x < plat.x &&
        plat.y < GROUND_Y - 10 &&
        player.y + player.h > plat.y + 4
      ) {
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
      if (bossFireballs[i].x < 6535) bossFireballs.splice(i, 1);
    }

    if (t < 0.55) {
      // Face-off: Boss strides forward roaring
      const u = t / 0.55;
      boss.x = 6835 - 30 * u;
      boss.roaring = true;
      player.x = 6610;
      player.y = groundPlayerY;
      player.onGround = true;
      player.facing = 1;
    } else if (t < 1.05) {
      // Hit 1: Opening leap onto Boss's head
      const p = arcPos(t, 0.55, 1.05, 6610, 6815, 315, groundPlayerY, bossTopY);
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
      const p = arcPos(t, 1.05, 1.45, 6815, 6645, 330, bossTopY, groundPlayerY);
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
      player.x = 6645 + 20 * u;
      player.y = groundPlayerY;
      player.onGround = true;
      player.walkFrame += dt * 12;
    } else if (t < 2.15) {
      // Hit 2: Leap over fireball onto Boss's head
      const p = arcPos(t, 1.60, 2.15, 6665, 6815, 305, groundPlayerY, bossTopY);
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
      const p = arcPos(t, 2.15, 2.55, 6815, 6630, 320, bossTopY, groundPlayerY);
      player.x = p.x;
      player.y = p.y;
      player.onGround = false;
    } else if (t < 3.15) {
      // Hit 3: Super Finisher Leap!
      const p = arcPos(t, 2.55, 3.15, 6630, 6820, 250, groundPlayerY, bossTopY);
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
      const p = arcPos(t, 3.15, 3.65, 6820, 6720, 300, bossTopY, groundPlayerY);
      player.x = p.x;
      player.y = p.y;
      player.onGround = false;
    } else if (t < 4.55) {
      boss.y += 320 * dt;
      if (t >= 3.75 && t <= 4.25) {
        if (!bossCutscene.victoryHop) {
          bossCutscene.victoryHop = true;
          window.retroAudio.coin();
          spawnParticles(6720 + 20, 260, "#FBC02D", 20, 260);
          spawnParticles(6865, 220, "#38BDF8", 20, 260);
        }
        const p = arcPos(t, 3.75, 4.25, 6720, 6720, 355, groundPlayerY, groundPlayerY);
        player.x = p.x;
        player.y = p.y;
        player.onGround = false;
      } else {
        player.x = 6720;
        player.y = groundPlayerY;
        player.onGround = true;
      }
    } else {
      finishBossCutscene();
      return;
    }

    const targetCam = Math.max(0, Math.min(WORLD_W - viewW, 6770 - viewW * 0.5));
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
    for (const bf of skyButterflies) {
      bf.x += bf.vx * dt;
      if (bf.dir > 0 && bf.x > viewW + 40) bf.x = -40;
      else if (bf.dir < 0 && bf.x < -40) bf.x = viewW + 40;
    }
    for (const sp of ambientSparkles) {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      if (sp.x > viewW + 20) sp.x = -20;
      if (sp.y < 30) sp.y = GROUND_Y - 35;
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

    if (onLanding) {
      syncCastleDoorButton();
      return;
    }

    if (bossDialogue.active) {
      const lines = activeDialogueLines();
      const line = lines[bossDialogue.lineIdx];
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
      syncCastleDoorButton();
      return;
    }

    if (bossCutscene.active) {
      updateBossCutscene(dt);
      syncCastleDoorButton();
      return;
    }

    if (pausedForSlide) {
      syncCastleDoorButton();
      return;
    }

    if (inCastle) {
      updateCastleInterior(dt);
      syncCastleDoorButton();
      return;
    }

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

    // Horizontal velocity (with Smart Pipe Vault momentum override)
    if (moveLeft && !moveRight) {
      player.vx = -activeMoveSpeed;
      player.facing = -1;
    } else if (moveRight && !moveLeft) {
      player.vx = activeMoveSpeed;
      player.facing = 1;
    } else {
      player.vx *= 0.72;
      if (Math.abs(player.vx) < 8) player.vx = 0;
    }

    if (player.vaultTimer > 0) {
      player.vaultTimer -= dt;
      if (!moveLeft) {
        player.vx = activeMoveSpeed;
        player.facing = 1;
      }
    }

    // Jump
    if (doJump && player.onGround) {
      player.vy = activeJumpVel;
      player.onGround = false;
      player.pipePushTimer = 0;
      window.retroAudio.jump();
    }

    // Apply gravity
    player.vy = Math.min(1150, player.vy + GRAVITY * dt);

    // Track previous Y before X-pass so pipe corner-forgiveness can inspect vertical approach
    const prevY = player.y;

    // Move X & resolve pipe horizontal collisions
    player.x += player.vx * dt;
    player.x = Math.max(20, Math.min(WORLD_W - player.w - 20, player.x));

    let pushingPipeRight = false;
    for (const pipe of pipes) {
      const pipeTop = GROUND_Y - pipe.h;
      const pipeRect = { x: pipe.x, y: pipeTop, w: pipe.w, h: pipe.h };
      if (aabb(player, pipeRect)) {
        // Corner forgiveness: descending near top edge lets vertical pass land Mario cleanly on top
        if (player.vy >= 0 && prevY + player.h <= pipeTop + 10) {
          continue;
        }
        if (player.vx > 0) {
          player.x = pipeRect.x - player.w;
          if (moveRight && !moveLeft && player.onGround) {
            pushingPipeRight = true;
          }
        } else if (player.vx < 0) {
          player.x = pipeRect.x + pipeRect.w;
        }
      }
    }

    // Smart Pipe Vault: pushing continuously right against a pipe triggers automatic vault
    if (pushingPipeRight) {
      player.pipePushTimer += dt;
      if (player.pipePushTimer >= activeVaultDelay) {
        player.vy = activeJumpVel * 1.05;
        player.onGround = false;
        player.vaultTimer = 0.45;
        player.pipePushTimer = 0;
        window.retroAudio.jump();
        spawnParticles(player.x + player.w / 2, GROUND_Y - 6, "#E5E7EB", 8, 160);
      }
    } else {
      player.pipePushTimer = 0;
    }

    // Move Y & resolve vertical collisions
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
          spawnParticles(7500, 210, "#E52521", 22, 340);
          spawnParticles(7560, 170, "#4ADE80", 22, 340);
          spawnParticles(7440, 180, "#FBC02D", 22, 340);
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
    syncCastleDoorButton();
  }

  function updateCastleInterior(dt) {
    // Update deterministic flying/moving parkour platform positions & deltas
    for (const p of castlePlatforms) {
      const prevX = p.x;
      const prevY = p.y;
      p.x = p.speed ? Math.round(p.baseX + Math.sin(animTime * p.speed + p.phase) * p.ampX) : p.baseX;
      p.y = p.speed ? Math.round(p.baseY + Math.cos(animTime * p.speed + p.phase) * p.ampY) : p.baseY;
      p.dx = p.x - prevX;
      p.dy = p.y - prevY;
    }

    if (castleCutscene.active) {
      castleCutscene.time += dt;
      const t = castleCutscene.time;
      const u = Math.min(1, t / 1.25);
      // Lift cage upward cleanly & glide Peach down to the sanctuary floor
      castleCutscene.cageLiftY = Math.round(u * 118);
      const startPeachY = 286;
      const endPeachY = GROUND_Y - 54;
      castleCutscene.peachY = Math.round(startPeachY + (endPeachY - startPeachY) * u);

      // Settle Mario neatly facing Princess Peach on the sanctuary dais
      player.x += (1260 - player.x) * Math.min(1, dt * 7);
      player.y = Math.min(GROUND_Y - player.h, player.y + 420 * dt);
      player.onGround = player.y >= GROUND_Y - player.h - 1;
      player.facing = 1;

      castleCutscene.heartsTimer += dt;
      if (castleCutscene.heartsTimer >= 0.24) {
        castleCutscene.heartsTimer = 0;
        spawnParticles(1330, castleCutscene.peachY, "#F472B6", 6, 150);
        spawnParticles(1300, GROUND_Y - 58, "#FDE047", 4, 130);
      }

      const focusCam = Math.max(0, Math.min(CASTLE_W - viewW, 1310 - viewW * 0.55));
      cameraX += (focusCam - cameraX) * Math.min(1, dt * 8);

      if (t >= 2.15) {
        openPeachDialogue();
      }
      return;
    }

    if (player.invulnTimer > 0) player.invulnTimer -= dt;

    // Carry Mario smoothly along whichever flying platform he is standing on
    if (standingCastlePlat && player.onGround) {
      player.x += Number.isFinite(standingCastlePlat.dx) ? standingCastlePlat.dx : 0;
      player.y += Number.isFinite(standingCastlePlat.dy) ? standingCastlePlat.dy : 0;
    }

    const moveLeft = keys.left;
    const moveRight = keys.right;
    const doJump = keys.jump;

    if (moveLeft && !moveRight) {
      player.vx = -activeMoveSpeed;
      player.facing = -1;
    } else if (moveRight && !moveLeft) {
      player.vx = activeMoveSpeed;
      player.facing = 1;
    } else {
      player.vx *= 0.72;
      if (Math.abs(player.vx) < 8) player.vx = 0;
    }

    if (doJump && player.onGround) {
      player.vy = activeJumpVel;
      player.onGround = false;
      standingCastlePlat = null;
      window.retroAudio.jump();
    }

    player.vy = Math.min(1150, player.vy + GRAVITY * dt);

    const prevY = player.y;
    player.x += player.vx * dt;
    player.x = Math.max(24, Math.min(CASTLE_W - player.w - 24, player.x));

    player.y += player.vy * dt;
    player.onGround = false;
    standingCastlePlat = null;

    // Solid entrance & rescue sanctuary ledges
    for (const ledge of castleLedges) {
      if (
        player.x + player.w > ledge.x + 2 &&
        player.x < ledge.x + ledge.w - 2 &&
        player.vy >= 0 &&
        prevY + player.h <= ledge.y + 24 &&
        player.y + player.h >= ledge.y
      ) {
        player.y = ledge.y - player.h;
        player.vy = 0;
        player.onGround = true;
        if (player.x <= 165) {
          castleSafeX = 85;
          castleSafeY = GROUND_Y - player.h;
        } else if (player.x >= 1245) {
          castleSafeX = 1260;
          castleSafeY = GROUND_Y - player.h;
        }
      }
    }

    // Sanctuary stone step & parkour flying platforms
    const allSolids = [castleStep, ...castlePlatforms];
    for (const plat of allSolids) {
      const tol = Math.max(18, Math.abs(plat.dy || 0) + 14);
      if (
        player.x + player.w > plat.x + 4 &&
        player.x < plat.x + plat.w - 4 &&
        player.vy >= 0 &&
        prevY + player.h <= plat.y + tol &&
        player.y + player.h >= plat.y
      ) {
        player.y = plat.y - player.h;
        player.vy = 0;
        player.onGround = true;
        standingCastlePlat = plat;
        if (plat.safe) {
          castleSafeX = plat.x + plat.w / 2 - player.w / 2;
          castleSafeY = plat.y - player.h;
        }
      }
    }

    // Collectible Castle Coin
    if (!castleBonusCoin.collected) {
      const coinRect = { x: castleBonusCoin.x, y: castleBonusCoin.y, w: 30, h: 36 };
      if (aabb(player, coinRect)) {
        castleBonusCoin.collected = true;
        coinsCollected++;
        window.retroAudio.coin();
        spawnParticles(castleBonusCoin.x + 15, castleBonusCoin.y + 15, "#FBC02D", 10, 190);
        updateHud();
      }
    }

    // Forgiving Lava Recovery (never game over)
    if (player.y + player.h >= CASTLE_LAVA_Y) {
      window.retroAudio.bump();
      spawnParticles(player.x + player.w / 2, CASTLE_LAVA_Y, "#F97316", 14, 240);
      player.x = castleSafeX;
      player.y = castleSafeY - 70;
      player.vx = 0;
      player.vy = 0;
      standingCastlePlat = null;
      showToast("🔥 AWAS LAVA PANAS! LOMPATI PLATFORM TERBANG!");
    }

    // Reach Princess Peach's Hanging Cage
    if (!princessRescued && aabb(player, { x: 1295, y: 248, w: 100, h: 112 })) {
      startPeachRescueCutscene();
      return;
    }

    if (player.onGround && Math.abs(player.vx) > 25) {
      player.walkFrame += dt * 11;
    } else {
      player.walkFrame = 0;
    }

    const targetCam = Math.max(0, Math.min(CASTLE_W - viewW, player.x - viewW * 0.36));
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

  function lerpHexColor(hexA, hexB, t) {
    const u = Math.max(0, Math.min(1, t));
    const a = parseInt(hexA.slice(1), 16);
    const b = parseInt(hexB.slice(1), 16);
    const r = Math.max(0, Math.min(255, Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * u)));
    const g = Math.max(0, Math.min(255, Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * u)));
    const bl = Math.max(0, Math.min(255, Math.round((a & 255) + ((b & 255) - (a & 255)) * u)));
    return (
      "#" +
      r.toString(16).padStart(2, "0") +
      g.toString(16).padStart(2, "0") +
      bl.toString(16).padStart(2, "0")
    );
  }

  function getSkyMood(camX) {
    const stops = SKY_MOOD_STOPS;
    if (camX <= stops[0].x) return stops[0];
    const last = stops[stops.length - 1];
    if (camX >= last.x) return last;

    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i];
      const b = stops[i + 1];
      if (camX >= a.x && camX <= b.x) {
        const t = (camX - a.x) / (b.x - a.x);
        return {
          top: lerpHexColor(a.top, b.top, t),
          bottom: lerpHexColor(a.bottom, b.bottom, t),
          mtnFar: lerpHexColor(a.mtnFar, b.mtnFar, t),
          mtnNear: lerpHexColor(a.mtnNear, b.mtnNear, t),
          rain: a.rain + (b.rain - a.rain) * t
        };
      }
    }
    return last;
  }

  function drawWaterfall(wx, topY, height) {
    // Pixel waterfall cascade anchored to hillside
    ctx.fillStyle = "#0284C7";
    ctx.fillRect(wx, topY, 22, height);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(wx + 4, topY, 14, height);

    // Animated falling water highlights
    const scroll = Math.floor(animTime * 46) % 14;
    ctx.fillStyle = "#E0F2FE";
    for (let sy = topY + scroll; sy < topY + height - 6; sy += 14) {
      ctx.fillRect(wx + 6, sy, 3, 7);
      ctx.fillRect(wx + 13, sy - 4 >= topY ? sy - 4 : topY, 3, 6);
    }

    // Bubbling foam splash at base
    const foamPulse = Math.floor(animTime * 8) % 2;
    ctx.fillStyle = "#BAE6FD";
    ctx.fillRect(wx - 4, topY + height - 7, 30, 7);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(wx + foamPulse * 3, topY + height - 9, 8, 5);
    ctx.fillRect(wx + 14 - foamPulse * 2, topY + height - 8, 9, 5);
  }

  function drawBackgroundScenery() {
    const mood = getSkyMood(cameraX);

    // Dynamic Stage-Interpolated Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    skyGrad.addColorStop(0, mood.top);
    skyGrad.addColorStop(1, mood.bottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, viewW, LOGICAL_H);

    // Pixel Sun with soft halo & gently rotating pixel rays
    const sunBob = Math.sin(animTime * 2) * 2;
    const sunCenterX = 96;
    const sunCenterY = 68 + sunBob;
    ctx.fillStyle = "rgba(253, 224, 71, 0.22)";
    ctx.beginPath();
    ctx.arc(sunCenterX, sunCenterY, 44, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const ang = animTime * 0.35 + (i * Math.PI) / 4;
      const rx = Math.round(sunCenterX + Math.cos(ang) * 40) - 3;
      const ry = Math.round(sunCenterY + Math.sin(ang) * 40) - 3;
      ctx.fillStyle = "rgba(253, 224, 71, 0.55)";
      ctx.fillRect(rx, ry, 6, 6);
    }
    ctx.drawImage(window.SPRITES.sun, 68, 40 + sunBob);

    // Layer 1 (0.14x): Distant Gunung Lawu Peaks, Mist Caps & Distant Castles
    const mtnStart = Math.floor((cameraX * 0.14 - 320) / 480);
    const mtnEnd = Math.ceil((cameraX * 0.14 + viewW + 320) / 480);
    for (let mi = mtnStart; mi <= mtnEnd; mi++) {
      const mx = mi * 480 - cameraX * 0.14;
      // Far mountain peak
      ctx.fillStyle = mood.mtnFar;
      ctx.beginPath();
      ctx.moveTo(mx, GROUND_Y);
      ctx.lineTo(mx + 140, GROUND_Y - 195);
      ctx.lineTo(mx + 290, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      // Soft mist / snow cap
      ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
      ctx.beginPath();
      ctx.moveTo(mx + 140, GROUND_Y - 195);
      ctx.lineTo(mx + 102, GROUND_Y - 142);
      ctx.lineTo(mx + 178, GROUND_Y - 142);
      ctx.closePath();
      ctx.fill();

      // Distant castle silhouette nestled in mountain valley
      if (Math.abs(mi) % 2 === 0 && window.SPRITES.castleSilhouette) {
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.drawImage(
          window.SPRITES.castleSilhouette,
          mx + 225,
          GROUND_Y - window.SPRITES.castleSilhouette.height - 14
        );
        ctx.restore();
      }

      // Nearer mountain ridge
      ctx.fillStyle = mood.mtnNear;
      ctx.beginPath();
      ctx.moveTo(mx + 180, GROUND_Y);
      ctx.lineTo(mx + 330, GROUND_Y - 155);
      ctx.lineTo(mx + 480, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
      ctx.beginPath();
      ctx.moveTo(mx + 330, GROUND_Y - 155);
      ctx.lineTo(mx + 296, GROUND_Y - 114);
      ctx.lineTo(mx + 364, GROUND_Y - 114);
      ctx.closePath();
      ctx.fill();
    }

    // Layer 2 (0.28x): Parallax Clouds (plus slow ambient drift)
    const cloudScroll = cameraX * 0.28 + animTime * 10;
    const cloudStart = Math.floor((cloudScroll - 220) / 440);
    const cloudEnd = Math.ceil((cloudScroll + viewW + 220) / 440);
    for (let ci = cloudStart; ci <= cloudEnd; ci++) {
      const cx = ci * 440 - cloudScroll;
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

    // Atmospheric Diagonal Rain Streaks in Overcast World 3 Zone
    if (mood.rain > 0.05) {
      ctx.save();
      ctx.strokeStyle = `rgba(224, 242, 254, ${(0.38 * mood.rain).toFixed(2)})`;
      ctx.lineWidth = 2;
      for (let ri = 0; ri < 26; ri++) {
        const rx = ((ri * 89 + animTime * 120) % (viewW + 120)) - 60;
        const ry = ((ri * 73 + animTime * 420) % (GROUND_Y + 40)) - 20;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 8, ry + 18);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Layer 2 Hills, Cascading Waterfalls, Pine Trees & Bushes (0.45x)
    const hillStart = Math.floor((cameraX * 0.45 - 260) / 520);
    const hillEnd = Math.ceil((cameraX * 0.45 + viewW + 260) / 520);
    for (let hi = hillStart; hi <= hillEnd; hi++) {
      const hx = hi * 520 - cameraX * 0.45;
      ctx.drawImage(window.SPRITES.hill, hx, GROUND_Y - 64);
      if (Math.abs(hi) % 2 === 0) {
        drawWaterfall(hx + 38, GROUND_Y - 46, 46);
      }
      ctx.drawImage(window.SPRITES.hill, hx + 250, GROUND_Y - 52, 110, 52);
      ctx.drawImage(window.SPRITES.pineTree, hx + 165, GROUND_Y - window.SPRITES.pineTree.height);
      ctx.drawImage(window.SPRITES.bush, hx + 375, GROUND_Y - window.SPRITES.bush.height + 4);
    }

    // Layer 3 (0.75x): Swaying Grass Tufts & Wildflowers along Horizon
    const fgStart = Math.floor((cameraX * 0.75 - 120) / 260);
    const fgEnd = Math.ceil((cameraX * 0.75 + viewW + 120) / 260);
    for (let fi = fgStart; fi <= fgEnd; fi++) {
      const fx = fi * 260 - cameraX * 0.75;
      const sway = Math.round(Math.sin(animTime * 2.6 + fi * 1.3) * 2);
      // Crisp 3-blade pixel grass tuft
      ctx.fillStyle = "#16A34A";
      ctx.fillRect(fx + 22, GROUND_Y - 8, 3, 8);
      ctx.fillRect(fx + 28 + sway, GROUND_Y - 12, 3, 12);
      ctx.fillRect(fx + 34, GROUND_Y - 7, 3, 7);

      const flowerSpr = Math.abs(fi) % 2 === 0 ? window.SPRITES.flowerRed : window.SPRITES.flowerGold;
      if (flowerSpr) {
        ctx.drawImage(flowerSpr, fx + 128 + sway * 0.5, GROUND_Y - flowerSpr.height + 2);
      }
    }

    // Fluttering Foreground Pixel Butterflies
    for (const bf of skyButterflies) {
      const bobY = bf.y + Math.sin(animTime * 7 + bf.phase) * 7;
      const bfSpr = Math.floor(animTime * 11 + bf.phase) % 2 === 0
        ? window.SPRITES.butterfly1
        : window.SPRITES.butterfly2;
      if (!bfSpr) continue;
      ctx.save();
      if (bf.dir === -1) {
        ctx.translate(bf.x + bfSpr.width, bobY);
        ctx.scale(-1, 1);
        ctx.drawImage(bfSpr, 0, 0);
      } else {
        ctx.drawImage(bfSpr, bf.x, bobY);
      }
      ctx.restore();
    }

    // Ambient Floating Light Sparkles / Pollen Motes
    for (const sp of ambientSparkles) {
      const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(animTime * 3.5 + sp.phase));
      ctx.fillStyle = `rgba(254, 240, 138, ${twinkle.toFixed(2)})`;
      ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.size, sp.size);
    }
  }

  function drawAshlarMasonry(rx, ry, rw, rh, cellW = 24, cellH = 14) {
    const shades = ["#252138", "#2B2640", "#1F1B30"];
    const rows = Math.floor(rh / cellH);
    for (let r = 0; r < rows; r++) {
      const by = ry + r * cellH;
      const stagger = (r % 2) * Math.floor(cellW / 2);
      for (let bx = rx - stagger; bx < rx + rw; bx += cellW) {
        const left = Math.max(rx, bx);
        const right = Math.min(rx + rw, bx + cellW);
        const w = right - left;
        if (w <= 2) continue;
        const idx = Math.abs(Math.floor(bx / cellW) * 7 + r * 13) % shades.length;
        ctx.fillStyle = shades[idx];
        ctx.fillRect(left + 1, by + 1, w - 2, cellH - 2);
        // Crisp top-edge stone highlight & dark mortar shadow
        ctx.fillStyle = "#363052";
        ctx.fillRect(left + 1, by + 1, w - 2, 2);
        ctx.fillStyle = "#14111E";
        ctx.fillRect(left, by + cellH - 1, w, 1);
      }
    }
  }

  function drawCastleTower(tx, topY, towerW = 68) {
    const bodyH = GROUND_Y - topY;
    ctx.fillStyle = "#1E1B2E";
    ctx.fillRect(tx, topY, towerW, bodyH);
    drawAshlarMasonry(tx + 2, topY + 14, towerW - 4, bodyH - 16, 22, 14);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    ctx.strokeRect(tx, topY, towerW, bodyH);

    // Corbelled parapet rim + crenellations
    ctx.fillStyle = "#353052";
    ctx.fillRect(tx - 4, topY, towerW + 8, 14);
    ctx.strokeRect(tx - 4, topY, towerW + 8, 14);
    for (let mx = tx - 2; mx <= tx + towerW - 14; mx += 22) {
      ctx.fillStyle = "#3B365C";
      ctx.fillRect(mx, topY - 14, 14, 14);
      ctx.strokeRect(mx, topY - 14, 14, 14);
    }

    // Conical crimson-slate spire roof (stepped pixel tiers)
    const cx = tx + towerW / 2;
    const spireH = 52;
    const tiers = 7;
    for (let i = 0; i < tiers; i++) {
      const frac = 1 - i / tiers;
      const tw = Math.max(8, Math.round((towerW - 6) * frac));
      const th = Math.ceil(spireH / tiers) + 1;
      const sy = topY - 14 - Math.round(((i + 1) * spireH) / tiers);
      const sx = Math.round(cx - tw / 2);
      ctx.fillStyle = "#4C1D3D";
      ctx.fillRect(sx, sy, Math.ceil(tw / 2), th);
      ctx.fillStyle = "#36132B";
      ctx.fillRect(sx + Math.ceil(tw / 2), sy, Math.floor(tw / 2), th);
    }
    ctx.fillStyle = "#FBC02D";
    ctx.fillRect(cx - 2, topY - 14 - spireH - 12, 4, 14);

    // Animated waving crimson pennant at spire tip
    const wave = Math.floor(animTime * 5 + tx) % 2;
    const flagY = topY - 14 - spireH - 12;
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(cx + 2, flagY, 14, 8);
    ctx.fillRect(cx + 16, flagY + (wave ? 1 : 2), 10, 6);
    ctx.fillStyle = "#FBC02D";
    ctx.fillRect(cx + 4, flagY + 2, 4, 4);

    // Narrow glowing arrow-slit window
    const wx = Math.round(cx - 5);
    const wy = topY + 34;
    ctx.fillStyle = "#090710";
    ctx.fillRect(wx - 2, wy - 2, 14, 30);
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(wx, wy, 10, 26);
    ctx.fillStyle = "#FDE047";
    ctx.fillRect(wx + 2, wy + 4, 6, 16);
  }

  function drawCastleWindow(wx, wy) {
    // Tall arched amber-lit castle window
    ctx.fillStyle = "#111111";
    ctx.fillRect(wx - 3, wy + 6, 30, 48);
    ctx.fillRect(wx + 2, wy, 20, 8);
    ctx.fillStyle = "#9A3412";
    ctx.fillRect(wx, wy + 8, 24, 42);
    ctx.fillRect(wx + 5, wy + 2, 14, 8);
    const pulse = 0.85 + 0.15 * Math.sin(animTime * 4 + wx);
    ctx.fillStyle = `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
    ctx.fillRect(wx + 3, wy + 10, 18, 36);
    ctx.fillRect(wx + 7, wy + 4, 10, 8);
    // Iron window mullions
    ctx.fillStyle = "#1E1B2E";
    ctx.fillRect(wx + 11, wy + 4, 2, 44);
    ctx.fillRect(wx + 2, wy + 24, 20, 3);
  }

  function drawBowserBanner(bx, by) {
    const sway = Math.round(Math.sin(animTime * 2.6 + bx) * 2);
    // Gold rod & finials
    ctx.fillStyle = "#FBC02D";
    ctx.fillRect(bx - 4, by - 4, 40, 5);
    ctx.fillRect(bx - 6, by - 5, 4, 7);
    ctx.fillRect(bx + 34, by - 5, 4, 7);

    // Hanging crimson banner cloth with pointed swallowtail bottom
    ctx.fillStyle = "#7F1D1D";
    ctx.fillRect(bx, by + 1, 32, 48);
    ctx.fillStyle = "#B91C1C";
    ctx.fillRect(bx + 2, by + 1, 28, 44);
    ctx.fillStyle = "#FBC02D";
    ctx.fillRect(bx + 2, by + 1, 28, 3);
    ctx.fillRect(bx + 2, by + 1, 2, 42);
    ctx.fillRect(bx + 28, by + 1, 2, 42);

    // Swallowtail pennant tip
    ctx.fillStyle = "#B91C1C";
    ctx.fillRect(bx + sway, by + 48, 12, 8);
    ctx.fillRect(bx + 20 + sway, by + 48, 12, 8);
    ctx.fillRect(bx + 3 + sway, by + 56, 6, 5);
    ctx.fillRect(bx + 23 + sway, by + 56, 6, 5);

    // Stylized pixel Bowser horn/crown emblem in center
    ctx.fillStyle = "#FDE047";
    ctx.fillRect(bx + 8, by + 13, 4, 7);
    ctx.fillRect(bx + 20, by + 13, 4, 7);
    ctx.fillRect(bx + 10, by + 20, 12, 10);
    ctx.fillStyle = "#111111";
    ctx.fillRect(bx + 12, by + 22, 3, 3);
    ctx.fillRect(bx + 17, by + 22, 3, 3);
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(bx + 13, by + 26, 6, 4);
  }

  function drawBossCastleArena() {
    const castleX = BOSS_ARENA_X;
    const castleW = BOSS_ARENA_W;
    const midX = castleX + castleW / 2;

    // Main Keep Wall & Deterministic Masonry
    ctx.fillStyle = "#1E1B2E";
    ctx.fillRect(castleX, GROUND_Y - 260, castleW, 260);
    drawAshlarMasonry(castleX + 4, GROUND_Y - 256, castleW - 8, 252, 26, 14);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    ctx.strokeRect(castleX, GROUND_Y - 260, castleW, 260);

    // Raised Central Keep Crest
    const crestX = castleX + 165;
    const crestW = 140;
    ctx.fillStyle = "#231F36";
    ctx.fillRect(crestX, GROUND_Y - 288, crestW, 30);
    drawAshlarMasonry(crestX + 2, GROUND_Y - 286, crestW - 4, 26, 22, 13);
    ctx.strokeRect(crestX, GROUND_Y - 288, crestW, 30);

    // Top Parapet Cornice & Merlons (Side Walls + Central Crest)
    ctx.fillStyle = "#353052";
    ctx.fillRect(castleX, GROUND_Y - 262, castleW, 8);
    for (let mx = castleX + 62; mx < crestX - 18; mx += 34) {
      ctx.fillStyle = "#312E4A";
      ctx.fillRect(mx, GROUND_Y - 282, 24, 20);
      ctx.strokeRect(mx, GROUND_Y - 282, 24, 20);
      ctx.fillStyle = "#47416B";
      ctx.fillRect(mx + 2, GROUND_Y - 280, 20, 4);
    }
    for (let mx = crestX + crestW + 11; mx < castleX + castleW - 70; mx += 34) {
      ctx.fillStyle = "#312E4A";
      ctx.fillRect(mx, GROUND_Y - 282, 24, 20);
      ctx.strokeRect(mx, GROUND_Y - 282, 24, 20);
      ctx.fillStyle = "#47416B";
      ctx.fillRect(mx + 2, GROUND_Y - 280, 20, 4);
    }
    for (let mx = crestX + 12; mx < crestX + crestW - 20; mx += 44) {
      ctx.fillStyle = "#373257";
      ctx.fillRect(mx, GROUND_Y - 310, 28, 22);
      ctx.strokeRect(mx, GROUND_Y - 310, 28, 22);
      ctx.fillStyle = "#4E4778";
      ctx.fillRect(mx + 2, GROUND_Y - 308, 24, 4);
    }

    // Twin Flanking Bastion Towers
    drawCastleTower(castleX - 12, GROUND_Y - 314, 68);
    drawCastleTower(castleX + castleW - 56, GROUND_Y - 314, 68);

    // Central Arched Dungeon Gate & Iron Portcullis
    const gateW = 104;
    const gateH = 116;
    const gateX = Math.round(midX - gateW / 2);
    const gateY = GROUND_Y - gateH;
    // Carved stone arch frame
    ctx.fillStyle = "#3B3557";
    ctx.fillRect(gateX - 10, gateY + 14, gateW + 20, gateH - 14);
    ctx.fillRect(gateX - 2, gateY - 8, gateW + 4, 24);
    ctx.fillRect(gateX + 12, gateY - 16, gateW - 24, 12);
    ctx.strokeRect(gateX - 10, gateY + 14, gateW + 20, gateH - 14);
    // Arch keystone at crown
    ctx.fillStyle = "#524B7A";
    ctx.fillRect(midX - 10, gateY - 18, 20, 18);
    ctx.strokeRect(midX - 10, gateY - 18, 20, 18);
    // Deep dungeon interior
    ctx.fillStyle = "#090710";
    ctx.fillRect(gateX, gateY + 18, gateW, gateH - 18);
    ctx.fillRect(gateX + 8, gateY + 6, gateW - 16, 14);
    ctx.fillRect(gateX + 20, gateY, gateW - 40, 8);
    // Iron portcullis lattice
    ctx.fillStyle = "#475569";
    for (let bx = gateX + 12; bx <= gateX + gateW - 14; bx += 16) {
      ctx.fillRect(bx, gateY + 10, 4, gateH - 22);
      ctx.fillStyle = "#64748B";
      ctx.fillRect(bx, gateY + gateH - 12, 4, 5);
      ctx.fillStyle = "#475569";
    }
    ctx.fillStyle = "#334155";
    ctx.fillRect(gateX + 4, gateY + 36, gateW - 8, 5);
    ctx.fillRect(gateX + 2, gateY + 68, gateW - 4, 5);

    // Flanking Glowing Windows & Bowser Crest Banners
    drawCastleWindow(midX - 94, GROUND_Y - 148);
    drawCastleWindow(midX + 70, GROUND_Y - 148);
    drawBowserBanner(midX - 114, GROUND_Y - 240);
    drawBowserBanner(midX + 82, GROUND_Y - 240);

    // Flanking Stone Pillars & Central Arch Corbel + Flickering Torches with Radial Glow
    const torchPositions = [6630, 6790, 6950];
    for (let i = 0; i < torchPositions.length; i++) {
      const tx = torchPositions[i];
      if (i === 1) {
        // Central stone corbel pedestal above the dungeon gate
        ctx.fillStyle = "#2A263D";
        ctx.fillRect(tx - 16, GROUND_Y - 242, 32, 92);
        ctx.fillStyle = "#3D3759";
        ctx.fillRect(tx - 20, GROUND_Y - 154, 40, 10);
      } else {
        ctx.fillStyle = "#2A263D";
        ctx.fillRect(tx - 16, GROUND_Y - 256, 32, 256);
        ctx.fillStyle = "#3D3759";
        ctx.fillRect(tx - 20, GROUND_Y - 256, 40, 10);
        ctx.fillRect(tx - 20, GROUND_Y - 14, 40, 14);
      }

      const flicker = Math.sin(animTime * 16 + tx) * 3;
      const flameY = Math.round(GROUND_Y - 196 + flicker * 0.4);
      // Soft radial torch halo
      ctx.fillStyle = "rgba(249, 115, 22, 0.16)";
      ctx.beginPath();
      ctx.arc(tx, flameY + 6, 38 + flicker * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(253, 224, 71, 0.14)";
      ctx.beginPath();
      ctx.arc(tx, flameY + 6, 20 + flicker * 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Iron sconce holder & animated two-tone flame
      ctx.fillStyle = "#334155";
      ctx.fillRect(tx - 7, GROUND_Y - 178, 14, 6);
      ctx.fillStyle = "#78350F";
      ctx.fillRect(tx - 5, GROUND_Y - 172, 10, 24);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(tx - 8, flameY, 16, 20);
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(tx - 4, Math.round(GROUND_Y - 190 + flicker * 0.5), 8, 12);
    }

    // Deterministic Floating Fortress Embers
    for (let ei = 0; ei < 12; ei++) {
      const cycle = (animTime * (0.28 + (ei % 4) * 0.07) + ei * 0.19) % 1;
      const ex = castleX + 26 + ((ei * 39) % (castleW - 52)) + Math.round(Math.sin(animTime * 2.5 + ei) * 8);
      const ey = Math.round(GROUND_Y - 18 - cycle * 255);
      const alpha = Math.sin(cycle * Math.PI) * 0.78;
      ctx.fillStyle = ei % 2 === 0
        ? `rgba(253, 224, 71, ${alpha.toFixed(2)})`
        : `rgba(249, 115, 22, ${alpha.toFixed(2)})`;
      ctx.fillRect(ex, ey, ei % 3 === 0 ? 4 : 3, ei % 3 === 0 ? 4 : 3);
    }
  }

  function drawCastleInterior() {
    // Dark Dungeon Sky & Ashlar Masonry Wall
    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bgGrad.addColorStop(0, "#0D0B16");
    bgGrad.addColorStop(0.68, "#1A1426");
    bgGrad.addColorStop(1, "#3B1312");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(cameraX, 0, viewW, LOGICAL_H);

    // Dungeon masonry backdrop columns & wall torches across CASTLE_W
    const wallStart = Math.max(0, Math.floor(cameraX / 260) * 260);
    const wallEnd = Math.max(CASTLE_W, cameraX + viewW + 260);
    for (let wx = wallStart; wx < wallEnd; wx += 260) {
      drawAshlarMasonry(wx, 56, 256, GROUND_Y - 56, 32, 18);
      // Hanging iron dungeon chains from ceiling
      const cx = wx + 80;
      ctx.fillStyle = "#475569";
      for (let cy = 56; cy < 150; cy += 10) {
        ctx.fillRect(cx + (Math.floor(cy / 10) % 2 ? 1 : 0), cy, 4, 7);
      }

      // Wall Torch with warm glow
      const tx = wx + 185;
      const flicker = Math.sin(animTime * 15 + tx) * 3;
      const fy = Math.round(184 + flicker * 0.4);
      ctx.fillStyle = "rgba(249, 115, 22, 0.16)";
      ctx.beginPath();
      ctx.arc(tx, fy + 6, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#334155";
      ctx.fillRect(tx - 6, 202, 12, 6);
      ctx.fillStyle = "#78350F";
      ctx.fillRect(tx - 4, 208, 8, 22);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(tx - 7, fy, 14, 18);
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(tx - 3, Math.round(190 + flicker * 0.5), 6, 11);
    }

    // Dungeon Ceiling Bricks & Stalactite Corbels
    ctx.fillStyle = "#2A253D";
    ctx.fillRect(cameraX, 0, viewW, 56);
    drawAshlarMasonry(Math.floor(cameraX / 28) * 28, 0, viewW + 56, 54, 28, 18);
    ctx.fillStyle = "#111111";
    ctx.fillRect(cameraX, 54, viewW, 4);

    // Molten Bubbling Lava Pit (x = 200..1220)
    const lavaLeft = 190;
    const lavaW = 1040;
    ctx.fillStyle = "rgba(249, 115, 22, 0.22)";
    ctx.fillRect(lavaLeft, CASTLE_LAVA_Y - 26, lavaW, 26);
    ctx.fillStyle = "#C2410C";
    ctx.fillRect(lavaLeft, CASTLE_LAVA_Y, lavaW, LOGICAL_H - CASTLE_LAVA_Y);
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(lavaLeft, CASTLE_LAVA_Y + 6, lavaW, 18);

    // Animated rolling lava crests & bubbles
    for (let lx = lavaLeft; lx < lavaLeft + lavaW; lx += 28) {
      const wave = Math.round(Math.sin(animTime * 5 + lx * 0.05) * 4);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(lx, CASTLE_LAVA_Y - 4 + wave, 28, 10);
      ctx.fillStyle = "#FDE047";
      ctx.fillRect(lx + 6, CASTLE_LAVA_Y - 2 + wave, 14, 4);
    }
    for (let bi = 0; bi < 10; bi++) {
      const phase = (animTime * (0.65 + (bi % 3) * 0.2) + bi * 0.27) % 1;
      const bx = lavaLeft + 60 + bi * 98;
      const by = Math.round(CASTLE_LAVA_Y + 14 - phase * 28);
      ctx.fillStyle = phase < 0.7 ? "#FDE047" : "#F97316";
      ctx.fillRect(bx, by, 7, 7);
    }

    // Entrance & Sanctuary Stone Ledges
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#111111";
    for (const ledge of castleLedges) {
      ctx.fillStyle = "#2E2945";
      ctx.fillRect(ledge.x, ledge.y, ledge.w, ledge.h);
      drawAshlarMasonry(ledge.x + 2, ledge.y + 8, ledge.w - 4, ledge.h - 10, 26, 16);
      ctx.fillStyle = "#524B7A";
      ctx.fillRect(ledge.x, ledge.y, ledge.w, 8);
      ctx.strokeRect(ledge.x, ledge.y, ledge.w, ledge.h);
    }

    // Left Arched Exit Portal back to Boss Castle Exterior
    ctx.fillStyle = "#3B3557";
    ctx.fillRect(28, GROUND_Y - 104, 68, 104);
    ctx.fillRect(36, GROUND_Y - 116, 52, 16);
    ctx.strokeRect(28, GROUND_Y - 104, 68, 104);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(38, GROUND_Y - 94, 48, 94);
    ctx.fillStyle = "rgba(96, 165, 250, 0.24)";
    ctx.fillRect(42, GROUND_Y - 88, 40, 88);
    ctx.fillStyle = "#93C5FD";
    ctx.font = "7px 'Press Start 2P', monospace";
    ctx.textAlign = "center";
    ctx.fillText("KELUAR", 62, GROUND_Y - 122);

    // Right Sanctuary Stone Step
    ctx.fillStyle = "#3B3557";
    ctx.fillRect(castleStep.x, castleStep.y, castleStep.w, castleStep.h);
    ctx.fillStyle = "#5A5285";
    ctx.fillRect(castleStep.x + 2, castleStep.y + 2, castleStep.w - 4, 6);
    ctx.strokeRect(castleStep.x, castleStep.y, castleStep.w, castleStep.h);

    // Parkour Stationary & Moving Flying Winged Platforms
    const wingUp = Math.floor(animTime * 9) % 2 === 0;
    for (const plat of castlePlatforms) {
      if (plat.speed > 0) {
        // Animated pixel wings on left and right edges
        const wy = plat.y + (wingUp ? -8 : 2);
        ctx.fillStyle = "#FEF08A";
        ctx.fillRect(plat.x - 16, wy, 16, 12);
        ctx.fillRect(plat.x + plat.w, wy, 16, 12);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(plat.x - 14, wy + 2, 10, 6);
        ctx.fillRect(plat.x + plat.w + 4, wy + 2, 10, 6);
        ctx.strokeRect(plat.x - 16, wy, 16, 12);
        ctx.strokeRect(plat.x + plat.w, wy, 16, 12);
        // Thruster gem underneath moving platform
        ctx.fillStyle = "#F97316";
        ctx.fillRect(plat.x + plat.w / 2 - 8, plat.y + plat.h, 16, 6);
      }
      ctx.fillStyle = plat.safe ? "#475569" : "#581C87";
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = plat.safe ? "#94A3B8" : "#FBC02D";
      ctx.fillRect(plat.x + 3, plat.y + 3, plat.w - 6, 5);
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
    }

    // Collectible Castle Coin
    if (!castleBonusCoin.collected) {
      const bob = Math.sin(animTime * 5) * 4;
      ctx.drawImage(window.SPRITES.coin, castleBonusCoin.x, castleBonusCoin.y + bob);
    }

    // Hanging Iron Cage & Princess Peach
    const cageCenterX = 1345;
    const sway = princessRescued || castleCutscene.active ? 0 : Math.round(Math.sin(animTime * 2) * 3);
    const cageX = cageCenterX - 37 + sway;
    const cageY = princessRescued ? 144 : 262 - castleCutscene.cageLiftY;
    const cageW = 74;
    const cageH = 86;

    // Suspension chain from dungeon ceiling to cage hook
    ctx.fillStyle = "#64748B";
    for (let cy = 56; cy < cageY; cy += 10) {
      ctx.fillRect(cageCenterX - 3 + sway, cy, 6, 7);
    }

    // Back cage interior frame
    ctx.fillStyle = "#1F2937";
    ctx.fillRect(cageX + 4, cageY + 6, cageW - 8, cageH - 12);

    // Princess Peach (either inside swaying cage, descending during rescue, or cheering on dais)
    const peachSpr = princessRescued || castleCutscene.active ? window.SPRITES.peachHappy : window.SPRITES.peachIdle;
    const peachX = cageCenterX - Math.floor(peachSpr.width / 2) + (princessRescued ? 0 : sway);
    const peachY = princessRescued
      ? GROUND_Y - peachSpr.height
      : castleCutscene.active
      ? castleCutscene.peachY
      : cageY + cageH - peachSpr.height - 6;

    // Draw Princess behind iron bars if not yet freed onto the floor
    if (!princessRescued && !castleCutscene.active) {
      ctx.drawImage(peachSpr, peachX, peachY);
    }

    // Iron Cage Frame & Bars
    ctx.fillStyle = "#475569";
    ctx.fillRect(cageX, cageY, cageW, 8);
    ctx.fillRect(cageX, cageY + cageH - 8, cageW, 8);
    ctx.strokeRect(cageX, cageY, cageW, cageH);
    for (let bx = cageX + 10; bx < cageX + cageW - 6; bx += 14) {
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(bx, cageY + 8, 4, cageH - 16);
    }

    // Golden Padlock before break
    if (!princessRescued && !castleCutscene.active) {
      ctx.fillStyle = "#FBC02D";
      ctx.fillRect(cageCenterX - 9 + sway, cageY + cageH - 22, 18, 16);
      ctx.strokeRect(cageCenterX - 9 + sway, cageY + cageH - 22, 18, 16);
      ctx.fillStyle = "#111111";
      ctx.fillRect(cageCenterX - 2 + sway, cageY + cageH - 16, 4, 6);

      // Help callout above hanging cage
      const bobTxt = Math.round(Math.sin(animTime * 4) * 3);
      ctx.fillStyle = "rgba(17, 17, 17, 0.85)";
      ctx.fillRect(cageCenterX - 52 + sway, cageY - 32 + bobTxt, 104, 22);
      ctx.fillStyle = "#F472B6";
      ctx.font = "7.5px 'Press Start 2P', monospace";
      ctx.textAlign = "center";
      ctx.fillText("TOLONG!! 👑", cageCenterX + sway, cageY - 17 + bobTxt);
    }

    // Draw Princess in the open during rescue descent or post-rescue celebration
    if (princessRescued || castleCutscene.active) {
      ctx.save();
      ctx.translate(peachX + peachSpr.width, peachY);
      ctx.scale(-1, 1);
      ctx.drawImage(peachSpr, 0, 0);
      ctx.restore();

      if (princessRescued) {
        const heartBob = Math.round(Math.sin(animTime * 4) * 4);
        ctx.fillStyle = "#F472B6";
        ctx.font = "11px 'Press Start 2P', monospace";
        ctx.textAlign = "center";
        ctx.fillText("♥", cageCenterX, peachY - 10 + heartBob);
      }
    }
  }

  function drawPlayerAvatar() {
    if (player.invulnTimer > 0 && Math.floor(animTime * 16) % 2 !== 0) return;

    const isWalking =
      (player.onGround && Math.abs(player.vx) > 25) ||
      (bossCutscene.active && bossCutscene.time >= 1.45 && bossCutscene.time < 1.60) ||
      (castleCutscene.active && Math.abs(1260 - player.x) > 3);
    const customSpr = selectedChar && selectedChar.spriteCanvas;

    if (customSpr) {
      const drawH = 68;
      const drawW = Math.max(24, Math.round((drawH * customSpr.width) / customSpr.height));
      const footX = player.x + player.w / 2;
      const footY = player.y + player.h;

      const splitRatio = 0.53;
      const srcSplitY = Math.round(customSpr.height * splitRatio);
      const srcTorsoH = Math.min(customSpr.height, Math.round(customSpr.height * 0.56));
      const srcLegY = Math.max(0, srcSplitY - 2);
      const srcLegH = customSpr.height - srcLegY;
      const srcHalfW = Math.floor(customSpr.width / 2);

      const dstLegH = Math.round(drawH * (1 - splitRatio)) + 2;
      const dstTorsoH = Math.round(drawH * 0.56);
      const dstHalfW = Math.round(drawW / 2);
      const hipOffsetY = -dstLegH;

      let bobY = 0;
      let bodyTilt = 0;
      let scaleX = 1;
      let scaleY = 1;
      let legLeftRot = 0;
      let legRightRot = 0;
      let legLeftLift = 0;
      let legRightLift = 0;

      if (!player.onGround) {
        bodyTilt = player.vy < 0 ? 0.08 : -0.05;
        scaleY = player.vy < 0 ? 1.07 : 0.96;
        scaleX = player.vy < 0 ? 0.94 : 1.04;
        legLeftRot = player.vy < 0 ? -0.28 : 0.16;
        legRightRot = player.vy < 0 ? 0.24 : -0.18;
        legLeftLift = player.vy < 0 ? 3 : 0;
      } else if (isWalking) {
        const wave = animTime * 15;
        const swing = Math.sin(wave);
        bobY = -Math.abs(swing) * 5.5;
        bodyTilt = 0.065 + Math.sin(wave * 0.5) * 0.03;
        scaleY = 1 - Math.abs(swing) * 0.035;
        scaleX = 1 + Math.abs(swing) * 0.025;
        legLeftRot = swing * 0.34;
        legRightRot = -swing * 0.34;
        legLeftLift = Math.max(0, -swing) * 4;
        legRightLift = Math.max(0, swing) * 4;
      } else {
        const breath = Math.sin(animTime * 4.5);
        scaleY = 1 + breath * 0.032;
        scaleX = 1 - breath * 0.02;
      }

      // Ground shadow beneath shoes
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      ctx.beginPath();
      ctx.ellipse(footX, footY - 1, player.onGround ? 15 : 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      const flipX = (selectedChar.naturalFlip ? -1 : 1) * player.facing;
      ctx.save();
      ctx.translate(footX, footY + bobY);
      ctx.scale(flipX * scaleX, scaleY);

      // Left leg half swinging from hip
      ctx.save();
      ctx.translate(0, hipOffsetY - legLeftLift);
      ctx.rotate(legLeftRot);
      ctx.drawImage(
        customSpr,
        0, srcLegY, srcHalfW, srcLegH,
        -dstHalfW, 0, dstHalfW, dstLegH
      );
      ctx.restore();

      // Right leg half swinging in opposite phase
      ctx.save();
      ctx.translate(0, hipOffsetY - legRightLift);
      ctx.rotate(legRightRot);
      ctx.drawImage(
        customSpr,
        srcHalfW, srcLegY, customSpr.width - srcHalfW, srcLegH,
        0, 0, drawW - dstHalfW, dstLegH
      );
      ctx.restore();

      // Upper body (head + torso + arms) overlapping hip seam slightly
      ctx.save();
      ctx.translate(0, hipOffsetY + 2);
      ctx.rotate(bodyTilt);
      ctx.drawImage(
        customSpr,
        0, 0, customSpr.width, srcTorsoH,
        -drawW / 2, -dstTorsoH, drawW, dstTorsoH
      );
      ctx.restore();

      ctx.restore();
    } else {
      let spr = window.SPRITES.marioIdle;
      if (!player.onGround) {
        spr = window.SPRITES.marioJump;
      } else if (isWalking) {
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
  }

  function render() {
    if (!Number.isFinite(cameraX)) cameraX = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(scaleFactor, scaleFactor);
    ctx.imageSmoothingEnabled = false;

    if (!inCastle) {
      drawBackgroundScenery();
    }

    // World Space Translation
    ctx.save();
    ctx.translate(-cameraX, 0);

    if (inCastle) {
      drawCastleInterior();
    } else {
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

      // Boss Castle Arena Backdrop (Benteng Mario Klasik)
      if (cameraX + viewW >= BOSS_ARENA_X - 45 && cameraX <= BOSS_ARENA_X + BOSS_ARENA_W + 60) {
        drawBossCastleArena();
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
          const customBoss = window.BOSS_ASSET && window.BOSS_ASSET.spriteCanvas;
          if (customBoss) {
            const drawH = 92;
            const drawW = Math.round((drawH * customBoss.width) / customBoss.height);
            const enraged = boss.hp <= 1;
            const roaring = boss.roaring || bossFireballs.length > 0;
            const breathRate = enraged ? 9 : 4.5;
            const breath = Math.sin(animTime * breathRate);
            const scaleY = 1 + breath * (enraged ? 0.045 : 0.032) + (roaring ? 0.03 : 0);
            const scaleX = 1 - breath * 0.025;
            const bobY = roaring ? -Math.abs(Math.sin(animTime * 11)) * 5 : 0;
            const shakeX = enraged ? Math.sin(animTime * 36) * 2.5 : 0;
            let tilt = roaring ? 0.07 * boss.facing : breath * 0.02;
            if (boss.hurtTimer > 0) tilt -= 0.14 * boss.facing;

            ctx.save();
            ctx.translate(boss.x + boss.w / 2 + shakeX, boss.y + boss.h + bobY);
            ctx.rotate(tilt);
            // bos.png faces left (-1) naturally; mirror horizontally when facing right (+1)
            ctx.scale(boss.facing === 1 ? -scaleX : scaleX, scaleY);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(customBoss, -drawW / 2, -drawH, drawW, drawH);
            ctx.restore();
          } else {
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
    }

    // Player (Selected Character Avatar or Fallback Mario)
    drawPlayerAvatar();

    // Particles
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Cinema Letterbox Bars & Banner during Final Boss Defeat / Peach Rescue Cutscene
    if (bossCutscene.active || castleCutscene.active) {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, viewW, 56);
      ctx.fillRect(0, LOGICAL_H - 42, viewW, 42);

      const bannerText = castleCutscene.active
        ? "💖 MENYELAMATKAN PRINCESS PEACH!"
        : boss.defeated
        ? "🏆 BOSS LAG-12 DIKALAHKAN! SARIMA MENANG!"
        : "⚔ FINAL CUTSCENE: MENGALAHKAN BOSS LAG-12!";
      ctx.fillStyle = castleCutscene.active ? "#F472B6" : boss.defeated ? "#4ADE80" : "#FBC02D";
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

  // Boot Sequence (starts on Retro 2D Landing Page with 4-Character Selector)
  resizeCanvas();
  buildCharacterSelector();
  buildStageMap();
  requestAnimationFrame(frame);
})();
