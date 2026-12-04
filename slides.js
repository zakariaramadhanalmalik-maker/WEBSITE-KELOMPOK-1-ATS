/**
 * All 9 Presentation Slides Data & Pixel-Art Chart Renderers
 * Topic: SUPER ARIMA vs SARIMA — Peramalan Curah Hujan Bulanan Stasiun Tawangmangu
 */
(function () {
  const TEST_2025_DATA = [
    { m: "JAN", full: "Januari",   aktual: 499.30, arima: 599.77, sarima: 468.76, errArima: 100.47, errSarima: 30.54,  type: "Musim Basah",     exact: "499" },
    { m: "FEB", full: "Februari",  aktual: 459.80, arima: 520.95, sarima: 487.48, errArima: 61.15,  errSarima: 27.68,  type: "Musim Basah",     exact: null },
    { m: "MAR", full: "Maret",     aktual: 472.20, arima: 380.68, sarima: 484.36, errArima: 91.52,  errSarima: 12.16,  type: "Musim Basah",     exact: null },
    { m: "APR", full: "April",     aktual: 148.70, arima: 252.36, sarima: 352.57, errArima: 103.66, errSarima: 203.87, type: "Musim Basah",     exact: null },
    { m: "MEI", full: "Mei",       aktual: 548.90, arima: 154.18, sarima: 218.32, errArima: 394.72, errSarima: 330.58, type: "Masa Peralihan",  exact: "549" },
    { m: "JUN", full: "Juni",      aktual: 145.60, arima: 114.06, sarima: 122.67, errArima: 31.54,  errSarima: 22.93,  type: "Musim Kemarau",   exact: null },
    { m: "JUL", full: "Juli",      aktual: 90.70,  arima: 133.29, sarima: 63.15,  errArima: 42.59,  errSarima: 27.55,  type: "Musim Kemarau",   exact: null },
    { m: "AGU", full: "Agustus",   aktual: 130.80, arima: 201.54, sarima: 75.65,  errArima: 70.74,  errSarima: 55.15,  type: "Musim Kemarau",   exact: null },
    { m: "SEP", full: "September", aktual: 58.40,  arima: 295.33, sarima: 97.89,  errArima: 236.93, errSarima: 39.49,  type: "Musim Kemarau",   exact: "59" },
    { m: "OKT", full: "Oktober",   aktual: 433.00, arima: 387.94, sarima: 159.81, errArima: 45.06,  errSarima: 273.19, type: "Masa Peralihan",  exact: null },
    { m: "NOV", full: "November",  aktual: 420.90, arima: 455.57, sarima: 459.66, errArima: 34.67,  errSarima: 38.76,  type: "Musim Basah",     exact: null },
    { m: "DES", full: "Desember",  aktual: 537.00, arima: 483.60, sarima: 435.48, errArima: 53.40,  errSarima: 101.52, type: "Musim Basah",     exact: "537" }
  ];

  function fmtId(num) {
    return num.toFixed(2).replace(".", ",");
  }

  function renderActual2025Chart() {
    const bars = TEST_2025_DATA;

    const W = 680;
    const H = 220;
    const padL = 44;
    const padR = 16;
    const padT = 26;
    const padB = 30;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const maxVal = 600;
    const step = chartW / bars.length;
    const barW = 28;

    const yTicks = [0, 200, 400, 600];
    const gridSvg = yTicks
      .map((val) => {
        const y = padT + chartH - (val / maxVal) * chartH;
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#d6c69c" stroke-dasharray="5 5" stroke-width="1.5" />
          <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-family="'Press Start 2P', monospace" font-size="8" fill="#5c4b2c">${val}</text>
        `;
      })
      .join("");

    const barsSvg = bars
      .map((b, i) => {
        const x = padL + i * step + (step - barW) / 2;
        const barH = (b.aktual / maxVal) * chartH;
        const y = padT + chartH - barH;
        const label = b.exact
          ? `<text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="8.5" fill="#111">${b.exact}</text>`
          : "";
        const info = `📌 ${b.full} 2025 (${b.type}) — Curah Hujan Aktual: ${fmtId(b.aktual)} mm`;
        return `
          <g class="svg-bar-group chart-hit" data-chart-id="chart-actual-2025" data-info="${info}" tabindex="0" role="button" aria-label="${info}">
            <rect class="hit-bg" x="${padL + i * step}" y="${padT}" width="${step}" height="${chartH}" fill="transparent" />
            <rect class="bar-main" x="${x}" y="${y}" width="${barW}" height="${barH}" fill="#2563EB" stroke="#111111" stroke-width="2" />
            <rect x="${x + 2}" y="${y + 2}" width="${barW - 4}" height="4" fill="#60A5FA" />
            ${label}
            <text x="${x + barW / 2}" y="${H - 10}" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="7.5" fill="#111">${b.m}</text>
            <title>${b.full} 2025 (${b.type}): ${fmtId(b.aktual)} mm</title>
          </g>
        `;
      })
      .join("");

    return `
      <div class="chart-box">
        <div class="chart-header">
          <div>
            <div class="chart-title">CURAH HUJAN AKTUAL 2025 • TAHUN UJI</div>
            <div class="chart-sub">Pola rata-rata: basah Nov–Apr • kemarau Jun–Sep • Mei &amp; Okt peralihan</div>
          </div>
          <span class="chart-unit">mm</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="retro-svg" role="img" aria-label="Grafik Batang Curah Hujan Aktual 2025">
          ${gridSvg}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + chartH}" stroke="#111" stroke-width="3" />
          <line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="#111" stroke-width="3" />
          ${barsSvg}
        </svg>
        <div class="chart-readout" data-readout="chart-actual-2025">💡 Klik batang bulan di grafik untuk melihat nilai curah hujan.</div>
      </div>
    `;
  }

  function renderTest2025Charts() {
    const data = TEST_2025_DATA;
    const W = 420;
    const H = 210;
    const padL = 40;
    const padR = 14;
    const padT = 18;
    const padB = 28;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;

    // 1) Line Chart: Aktual vs Prediksi ARIMA vs Prediksi SARIMA (max 600)
    const maxLine = 600;
    const getLX = (i) => padL + (i / (data.length - 1)) * chartW;
    const getLY = (v) => padT + chartH - (v / maxLine) * chartH;

    const lineGrid = [0, 200, 400, 600]
      .map((val) => {
        const y = getLY(val);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#d6c69c" stroke-dasharray="4 4" stroke-width="1.2" />
          <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-family="'Press Start 2P', monospace" font-size="7" fill="#5c4b2c">${val}</text>
        `;
      })
      .join("");

    const ptsAktual = data.map((d, i) => `${getLX(i)},${getLY(d.aktual)}`).join(" ");
    const ptsArima = data.map((d, i) => `${getLX(i)},${getLY(d.arima)}`).join(" ");
    const ptsSarima = data.map((d, i) => `${getLX(i)},${getLY(d.sarima)}`).join(" ");
    const colW = chartW / (data.length - 1);

    const lineDots = data
      .map((d, i) => {
        const x = getLX(i);
        const info = `📌 ${d.full} 2025 — Aktual: ${fmtId(d.aktual)} mm | ARIMA: ${fmtId(d.arima)} mm | SARIMA: ${fmtId(d.sarima)} mm`;
        return `
          <g class="chart-hit" data-chart-id="chart-test-lines" data-info="${info}" tabindex="0" role="button" aria-label="${info}">
            <rect class="hit-bg" x="${x - colW / 2}" y="${padT}" width="${colW}" height="${chartH}" fill="transparent" />
            <line class="hit-guide" x1="${x}" y1="${padT}" x2="${x}" y2="${padT + chartH}" stroke="#FBC02D" stroke-width="2" stroke-dasharray="3 3" opacity="0" />
            <text x="${x}" y="${H - 8}" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="6.2" fill="#111">${d.m}</text>
            <rect x="${x - 3.5}" y="${getLY(d.aktual) - 3.5}" width="7" height="7" fill="#2563EB" stroke="#111" stroke-width="1.2">
              <title>${d.full} 2025 • Aktual: ${fmtId(d.aktual)} mm</title>
            </rect>
            <rect x="${x - 3}" y="${getLY(d.arima) - 3}" width="6" height="6" fill="#E52521" stroke="#111" stroke-width="1.2">
              <title>${d.full} 2025 • Prediksi ARIMA: ${fmtId(d.arima)} mm</title>
            </rect>
            <rect x="${x - 3}" y="${getLY(d.sarima) - 3}" width="6" height="6" fill="#00A800" stroke="#111" stroke-width="1.2">
              <title>${d.full} 2025 • Prediksi SARIMA: ${fmtId(d.sarima)} mm</title>
            </rect>
          </g>
        `;
      })
      .join("");

    // 2) Grouped Bar Chart: Galat Absolut ARIMA vs SARIMA (max 420)
    const maxErr = 420;
    const step = chartW / data.length;
    const bw = 10;
    const getEY = (v) => padT + chartH - (v / maxErr) * chartH;

    const errGrid = [0, 100, 200, 300, 400]
      .map((val) => {
        const y = getEY(val);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#d6c69c" stroke-dasharray="4 4" stroke-width="1.2" />
          <text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-family="'Press Start 2P', monospace" font-size="7" fill="#5c4b2c">${val}</text>
        `;
      })
      .join("");

    const errBars = data
      .map((d, i) => {
        const cx = padL + i * step + step / 2;
        const xA = cx - bw - 1;
        const xS = cx + 1;
        const yA = getEY(d.errArima);
        const hA = padT + chartH - yA;
        const yS = getEY(d.errSarima);
        const hS = padT + chartH - yS;
        const winner = d.errSarima < d.errArima ? "SARIMA lebih kecil" : "ARIMA lebih kecil";
        const info = `📌 ${d.full} 2025 — Galat ARIMA: ${fmtId(d.errArima)} mm | Galat SARIMA: ${fmtId(d.errSarima)} mm (${winner})`;
        return `
          <g class="chart-hit" data-chart-id="chart-test-err" data-info="${info}" tabindex="0" role="button" aria-label="${info}">
            <rect class="hit-bg" x="${padL + i * step}" y="${padT}" width="${step}" height="${chartH}" fill="transparent" />
            <rect x="${xA}" y="${yA}" width="${bw}" height="${hA}" fill="#E52521" stroke="#111" stroke-width="1.3">
              <title>${d.full} 2025 • Galat ARIMA: ${fmtId(d.errArima)} mm</title>
            </rect>
            <rect x="${xS}" y="${yS}" width="${bw}" height="${hS}" fill="#00A800" stroke="#111" stroke-width="1.3">
              <title>${d.full} 2025 • Galat SARIMA: ${fmtId(d.errSarima)} mm</title>
            </rect>
            <text x="${cx}" y="${H - 8}" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="6.2" fill="#111">${d.m}</text>
          </g>
        `;
      })
      .join("");

    return `
      <div class="grid-2">
        <div class="chart-box">
          <div class="chart-header">
            <div class="chart-title">AKTUAL vs PREDIKSI 2025 (mm)</div>
            <div class="legend-row">
              <span class="legend-item"><i class="dot-blue"></i> Aktual</span>
              <span class="legend-item"><i class="dot-red"></i> ARIMA</span>
              <span class="legend-item"><i class="dot-green"></i> SARIMA</span>
            </div>
          </div>
          <svg viewBox="0 0 ${W} ${H}" class="retro-svg" role="img" aria-label="Grafik Aktual vs Prediksi ARIMA dan SARIMA 2025">
            ${lineGrid}
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + chartH}" stroke="#111" stroke-width="2.5" />
            <line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="#111" stroke-width="2.5" />
            <polyline fill="none" stroke="#2563EB" stroke-width="3" points="${ptsAktual}" />
            <polyline fill="none" stroke="#E52521" stroke-width="2.5" stroke-dasharray="5 3" points="${ptsArima}" />
            <polyline fill="none" stroke="#00A800" stroke-width="2.5" points="${ptsSarima}" />
            ${lineDots}
          </svg>
          <div class="chart-readout" data-readout="chart-test-lines">💡 Klik titik bulan di grafik untuk lihat nilai Aktual, ARIMA &amp; SARIMA.</div>
          <p class="muted-note">
            <strong>Mei 2025 (548,90 mm)</strong> tak terantisipasi (ARIMA 154,18 • SARIMA 218,32 mm); <strong>Jun–Sep</strong> SARIMA lebih dekat.
          </p>
        </div>

        <div class="chart-box">
          <div class="chart-header">
            <div class="chart-title">GALAT ABSOLUT PER BULAN (mm)</div>
            <div class="legend-row">
              <span class="legend-item"><i class="dot-red"></i> ARIMA</span>
              <span class="legend-item"><i class="dot-green"></i> SARIMA</span>
            </div>
          </div>
          <svg viewBox="0 0 ${W} ${H}" class="retro-svg" role="img" aria-label="Grafik Batang Galat Absolut ARIMA vs SARIMA 2025">
            ${errGrid}
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + chartH}" stroke="#111" stroke-width="2.5" />
            <line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="#111" stroke-width="2.5" />
            ${errBars}
          </svg>
          <div class="chart-readout" data-readout="chart-test-err">💡 Klik batang bulan di grafik untuk lihat nilai galat absolut.</div>
          <p class="muted-note">
            <strong>SARIMA lebih kecil di 8 dari 12 bulan</strong>; ARIMA lebih baik di <strong>Apr, Okt, Nov, Des</strong>.
          </p>
        </div>
      </div>
    `;
  }

  function renderForecast2026Chart() {
    // Visual trajectory from Slide 8 chart image, with exact minimum callouts: ARIMA 239 mm (Jun) vs SARIMA 119 mm (Jul)
    const months = ["JAN", "FEB", "MAR", "APR", "MEI", "JUN", "JUL", "AGU", "SEP", "OKT", "NOV", "DES"];
    const fullMonths = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const arima = [498, 462, 385, 315, 262, 239, 245, 275, 320, 360, 390, 402];
    const sarima = [485, 498, 497, 365, 272, 172, 119, 132, 148, 220, 472, 458];

    const W = 680;
    const H = 205;
    const padL = 44;
    const padR = 20;
    const padT = 20;
    const padB = 28;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;
    const maxVal = 600;

    const getX = (i) => padL + (i / (months.length - 1)) * chartW;
    const getY = (v) => padT + chartH - (v / maxVal) * chartH;

    // Kemarau highlight band Jun (idx 5) to Sep (idx 8)
    const kemarauX1 = getX(4.65);
    const kemarauX2 = getX(8.35);

    const gridSvg = [0, 200, 400, 600]
      .map((val) => {
        const y = getY(val);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#d6c69c" stroke-dasharray="5 5" stroke-width="1.5" />
          <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-family="'Press Start 2P', monospace" font-size="8" fill="#5c4b2c">${val}</text>
        `;
      })
      .join("");

    const arimaPts = arima.map((v, i) => `${getX(i)},${getY(v)}`).join(" ");
    const sarimaPts = sarima.map((v, i) => `${getX(i)},${getY(v)}`).join(" ");
    const colW = chartW / (months.length - 1);

    const markers = months
      .map((m, i) => {
        const x = getX(i);
        const yA = getY(arima[i]);
        const yS = getY(sarima[i]);
        const arimaTxt = i === 5 ? "239 mm (Min)" : "~" + arima[i] + " mm";
        const sarimaTxt = i === 6 ? "119 mm (Min)" : "~" + sarima[i] + " mm";
        const info = `📌 ${fullMonths[i]} 2026 — Ramalan ARIMA: ${arimaTxt} | Ramalan SARIMA: ${sarimaTxt}`;
        return `
          <g class="chart-hit" data-chart-id="chart-forecast-2026" data-info="${info}" tabindex="0" role="button" aria-label="${info}">
            <rect class="hit-bg" x="${x - colW / 2}" y="${padT}" width="${colW}" height="${chartH}" fill="transparent" />
            <line class="hit-guide" x1="${x}" y1="${padT}" x2="${x}" y2="${padT + chartH}" stroke="#FBC02D" stroke-width="2" stroke-dasharray="3 3" opacity="0" />
            <text x="${x}" y="${H - 8}" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="7.5" fill="#111">${m}</text>
            <rect x="${x - 4}" y="${yA - 4}" width="8" height="8" fill="#E52521" stroke="#111" stroke-width="1.5">
              <title>${fullMonths[i]} 2026 • ARIMA: ${arimaTxt}</title>
            </rect>
            <rect x="${x - 4}" y="${yS - 4}" width="8" height="8" fill="#00A800" stroke="#111" stroke-width="1.5">
              <title>${fullMonths[i]} 2026 • SARIMA: ${sarimaTxt}</title>
            </rect>
          </g>
        `;
      })
      .join("");

    return `
      <div class="chart-box">
        <div class="chart-header">
          <div class="chart-title">RAMALAN 2026</div>
          <div class="legend-row">
            <span class="legend-item"><i class="dot-red"></i> ARIMA</span>
            <span class="legend-item"><i class="dot-green"></i> SARIMA</span>
            <span class="chart-unit">mm</span>
          </div>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="retro-svg" role="img" aria-label="Grafik Garis Ramalan Curah Hujan 2026">
          <rect x="${kemarauX1}" y="${padT}" width="${kemarauX2 - kemarauX1}" height="${chartH}" fill="#FDE68A" opacity="0.55" />
          <text x="${(kemarauX1 + kemarauX2) / 2}" y="${padT + 14}" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="8" fill="#B45309">KEMARAU</text>
          ${gridSvg}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + chartH}" stroke="#111" stroke-width="3" />
          <line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="#111" stroke-width="3" />
          <polyline fill="none" stroke="#E52521" stroke-width="3.5" points="${arimaPts}" />
          <polyline fill="none" stroke="#00A800" stroke-width="3.5" points="${sarimaPts}" />
          ${markers}
        </svg>
        <div class="chart-readout" data-readout="chart-forecast-2026">💡 Klik titik bulan di grafik untuk lihat nilai ramalan 2026.</div>
        <div class="chart-footnote">
          Minimum 2026: <strong>ARIMA 239 mm (Jun)</strong> vs <strong>SARIMA 119 mm (Jul)</strong>
        </div>
      </div>
    `;
  }

  window.bindSlideCharts = function (container) {
    if (!container) return;
    const hits = container.querySelectorAll(".chart-hit");
    hits.forEach((el) => {
      const activate = () => {
        const chartId = el.getAttribute("data-chart-id");
        const info = el.getAttribute("data-info");
        const svg = el.closest("svg");
        if (svg) {
          svg.querySelectorAll(".chart-hit.is-selected").forEach((prev) => prev.classList.remove("is-selected"));
        }
        el.classList.add("is-selected");
        const readout = container.querySelector(`[data-readout="${chartId}"]`);
        if (readout && info) {
          readout.textContent = info;
          readout.classList.add("has-value");
        }
        if (window.retroAudio) window.retroAudio.coin();
      };
      el.addEventListener("click", activate);
      el.addEventListener("keydown", (e) => {
        if (e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          activate();
        }
      });
    });
  };

  window.SLIDES = [
    {
      id: 1,
      world: "WORLD 1-1",
      stageBadge: "OPENING • COVER",
      shortTitle: "Cover",
      obstacleName: "Gerbang Awal",
      html: () => `
        <div class="slide-cover">
          <div class="cover-logo">
            <div class="super-tag">SUPER</div>
            <div class="vs-row">
              <span class="logo-arima">ARIMA</span>
              <span class="logo-vs">VS</span>
              <span class="logo-sarima">SARIMA</span>
            </div>
            <div class="cover-ribbon">CURAH HUJAN BULANAN &nbsp;•&nbsp; 2016–2025</div>
          </div>

          <h1 id="slide-modal-title" class="cover-subtitle">
            Peramalan Curah Hujan Bulanan Stasiun Tawangmangu
          </h1>
          <div class="cover-course">TUGAS MATA KULIAH ANALISIS TIME SERIES &nbsp;•&nbsp; 2026</div>

          <div class="team-card">
            <div class="team-header">TIM PENELITI &nbsp;•&nbsp; KELAS B</div>
            <div class="team-grid">
              <div class="team-member"><span>Muhammad Sheva Nabeel</span><code>60125001</code></div>
              <div class="team-member"><span>Zakaria Ramdhan Al Malik</span><code>60125002</code></div>
              <div class="team-member"><span>Ahmad Alimin</span><code>60125014</code></div>
              <div class="team-member"><span>Ahmad Rizza Pahlevi</span><code>60125032</code></div>
            </div>
            <div class="lecturer-line">
              Dosen Pengampu: <strong>Isdad Fuadi Sakbana, S.Si., M.Pd.</strong>
            </div>
          </div>

          <div class="uni-footer">
            PRODI SAINS DATA &nbsp;•&nbsp; FAKULTAS SAINS DAN TEKNOLOGI<br/>
            UIN K.H. ABDURRAHMAN WAHID PEKALONGAN &nbsp;•&nbsp; 2026
          </div>
        </div>
      `
    },
    {
      id: 2,
      world: "WORLD 1-2",
      stageBadge: "STAGE 1 • LATAR BELAKANG",
      shortTitle: "Latar Belakang",
      obstacleName: "Goomba Lereng Lawu",
      html: () => `
        <div class="slide-body">
          <div class="stage-head">
            <h2 id="slide-modal-title" class="stage-title">MENGAPA CURAH HUJAN?</h2>
            <p class="stage-lead">Tawangmangu: hujan orografis tinggi dengan pola musiman tahunan yang kuat.</p>
          </div>

          <div class="cards-3">
            <div class="pixel-card card-gold">
              <div class="card-icon">🌾</div>
              <h3>PERTANIAN</h3>
              <p>Kalender tanam, irigasi, dan panen hortikultura bergantung pada perkiraan hujan.</p>
            </div>
            <div class="pixel-card card-cyan">
              <div class="card-icon">💧</div>
              <h3>AIR &amp; DAS</h3>
              <p>Tawangmangu adalah hulu DAS Bengawan Solo; pasokan waduk dan irigasi bergantung pada hujan.</p>
            </div>
            <div class="pixel-card card-red">
              <div class="card-icon">⚠️</div>
              <h3>MITIGASI</h3>
              <p>Puncak hujan menaikkan risiko banjir dan tanah longsor di lereng Gunung Lawu.</p>
            </div>
          </div>

          <div class="mission-banner">120 OBSERVASI BULANAN &nbsp;•&nbsp; JAN 2016 – DES 2025</div>

          <div class="pixel-panel">
            <div class="panel-label">MISSION</div>
            <ol class="mission-list">
              <li>Bagaimana pola dan stasioneritas curah hujan sepuluh tahun terakhir?</li>
              <li>Bagaimana hasil peramalan ARIMA dan SARIMA pada data uji?</li>
              <li>Mana yang lebih efektif berdasarkan standard error dan galat?</li>
            </ol>
            <div class="mission-goal">→ Menentukan model peramalan paling akurat.</div>
          </div>
        </div>
      `
    },
    {
      id: 3,
      world: "WORLD 2-1",
      stageBadge: "STAGE 2 • METODE",
      shortTitle: "Metode",
      obstacleName: "Pipa Box–Jenkins",
      html: () => `
        <div class="slide-body">
          <div class="stage-head">
            <h2 id="slide-modal-title" class="stage-title">DATA &amp; METODE</h2>
            <p class="stage-lead">Dari data mentah hingga ramalan 2026 — mengikuti alur Box–Jenkins.</p>
          </div>

          <div class="grid-2">
            <div class="pixel-panel">
              <div class="panel-label">SUMBER DATA</div>
              <div class="big-stat-line">Mendeley Data • BBWS Bengawan Solo</div>
              <div class="flow-pill-row">
                <span class="pill-dark">3.653 hari</span>
                <span class="arrow-txt">→</span>
                <span class="pill-green">120 bulan</span>
              </div>
              <p class="muted-note">0 missing • 0 duplikat • 0 nilai negatif</p>
            </div>

            <div class="pixel-panel">
              <div class="panel-label">SPLIT DATA</div>
              <div class="split-bar">
                <div class="split-train">TRAIN 90%</div>
                <div class="split-test">TEST 10%</div>
              </div>
              <div class="split-details">
                <div><strong>TRAIN:</strong> 108 bulan (2016–2024)</div>
                <div><strong>TEST:</strong> 12 bulan (tahun uji)</div>
              </div>
            </div>
          </div>

          <div class="pixel-panel">
            <div class="panel-label">ALUR BOX–JENKINS</div>
            <div class="bj-steps">
              <div class="bj-step"><span>1</span><strong>IDENTIFIKASI</strong><small>ADF, ACF, PACF</small></div>
              <div class="bj-arrow">&gt;</div>
              <div class="bj-step"><span>2</span><strong>ESTIMASI</strong><small>Maximum likelihood</small></div>
              <div class="bj-arrow">&gt;</div>
              <div class="bj-step"><span>3</span><strong>DIAGNOSTIK</strong><small>Ljung–Box, Jarque–Bera</small></div>
              <div class="bj-arrow">&gt;</div>
              <div class="bj-step"><span>4</span><strong>EVALUASI</strong><small>RMSE • MAE • MAPE</small></div>
              <div class="bj-arrow">&gt;</div>
              <div class="bj-step"><span>5</span><strong>RAMALAN</strong><small>2026 + SE &amp; PI</small></div>
            </div>
          </div>

          <div class="grid-2">
            <div class="status-box status-warn">
              <div class="status-k">ADF LATIH</div>
              <div class="status-v">−2,1907 <small>(p = 0,2097)</small></div>
              <div class="status-badge badge-red">BELUM STASIONER</div>
            </div>
            <div class="status-box status-ok">
              <div class="status-k">SETELAH d = 1</div>
              <div class="status-v">−9,0243 <small>(p &lt; 0,001)</small></div>
              <div class="status-badge badge-green">STASIONER (d = 1)</div>
            </div>
          </div>
        </div>
      `
    },
    {
      id: 4,
      world: "WORLD 2-2",
      stageBadge: "STAGE 3 • EKSPLORASI",
      shortTitle: "Eksplorasi",
      obstacleName: "Jembatan Hujan",
      html: () => `
        <div class="slide-body">
          <div class="stage-head">
            <h2 id="slide-modal-title" class="stage-title">POLA MUSIMAN YANG KUAT</h2>
            <p class="stage-lead">Basah Nov–Apr, kemarau Jun–Sep; Mei dan Okt masa peralihan.</p>
          </div>

          <div class="stats-4">
            <div class="stat-tile">
              <div class="stat-k">RATA-RATA</div>
              <div class="stat-v">307,06 <small>mm</small></div>
            </div>
            <div class="stat-tile">
              <div class="stat-k">STANDAR DEVIASI</div>
              <div class="stat-v">244,40 <small>mm</small></div>
            </div>
            <div class="stat-tile">
              <div class="stat-k">MAKSIMUM</div>
              <div class="stat-v">992,10 <small>mm</small></div>
              <div class="stat-note">Feb 2016</div>
            </div>
            <div class="stat-tile">
              <div class="stat-k">MINIMUM</div>
              <div class="stat-v">0,00 <small>mm</small></div>
              <div class="stat-note">6× nol • 2018–2023</div>
            </div>
          </div>

          <div class="adf-strip">
            <span class="adf-title">UJI STASIONERITAS • ADF</span>
            <span class="adf-chip chip-red">Level: −2,3440 (p = 0,16) → belum stasioner (120 bulan)</span>
            <span class="adf-chip chip-green">Setelah d = 1 (data latih): −9,0243 (p &lt; 0,001) → stasioner</span>
          </div>

          ${renderActual2025Chart()}
        </div>
      `
    },
    {
      id: 5,
      world: "WORLD 3-1",
      stageBadge: "STAGE 4 • MODEL NON-MUSIMAN",
      shortTitle: "ARIMA",
      obstacleName: "Pipa & Goomba Lag 12",
      html: () => `
        <div class="slide-body">
          <div class="stage-head">
            <h2 id="slide-modal-title" class="stage-title title-arima">ARIMA(3,1,2)</h2>
            <p class="stage-lead">Lima koefisien, satu pembedaan; musiman didekati lewat siklus AR teredam.</p>
          </div>

          <div class="grid-2">
            <div class="pixel-panel">
              <div class="panel-label">KARTU MODEL</div>
              <div class="param-chips">
                <span>p = 3</span><span>d = 1</span><span>q = 2</span>
              </div>
              <table class="kv-table">
                <tr><td>Koefisien</td><td><strong>5 (AR 3 + MA 2)</strong></td></tr>
                <tr><td>AIC data latih</td><td><strong>1.429,262</strong></td></tr>
                <tr><td>AIC / BIC akhir*</td><td><strong>1.586,757 / 1.603,431</strong></td></tr>
                <tr><td>Akar AR kompleks</td><td><strong>11,8 bulan</strong></td></tr>
              </table>
              <p class="muted-note">Musiman hanya ditiru lewat siklus AR teredam — bukan komponen musiman eksplisit.<br/>*AIC/BIC tidak untuk dibandingkan langsung dengan SARIMA (sampel berbeda).</p>
            </div>

            <div class="stack-col">
              <div class="stats-2">
                <div class="stat-tile"><div class="stat-k">RMSE</div><div class="stat-v">146,85 <small>mm</small></div></div>
                <div class="stat-tile"><div class="stat-k">MAE</div><div class="stat-v">105,54 <small>mm</small></div></div>
                <div class="stat-tile"><div class="stat-k">MAPE</div><div class="stat-v">62,62<small>%</small></div></div>
                <div class="stat-tile"><div class="stat-k">SE 2026</div><div class="stat-v">213,83 <small>mm</small></div></div>
              </div>

              <div class="pixel-panel">
                <div class="panel-label">UJI DIAGNOSTIK</div>
                <div class="diag-list">
                  <div class="diag-row"><span>Ljung–Box lag 12</span><span>p = 0,0204</span><em class="tag-red">AUTOKORELASI</em></div>
                  <div class="diag-row"><span>Ljung–Box lag 24</span><span>p = 0,0817</span><em class="tag-green">WHITE NOISE</em></div>
                  <div class="diag-row"><span>Jarque–Bera</span><span>p &lt; 0,001</span><em class="tag-red">TIDAK NORMAL</em></div>
                </div>
                <p class="muted-note">Lonjakan lag 12 = sisa pola musiman yang belum tertangkap.</p>
              </div>
            </div>
          </div>
        </div>
      `
    },
    {
      id: 6,
      world: "WORLD 3-2",
      stageBadge: "STAGE 5 • MODEL MUSIMAN",
      shortTitle: "SARIMA",
      obstacleName: "Tangga Blok Musiman",
      html: () => `
        <div class="slide-body">
          <div class="stage-head">
            <h2 id="slide-modal-title" class="stage-title title-sarima">SARIMA(0,1,1)(1,0,1)<sub>12</sub></h2>
            <p class="stage-lead">Tiga koefisien; komponen musiman eksplisit pada lag 12.</p>
          </div>

          <div class="grid-2">
            <div class="pixel-panel">
              <div class="panel-label">KARTU MODEL</div>
              <div class="param-chips param-green">
                <span>p = 0</span><span>d = 1</span><span>q = 1</span>
                <span>P = 1</span><span>D = 0</span><span>Q = 1</span><span>s = 12</span>
              </div>
              <table class="kv-table">
                <tr><td>Koefisien</td><td><strong>3 (MA, SAR, SMA)</strong></td></tr>
                <tr><td>AIC / BIC akhir*</td><td><strong>1.372,988 / 1.383,604</strong></td></tr>
                <tr><td>Seleksi</td><td><strong>144 kandidat • RMSE uji</strong></td></tr>
              </table>
              <p class="muted-note">SAR(1) mendekati 1; SMA(1) di batas invertibilitas — SE parameter ditafsirkan hati-hati.<br/>*AIC/BIC tidak untuk dibandingkan langsung dengan ARIMA; pada sampel sama selisihnya ≈17,6 / 23,1.</p>
            </div>

            <div class="stack-col">
              <div class="stats-2">
                <div class="stat-tile tile-green"><div class="stat-k">RMSE</div><div class="stat-v">142,89 <small>mm</small></div></div>
                <div class="stat-tile tile-green"><div class="stat-k">MAE</div><div class="stat-v">96,95 <small>mm</small></div></div>
                <div class="stat-tile tile-green"><div class="stat-k">MAPE</div><div class="stat-v">38,26<small>%</small></div></div>
                <div class="stat-tile tile-green"><div class="stat-k">SE 2026</div><div class="stat-v">154,50 <small>mm</small></div></div>
              </div>

              <div class="pixel-panel">
                <div class="panel-label">UJI DIAGNOSTIK</div>
                <div class="diag-list">
                  <div class="diag-row"><span>Ljung–Box lag 6</span><span>p = 0,6125</span><em class="tag-green">WHITE NOISE</em></div>
                  <div class="diag-row"><span>Ljung–Box lag 12</span><span>p = 0,7651</span><em class="tag-green">WHITE NOISE</em></div>
                  <div class="diag-row"><span>Ljung–Box lag 24</span><span>p = 0,8049</span><em class="tag-green">WHITE NOISE</em></div>
                  <div class="diag-row"><span>Jarque–Bera</span><span>p = 0,0090</span><em class="tag-red">TIDAK NORMAL</em></div>
                </div>
                <p class="muted-note">Komponen musiman menangkap pola lag 12 yang lolos dari ARIMA.</p>
              </div>
            </div>
          </div>
        </div>
      `
    },
    {
      id: 7,
      world: "WORLD 4-1",
      stageBadge: "STAGE 6 • BUKTI UJI",
      shortTitle: "Bukti Uji",
      obstacleName: "Patroli Double Goomba",
      html: () => `
        <div class="slide-body">
          <div class="stage-head">
            <h2 id="slide-modal-title" class="stage-title">AKTUAL vs PREDIKSI 2025</h2>
            <p class="stage-lead">Data uji 2025: SARIMA unggul di kemarau dan Jan–Mar; lemah di April dan Oktober.</p>
          </div>

          ${renderTest2025Charts()}

          <div class="pixel-panel panel-gold">
            <div class="panel-label">BASELINE</div>
            <p class="baseline-line">
              Pembanding sederhana (rata-rata tiap bulan): <strong>RMSE 154,86 • MAE 114,46 • MAPE 44,99%</strong>.
            </p>
            <p class="muted-note">
              <strong>SARIMA mengalahkannya di ketiga metrik (RMSE −7,7%)</strong>; ARIMA hanya RMSE −5,2% dan MAE −7,8%, MAPE-nya lebih buruk.
            </p>
          </div>
        </div>
      `
    },
    {
      id: 8,
      world: "WORLD 4-2",
      stageBadge: "STAGE 7 • BOSS BATTLE",
      shortTitle: "Boss Battle",
      obstacleName: "Gerbang Boss Battle",
      html: () => `
        <div class="slide-body">
          <div class="stage-head">
            <h2 id="slide-modal-title" class="stage-title">ARIMA vs SARIMA</h2>
            <p class="stage-lead">Lima kriteria, satu pemenang — dengan catatan metodologis.</p>
          </div>

          <div class="pixel-panel">
            <div class="panel-label">PAPAN SKOR</div>
            <table class="score-table">
              <thead>
                <tr>
                  <th>KRITERIA</th>
                  <th>ARIMA</th>
                  <th>SARIMA</th>
                  <th>SELISIH</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>RMSE (mm)</td><td>146,85</td><td class="win-cell">142,89</td><td class="diff-cell">−2,7%</td></tr>
                <tr><td>MAE (mm)</td><td>105,54</td><td class="win-cell">96,95</td><td class="diff-cell">−8,1%</td></tr>
                <tr><td>MAPE (%)</td><td>62,62</td><td class="win-cell">38,26</td><td class="diff-cell">−38,9%</td></tr>
                <tr><td>Rata-rata SE 2026</td><td>213,83</td><td class="win-cell">154,50</td><td class="diff-cell">−27,7%</td></tr>
                <tr><td>Ljung–Box (12)</td><td>0,0204</td><td class="win-cell">0,7651</td><td class="diff-cell">lolos</td></tr>
              </tbody>
            </table>
            <div class="score-caption">★ SARIMA unggul di kelima kriteria (RMSE tipis).</div>
          </div>

          ${renderForecast2026Chart()}

          <div class="note-banner">
            <strong>CATATAN:</strong> RMSE hanya unggul 2,7% (didominasi galat Mei 2025 pada kedua model) dan bisa hilang bila SARIMA dipilih tanpa data uji (143,76–153,39 mm); keunggulan MAPE (−38,9%) dan SE (−27,7%) lebih konsisten.
          </div>
        </div>
      `
    },
    {
      id: 9,
      world: "WORLD 4-3",
      stageBadge: "STAGE 8 • COURSE CLEAR",
      shortTitle: "Kesimpulan",
      obstacleName: "Tiang Bendera & Bintang",
      html: () => `
        <div class="slide-body">
          <div class="stage-head">
            <h2 id="slide-modal-title" class="stage-title">KESIMPULAN</h2>
            <p class="stage-lead">SARIMA lebih efektif untuk meramalkan curah hujan bulanan Tawangmangu.</p>
          </div>

          <div class="winner-banner">
            <span class="winner-star">★</span>
            <div>
              <div class="winner-tag">MODEL TERPILIH</div>
              <div class="winner-name">SARIMA(0,1,1)(1,0,1)<sub>12</sub></div>
              <div class="winner-sub">3 koefisien &nbsp;•&nbsp; RMSE uji 142,89 mm</div>
            </div>
          </div>

          <div class="conclusion-list">
            <div class="concl-item">
              <span class="concl-num">1</span>
              <div>
                <strong>Musiman kuat, data belum stasioner.</strong>
                <p>Rata-rata 307,06 mm; ADF level −2,3440 (p = 0,16); stasioner setelah pembedaan pertama (d = 1).</p>
              </div>
            </div>
            <div class="concl-item">
              <span class="concl-num">2</span>
              <div>
                <strong>SARIMA menang di ketiga metrik uji, tipis pada RMSE.</strong>
                <p>RMSE 142,89 • MAE 96,95 • MAPE 38,26% • SE 2026 154,50 mm; residual white noise pada lag 6/12/24.</p>
              </div>
            </div>
            <div class="concl-item">
              <span class="concl-num">3</span>
              <div>
                <strong>Unggul pada MAPE dan SE, dengan catatan.</strong>
                <p>MAPE −38,9% dan SE −27,7%. RMSE hanya −2,7%, didominasi galat Mei 2025 pada kedua model, dan bisa hilang bila SARIMA dipilih tanpa data uji (RMSE 143,76–153,39 mm). Keunggulan terbesar di musim kemarau.</p>
              </div>
            </div>
          </div>

          <div class="pixel-panel panel-next">
            <div class="panel-label">NEXT LEVEL • SARAN</div>
            <ul class="saran-grid">
              <li>Seleksi via AIC/BIC atau rolling-origin, bukan data uji.</li>
              <li>Transformasi log / Box–Cox untuk residual miring.</li>
              <li>SARIMAX dengan ENSO atau suhu permukaan laut.</li>
              <li>Data uji lebih dari satu siklus musiman.</li>
            </ul>
          </div>
        </div>
      `
    }
  ];

  window.CLOSING_SLIDE = {
    world: "THANK YOU",
    stageBadge: "ENDING • PENUTUP",
    counterText: "Q&A",
    html: () => `
      <div class="closing-slide">
        <div class="rainbow-stage" aria-hidden="true">
          <svg viewBox="0 0 560 150" class="rainbow-svg">
            <g class="rainbow-arcs">
              <path class="rb-band rb-1" d="M 60 140 A 220 120 0 0 1 500 140" />
              <path class="rb-band rb-2" d="M 78 140 A 202 108 0 0 1 482 140" />
              <path class="rb-band rb-3" d="M 96 140 A 184 96 0 0 1 464 140" />
              <path class="rb-band rb-4" d="M 114 140 A 166 84 0 0 1 446 140" />
              <path class="rb-band rb-5" d="M 132 140 A 148 72 0 0 1 428 140" />
              <path class="rb-band rb-6" d="M 150 140 A 130 60 0 0 1 410 140" />
            </g>
            <!-- Pixel Clouds at Rainbow Ends -->
            <g class="rb-cloud rb-cloud-l">
              <rect x="26" y="114" width="68" height="24" fill="#FFFFFF" stroke="#111" stroke-width="3" />
              <rect x="40" y="100" width="40" height="18" fill="#FFFFFF" stroke="#111" stroke-width="3" />
              <rect x="30" y="128" width="60" height="8" fill="#BDE3FF" />
            </g>
            <g class="rb-cloud rb-cloud-r">
              <rect x="466" y="114" width="68" height="24" fill="#FFFFFF" stroke="#111" stroke-width="3" />
              <rect x="480" y="100" width="40" height="18" fill="#FFFFFF" stroke="#111" stroke-width="3" />
              <rect x="470" y="128" width="60" height="8" fill="#BDE3FF" />
            </g>
            <!-- Twinkling Pixel Stars -->
            <rect class="twinkle tw-1" x="110" y="24" width="10" height="10" fill="#FBC02D" />
            <rect class="twinkle tw-2" x="275" y="6" width="12" height="12" fill="#FFFFFF" />
            <rect class="twinkle tw-3" x="438" y="26" width="10" height="10" fill="#FBC02D" />
            <rect class="twinkle tw-4" x="195" y="12" width="8" height="8" fill="#4ADE80" />
            <rect class="twinkle tw-5" x="355" y="14" width="8" height="8" fill="#38BDF8" />
          </svg>
        </div>

        <h1 id="slide-modal-title" class="thank-you-title">TERIMA KASIH!</h1>
        <div class="rainbow-bar" aria-hidden="true"></div>

        <p class="closing-lead">
          Terima kasih atas perhatian dosen pengampu dan teman-teman Kelas B dalam presentasi
          <strong>SUPER ARIMA vs SARIMA</strong>.
        </p>

        <div class="qa-box">
          <div class="qa-badge">?</div>
          <div class="qa-text">
            <h2>SESI TANYA JAWAB (Q&amp;A)</h2>
            <p>Silakan ajukan pertanyaan, tanggapan, atau masukan terkait analisis peramalan curah hujan Stasiun Tawangmangu.</p>
          </div>
        </div>

        <div class="closing-credits">
          TIM PENELITI • KELAS B &nbsp;|&nbsp; PRODI SAINS DATA • UIN K.H. ABDURRAHMAN WAHID PEKALONGAN 2026
        </div>
      </div>
    `
  };
})();
