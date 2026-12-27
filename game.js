/**
 * DEAD TIDE — Playable Two-Phase Mega-Tide & Leviathan Hunting Vertical Slice
 * Features:
 *  - Live Tidal World Cycle: THE EBB (exposed mud & ruins) -> FLOOD SIREN ->
 *    Physical TSUNAMI WALL sweeping East-to-West -> THE FLOOD (deep-sea submersion!)
 *  - Survive the Tsunami Surge by sealing inside Subsea Bunkers [B] OR firing your
 *    Winch-Harpoon [RMB/Q] into Ruin Pillars [#] as a Ground-Anchor!
 *  - Harpoon & hunt a 7-segment articulated Bioluminescent Apex Leviathan, deploy
 *    Acoustic Sonar Decoys [E] underwater, salvage Reactors [R], and ascend the Cliff Lift [L]
 */

(() => {
  const TILE = 64;
  const COLS = 28;
  const ROWS = 18;

  // Map legend:
  // '#' = 2 (Sunken skyscraper ruin pier / basalt cliff wall — harpoon anchorable!)
  // '_' = 1 (Exposed seabed mud during Ebb / deep ocean floor during Flood)
  // '~' = 3 (Boiling hydrothermal brine vent pool)
  // 'L' = Cliffside Bastion Lift (Spawn & Extraction)
  // 'B' = Pressurized Subsea Bunker Dome (Tsunami shelter & underwater stealth!)
  // 'R' = Pre-Collapse Reactor Core (Primary expedition salvage)
  // 'M' = Abyssal Mire-Crab Stalker
  // 'W' = Colossal Multi-Segment Apex Leviathan spawn

  const ZONES = [
    {
      name: 'DROWNED SHIBUYA OVERPASS',
      leviathanName: 'CHITIN MAW-CRAWLER',
      ebbDuration: 28,
      floodDuration: 18,
      reactorVal: 1200,
      heartVal: 2400,
      leviathanHp: 280,
      grid: [
        '############################',
        '##_____#____________#_____##',
        '##_L___#___M____B___#__R__##',
        '##_____#____________#_____##',
        '##___###____####____###___##',
        '##__________#~~#__________##',
        '##____M_____#~~#____M_____##',
        '##__________####__________##',
        '##___###____________###___##',
        '##___#_______W________#___##',
        '##___#________________#___##',
        '##_______~~~____~~~_______##',
        '##____B______##______M____##',
        '##___________##___________##',
        '##____M______##______R____##',
        '##________________________##',
        '##________________________##',
        '############################'
      ]
    },
    {
      name: 'MARIANA KELP BASILICA',
      leviathanName: 'VOLT-SIREN EEL',
      ebbDuration: 25,
      floodDuration: 20,
      reactorVal: 1800,
      heartVal: 3800,
      leviathanHp: 370,
      grid: [
        '############################',
        '##_L____#__________#___R__##',
        '##______#____M_____#______##',
        '##___####__________####___##',
        '##__________B_____________##',
        '##___M___~~______~~___M___##',
        '##______####____####______##',
        '##______#__________#______##',
        '##__R___#____W_____#______##',
        '##______#__________#___B__##',
        '##______####____####______##',
        '##___M____________________##',
        '##__________~~~~__________##',
        '##___####__________####___##',
        '##______#____M_____#___R__##',
        '##__B___#__________#______##',
        '##________________________##',
        '############################'
      ]
    },
    {
      name: 'HADAL RIFT REACTOR-VAULT',
      leviathanName: 'SOVEREIGN KRAKEN-WYRM',
      ebbDuration: 22,
      floodDuration: 22,
      reactorVal: 2800,
      heartVal: 5600,
      leviathanHp: 480,
      grid: [
        '############################',
        '##_L___#____________#__R__##',
        '##_____#_____M______#_____##',
        '##_____###________###_____##',
        '##____B______~~___________##',
        '##________########________##',
        '##___M____#~~~~~~#____M___##',
        '##________#~~~~~~#________##',
        '##__R_____###__###____W___##',
        '##________________________##',
        '##____###__________###____##',
        '##____#______B_______#____##',
        '##____#___M______M___#____##',
        '##________~~~~~~~~________##',
        '##___M________________R___##',
        '##___________##___________##',
        '##________________________##',
        '############################'
      ]
    }
  ];

  const overlay = document.getElementById('gameOverlay');
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // HUD DOM refs
  const hudZoneName = document.getElementById('hudZoneName');
  const hudHpText = document.getElementById('hudHpText');
  const hudHpBar = document.getElementById('hudHpBar');
  const hudAnchorStatus = document.getElementById('hudAnchorStatus');
  const hudDecoyStatus = document.getElementById('hudDecoyStatus');
  const hudTidePhase = document.getElementById('hudTidePhase');
  const hudTideTimer = document.getElementById('hudTideTimer');
  const hudTideBar = document.getElementById('hudTideBar');
  const hudTideHint = document.getElementById('hudTideHint');
  const hudSalvageVal = document.getElementById('hudSalvageVal');
  const hudReactorsVal = document.getElementById('hudReactorsVal');
  const hudObjective = document.getElementById('hudObjective');
  const hudToast = document.getElementById('hudToast');
  const hudPrompt = document.getElementById('hudPrompt');

  const debriefModal = document.getElementById('gameDebrief');
  const debriefBadge = document.getElementById('debriefBadge');
  const debriefTitle = document.getElementById('debriefTitle');
  const debriefSummary = document.getElementById('debriefSummary');
  const debriefSalvage = document.getElementById('debriefSalvage');
  const debriefLeviathan = document.getElementById('debriefLeviathan');
  const debriefReactors = document.getElementById('debriefReactors');
  const debriefTsunamis = document.getElementById('debriefTsunamis');
  const debriefNextBtn = document.getElementById('debriefNextBtn');

  let running = false;
  let ended = false;
  let zoneIdx = 0;
  let lastTime = 0;
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;

  const keys = {};
  const mouse = { x: 0, y: 0, worldX: 0, worldY: 0, down: false };
  const touchInput = { moveX: 0, moveY: 0, firing: false, using: false };

  // World entities
  let tiles = [];
  let lift = { x: 0, y: 0 };
  let bunkers = [];   // { x, y, r: 44 }
  let reactors = [];  // { x, y, val, progress, harvested }
  let crabs = [];     // { x, y, vx, vy, r, hp, maxHp, attackCd }
  let leviathan = null;
  let bolts = [];
  let decoy = null;   // { x, y, life, ringR }
  let particles = [];
  let floatTexts = [];

  // Tidal state machine: 'EBB' -> 'SIREN' -> 'TSUNAMI' -> 'FLOOD' -> 'EBB'
  let tideState = 'EBB';
  let phaseTimer = 28;
  let phaseMax = 28;
  let tsunamiX = COLS * TILE + 100;
  let playerHitByCurrentWave = false;
  let tsunamisSurvived = 0;
  let toastTimeout = null;

  const player = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    r: 16,
    angle: 0,
    hp: 100,
    fireCd: 0,
    decoyCd: 0,
    harpoon: null, // { type: 'wall' | 'leviathan', x, y, timer }
    inBunker: false,
    submerged: false,
    salvage: 0,
    reactorsHarvested: 0,
    leviathanSlain: false
  };

  function resizeGameCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = viewW * dpr;
    canvas.height = viewH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', () => {
    if (running) resizeGameCanvas();
  });

  function showBanner(msg) {
    hudToast.textContent = msg;
    hudToast.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { hudToast.hidden = true; }, 3200);
  }

  function addPopup(x, y, text, color = '#14f1c6') {
    floatTexts.push({ x, y, text, color, life: 1.35 });
  }

  function spawnParticles(x, y, count, color, speed = 170) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (0.25 + Math.random() * 0.75) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.32 + Math.random() * 0.42,
        maxLife: 0.74,
        color,
        size: 2 + Math.random() * 3
      });
    }
  }

  // ---------------- Load Trench Zone ----------------
  function loadZone(idx) {
    zoneIdx = idx % ZONES.length;
    const spec = ZONES[zoneIdx];

    tiles = [];
    bunkers = [];
    reactors = [];
    crabs = [];
    bolts = [];
    particles = [];
    floatTexts = [];
    decoy = null;
    leviathan = null;

    tideState = 'EBB';
    phaseMax = spec.ebbDuration;
    phaseTimer = spec.ebbDuration;
    tsunamiX = COLS * TILE + 120;
    playerHitByCurrentWave = false;
    tsunamisSurvived = 0;
    ended = false;
    debriefModal.hidden = true;

    player.vx = 0;
    player.vy = 0;
    player.hp = 100;
    player.fireCd = 0;
    player.decoyCd = 0;
    player.harpoon = null;
    player.inBunker = false;
    player.submerged = false;
    player.salvage = 0;
    player.reactorsHarvested = 0;
    player.leviathanSlain = false;

    if (window.deadTideAudio) window.deadTideAudio.setSubmerged(false);

    for (let r = 0; r < ROWS; r++) {
      const row = [];
      const line = spec.grid[r] || '#'.repeat(COLS);
      for (let c = 0; c < COLS; c++) {
        const ch = line[c] || '#';
        const wx = c * TILE + TILE / 2;
        const wy = r * TILE + TILE / 2;

        if (ch === '#') {
          row.push(2);
        } else if (ch === '~') {
          row.push(3);
        } else {
          row.push(1);
          if (ch === 'L') {
            lift = { x: wx, y: wy };
            player.x = wx;
            player.y = wy;
          } else if (ch === 'B') {
            bunkers.push({ x: wx, y: wy, r: 44 });
          } else if (ch === 'R') {
            reactors.push({ x: wx, y: wy, val: spec.reactorVal, progress: 0, harvested: false });
          } else if (ch === 'M') {
            crabs.push({
              x: wx, y: wy, vx: 0, vy: 0, r: 14,
              hp: 45 + zoneIdx * 10,
              maxHp: 45 + zoneIdx * 10,
              attackCd: 0.6
            });
          } else if (ch === 'W') {
            const segments = Array.from({ length: 7 }, (_, sIdx) => ({
              x: wx + sIdx * 22,
              y: wy
            }));
            leviathan = {
              x: wx,
              y: wy,
              vx: 0,
              vy: 0,
              r: 23,
              angle: Math.PI,
              hp: spec.leviathanHp,
              maxHp: spec.leviathanHp,
              name: spec.leviathanName,
              heartVal: spec.heartVal,
              segments,
              attackCd: 0.9,
              roarCd: 5
            };
          }
        }
      }
      tiles.push(row);
    }

    hudZoneName.textContent = spec.name;
    showBanner(`EXO-RIG DROPPED // ${spec.name}`);
    updateHud();
  }

  function getTile(tx, ty) {
    if (ty < 0 || ty >= ROWS || tx < 0 || tx >= COLS) return 2;
    return tiles[ty][tx];
  }

  function resolveWallCollisions(ent) {
    const minTx = Math.floor((ent.x - ent.r - 4) / TILE);
    const maxTx = Math.floor((ent.x + ent.r + 4) / TILE);
    const minTy = Math.floor((ent.y - ent.r - 4) / TILE);
    const maxTy = Math.floor((ent.y + ent.r + 4) / TILE);

    let hitWall = false;
    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        if (getTile(tx, ty) !== 2) continue;
        const rx = tx * TILE;
        const ry = ty * TILE;
        const nx = Math.max(rx, Math.min(ent.x, rx + TILE));
        const ny = Math.max(ry, Math.min(ent.y, ry + TILE));
        const dx = ent.x - nx;
        const dy = ent.y - ny;
        const dSq = dx * dx + dy * dy;
        if (dSq < ent.r * ent.r) {
          hitWall = true;
          const d = Math.sqrt(dSq) || 0.001;
          const overlap = ent.r - d;
          ent.x += (dx / d) * overlap;
          ent.y += (dy / d) * overlap;
        }
      }
    }
    return hitWall;
  }

  // ---------------- Harpoon, Lance & Acoustic Sonar Decoy ----------------
  function fireWinchHarpoon() {
    if (player.harpoon) {
      player.harpoon = null;
      return;
    }

    const dirX = Math.cos(player.angle);
    const dirY = Math.sin(player.angle);
    const maxRange = 360;

    // 1. Check if harpoon impales the Apex Leviathan first!
    if (leviathan) {
      for (let d = 18; d <= maxRange; d += 12) {
        const px = player.x + dirX * d;
        const py = player.y + dirY * d;
        if (Math.hypot(px - leviathan.x, py - leviathan.y) < leviathan.r + 12) {
          player.harpoon = { type: 'leviathan', x: leviathan.x, y: leviathan.y, timer: 5.5 };
          spawnParticles(leviathan.x, leviathan.y, 16, '#fbbf24', 180);
          addPopup(leviathan.x, leviathan.y - 24, 'HARPOON IMPALED!', '#fbbf24');
          if (window.deadTideAudio) {
            window.deadTideAudio.playHarpoon();
            window.deadTideAudio.playLeviathanRoar();
          }
          return;
        }
      }
    }

    // 2. Raycast onto solid skyscraper ruin pier (#) for Tsunami Ground-Anchor!
    for (let d = 16; d <= maxRange; d += 8) {
      const px = player.x + dirX * d;
      const py = player.y + dirY * d;
      if (getTile(Math.floor(px / TILE), Math.floor(py / TILE)) === 2) {
        player.harpoon = { type: 'wall', x: px, y: py, timer: 18 };
        spawnParticles(px, py, 10, '#fbbf24', 120);
        addPopup(player.x, player.y - 22, 'GROUND-ANCHOR LOCKED', '#fbbf24');
        if (window.deadTideAudio) window.deadTideAudio.playHarpoon();
        return;
      }
    }
  }

  function firePressureLance() {
    if (player.fireCd > 0 || ended) return;
    player.fireCd = 0.17;

    const dx = Math.cos(player.angle);
    const dy = Math.sin(player.angle);
    bolts.push({
      x: player.x + dx * 20,
      y: player.y + dy * 20,
      vx: dx * 690,
      vy: dy * 690,
      dmg: 22,
      life: 0.95
    });
    if (window.deadTideAudio) window.deadTideAudio.playPressureLance();
  }

  function deploySonarDecoy() {
    if (player.decoyCd > 0 || ended) return;
    player.decoyCd = 7.5;
    const dx = Math.cos(player.angle);
    const dy = Math.sin(player.angle);

    let tx = player.x + dx * 150;
    let ty = player.y + dy * 150;
    if (getTile(Math.floor(tx / TILE), Math.floor(ty / TILE)) === 2) {
      tx = player.x;
      ty = player.y;
    }

    decoy = { x: tx, y: ty, life: 6.0, ringR: 8 };
    addPopup(tx, ty - 14, 'SONAR LURE ACTIVE', '#14f1c6');
    if (window.deadTideAudio) window.deadTideAudio.playSonarPing();
  }

  // ---------------- Main Simulation Update ----------------
  function updateGame(dt) {
    if (ended) return;
    const spec = ZONES[zoneIdx];

    // 1. Update Lunar Tidal State Machine
    if (tideState === 'EBB') {
      phaseTimer -= dt;
      if (phaseTimer <= 0) {
        tideState = 'SIREN';
        phaseMax = 7.0;
        phaseTimer = 7.0;
        showBanner('🚨 FLOOD SIREN — HARPOON A PILLAR [RMB/Q] OR ENTER BUNKER [B]!');
        if (window.deadTideAudio) window.deadTideAudio.playFloodSiren();
      }
    } else if (tideState === 'SIREN') {
      phaseTimer -= dt;
      if (phaseTimer <= 0) {
        tideState = 'TSUNAMI';
        tsunamiX = COLS * TILE + 40;
        playerHitByCurrentWave = false;
        showBanner('🌊 THOUSAND-FOOT TSUNAMI WALL INBOUND!');
        if (window.deadTideAudio) window.deadTideAudio.playTsunamiRoar();
      }
    } else if (tideState === 'TSUNAMI') {
      tsunamiX -= 490 * dt;

      // Submerge audio & rig as wave passes player X
      const nowSubmerged = player.x >= tsunamiX;
      if (nowSubmerged !== player.submerged) {
        player.submerged = nowSubmerged;
        if (window.deadTideAudio) window.deadTideAudio.setSubmerged(nowSubmerged);
      }

      // Check wave crest impact on player
      if (!playerHitByCurrentWave && Math.abs(player.x - tsunamiX) < 48) {
        playerHitByCurrentWave = true;
        if (player.inBunker) {
          addPopup(player.x, player.y - 24, 'BUNKER SEALED — SURGE BLOCKED!', '#14f1c6');
        } else if (player.harpoon && player.harpoon.type === 'wall') {
          player.salvage += 250;
          spawnParticles(player.x, player.y, 20, '#e0fdfa', 220);
          addPopup(player.x, player.y - 24, 'HARPOON ANCHOR HELD! +◈250', '#fbbf24');
        } else {
          player.vx -= 680;
          player.hp -= 24;
          spawnParticles(player.x, player.y, 24, '#38bdf8', 240);
          addPopup(player.x, player.y - 24, 'SWEPT BY TSUNAMI (-24%)!', '#ff4757');
          if (player.hp <= 0) {
            player.hp = 0;
            finishExpedition(false, 'Exo-Rig crushed against drowned viaducts by the returning mega-tsunami.');
            return;
          }
        }
      }

      // Sweep un-sheltered Mire-Crabs westward in the surf
      for (const c of crabs) {
        if (Math.abs(c.x - tsunamiX) < 55) {
          c.vx -= 440;
        }
      }

      if (tsunamiX <= 0) {
        tideState = 'FLOOD';
        phaseMax = spec.floodDuration;
        phaseTimer = spec.floodDuration;
        player.submerged = true;
        if (window.deadTideAudio) window.deadTideAudio.setSubmerged(true);
        showBanner('FULL FLOOD (-1,000 FT) — HYDRO-JETS & SONAR STEALTH ONLINE');
      }
    } else if (tideState === 'FLOOD') {
      phaseTimer -= dt;
      if (phaseTimer <= 0) {
        tideState = 'EBB';
        phaseMax = spec.ebbDuration;
        phaseTimer = spec.ebbDuration;
        tsunamiX = COLS * TILE + 120;
        player.submerged = false;
        tsunamisSurvived++;
        if (window.deadTideAudio) {
          window.deadTideAudio.setSubmerged(false);
          window.deadTideAudio.playSonarPing();
        }
        showBanner('WATERS RECEDING — THE EBB HAS RETURNED!');
      }
    }

    // 2. Check Subsea Bunker Shelter Status
    player.inBunker = false;
    for (const b of bunkers) {
      if (Math.hypot(player.x - b.x, player.y - b.y) < b.r) {
        player.inBunker = true;
        break;
      }
    }

    // 3. Player Movement (Heavy Exo-Walk during Ebb vs Buoyant Hydro-Jets during Flood)
    player.fireCd = Math.max(0, player.fireCd - dt);
    player.decoyCd = Math.max(0, player.decoyCd - dt);

    let mx = touchInput.moveX;
    let my = touchInput.moveY;
    if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) my += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

    if (touchInput.moveX !== 0 || touchInput.moveY !== 0) {
      if (!touchInput.firing) player.angle = Math.atan2(touchInput.moveY, touchInput.moveX);
    } else {
      player.angle = Math.atan2(mouse.worldY - player.y, mouse.worldX - player.x);
    }

    const onBrine = getTile(Math.floor(player.x / TILE), Math.floor(player.y / TILE)) === 3;
    const moveSpeed = player.submerged ? 280 : (onBrine ? 185 : 230);
    const mLen = Math.hypot(mx, my);
    if (mLen > 0.05) {
      const targetVx = (mx / mLen) * moveSpeed;
      const targetVy = (my / mLen) * moveSpeed;
      const blend = player.submerged ? 6.5 : 13;
      player.vx += (targetVx - player.vx) * Math.min(1, dt * blend);
      player.vy += (targetVy - player.vy) * Math.min(1, dt * blend);

      if (player.submerged && Math.random() < 0.4) {
        particles.push({
          x: player.x - (mx / mLen) * 14,
          y: player.y - (my / mLen) * 14,
          vx: (Math.random() - 0.5) * 30,
          vy: -30 - Math.random() * 30,
          life: 0.45,
          maxLife: 0.45,
          color: '#a5f3fc',
          size: 2.5
        });
      }
    } else {
      const stopRate = player.submerged ? 0.04 : 0.001;
      player.vx *= Math.pow(stopRate, dt);
      player.vy *= Math.pow(stopRate, dt);
    }

    // Active Harpoon Winch Cable Update
    if (player.harpoon) {
      player.harpoon.timer -= dt;
      if (player.harpoon.type === 'wall') {
        const dx = player.harpoon.x - player.x;
        const dy = player.harpoon.y - player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 195) {
          player.vx += (dx / dist) * 520 * dt;
          player.vy += (dy / dist) * 520 * dt;
        }
      } else if (player.harpoon.type === 'leviathan' && leviathan) {
        player.harpoon.x = leviathan.x;
        player.harpoon.y = leviathan.y;
        // Continuous winch-tear damage on the tethered Leviathan!
        damageLeviathan(28 * dt);
        const dx = leviathan.x - player.x;
        const dy = leviathan.y - player.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > 175) {
          player.vx += (dx / dist) * 340 * dt;
          player.vy += (dy / dist) * 340 * dt;
        }
      } else {
        player.harpoon = null;
      }
      if (player.harpoon && player.harpoon.timer <= 0) {
        player.harpoon = null;
      }
    }

    player.x += player.vx * dt;
    player.y += player.vy * dt;
    resolveWallCollisions(player);

    // Weapon Fire
    if (mouse.down || touchInput.firing) {
      if (touchInput.firing) {
        // Smart mobile target assist toward Leviathan or nearest Mire-Crab
        let target = leviathan;
        let bestD = leviathan ? Math.hypot(leviathan.x - player.x, leviathan.y - player.y) : 420;
        for (const c of crabs) {
          const d = Math.hypot(c.x - player.x, c.y - player.y);
          if (d < bestD) { bestD = d; target = c; }
        }
        if (target && bestD < 420) {
          player.angle = Math.atan2(target.y - player.y, target.x - player.x);
        }
      }
      firePressureLance();
    }

    // 4. Update Acoustic Sonar Decoy
    if (decoy) {
      decoy.life -= dt;
      decoy.ringR = (decoy.ringR + 130 * dt) % 120;
      if (decoy.life <= 0) decoy = null;
    }

    // 5. Salvage Pre-Collapse Reactors & Cliffside Bastion Lift
    let promptText = '';
    const holdingUse = Boolean(keys['KeyF'] || touchInput.using);

    for (const r of reactors) {
      if (r.harvested) continue;
      if (Math.hypot(player.x - r.x, player.y - r.y) < 54) {
        const rate = holdingUse ? 0.95 : 0.42;
        r.progress = Math.min(1, r.progress + rate * dt);
        promptText = `EXTRACTING REACTOR CORE (${Math.round(r.progress * 100)}%) — HOLD [F]`;
        if (r.progress >= 1) {
          r.harvested = true;
          player.reactorsHarvested++;
          player.salvage += r.val;
          spawnParticles(r.x, r.y, 26, '#14f1c6', 210);
          addPopup(r.x, r.y - 20, `REACTOR CORE +◈${r.val}!`, '#14f1c6');
          if (window.deadTideAudio) window.deadTideAudio.playSalvageChime();

          if (player.reactorsHarvested >= reactors.length) {
            showBanner('ALL REACTORS SECURED — ASCEND CLIFFSIDE LIFT [L] OR HUNT LEVIATHAN!');
          }
        }
      }
    }

    if (Math.hypot(player.x - lift.x, player.y - lift.y) < 56) {
      if (player.reactorsHarvested >= reactors.length) {
        promptText = 'PRESS [F] OR TAP [LIFT] TO ASCEND CLIFFSIDE BASTION LIFT!';
        if (holdingUse) {
          finishExpedition(true, `Exo-Rig winched safely up Bastion-04’s cliff face with ${player.reactorsHarvested} pre-collapse reactors.`);
          return;
        }
      } else {
        promptText = `CLIFF LIFT STANDBY — SALVAGE ALL ${reactors.length} REACTOR CORES FIRST`;
      }
    }

    if (promptText) {
      hudPrompt.textContent = promptText;
      hudPrompt.hidden = false;
    } else {
      hudPrompt.hidden = true;
    }

    // 6. Update Mire-Crabs
    for (let i = crabs.length - 1; i >= 0; i--) {
      const c = crabs[i];
      const huntTarget = decoy ? decoy : (player.inBunker ? null : player);
      if (huntTarget) {
        const dx = huntTarget.x - c.x;
        const dy = huntTarget.y - c.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 350) {
          const spd = player.submerged ? 150 : 122;
          c.vx += ((dx / dist) * spd - c.vx) * Math.min(1, dt * 6);
          c.vy += ((dy / dist) * spd - c.vy) * Math.min(1, dt * 6);
        }
      } else {
        c.vx *= 0.92;
        c.vy *= 0.92;
      }

      c.x += c.vx * dt;
      c.y += c.vy * dt;
      resolveWallCollisions(c);

      c.attackCd = Math.max(0, c.attackCd - dt);
      if (!player.inBunker && Math.hypot(player.x - c.x, player.y - c.y) < player.r + c.r + 4 && c.attackCd <= 0) {
        c.attackCd = 0.95;
        player.hp -= 11;
        spawnParticles(player.x, player.y, 8, '#ff4757', 130);
        if (player.hp <= 0) {
          player.hp = 0;
          finishExpedition(false, 'Exo-Rig overwhelmed by abyssal trench fauna.');
          return;
        }
      }
    }

    // 7. Update Colossal Articulated Apex Leviathan
    if (leviathan) {
      leviathan.roarCd -= dt;
      let targetX = leviathan.x + Math.cos(leviathan.angle) * 120;
      let targetY = leviathan.y + Math.sin(leviathan.angle) * 120;

      if (decoy) {
        targetX = decoy.x;
        targetY = decoy.y;
      } else if (!player.inBunker) {
        const dp = Math.hypot(player.x - leviathan.x, player.y - leviathan.y);
        const senseRange = player.submerged ? 540 : 370;
        if (dp < senseRange) {
          targetX = player.x;
          targetY = player.y;
          if (leviathan.roarCd <= 0) {
            leviathan.roarCd = 8.5;
            if (window.deadTideAudio) window.deadTideAudio.playLeviathanRoar();
          }
        } else {
          // Patrol figure-8 through canyon center
          const t = performance.now() * 0.0006;
          targetX = (COLS * TILE) * 0.54 + Math.cos(t) * 280;
          targetY = (ROWS * TILE) * 0.52 + Math.sin(t * 1.4) * 170;
        }
      }

      const dx = targetX - leviathan.x;
      const dy = targetY - leviathan.y;
      const dist = Math.hypot(dx, dy) || 1;
      leviathan.angle = Math.atan2(dy, dx);

      const tetheredSlow = (player.harpoon && player.harpoon.type === 'leviathan') ? 0.62 : 1.0;
      const levSpd = (player.submerged ? 210 : 128) * tetheredSlow;

      leviathan.x += (dx / dist) * levSpd * dt;
      leviathan.y += (dy / dist) * levSpd * dt;
      resolveWallCollisions(leviathan);

      // Update trailing inverse-kinematic body segments!
      leviathan.segments[0].x = leviathan.x;
      leviathan.segments[0].y = leviathan.y;
      for (let s = 1; s < leviathan.segments.length; s++) {
        const prev = leviathan.segments[s - 1];
        const cur = leviathan.segments[s];
        const sdx = cur.x - prev.x;
        const sdy = cur.y - prev.y;
        const sd = Math.hypot(sdx, sdy) || 1;
        const spacing = 22;
        cur.x = prev.x + (sdx / sd) * spacing;
        cur.y = prev.y + (sdy / sd) * spacing;
      }

      // Leviathan Bite Attack
      leviathan.attackCd = Math.max(0, leviathan.attackCd - dt);
      if (!player.inBunker && Math.hypot(player.x - leviathan.x, player.y - leviathan.y) < player.r + leviathan.r + 6 && leviathan.attackCd <= 0) {
        leviathan.attackCd = 1.1;
        player.hp -= 20;
        player.vx += (player.x - leviathan.x) * 4;
        player.vy += (player.y - leviathan.y) * 4;
        spawnParticles(player.x, player.y, 16, '#c084fc', 190);
        if (player.hp <= 0) {
          player.hp = 0;
          finishExpedition(false, `Devoured by the ${leviathan.name} in the abyss.`);
          return;
        }
      }
    }

    // 8. Update Pressure-Lance Projectiles
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) {
        bolts.splice(i, 1);
        continue;
      }

      if (getTile(Math.floor(b.x / TILE), Math.floor(b.y / TILE)) === 2) {
        spawnParticles(b.x, b.y, 5, '#14f1c6', 90);
        bolts.splice(i, 1);
        continue;
      }

      // Hit Mire-Crabs
      let hit = false;
      for (let j = crabs.length - 1; j >= 0; j--) {
        const c = crabs[j];
        if (Math.hypot(b.x - c.x, b.y - c.y) < c.r + 5) {
          c.hp -= b.dmg;
          spawnParticles(b.x, b.y, 8, '#14f1c6', 130);
          hit = true;
          if (c.hp <= 0) {
            player.salvage += 180;
            addPopup(c.x, c.y - 14, '+◈180 BIO-CHITIN', '#14f1c6');
            crabs.splice(j, 1);
          }
          break;
        }
      }
      if (hit) {
        bolts.splice(i, 1);
        continue;
      }

      // Hit Apex Leviathan (head or dorsal core segments!)
      if (leviathan) {
        for (let s = 0; s < leviathan.segments.length; s++) {
          const seg = leviathan.segments[s];
          if (Math.hypot(b.x - seg.x, b.y - seg.y) < 22) {
            const mult = (player.harpoon && player.harpoon.type === 'leviathan') ? 1.5 : 1.0;
            spawnParticles(b.x, b.y, 10, '#c084fc', 160);
            damageLeviathan(b.dmg * mult);
            bolts.splice(i, 1);
            break;
          }
        }
      }
    }

    // 9. Update Particles & Popups
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      floatTexts[i].y -= 26 * dt;
      floatTexts[i].life -= dt;
      if (floatTexts[i].life <= 0) floatTexts.splice(i, 1);
    }

    updateHud();
  }

  function damageLeviathan(dmg) {
    if (!leviathan) return;
    leviathan.hp -= dmg;
    if (leviathan.hp <= 0) {
      const bonus = leviathan.heartVal;
      const name = leviathan.name;
      const lx = leviathan.x, ly = leviathan.y;
      leviathan = null;
      player.leviathanSlain = true;
      if (player.harpoon && player.harpoon.type === 'leviathan') player.harpoon = null;
      player.salvage += bonus;
      spawnParticles(lx, ly, 45, '#c084fc', 290);
      addPopup(lx, ly - 24, `LEVIATHAN HEART +◈${bonus}!`, '#fbbf24');
      showBanner(`APEX ${name} SLAIN! +◈${bonus.toLocaleString('en-US')} BIO-HEART!`);
      if (window.deadTideAudio) window.deadTideAudio.playSalvageChime();
    }
  }

  function updateHud() {
    const hpPct = Math.max(0, Math.round(player.hp));
    hudHpText.textContent = `${hpPct}%`;
    hudHpBar.style.width = `${hpPct}%`;

    hudAnchorStatus.classList.remove('anchored');
    if (player.inBunker) {
      hudAnchorStatus.textContent = 'BUNKER: SEALED';
      hudAnchorStatus.classList.add('anchored');
    } else if (player.harpoon && player.harpoon.type === 'wall') {
      hudAnchorStatus.textContent = 'ANCHOR: LOCKED';
      hudAnchorStatus.classList.add('anchored');
    } else if (player.harpoon && player.harpoon.type === 'leviathan') {
      hudAnchorStatus.textContent = 'WINCH: LEVIATHAN!';
      hudAnchorStatus.classList.add('anchored');
    } else {
      hudAnchorStatus.textContent = 'HARPOON: READY';
    }

    if (player.decoyCd <= 0) {
      hudDecoyStatus.textContent = 'SONAR LURE: READY';
      hudDecoyStatus.classList.add('active-biolume');
    } else {
      hudDecoyStatus.textContent = `LURE: ${player.decoyCd.toFixed(1)}S`;
      hudDecoyStatus.classList.remove('active-biolume');
    }

    hudTidePhase.classList.remove('siren', 'flood');
    if (tideState === 'EBB') {
      hudTidePhase.textContent = 'THE EBB // EXPOSED SEABED';
      hudTideTimer.textContent = `${phaseTimer.toFixed(1)}S`;
      hudTideBar.style.width = `${(phaseTimer / phaseMax) * 100}%`;
      hudTideHint.textContent = 'HARVEST REACTORS & HUNT BEFORE FLOOD SIREN SOUNDS';
    } else if (tideState === 'SIREN') {
      hudTidePhase.textContent = '🚨 FLOOD SIREN // TSUNAMI INBOUND!';
      hudTidePhase.classList.add('siren');
      hudTideTimer.textContent = `${phaseTimer.toFixed(1)}S`;
      hudTideBar.style.width = `${(phaseTimer / phaseMax) * 100}%`;
      hudTideHint.textContent = 'HARPOON A RUIN PILLAR [RMB/Q] OR ENTER SUBSEA BUNKER!';
    } else if (tideState === 'TSUNAMI') {
      hudTidePhase.textContent = '🌊 TSUNAMI SURGE CRASHING!';
      hudTidePhase.classList.add('siren');
      hudTideTimer.textContent = 'SURGE';
      hudTideBar.style.width = '100%';
      hudTideHint.textContent = 'HOLD ANCHOR OR STAY SEALED IN BUNKER!';
    } else {
      hudTidePhase.textContent = 'THE FLOOD // SUBMERGED -1,000 FT';
      hudTidePhase.classList.add('flood');
      hudTideTimer.textContent = `${phaseTimer.toFixed(1)}S`;
      hudTideBar.style.width = `${(phaseTimer / phaseMax) * 100}%`;
      hudTideHint.textContent = 'HYDRO-JETS ACTIVE — USE [E] SONAR LURE TO DISTRACT PREDATORS';
    }

    hudSalvageVal.textContent = '◈ ' + Math.round(player.salvage).toLocaleString('en-US');
    hudReactorsVal.textContent = `REACTORS: ${player.reactorsHarvested} / ${reactors.length}`;

    if (player.reactorsHarvested >= reactors.length) {
      hudObjective.textContent = 'OBJ: ASCEND CLIFFSIDE LIFT [L]!';
      hudObjective.style.color = '#fbbf24';
    } else {
      hudObjective.textContent = 'OBJ: SALVAGE REACTOR CORES';
      hudObjective.style.color = '#14f1c6';
    }
  }

  // ---------------- Render Two-Phase Abyssal World ----------------
  function renderGame(now) {
    ctx.fillStyle = '#03080b';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(viewW / 2 - player.x, viewH / 2 - player.y);

    mouse.worldX = player.x + (mouse.x - viewW / 2);
    mouse.worldY = player.y + (mouse.y - viewH / 2);

    // 1. Render Seabed Mud, Boiling Brine Vents & Drowned Skyscraper Piers
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = tiles[r][c];
        const x = c * TILE;
        const y = r * TILE;

        if (t === 1) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#08131a' : '#0a161e';
          ctx.fillRect(x, y, TILE, TILE);
        } else if (t === 3) {
          // Bioluminescent Hydrothermal Brine Vent
          ctx.fillStyle = '#092429';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = 'rgba(20, 241, 198, 0.22)';
          ctx.beginPath();
          ctx.arc(x + 32, y + 32, 16 + Math.sin(now * 0.006 + c) * 4, 0, Math.PI * 2);
          ctx.fill();
        } else if (t === 2) {
          // Barnacle-encrusted Skyscraper Ruin Pier / Basalt Cliff
          ctx.fillStyle = '#132733';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = '#1c3747';
          ctx.fillRect(x + 5, y + 5, TILE - 10, TILE - 13);
          ctx.strokeStyle = '#050d12';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, TILE, TILE);
        }
      }
    }

    // 2. Render Cliffside Bastion Lift
    const liftReady = player.reactorsHarvested >= reactors.length;
    ctx.save();
    ctx.translate(lift.x, lift.y);
    ctx.strokeStyle = liftReady ? '#fbbf24' : 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = liftReady ? '#fbbf24' : '#64748b';
    ctx.fillRect(-18, -18, 36, 36);
    ctx.fillStyle = '#041016';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LIFT', 0, 4);
    ctx.restore();

    // 3. Render Pressurized Subsea Bunker Domes
    for (const b of bunkers) {
      ctx.save();
      ctx.translate(b.x, b.y);
      const urgent = tideState === 'SIREN' || tideState === 'TSUNAMI';
      ctx.fillStyle = 'rgba(20, 241, 198, 0.11)';
      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = urgent ? '#26f7a5' : 'rgba(20, 241, 198, 0.55)';
      ctx.lineWidth = urgent ? 3.5 : 2;
      ctx.stroke();

      ctx.fillStyle = '#99f6e4';
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SUBSEA BUNKER', 0, 3);
      ctx.restore();
    }

    // 4. Render Pre-Collapse Reactor Cores
    for (const r of reactors) {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.strokeStyle = r.harvested ? '#334155' : '#14f1c6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.stroke();

      if (!r.harvested && r.progress > 0) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(0, 0, 41, -Math.PI / 2, -Math.PI / 2 + r.progress * Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = r.harvested ? '#1e293b' : '#14f1c6';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#031316';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(r.harvested ? 'DONE' : 'CORE', 0, 3);
      ctx.restore();
    }

    // 5. Render Active Acoustic Sonar Decoy
    if (decoy) {
      ctx.strokeStyle = '#14f1c6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(decoy.x, decoy.y, decoy.ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#14f1c6';
      ctx.beginPath();
      ctx.arc(decoy.x, decoy.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Render Mire-Crabs
    for (const c of crabs) {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fed7aa';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 7. Render Multi-Segmented Bioluminescent Apex Leviathan!
    if (leviathan) {
      for (let s = leviathan.segments.length - 1; s >= 0; s--) {
        const seg = leviathan.segments[s];
        const rad = s === 0 ? leviathan.r : Math.max(9, 21 - s * 1.9);
        ctx.fillStyle = s === 0 ? '#c084fc' : (s % 2 === 0 ? '#7e22ce' : '#14f1c6');
        ctx.beginPath();
        ctx.arc(seg.x, seg.y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f3e8ff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Leviathan health bar & nameplate
      const bw = 66;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(leviathan.x - bw / 2, leviathan.y - 36, bw, 5);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(leviathan.x - bw / 2, leviathan.y - 36, bw * (leviathan.hp / leviathan.maxHp), 5);
      ctx.fillStyle = '#e9d5ff';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(leviathan.name, leviathan.x, leviathan.y - 41);
    }

    // 8. Render Active Winch-Harpoon Cable
    if (player.harpoon) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(player.harpoon.x, player.harpoon.y);
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(player.harpoon.x, player.harpoon.y, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9. Render Player Amphibious Exo-Rig
    ctx.save();
    ctx.translate(player.x, player.y);

    // Objective Compass Arrow
    let navTarget = lift;
    if (player.reactorsHarvested < reactors.length) {
      const nextR = reactors.find(r => !r.harvested);
      if (nextR) navTarget = nextR;
    }
    const navAng = Math.atan2(navTarget.y - player.y, navTarget.x - player.x);
    ctx.save();
    ctx.rotate(navAng);
    ctx.fillStyle = player.reactorsHarvested >= reactors.length ? '#fbbf24' : '#14f1c6';
    ctx.beginPath();
    ctx.moveTo(33, 0);
    ctx.lineTo(25, -5);
    ctx.lineTo(25, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.rotate(player.angle);
    // Heavy Hazard-Amber Exo-Rig Chassis
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-14, -14, 28, 28);
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2;
    ctx.strokeRect(-14, -14, 28, 28);

    // Illuminated Diving Canopy & Pressure-Lance Barrel
    ctx.fillStyle = '#14f1c6';
    ctx.fillRect(2, -8, 10, 16);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(12, 4, 14, 5);
    ctx.restore();

    // 10. Render Projectiles & Particles
    for (const b of bolts) {
      ctx.fillStyle = '#14f1c6';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // 11. RENDER PHYSICAL TSUNAMI SURGE WALL & DEEP-OCEAN FLOOD LAYER!
    if (tideState === 'TSUNAMI' || tideState === 'FLOOD') {
      const waterLeft = tideState === 'FLOOD' ? 0 : tsunamiX;
      const worldW = COLS * TILE;
      const worldH = ROWS * TILE;

      // Deep bioluminescent ocean overlay with caustic shimmer
      ctx.fillStyle = 'rgba(8, 62, 88, 0.34)';
      ctx.fillRect(waterLeft, 0, worldW - waterLeft, worldH);

      // Foaming Tsunami Wall Front during Surge!
      if (tideState === 'TSUNAMI') {
        const crestGrad = ctx.createLinearGradient(tsunamiX - 25, 0, tsunamiX + 90, 0);
        crestGrad.addColorStop(0, 'rgba(224, 253, 250, 0.92)');
        crestGrad.addColorStop(0.35, 'rgba(20, 241, 198, 0.65)');
        crestGrad.addColorStop(1, 'rgba(8, 62, 88, 0)');
        ctx.fillStyle = crestGrad;
        ctx.fillRect(tsunamiX - 18, 0, 110, worldH);
      }
    }

    // Floating Popups on top of water
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (const f of floatTexts) {
      ctx.globalAlpha = Math.min(1, f.life);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Screen-space Underwater Pelagic Caustic Vignette when submerged
    if (player.submerged) {
      const subVig = ctx.createRadialGradient(viewW / 2, viewH / 2, viewH * 0.28, viewW / 2, viewH / 2, viewW * 0.75);
      subVig.addColorStop(0, 'rgba(13, 148, 136, 0.04)');
      subVig.addColorStop(1, 'rgba(6, 34, 58, 0.52)');
      ctx.fillStyle = subVig;
      ctx.fillRect(0, 0, viewW, viewH);
    }
  }

  // ---------------- Finish Expedition & Debrief ----------------
  function finishExpedition(success, summary) {
    ended = true;
    mouse.down = false;
    touchInput.firing = false;
    if (window.deadTideAudio) window.deadTideAudio.setSubmerged(false);

    if (success) {
      const prev = Number(localStorage.getItem('deadtide_career_salvage') || 0);
      localStorage.setItem('deadtide_career_salvage', String(prev + Math.round(player.salvage)));
      if (typeof window.refreshCareerSalvageUI === 'function') window.refreshCareerSalvageUI();
      if (window.deadTideAudio) window.deadTideAudio.playSalvageChime();
    }

    debriefBadge.textContent = success ? 'CLIFFSIDE LIFT ASCENDED' : 'EXO-RIG LOST IN THE ABYSS';
    debriefTitle.textContent = success ? 'SALVAGE BANKED' : 'CLAIMED BY THE FLOOD';
    debriefSummary.textContent = summary;
    debriefSalvage.textContent = success ? ('◈ ' + Math.round(player.salvage).toLocaleString('en-US')) : '◈ 0 (LOST)';
    debriefLeviathan.textContent = player.leviathanSlain ? 'SLAIN & HARVESTED' : 'EVADED';
    debriefReactors.textContent = `${player.reactorsHarvested} / ${reactors.length}`;
    debriefTsunamis.textContent = String(tsunamisSurvived);

    const nextIdx = (zoneIdx + 1) % ZONES.length;
    debriefNextBtn.textContent = `Next Trench: ${ZONES[nextIdx].name} →`;
    debriefModal.hidden = false;
  }

  function gameLoop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateGame(dt);
    renderGame(now);
    requestAnimationFrame(gameLoop);
  }

  window.launchDeadTideGame = (trenchIdx = 0) => {
    overlay.hidden = false;
    document.body.classList.add('modal-lock');
    if (typeof window.setDeadTideSitePaused === 'function') window.setDeadTideSitePaused(true);

    resizeGameCanvas();
    loadZone(trenchIdx);

    if (window.deadTideAudio) {
      window.deadTideAudio.init();
      window.deadTideAudio.startAmbience();
    }

    if (!running) {
      running = true;
      lastTime = performance.now();
      requestAnimationFrame(gameLoop);
    }
  };

  function closeGame() {
    running = false;
    overlay.hidden = true;
    document.body.classList.remove('modal-lock');
    if (typeof window.setDeadTideSitePaused === 'function') window.setDeadTideSitePaused(false);
    if (window.deadTideAudio) window.deadTideAudio.stopAmbience();
  }

  // ---------------- Input Listeners ----------------
  window.addEventListener('keydown', e => {
    if (!running) return;
    keys[e.code] = true;

    if (e.code === 'KeyQ') {
      e.preventDefault();
      fireWinchHarpoon();
    } else if (e.code === 'KeyE') {
      e.preventDefault();
      deploySonarDecoy();
    } else if (e.code === 'Escape') {
      closeGame();
    }
  });

  window.addEventListener('keyup', e => {
    keys[e.code] = false;
  });

  canvas.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  canvas.addEventListener('mousedown', e => {
    if (ended) return;
    if (e.button === 0) mouse.down = true;
    else if (e.button === 2) fireWinchHarpoon();
  });

  window.addEventListener('mouseup', e => {
    if (e.button === 0) mouse.down = false;
  });

  canvas.addEventListener('contextmenu', e => e.preventDefault());

  document.getElementById('gameExitBtn').addEventListener('click', closeGame);
  document.getElementById('gameRestartBtn').addEventListener('click', () => loadZone(zoneIdx));
  document.getElementById('gameMuteBtn').addEventListener('click', () => {
    if (window.deadTideAudio) {
      const m = window.deadTideAudio.toggleMute();
      const txt = m ? 'SFX: OFF' : 'SFX: ON';
      document.getElementById('gameMuteBtn').textContent = txt;
      const gBtn = document.getElementById('globalMuteBtn');
      if (gBtn) gBtn.textContent = txt;
    }
  });

  debriefNextBtn.addEventListener('click', () => loadZone((zoneIdx + 1) % ZONES.length));
  document.getElementById('debriefRetryBtn').addEventListener('click', () => loadZone(zoneIdx));
  document.getElementById('debriefExitBtn').addEventListener('click', closeGame);

  // Mobile Virtual Stick & Action Cluster
  const moveZone = document.getElementById('touchMoveZone');
  const moveKnob = document.getElementById('touchMoveKnob');
  if (moveZone && moveKnob) {
    const updateStick = (touch) => {
      const rect = moveZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.38;
      let dx = touch.clientX - cx;
      let dy = touch.clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      moveKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      touchInput.moveX = dx / maxR;
      touchInput.moveY = dy / maxR;
    };
    const resetStick = () => {
      moveKnob.style.transform = 'translate(-50%, -50%)';
      touchInput.moveX = 0;
      touchInput.moveY = 0;
    };
    moveZone.addEventListener('touchstart', e => { e.preventDefault(); updateStick(e.touches[0]); }, { passive: false });
    moveZone.addEventListener('touchmove', e => { e.preventDefault(); updateStick(e.touches[0]); }, { passive: false });
    moveZone.addEventListener('touchend', resetStick);
    moveZone.addEventListener('touchcancel', resetStick);
  }

  const bindHold = (id, key) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('touchstart', e => { e.preventDefault(); touchInput[key] = true; }, { passive: false });
    btn.addEventListener('touchend', () => { touchInput[key] = false; });
    btn.addEventListener('touchcancel', () => { touchInput[key] = false; });
    btn.addEventListener('mousedown', () => { touchInput[key] = true; });
    btn.addEventListener('mouseup', () => { touchInput[key] = false; });
  };

  bindHold('touchFireBtn', 'firing');
  bindHold('touchUseBtn', 'using');
  document.getElementById('touchHarpoonBtn').addEventListener('click', fireWinchHarpoon);
  document.getElementById('touchDecoyBtn').addEventListener('click', deploySonarDecoy);
})();
