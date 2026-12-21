/* =========================================================
   ملف js/game15.js - لعبة معركة البراميل (4 لاعبين)
   جزيرة رملية + 4 براميل دوارة + 3 قلوب + ذكاء اصطناعي
========================================================= */

let barrelAnimId = null;
let barrelHumanCount = 1;
let barrelPlayers = [];
let barrelBullets = [];
let barrelParticles = [];
let barrelRocks = [];
let barrelPalms = [];
let barrelShakeTimer = 0;
let barrelWaveOffset = 0;
let barrelGameOver = false;

const BARREL_CONFIGS = [
    { color: '#facc15', dark: '#a16207', x: 165, y: 165, key: 'KeyQ', defaultName: 'الأصفر' },
    { color: '#38bdf8', dark: '#0369a1', x: 355, y: 165, key: 'KeyP', defaultName: 'الأزرق' },
    { color: '#4ade80', dark: '#15803d', x: 165, y: 355, key: 'KeyZ', defaultName: 'الأخضر' },
    { color: '#f87171', dark: '#b91c1c', x: 355, y: 355, key: 'KeyM', defaultName: 'الأحمر' }
];

function barrelSelectHumans(count, btn) {
    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    barrelHumanCount = count;
    btn.parentElement.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function barrelStopLoop() {
    if (barrelAnimId) {
        cancelAnimationFrame(barrelAnimId);
        barrelAnimId = null;
    }
}

function barrelStartGame() {
    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    barrelStopLoop();

    barrelBullets = [];
    barrelParticles = [];
    barrelShakeTimer = 0;
    barrelGameOver = false;

    barrelPlayers = BARREL_CONFIGS.map((cfg, idx) => {
        const isBot = idx >= barrelHumanCount;
        const inputVal = document.getElementById(`barrelName${idx}`).value.trim();
        const name = isBot ? `بوت ${cfg.defaultName} 🤖` : (inputVal || cfg.defaultName);

        document.getElementById(`bLabel${idx}`).textContent = name;
        const btn = document.getElementById(`bBtn${idx}`);
        btn.classList.remove('disabled-btn');
        if (isBot) btn.classList.add('disabled-btn');

        return {
            id: idx,
            name,
            isBot,
            color: cfg.color,
            darkColor: cfg.dark,
            x: cfg.x,
            y: cfg.y,
            r: 25,
            angle: Math.random() * Math.PI * 2,
            rotSpeed: (idx % 2 === 0 ? 1 : -1) * 0.048,
            lives: 3,
            cooldown: 0,
            botThinkTimer: Math.floor(Math.random() * 40 + 25),
            hitFlash: 0
        };
    });

    barrelRocks = [
        { x: 260, y: 85, r: 12 },
        { x: 260, y: 435, r: 14 },
        { x: 85, y: 260, r: 11 },
        { x: 435, y: 260, r: 13 }
    ];
    barrelPalms = [
        { x: 110, y: 115 },
        { x: 410, y: 115 },
        { x: 110, y: 405 },
        { x: 410, y: 405 }
    ];

    document.getElementById('barrelSetup').classList.add('hidden');
    document.getElementById('barrelPlay').classList.remove('hidden');

    barrelUpdateHeartsUI();
    barrelBindControls();
    barrelLoop();
}

function barrelBindControls() {
    BARREL_CONFIGS.forEach((_, idx) => {
        const btn = document.getElementById(`bBtn${idx}`);
        const fireAction = (e) => {
            if (e) e.preventDefault();
            if (!barrelPlayers[idx].isBot) {
                barrelFire(idx);
            }
        };
        btn.onmousedown = fireAction;
        btn.ontouchstart = fireAction;
    });

    window.onkeydown = (e) => {
        const screen = document.getElementById('barrelScreen');
        if (!screen || !screen.classList.contains('active')) return;
        BARREL_CONFIGS.forEach((cfg, idx) => {
            if (e.code === cfg.key && !barrelPlayers[idx].isBot) {
                barrelFire(idx);
            }
        });
    };
}

function barrelFire(playerIdx) {
    if (barrelGameOver) return;
    const p = barrelPlayers[playerIdx];
    if (!p || p.lives <= 0 || p.cooldown > 0) return;

    if (typeof playTone === 'function') playTone(380 + playerIdx * 60, 'square', 0.08, 0.14);

    const muzzleDist = p.r + 12;
    barrelBullets.push({
        ownerId: p.id,
        color: p.color,
        x: p.x + Math.cos(p.angle) * muzzleDist,
        y: p.y + Math.sin(p.angle) * muzzleDist,
        vx: Math.cos(p.angle) * 7.2,
        vy: Math.sin(p.angle) * 7.2,
        r: 7
    });

    p.cooldown = 18;
}


function barrelSpawnExplosion(x, y, color) {
    for (let i = 0; i < 22; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = Math.random() * 5 + 1.5;
        barrelParticles.push({
            x,
            y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: Math.random() * 5 + 2,
            color: i % 2 === 0 ? color : '#fb923c',
            alpha: 1
        });
    }
}

function barrelUpdateHeartsUI() {
    barrelPlayers.forEach((p, idx) => {
        const el = document.getElementById(`bHearts${idx}`);
        if (p.lives <= 0) {
            el.textContent = '💀 خرج';
            document.getElementById(`bBtn${idx}`).classList.add('disabled-btn');
        } else {
            el.textContent = '❤️'.repeat(p.lives) + '🖤'.repeat(3 - p.lives);
        }
    });
}

function barrelUpdate() {
    barrelWaveOffset += 0.03;
    if (barrelShakeTimer > 0) barrelShakeTimer--;

    barrelPlayers.forEach(p => {
        if (p.lives <= 0) return;
        p.angle += p.rotSpeed;
        if (p.cooldown > 0) p.cooldown--;
        if (p.hitFlash > 0) p.hitFlash--;

        if (p.isBot && p.cooldown <= 0 && !barrelGameOver) {
            p.botThinkTimer--;
            if (p.botThinkTimer <= 0) {
                for (const target of barrelPlayers) {
                    if (target.id === p.id || target.lives <= 0) continue;
                    const angleToTarget = Math.atan2(target.y - p.y, target.x - p.x);
                    let diff = Math.abs(Math.atan2(Math.sin(p.angle - angleToTarget), Math.cos(p.angle - angleToTarget)));
                    if (diff < 0.16) {
                        barrelFire(p.id);
                        p.botThinkTimer = Math.floor(Math.random() * 35 + 25);
                        break;
                    }
                }
            }
        }
    });

    for (let i = barrelBullets.length - 1; i >= 0; i--) {
        const b = barrelBullets[i];
        b.x += b.vx;
        b.y += b.vy;

        if (b.x < -20 || b.x > 540 || b.y < -20 || b.y > 540) {
            barrelBullets.splice(i, 1);
            continue;
        }

        for (const p of barrelPlayers) {
            if (p.lives <= 0 || p.id === b.ownerId) continue;
            const dist = Math.hypot(b.x - p.x, b.y - p.y);
            if (dist < b.r + p.r) {
                barrelBullets.splice(i, 1);
                p.lives--;
                p.hitFlash = 10;
                barrelShakeTimer = 12;
                barrelSpawnExplosion(p.x, p.y, p.color);

                if (typeof playSoundEffect === 'function') {
                    playSoundEffect(p.lives <= 0 ? 'explosion' : 'error');
                }

                barrelUpdateHeartsUI();
                barrelCheckWin();
                break;
            }
        }
    }

    for (let i = barrelParticles.length - 1; i >= 0; i--) {
        const pt = barrelParticles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.alpha -= 0.03;
        if (pt.alpha <= 0) barrelParticles.splice(i, 1);
    }
}

function barrelCheckWin() {
    if (barrelGameOver) return;
    const alive = barrelPlayers.filter(p => p.lives > 0);
    if (alive.length <= 1) {
        barrelGameOver = true;
        const winner = alive[0] || barrelPlayers[0];
        const standings = [...barrelPlayers]
            .sort((a, b) => b.lives - a.lives)
            .map(p => ({ name: p.name, score: p.lives * 100 }));

        setTimeout(() => {
            barrelStopLoop();
            triggerCelebration(winner.name, standings);
        }, 900);
    }
}
function barrelDrawSkull(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(146, 64, 14, 0.16)';

    ctx.beginPath();
    ctx.arc(0, -8, 26, Math.PI, 0);
    ctx.lineTo(20, 14);
    ctx.lineTo(-20, 14);
    ctx.closePath();
    ctx.fill();

    ctx.fillRect(-13, 15, 26, 10);

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(-9, -4, 6, 0, Math.PI * 2);
    ctx.arc(9, -4, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(-4, 9);
    ctx.lineTo(4, 9);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function barrelDrawPalm(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.arc(6, 6, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#15803d';
    for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / 6);
        ctx.beginPath();
        ctx.ellipse(14, 0, 16, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function barrelDraw() {
    const canvas = document.getElementById('barrelCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;

    ctx.save();

    if (barrelShakeTimer > 0) {
        const sx = (Math.random() - 0.5) * 10;
        const sy = (Math.random() - 0.5) * 10;
        ctx.translate(sx, sy);
    }

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 3;
    const waveR = 232 + Math.sin(barrelWaveOffset) * 5;
    ctx.beginPath();
    ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 222, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 212, 0, Math.PI * 2);
    ctx.fillStyle = '#fde68a';
    ctx.fill();

    barrelDrawSkull(ctx, cx, cy);

    barrelRocks.forEach(rk => {
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.arc(rk.x, rk.y, rk.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
    barrelPalms.forEach(pm => barrelDrawPalm(ctx, pm.x, pm.y));

    barrelBullets.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
    });

    barrelPlayers.forEach(p => {
        if (p.lives <= 0) return;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(12, -6, 22, 12);
        ctx.fillStyle = p.color;
        ctx.fillRect(26, -5, 8, 10);

        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.hitFlash > 0 ? '#ffffff' : '#78350f';
        ctx.fill();

        ctx.lineWidth = 5;
        ctx.strokeStyle = p.color;
        ctx.stroke();

        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-16, -12);
        ctx.lineTo(16, -12);
        ctx.moveTo(-16, 12);
        ctx.lineTo(16, 12);
        ctx.stroke();

        ctx.restore();
    });

    barrelParticles.forEach(pt => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.alpha);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    ctx.restore();
}

function barrelLoop() {
    barrelUpdate();
    barrelDraw();
    barrelAnimId = requestAnimationFrame(barrelLoop);
}
