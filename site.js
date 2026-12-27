/**
 * DEAD TIDE — Official AAA Showcase Interactive Systems
 * 1. Rogue-Moon Nyx & Drained Skyscraper Abyss Hero Canvas
 * 2. Interactive Lunar Mega-Tide Fluid & Submersion Sandbox (Tsunami Wall + Sonar Lure)
 * 3. Bathymetric Sonar Trench Selector & Direct Drop Launcher
 * 4. 3 Real-Time Pelagic Diorama Captures + Lightbox
 * 5. Bastion-04 Flood-Siren Briefing Cinema Player
 */

(() => {
  const TRENCHES = [
    {
      id: 0,
      shortName: 'Shibuya Overpass',
      title: 'ZONE 01 // DROWNED SHIBUYA OVERPASS',
      lore: 'Collapsed coastal expressways draped in giant kelp. Harvest two Pre-Collapse Reactor Cores, survive the returning Tsunami Wall by sealing inside a Subsea Bunker or firing your Winch-Harpoon into concrete overpass piers, and slay the Chitin Maw-Crawler for its Bio-Heart before riding the Cliffside Lift home.',
      depth: '-640 METERS',
      apex: 'MAW-CRAWLER',
      cycle: '38S EBB / 18S FLOOD',
      yieldText: '2 REACTORS + HEART',
      accent: '#14f1c6'
    },
    {
      id: 1,
      shortName: 'Mariana Basilica',
      title: 'ZONE 02 // MARIANA KELP BASILICA',
      lore: 'Towering sunken cathedral pillars and rapid flood surges hunted by a bioluminescent Volt-Siren Leviathan. Use Acoustic Sonar Lures during Full Flood to draw the beast away from submerged reactor vaults.',
      depth: '-1,380 METERS',
      apex: 'VOLT-SIREN EEL',
      cycle: '34S EBB / 20S FLOOD',
      yieldText: '3 REACTORS + HEART',
      accent: '#c084fc'
    },
    {
      id: 2,
      shortName: 'Hadal Reactor-Vault',
      title: 'ZONE 03 // HADAL RIFT REACTOR-VAULT',
      lore: 'Rare lunar syzygy drain exposing boiling hydrothermal vents, three high-output fusion cores, and the colossal Sovereign Kraken-Wyrm. Maximum tsunami current—anchor fast or be crushed against basalt spires.',
      depth: '-2,950 METERS',
      apex: 'KRAKEN-WYRM',
      cycle: '30S EBB / 22S FLOOD',
      yieldText: '3 REACTORS + HEART',
      accent: '#fbbf24'
    }
  ];

  let selectedTrench = 0;
  let gameActive = false;
  window.setDeadTideSitePaused = (paused) => { gameActive = paused; };

  function refreshCareerSalvageUI() {
    const saved = Number(localStorage.getItem('deadtide_career_salvage') || 0);
    const el = document.getElementById('siteCareerSalvage');
    if (el) el.textContent = '◈ ' + Math.round(saved).toLocaleString('en-US');
  }
  window.refreshCareerSalvageUI = refreshCareerSalvageUI;
  refreshCareerSalvageUI();

  // Mute Sync
  const globalMuteBtn = document.getElementById('globalMuteBtn');
  if (globalMuteBtn) {
    globalMuteBtn.addEventListener('click', () => {
      if (window.deadTideAudio) {
        const m = window.deadTideAudio.toggleMute();
        const label = m ? 'SFX: OFF' : 'SFX: ON';
        globalMuteBtn.textContent = label;
        const gBtn = document.getElementById('gameMuteBtn');
        if (gBtn) gBtn.textContent = label;
      }
    });
  }

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toastBanner');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 4200);
  }

  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const ed = btn.getAttribute('data-edition');
      if (window.deadTideAudio) window.deadTideAudio.playSonarPing();
      showToast(`${ed} logged at Bastion-04 Dispatch. Click "Drop Into Playable Vertical Slice" to descend onto the seabed now!`);
    });
  });

  function launchGame(trenchIdx = selectedTrench) {
    if (typeof window.launchDeadTideGame === 'function') {
      window.launchDeadTideGame(trenchIdx);
    }
  }

  ['navPlayBtn', 'heroPlayBtn', 'footerPlayBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => launchGame(selectedTrench));
  });

  // ---------------- 1. ROGUE-MOON & DRAINED ABYSS HERO CANVAS ----------------
  const heroCanvas = document.getElementById('heroCanvas');
  const heroCtx = heroCanvas.getContext('2d');
  let heroW = 0, heroH = 0;
  let mouseX = 0, mouseY = 0;

  const spores = Array.from({ length: 85 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vy: -0.0003 - Math.random() * 0.0007,
    vx: (Math.random() - 0.5) * 0.0004,
    r: 1.2 + Math.random() * 2.6,
    hue: Math.random() < 0.72 ? '#14f1c6' : '#c084fc'
  }));

  function resizeHero() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    heroW = heroCanvas.clientWidth || window.innerWidth;
    heroH = heroCanvas.clientHeight || window.innerHeight;
    heroCanvas.width = heroW * dpr;
    heroCanvas.height = heroH * dpr;
    heroCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeHero);
  window.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  resizeHero();

  function renderHero(now) {
    // Pelagic twilight sky gradient
    const sky = heroCtx.createLinearGradient(0, 0, 0, heroH);
    sky.addColorStop(0, '#03090e');
    sky.addColorStop(0.52, '#0a212b');
    sky.addColorStop(1, '#040b0f');
    heroCtx.fillStyle = sky;
    heroCtx.fillRect(0, 0, heroW, heroH);

    // Colossal Fractured Rogue Moon ("NYX")
    const mx = heroW * 0.71 + mouseX * 16;
    const my = heroH * 0.30 + mouseY * 10;
    const moonR = Math.min(heroW, heroH) * 0.19;

    const moonHalo = heroCtx.createRadialGradient(mx, my, moonR * 0.5, mx, my, moonR * 2.3);
    moonHalo.addColorStop(0, 'rgba(20, 241, 198, 0.22)');
    moonHalo.addColorStop(0.5, 'rgba(168, 85, 247, 0.11)');
    moonHalo.addColorStop(1, 'rgba(3, 8, 11, 0)');
    heroCtx.fillStyle = moonHalo;
    heroCtx.beginPath();
    heroCtx.arc(mx, my, moonR * 2.3, 0, Math.PI * 2);
    heroCtx.fill();

    // Main lunar body
    const moonBody = heroCtx.createRadialGradient(mx - moonR * 0.3, my - moonR * 0.3, moonR * 0.1, mx, my, moonR);
    moonBody.addColorStop(0, '#e2f1f5');
    moonBody.addColorStop(0.65, '#547888');
    moonBody.addColorStop(1, '#0c1e28');
    heroCtx.fillStyle = moonBody;
    heroCtx.beginPath();
    heroCtx.arc(mx, my, moonR, 0, Math.PI * 2);
    heroCtx.fill();

    // Glowing molten tidal fracture cracks across Rogue Moon
    heroCtx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
    heroCtx.lineWidth = 2;
    heroCtx.beginPath();
    heroCtx.moveTo(mx - moonR * 0.55, my - moonR * 0.2);
    heroCtx.lineTo(mx - moonR * 0.1, my + moonR * 0.05);
    heroCtx.lineTo(mx + moonR * 0.45, my - moonR * 0.35);
    heroCtx.moveTo(mx - moonR * 0.1, my + moonR * 0.05);
    heroCtx.lineTo(mx + moonR * 0.2, my + moonR * 0.52);
    heroCtx.stroke();

    // Sweeping Cliffside Bastion-04 Amber Searchlight from top-left cliff
    const beamAngle = 0.42 + Math.sin(now * 0.0007) * 0.16;
    heroCtx.save();
    heroCtx.translate(0, heroH * 0.22);
    heroCtx.rotate(beamAngle);
    const beamGrad = heroCtx.createLinearGradient(0, 0, heroW * 0.75, 0);
    beamGrad.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
    beamGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    heroCtx.fillStyle = beamGrad;
    heroCtx.beginPath();
    heroCtx.moveTo(0, -8);
    heroCtx.lineTo(heroW * 0.75, -95);
    heroCtx.lineTo(heroW * 0.75, 95);
    heroCtx.lineTo(0, 8);
    heroCtx.closePath();
    heroCtx.fill();
    heroCtx.restore();

    // Drowned Skyscraper Ruins & Swaying Giant Kelp Silhouettes along drained seabed
    const px = -mouseX * 22;
    const floorY = heroH * 0.88;
    heroCtx.fillStyle = '#051016';
    const towers = [
      [0.42, 135, 44, -0.06],
      [0.54, 210, 56, 0.08],
      [0.65, 160, 48, -0.04],
      [0.77, 245, 62, 0.11],
      [0.89, 170, 50, -0.07]
    ];
    towers.forEach(([xr, th, tw, tilt]) => {
      heroCtx.save();
      heroCtx.translate(heroW * xr + px, floorY);
      heroCtx.rotate(tilt);
      heroCtx.fillRect(-tw / 2, -th, tw, th + 40);
      // Broken window grid glints
      heroCtx.fillStyle = 'rgba(20, 241, 198, 0.14)';
      for (let wy = -th + 18; wy < -24; wy += 26) {
        heroCtx.fillRect(-tw / 3, wy, 8, 10);
        heroCtx.fillRect(tw / 6, wy + 8, 8, 10);
      }
      heroCtx.fillStyle = '#051016';
      heroCtx.restore();
    });

    // Swaying giant abyssal kelp strands
    heroCtx.strokeStyle = 'rgba(13, 148, 136, 0.35)';
    heroCtx.lineWidth = 3;
    for (let k = 0; k < 14; k++) {
      const kx = heroW * (0.35 + k * 0.048) + px;
      const sway = Math.sin(now * 0.0018 + k) * 18;
      heroCtx.beginPath();
      heroCtx.moveTo(kx, heroH);
      heroCtx.quadraticCurveTo(kx + sway, floorY - 55, kx - sway * 0.6, floorY - 125 - (k % 3) * 25);
      heroCtx.stroke();
    }

    // Drifting bioluminescent pelagic spores pulled upward by rogue moon gravity
    for (const s of spores) {
      s.x += s.vx;
      s.y += s.vy;
      if (s.y < 0) { s.y = 1; s.x = Math.random(); }
      if (s.x < 0) s.x = 1;
      if (s.x > 1) s.x = 0;
      heroCtx.fillStyle = s.hue;
      heroCtx.globalAlpha = 0.45 + Math.sin(now * 0.004 + s.x * 12) * 0.3;
      heroCtx.beginPath();
      heroCtx.arc(s.x * heroW, s.y * heroH, s.r, 0, Math.PI * 2);
      heroCtx.fill();
    }
    heroCtx.globalAlpha = 1;
  }

  // ---------------- 2. INTERACTIVE LUNAR MEGA-TIDE FLUID SANDBOX ----------------
  const labCanvas = document.getElementById('tideLabCanvas');
  const labCtx = labCanvas.getContext('2d');
  const tideSlider = document.getElementById('tideSlider');
  const labSirenBtn = document.getElementById('labSirenBtn');
  const labPingBtn = document.getElementById('labPingBtn');

  let tidePct = 12; // 0..100
  let autoTsunamiAnim = false;
  let sonarPingObj = null; // { x, y, r, alpha }
  let leviathanX = 520;
  let leviathanY = 205;

  function syncLabReadouts() {
    const depthMeters = tidePct < 25 ? 0 : Math.round(((tidePct - 25) / 75) * 340);
    const knots = tidePct > 32 && tidePct < 72 ? Math.round(48 + Math.sin((tidePct - 32) / 40 * Math.PI) * 65) : (tidePct >= 72 ? 14 : 2);

    document.getElementById('labDepthVal').textContent = depthMeters === 0 ? '0 M (DRAINED)' : `${depthMeters} M SUBMERGED`;
    document.getElementById('labCurrentVal').textContent = `${knots} KNOTS`;

    const badge = document.getElementById('labStateBadge');
    if (tidePct < 34) {
      badge.textContent = 'PHASE: THE EBB';
      badge.style.color = '#14f1c6';
    } else if (tidePct < 72) {
      badge.textContent = '🚨 TSUNAMI SURGE WALL';
      badge.style.color = '#fbbf24';
    } else {
      badge.textContent = 'PHASE: THE FLOOD';
      badge.style.color = '#c084fc';
    }
  }

  if (tideSlider) {
    tideSlider.addEventListener('input', () => {
      autoTsunamiAnim = false;
      tidePct = Number(tideSlider.value);
      syncLabReadouts();
    });
  }

  document.querySelectorAll('[data-tide-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      autoTsunamiAnim = false;
      tidePct = Number(btn.getAttribute('data-tide-preset'));
      if (tideSlider) tideSlider.value = String(tidePct);
      syncLabReadouts();
    });
  });

  if (labSirenBtn) {
    labSirenBtn.addEventListener('click', () => {
      tidePct = 15;
      autoTsunamiAnim = true;
      if (window.deadTideAudio) {
        window.deadTideAudio.playFloodSiren();
        setTimeout(() => { if (window.deadTideAudio) window.deadTideAudio.playTsunamiRoar(); }, 750);
      }
    });
  }

  if (labPingBtn) {
    labPingBtn.addEventListener('click', () => {
      sonarPingObj = { x: 640, y: 88, r: 6, alpha: 1 };
      if (window.deadTideAudio) window.deadTideAudio.playSonarPing();
    });
  }

  function renderTideLab(now) {
    if (autoTsunamiAnim) {
      tidePct = Math.min(96, tidePct + 0.42);
      if (tideSlider) tideSlider.value = String(Math.round(tidePct));
      syncLabReadouts();
      if (tidePct >= 96) autoTsunamiAnim = false;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = labCanvas.clientWidth || 800;
    const h = labCanvas.clientHeight || 280;
    if (labCanvas.width !== w * dpr || labCanvas.height !== h * dpr) {
      labCanvas.width = w * dpr;
      labCanvas.height = h * dpr;
    }
    labCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Sky / Pelagic background
    labCtx.fillStyle = '#040b10';
    labCtx.fillRect(0, 0, w, h);

    // Left Cliffside Bastion Wall & Lift
    labCtx.fillStyle = '#0d1d26';
    labCtx.fillRect(0, 0, 74, h);
    labCtx.strokeStyle = '#fbbf24';
    labCtx.setLineDash([6, 5]);
    labCtx.beginPath();
    labCtx.moveTo(58, 15);
    labCtx.lineTo(58, h - 38);
    labCtx.stroke();
    labCtx.setLineDash([]);

    // Sunken Ruin Pillars & Subsea Bunker Dome along canyon floor
    const floorY = h - 36;
    labCtx.fillStyle = '#10232e';
    labCtx.fillRect(210, floorY - 125, 44, 125);
    labCtx.fillRect(430, floorY - 155, 52, 155);

    // Subsea Bunker Dome
    labCtx.fillStyle = '#142c38';
    labCtx.beginPath();
    labCtx.arc(330, floorY, 36, Math.PI, 0);
    labCtx.fill();
    labCtx.strokeStyle = '#14f1c6';
    labCtx.lineWidth = 2;
    labCtx.stroke();

    // Water / Tsunami Wave Geometry based on tidePct (0..100)
    if (tidePct > 18) {
      const waveFrontX = tidePct >= 72 ? 0 : Math.max(0, w * (1 - (tidePct - 18) / 54));
      const waterTopY = tidePct >= 72 ? 26 : (h - 45 - ((tidePct - 18) / 54) * (h - 85));

      const waterGrad = labCtx.createLinearGradient(0, waterTopY, 0, h);
      waterGrad.addColorStop(0, 'rgba(13, 148, 136, 0.52)');
      waterGrad.addColorStop(0.5, 'rgba(8, 55, 78, 0.72)');
      waterGrad.addColorStop(1, 'rgba(4, 18, 29, 0.88)');

      labCtx.fillStyle = waterGrad;
      labCtx.beginPath();
      labCtx.moveTo(w, h);
      labCtx.lineTo(waveFrontX, h);
      labCtx.quadraticCurveTo(waveFrontX + 18, waterTopY - 22, Math.min(w, waveFrontX + 95), waterTopY);
      labCtx.lineTo(w, waterTopY);
      labCtx.closePath();
      labCtx.fill();

      // Foaming Tsunami Crest when in surge phase
      if (tidePct < 74) {
        labCtx.strokeStyle = '#e0fdfa';
        labCtx.lineWidth = 4;
        labCtx.beginPath();
        labCtx.moveTo(waveFrontX + 4, h - 38);
        labCtx.quadraticCurveTo(waveFrontX + 16, waterTopY - 18, Math.min(w, waveFrontX + 75), waterTopY);
        labCtx.stroke();
      }
    }

    // Seabed Mud Floor
    labCtx.fillStyle = '#09151c';
    labCtx.fillRect(0, floorY, w, 36);

    // Exo-Rig with Harpoon Ground-Anchor into Ruin Pillar during Tsunami!
    const rigX = 160;
    const rigY = tidePct >= 75 ? floorY - 58 + Math.sin(now * 0.004) * 8 : floorY - 14;
    if (tidePct >= 30 && tidePct < 78) {
      // High-tension harpoon winch cable anchored into pillar!
      labCtx.strokeStyle = '#fbbf24';
      labCtx.lineWidth = 2.5;
      labCtx.beginPath();
      labCtx.moveTo(rigX, rigY);
      labCtx.lineTo(212, floorY - 62);
      labCtx.stroke();
    }
    labCtx.fillStyle = '#fbbf24';
    labCtx.fillRect(rigX - 10, rigY - 12, 20, 22);
    labCtx.fillStyle = '#14f1c6';
    labCtx.fillRect(rigX + 2, rigY - 8, 8, 7);

    // Bioluminescent Apex Leviathan (crawls on mud during Ebb, swims freely toward Sonar Lure during Flood!)
    const targetLX = sonarPingObj ? sonarPingObj.x : (tidePct > 65 ? w * 0.65 + Math.sin(now * 0.002) * 90 : w * 0.72 + Math.sin(now * 0.0015) * 40);
    const targetLY = sonarPingObj ? sonarPingObj.y : (tidePct > 65 ? 95 + Math.cos(now * 0.0025) * 35 : floorY - 16);
    leviathanX += (targetLX - leviathanX) * 0.03;
    leviathanY += (targetLY - leviathanY) * 0.03;

    for (let seg = 5; seg >= 0; seg--) {
      const sx = leviathanX + seg * 16;
      const sy = leviathanY + Math.sin(now * 0.008 + seg * 0.7) * (tidePct > 60 ? 9 : 3);
      labCtx.fillStyle = seg === 0 ? '#14f1c6' : '#a855f7';
      labCtx.beginPath();
      labCtx.arc(sx, sy, 13 - seg * 1.4, 0, Math.PI * 2);
      labCtx.fill();
    }

    // Active Acoustic Sonar Lure Rings
    if (sonarPingObj) {
      sonarPingObj.r += 2.2;
      sonarPingObj.alpha -= 0.012;
      labCtx.strokeStyle = `rgba(20, 241, 198, ${Math.max(0, sonarPingObj.alpha)})`;
      labCtx.lineWidth = 2;
      labCtx.beginPath();
      labCtx.arc(sonarPingObj.x, sonarPingObj.y, sonarPingObj.r, 0, Math.PI * 2);
      labCtx.stroke();
      if (sonarPingObj.alpha <= 0) sonarPingObj = null;
    }
  }
  syncLabReadouts();

  // ---------------- 3. BATHYMETRIC SONAR TRENCH DOSSIER ----------------
  const sonarCanvas = document.getElementById('sonarMapCanvas');
  const sonarCtx = sonarCanvas.getContext('2d');

  function selectTrench(idx) {
    selectedTrench = idx;
    const tr = TRENCHES[idx];
    document.querySelectorAll('.trench-tab').forEach((tab, i) => {
      const active = i === idx;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    document.getElementById('trenchTitle').textContent = tr.title;
    document.getElementById('trenchLore').textContent = tr.lore;
    document.getElementById('trenchDepth').textContent = tr.depth;
    document.getElementById('trenchApex').textContent = tr.apex;
    document.getElementById('trenchCycle').textContent = tr.cycle;
    document.getElementById('trenchYield').textContent = tr.yieldText;

    const btn = document.getElementById('deployTrenchBtn');
    if (btn) btn.textContent = `Drop Into ${tr.shortName} →`;
  }

  document.querySelectorAll('.trench-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.getAttribute('data-trench'));
      if (window.deadTideAudio) window.deadTideAudio.playSonarPing();
      selectTrench(idx);
    });
  });

  document.getElementById('deployTrenchBtn').addEventListener('click', () => launchGame(selectedTrench));

  function renderSonarDossier(now) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = sonarCanvas.clientWidth || 640;
    const h = sonarCanvas.clientHeight || 285;
    if (sonarCanvas.width !== w * dpr || sonarCanvas.height !== h * dpr) {
      sonarCanvas.width = w * dpr;
      sonarCanvas.height = h * dpr;
    }
    sonarCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const tr = TRENCHES[selectedTrench];
    sonarCtx.fillStyle = '#040d12';
    sonarCtx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.min(w, h) * 0.43;

    // Bathymetric concentric contour rings
    for (let r = 1; r <= 4; r++) {
      sonarCtx.strokeStyle = 'rgba(20, 241, 198, 0.16)';
      sonarCtx.lineWidth = 1;
      sonarCtx.beginPath();
      sonarCtx.arc(cx, cy, (maxR / 4) * r, 0, Math.PI * 2);
      sonarCtx.stroke();
    }

    // Rotating sonar sweep cone
    const sweepAng = (now * 0.0016) % (Math.PI * 2);
    sonarCtx.save();
    sonarCtx.translate(cx, cy);
    sonarCtx.rotate(sweepAng);
    const cone = sonarCtx.createLinearGradient(0, 0, maxR, 0);
    cone.addColorStop(0, 'rgba(20, 241, 198, 0.32)');
    cone.addColorStop(1, 'rgba(20, 241, 198, 0.04)');
    sonarCtx.fillStyle = cone;
    sonarCtx.beginPath();
    sonarCtx.moveTo(0, 0);
    sonarCtx.arc(0, 0, maxR, -0.45, 0);
    sonarCtx.closePath();
    sonarCtx.fill();
    sonarCtx.restore();

    // Map POIs: Cliff Lift (West), Subsea Bunkers, Reactor Cores, Apex Leviathan Signature
    const pois = [
      { x: cx - maxR * 0.85, y: cy, col: '#fbbf24', label: 'CLIFF LIFT' },
      { x: cx - maxR * 0.2, y: cy - maxR * 0.42, col: '#14f1c6', label: 'BUNKER-A' },
      { x: cx + maxR * 0.15, y: cy + maxR * 0.48, col: '#14f1c6', label: 'REACTOR' },
      { x: cx + maxR * 0.58, y: cy - maxR * 0.12, col: '#c084fc', label: tr.apex }
    ];

    pois.forEach(p => {
      sonarCtx.fillStyle = p.col;
      sonarCtx.beginPath();
      sonarCtx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      sonarCtx.fill();
      sonarCtx.font = '600 9.5px "JetBrains Mono", monospace';
      sonarCtx.fillText(p.label, p.x + 9, p.y + 3);
    });

    sonarCtx.fillStyle = tr.accent;
    sonarCtx.font = '600 11px "JetBrains Mono", monospace';
    sonarCtx.fillText(`BATHYMETRIC SONAR // ${tr.depth} // TSUNAMI VECTOR: EAST → WEST`, 14, 22);
  }

  // ---------------- 4. PELAGIC ENGINE DIORAMAS + LIGHTBOX ----------------
  const DIORAMA_META = [
    {
      title: 'SONAR-01 // THE THOUSAND-FOOT TSUNAMI WALL',
      desc: 'An Exo-Rig fires twin seabed ground-anchors into cracked Shibuya asphalt seconds before the returning ocean eclipses Rogue Moon Nyx.'
    },
    {
      title: 'SONAR-02 // SUBSEA BUNKER BLACKOUT',
      desc: 'Inside a flooded transit dome during High Tide, an unpowered Trench-Runner holds breath as a 90-meter Volt-Siren glides past the glass.'
    },
    {
      title: 'SONAR-03 // HARPOONING THE HADAL COLOSSUS',
      desc: 'High-tension steel harpoon cables strain red-hot against an armored Kraken-Wyrm thrashing through boiling hydrothermal vents.'
    }
  ];

  function drawDiorama(ctx, w, h, idx, now) {
    ctx.fillStyle = '#03080c';
    ctx.fillRect(0, 0, w, h);

    if (idx === 0) {
      // Scene 0: Towering Tsunami Wall eclipsing Rogue Moon
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#071c26');
      sky.addColorStop(1, '#03090d');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Rogue moon
      ctx.fillStyle = '#fbbf24';
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(w * 0.35, h * 0.25, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Skyscraper-tall Tsunami Wall looming on right half
      const wx = w * 0.56 - Math.sin(now * 0.002) * 14;
      const waveG = ctx.createLinearGradient(wx, 0, w, 0);
      waveG.addColorStop(0, '#14f1c6');
      waveG.addColorStop(0.22, '#0e7490');
      waveG.addColorStop(1, '#041d29');
      ctx.fillStyle = waveG;
      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(wx + 24, 0);
      ctx.quadraticCurveTo(wx - 22, h * 0.42, wx + 12, h * 0.85);
      ctx.lineTo(w, h * 0.85);
      ctx.closePath();
      ctx.fill();

      // Ground-anchored Exo-Rig on left roadbed
      ctx.fillStyle = '#08131a';
      ctx.fillRect(0, h * 0.82, w, h * 0.18);

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.26, h * 0.76);
      ctx.lineTo(w * 0.42, h * 0.83);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(w * 0.23, h * 0.70, 16, 22);
    } else if (idx === 1) {
      // Scene 1: Subsea Bunker Dome & Colossal Glowing Leviathan Eye outside
      const deep = ctx.createRadialGradient(w * 0.55, h * 0.45, 10, w * 0.55, h * 0.45, w * 0.65);
      deep.addColorStop(0, 'rgba(168, 85, 247, 0.42)');
      deep.addColorStop(0.5, '#071c28');
      deep.addColorStop(1, '#02070a');
      ctx.fillStyle = deep;
      ctx.fillRect(0, 0, w, h);

      // Passing Leviathan body & glowing bioluminescent eye
      const ex = w * 0.54 + Math.sin(now * 0.0018) * 26;
      const ey = h * 0.44;
      ctx.fillStyle = '#0b1926';
      ctx.beginPath();
      ctx.ellipse(ex, ey, w * 0.42, h * 0.24, -0.08, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#14f1c6';
      ctx.beginPath();
      ctx.arc(ex - 20, ey + 4, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#021314';
      ctx.fillRect(ex - 22, ey - 8, 4, 24);

      // Bunker dome window ribs in foreground
      ctx.strokeStyle = '#050c10';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 1.05, w * 0.56, Math.PI, 0);
      ctx.moveTo(w * 0.32, 0); ctx.lineTo(w * 0.24, h);
      ctx.moveTo(w * 0.68, 0); ctx.lineTo(w * 0.76, h);
      ctx.stroke();
    } else {
      // Scene 2: Harpooning Kraken-Wyrm over Boiling Brine Vents
      const vent = ctx.createRadialGradient(w * 0.5, h * 0.85, 10, w * 0.5, h * 0.85, w * 0.6);
      vent.addColorStop(0, 'rgba(20, 241, 198, 0.36)');
      vent.addColorStop(0.6, '#091922');
      vent.addColorStop(1, '#03080b');
      ctx.fillStyle = vent;
      ctx.fillRect(0, 0, w, h);

      // Thrashing segmented Wyrm arc
      for (let i = 0; i < 8; i++) {
        const vx = w * 0.32 + i * 26;
        const vy = h * 0.58 - Math.sin(i * 0.55 + now * 0.005) * 48;
        ctx.fillStyle = i % 2 === 0 ? '#a855f7' : '#14f1c6';
        ctx.beginPath();
        ctx.arc(vx, vy, 20 - i * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twin harpoon cables from Exo-Rigs
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.78);
      ctx.lineTo(w * 0.44, h * 0.38);
      ctx.moveTo(w * 0.82, h * 0.78);
      ctx.lineTo(w * 0.56, h * 0.42);
      ctx.stroke();
    }
  }

  const dioramaCanvases = [0, 1, 2].map(i => document.getElementById(`diorama${i}`));
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxCanvas = document.getElementById('lightboxCanvas');
  let activeDiorama = null;

  document.querySelectorAll('.capture-card').forEach(card => {
    const open = () => {
      activeDiorama = Number(card.getAttribute('data-diorama'));
      const meta = DIORAMA_META[activeDiorama];
      document.getElementById('lightboxTitle').textContent = meta.title;
      document.getElementById('lightboxDesc').textContent = meta.desc;
      lightboxModal.hidden = false;
      document.body.classList.add('modal-lock');
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });

  document.getElementById('closeLightboxBtn').addEventListener('click', () => {
    lightboxModal.hidden = true;
    activeDiorama = null;
    document.body.classList.remove('modal-lock');
  });

  // ---------------- 5. FLOOD-SIREN BRIEFING CINEMA ----------------
  const briefingModal = document.getElementById('briefingModal');
  const briefingCanvas = document.getElementById('briefingCanvas');
  const briefingSubtitle = document.getElementById('briefingSubtitle');
  const briefingTimecode = document.getElementById('briefingTimecode');
  let briefingOpen = false;
  let briefingStart = 0;

  const BRIEFING_BEATS = [
    { t: 0, scene: 0, text: '[BASTION-04 DISPATCH]: "When Rogue Moon Nyx locked into Earth’s orbit, our oceans stopped obeying human coastlines."' },
    { t: 6, scene: 2, text: '"Every syzygy pass pulls the Pacific back twelve miles—exposing drowned metropolises and the leviathans that claimed them."' },
    { t: 12, scene: 0, text: '"Drop in your Exo-Rig during The Ebb. Harvest pre-collapse reactors and harpoon apex bio-cores."' },
    { t: 18, scene: 1, text: '"When the Flood Siren wails, anchor your winch or seal inside a subsea bunker—because a thousand-foot ocean wall is coming home."' }
  ];

  function openBriefing() {
    briefingModal.hidden = false;
    briefingOpen = true;
    briefingStart = performance.now();
    document.body.classList.add('modal-lock');
    if (window.deadTideAudio) window.deadTideAudio.playSonarPing();
  }

  function closeBriefing() {
    briefingModal.hidden = true;
    briefingOpen = false;
    document.body.classList.remove('modal-lock');
  }

  document.getElementById('heroBriefingBtn').addEventListener('click', openBriefing);
  document.getElementById('closeBriefingBtn').addEventListener('click', closeBriefing);
  document.getElementById('replayBriefingBtn').addEventListener('click', () => {
    briefingStart = performance.now();
  });
  document.getElementById('briefingLaunchBtn').addEventListener('click', () => {
    closeBriefing();
    launchGame(selectedTrench);
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!briefingModal.hidden) closeBriefing();
      if (!lightboxModal.hidden) {
        lightboxModal.hidden = true;
        activeDiorama = null;
        document.body.classList.remove('modal-lock');
      }
    }
  });

  // ---------------- MASTER WEBSITE ANIMATION LOOP ----------------
  function animateSite(now) {
    if (!gameActive) {
      renderHero(now);
      renderTideLab(now);
      renderSonarDossier(now);

      dioramaCanvases.forEach((c, idx) => {
        if (!c) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = c.clientWidth || 360;
        const h = c.clientHeight || 202;
        if (c.width !== w * dpr || c.height !== h * dpr) {
          c.width = w * dpr;
          c.height = h * dpr;
        }
        const ctx = c.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawDiorama(ctx, w, h, idx, now);
      });

      if (activeDiorama !== null && lightboxCanvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = lightboxCanvas.clientWidth || 900;
        const h = lightboxCanvas.clientHeight || 506;
        if (lightboxCanvas.width !== w * dpr || lightboxCanvas.height !== h * dpr) {
          lightboxCanvas.width = w * dpr;
          lightboxCanvas.height = h * dpr;
        }
        const lctx = lightboxCanvas.getContext('2d');
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawDiorama(lctx, w, h, activeDiorama, now);
      }

      if (briefingOpen && briefingCanvas) {
        const elapsed = Math.min(24, (now - briefingStart) / 1000);
        briefingTimecode.textContent = `00:${String(Math.floor(elapsed)).padStart(2, '0')} / 00:24`;
        let beat = BRIEFING_BEATS[0];
        for (const b of BRIEFING_BEATS) {
          if (elapsed >= b.t) beat = b;
        }
        briefingSubtitle.textContent = beat.text;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = briefingCanvas.clientWidth || 900;
        const h = briefingCanvas.clientHeight || 506;
        if (briefingCanvas.width !== w * dpr || briefingCanvas.height !== h * dpr) {
          briefingCanvas.width = w * dpr;
          briefingCanvas.height = h * dpr;
        }
        const bctx = briefingCanvas.getContext('2d');
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawDiorama(bctx, w, h, beat.scene, now * 1.2);
        bctx.fillStyle = '#14f1c6';
        bctx.fillRect(0, h - 4, w * (elapsed / 24), 4);
      }
    }
    requestAnimationFrame(animateSite);
  }
  requestAnimationFrame(animateSite);
})();
