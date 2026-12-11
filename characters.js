/**
 * Playable Team Character Registry & Automatic Background-Transparency Processor
 */
(function () {
  const CHARACTERS = [
    {
      id: "alimin",
      name: "Alimin",
      fullName: "Ahmad Alimin",
      nim: "60125014",
      src: "karakter/alimin.png",
      role: "ARIMA Strategist",
      ability: "Lari Tercepat & Vault Kilat",
      accent: "#38BDF8",
      naturalFlip: false,
      stats: { spd: 95, jmp: 80, agl: 90 },
      physics: { moveSpeed: 395, jumpVel: -765, vaultDelay: 0.16, bonusCoins: 0 },
      spriteCanvas: null
    },
    {
      id: "zaka",
      name: "Zaka",
      fullName: "Zakaria Ramdhan A. M.",
      nim: "60125002",
      src: "karakter/zaka.png",
      role: "SARIMA Explorer",
      ability: "Lompatan Tertinggi (+7%)",
      accent: "#FBC02D",
      naturalFlip: false,
      stats: { spd: 80, jmp: 98, agl: 85 },
      physics: { moveSpeed: 365, jumpVel: -815, vaultDelay: 0.20, bonusCoins: 0 },
      spriteCanvas: null
    },
    {
      id: "nabeel",
      name: "Nabeel",
      fullName: "M. Sheva Nabeel",
      nim: "60125001",
      src: "karakter/nabeel.png",
      role: "Data Vanguard",
      ability: "Seimbang & Bonus +2 Koin",
      accent: "#4ADE80",
      naturalFlip: false,
      stats: { spd: 86, jmp: 86, agl: 84 },
      physics: { moveSpeed: 375, jumpVel: -780, vaultDelay: 0.19, bonusCoins: 2 },
      spriteCanvas: null
    },
    {
      id: "rizza",
      name: "Rizza",
      fullName: "Ahmad Rizza Pahlevi",
      nim: "60125032",
      src: "karakter/rizza.png",
      role: "Forecast Jumper",
      ability: "Kontrol Gesit & Vault Cepat",
      accent: "#F472B6",
      naturalFlip: true,
      stats: { spd: 90, jmp: 92, agl: 96 },
      physics: { moveSpeed: 385, jumpVel: -795, vaultDelay: 0.15, bonusCoins: 0 },
      spriteCanvas: null
    }
  ];

  function colorDist(r1, g1, b1, r2, g2, b2) {
    return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
  }

  function samplePatch(data, w, h, sx, sy) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let dy = 0; dy < 3; dy++) {
      for (let dx = 0; dx < 3; dx++) {
        const px = Math.max(0, Math.min(w - 1, sx + dx));
        const py = Math.max(0, Math.min(h - 1, sy + dy));
        const idx = (py * w + px) * 4;
        r += data[idx];
        g += data[idx + 1];
        b += data[idx + 2];
        n++;
      }
    }
    return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
  }

  /**
   * Automatically strips solid (white/black/uniform) OR scenic (sky/trees/paving)
   * backgrounds using edge flood-fill while protecting the central character outline.
   */
  function processCharacterImageData(data, w, h) {
    const total = w * h;
    const bgMask = new Uint8Array(total);
    const corners = [
      samplePatch(data, w, h, 0, 0),
      samplePatch(data, w, h, Math.max(0, w - 3), 0),
      samplePatch(data, w, h, 0, Math.max(0, h - 3)),
      samplePatch(data, w, h, Math.max(0, w - 3), Math.max(0, h - 3))
    ];

    // Check if corners represent a uniform/solid background (e.g., white or black backdrop)
    let matchingPairs = 0;
    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        if (colorDist(...corners[i], ...corners[j]) <= 36) matchingPairs++;
      }
    }
    const isSolidBackdrop = matchingPairs >= 3;

    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    function pushIfUnvisited(x, y) {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const idx = y * w + x;
      if (bgMask[idx]) return;
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }

    if (isSolidBackdrop) {
      // Reference background color from median/first matching corner
      const ref = corners[0];
      const lumRef = (ref[0] + ref[1] + ref[2]) / 3;
      const isDarkRef = lumRef < 45;
      const seedTol = 62;

      for (let x = 0; x < w; x++) {
        for (const y of [0, h - 1]) {
          const i = (y * w + x) * 4;
          if (colorDist(data[i], data[i + 1], data[i + 2], ref[0], ref[1], ref[2]) <= seedTol) {
            pushIfUnvisited(x, y);
          }
        }
      }
      for (let y = 0; y < h; y++) {
        for (const x of [0, w - 1]) {
          const i = (y * w + x) * 4;
          if (colorDist(data[i], data[i + 1], data[i + 2], ref[0], ref[1], ref[2]) <= seedTol) {
            pushIfUnvisited(x, y);
          }
        }
      }

      while (head < tail) {
        const idx = queue[head++];
        const x = idx % w;
        const y = (idx - x) / w;
        const neighbors = [
          [x - 1, y],
          [x + 1, y],
          [x, y - 1],
          [x, y + 1]
        ];
        for (const [nx, ny] of neighbors) {
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const nIdx = ny * w + nx;
          if (bgMask[nIdx]) continue;
          const ni = nIdx * 4;
          const r = data[ni], g = data[ni + 1], b = data[ni + 2];
          const d = colorDist(r, g, b, ref[0], ref[1], ref[2]);
          const lum = (r + g + b) / 3;
          // Stop cleanly at character dark outline (for light bg) or light outline (for dark bg)
          if (d <= 66 && (isDarkRef ? lum < 90 : lum > 175)) {
            bgMask[nIdx] = 1;
            queue[tail++] = nIdx;
          }
        }
      }
    } else {
      // Scenic background mode: edge BFS stopped by dark pixel-art character outlines & skin tones
      for (let x = 0; x < w; x++) {
        pushIfUnvisited(x, 0);
        if (x < w * 0.18 || x > w * 0.82) pushIfUnvisited(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        pushIfUnvisited(0, y);
        pushIfUnvisited(w - 1, y);
      }
      // Also seed bottom corners & outer bottom row below shoes
      for (let x = 0; x < w; x++) {
        const i = ((h - 1) * w + x) * 4;
        const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
        if (lum >= 82) pushIfUnvisited(x, h - 1);
      }

      while (head < tail) {
        const idx = queue[head++];
        const x = idx % w;
        const y = (idx - x) / w;
        const ci = idx * 4;
        const cr = data[ci], cg = data[ci + 1], cb = data[ci + 2];

        const neighbors = [
          [x - 1, y],
          [x + 1, y],
          [x, y - 1],
          [x, y + 1]
        ];
        for (const [nx, ny] of neighbors) {
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const nIdx = ny * w + nx;
          if (bgMask[nIdx]) continue;
          const ni = nIdx * 4;
          const r = data[ni], g = data[ni + 1], b = data[ni + 2];
          const lum = (r + g + b) / 3;
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC - minC;

          // Clear tiny top-corner UI badges and far-right lamppost strip above ground
          const inUiCorner = (nx < w * 0.22 && ny < h * 0.05) || (nx > w * 0.84 && ny < h * 0.09);
          const inOuterEdge = nx < w * 0.09 || nx > w * 0.87;
          const isSkinTone = r > g + 18 && g > b + 8 && lum > 110 && sat > 24;

          if (inUiCorner) {
            bgMask[nIdx] = 1;
            queue[tail++] = nIdx;
            continue;
          }

          // Protect character dark outline, dark hair, black shirts, and dark sneakers
          const outlineMinLum = inOuterEdge && ny < h * 0.62 ? 24 : 74;
          if (lum < outlineMinLum) continue;

          // Protect skin & warm batik clothing inside central figure zone
          const inFigureCoreX = nx > w * 0.16 && nx < w * 0.84;
          if (inFigureCoreX && isSkinTone && ny > h * 0.03 && ny < h * 0.62) continue;

          const stepDiff = colorDist(cr, cg, cb, r, g, b);
          const skyOrFoliage = ny < h * 0.62 && (b > r + 10 || g > r + 8 || lum > 175);
          const groundStone = ny >= h * 0.56 && sat <= 38 && lum >= 74;

          if (stepDiff <= 68 || inOuterEdge || skyOrFoliage || groundStone) {
            bgMask[nIdx] = 1;
            queue[tail++] = nIdx;
          }
        }
      }

      // Clear any enclosed small sky/foliage pockets (e.g. Zaka's bent elbow gap)
      for (let y = Math.floor(h * 0.28); y < Math.floor(h * 0.52); y++) {
        for (let x = Math.floor(w * 0.52); x < Math.floor(w * 0.78); x++) {
          const nIdx = y * w + x;
          if (bgMask[nIdx]) continue;
          const ni = nIdx * 4;
          const r = data[ni], g = data[ni + 1], b = data[ni + 2];
          if ((b > r + 16 || g > r + 10) && (r + g + b) / 3 > 85) {
            bgMask[nIdx] = 1;
          }
        }
      }
    }

    // Apply transparency + 1px soft edge feather around removed background pixels
    for (let i = 0; i < total; i++) {
      if (bgMask[i]) {
        data[i * 4 + 3] = 0;
      }
    }

    if (isSolidBackdrop) {
      const ref = corners[0];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          if (bgMask[i]) continue;
          if (bgMask[i - 1] || bgMask[i + 1] || bgMask[i - w] || bgMask[i + w]) {
            const p = i * 4;
            const d = colorDist(data[p], data[p + 1], data[p + 2], ref[0], ref[1], ref[2]);
            if (d < 120) {
              data[p + 3] = Math.round(data[p + 3] * Math.min(1, d / 120));
            }
          }
        }
      }
    }
  }

  function trimCanvasToOpaque(srcCanvas) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const sctx = srcCanvas.getContext("2d");
    const img = sctx.getImageData(0, 0, w, h).data;
    let minX = w, minY = h, maxX = -1, maxY = -1;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (img[(y * w + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return srcCanvas;

    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;
    const out = document.createElement("canvas");
    out.width = cw;
    out.height = ch;
    const octx = out.getContext("2d");
    octx.imageSmoothingEnabled = false;
    octx.drawImage(srcCanvas, minX, minY, cw, ch, 0, 0, cw, ch);
    return out;
  }

  function buildTransparentSpriteFromImage(imgEl) {
    const w = imgEl.naturalWidth || imgEl.width;
    const h = imgEl.naturalHeight || imgEl.height;
    const work = document.createElement("canvas");
    work.width = w;
    work.height = h;
    const wctx = work.getContext("2d");
    wctx.imageSmoothingEnabled = false;
    wctx.drawImage(imgEl, 0, 0);
    const imgData = wctx.getImageData(0, 0, w, h);
    processCharacterImageData(imgData.data, w, h);
    wctx.putImageData(imgData, 0, 0);
    return trimCanvasToOpaque(work);
  }

  function loadSingleCharacter(charObj, onDone) {
    const rawFallback = window.KARAKTER_RAW && window.KARAKTER_RAW[charObj.id];

    const decodeSource = (srcUrl, allowFallback) => {
      const img = new Image();
      img.onload = () => {
        try {
          charObj.spriteCanvas = buildTransparentSpriteFromImage(img);
          if (onDone) onDone(charObj);
        } catch (err) {
          // On file:// protocol, external PNG readback throws SecurityError -> retry with same-origin Data URI
          if (allowFallback && rawFallback) {
            decodeSource(rawFallback, false);
          }
        }
      };
      img.onerror = () => {
        if (allowFallback && rawFallback) {
          decodeSource(rawFallback, false);
        }
      };
      img.src = srcUrl;
    };

    // Prefer file path when over http/https; use Data URI directly on file:// to avoid SecurityError
    if (window.location && window.location.protocol === "file:" && rawFallback) {
      decodeSource(rawFallback, false);
    } else {
      decodeSource(charObj.src, true);
    }
  }

  const BOSS_ASSET = {
    id: "bos",
    src: "karakter/bos.png",
    spriteCanvas: null
  };

  window.CHARACTERS = CHARACTERS;
  window.BOSS_ASSET = BOSS_ASSET;
  window.processCharacterImageData = processCharacterImageData;
  window.loadCharacterSprites = function (onEachReady) {
    CHARACTERS.forEach((c) => loadSingleCharacter(c, onEachReady));
    loadSingleCharacter(BOSS_ASSET, onEachReady);
  };
})();
