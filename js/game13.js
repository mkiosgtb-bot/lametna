/* =========================================================
   ملف js/game13.js - لعبة تحدي السكاكين (Knife Hit)
   دائرة خشبية بسرعة متغيرة + حساب زوايا التصادم بدقة
========================================================= */

let knifeAnimId = null;
let knifeStage = 1;
let knifeScore = 0;
let knifeBest = Number(localStorage.getItem('lametna_knife_best') || 0);

let wheelAngle = 0;
let wheelSpeed = 0.03;
let wheelTargetSpeed = 0.03;
let speedChangeTimer = 0;

let stuckAngles = [];
let knivesLeft = 6;
let flyingKnife = null;
let woodParticles = [];
let isGameOver = false;
let stageFlashTimer = 0;

const WHEEL_X = 190;
const WHEEL_Y = 175;
const WHEEL_R = 72;
const MIN_ANGLE_DIFF = 0.21;

function knifeStopLoop() {
    if (knifeAnimId) {
        cancelAnimationFrame(knifeAnimId);
        knifeAnimId = null;
    }
}

function knifeInit() {
    knifeStopLoop();
    knifeStage = 1;
    knifeScore = 0;
    knifeBest = Number(localStorage.getItem('lametna_knife_best') || 0);
    isGameOver = false;
    woodParticles = [];

    knifeSetupStage(knifeStage);
    knifeBindInput();
    knifeLoop();
}

function knifeSetupStage(stageNum) {
    stuckAngles = [];
    flyingKnife = null;
    stageFlashTimer = 12;

    knivesLeft = Math.min(12, 5 + Math.floor(stageNum / 2));

    const baseSpeed = Math.min(0.075, 0.028 + stageNum * 0.003);
    wheelSpeed = baseSpeed;
    wheelTargetSpeed = baseSpeed;
    speedChangeTimer = 90;

    const preStuckCount = Math.min(4, Math.floor((stageNum - 1) / 2));
    for (let i = 0; i < preStuckCount; i++) {
        stuckAngles.push((Math.PI * 2 * i) / preStuckCount);
    }

    knifeUpdateUI();
}

function knifeUpdateUI() {
    document.getElementById('knifeStageNum').textContent = knifeStage;
    document.getElementById('knifeRemaining').textContent = knivesLeft;
    document.getElementById('knifeScore').textContent = knifeScore;
    document.getElementById('knifeBestScore').textContent = knifeBest;
}

function knifeBindInput() {
    const canvas = document.getElementById('knifeCanvas');
    if (!canvas) return;

    const triggerThrow = (e) => {
        if (e) e.preventDefault();
        if (isGameOver || flyingKnife || knivesLeft <= 0) return;

        if (typeof playTone === 'function') playTone(480, 'triangle', 0.07, 0.12);
        flyingKnife = {
            x: WHEEL_X,
            y: 440,
            vy: -24,
            falling: false,
            vx: 0,
            rot: 0
        };
    };

    canvas.onmousedown = triggerThrow;
    canvas.ontouchstart = triggerThrow;

    window.onkeydown = (e) => {
        const screen = document.getElementById('knifeScreen');
        if (!screen || !screen.classList.contains('active')) return;
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            triggerThrow(e);
        }
    };
}

function normalizeAngle(ang) {
    const twoPi = Math.PI * 2;
    return ((ang % twoPi) + twoPi) % twoPi;
}

function angleDifference(a, b) {
    const diff = Math.abs(normalizeAngle(a) - normalizeAngle(b));
    return Math.min(diff, Math.PI * 2 - diff);
}

function knifeSpawnWoodChips(x, y) {
    for (let i = 0; i < 10; i++) {
        woodParticles.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 6,
            vy: Math.random() * 4 + 1,
            size: Math.random() * 5 + 3,
            alpha: 1
        });
    }
}
function knifeUpdate() {
    speedChangeTimer--;
    if (speedChangeTimer <= 0) {
        const maxSpd = Math.min(0.085, 0.032 + knifeStage * 0.0035);
        const dir = (knifeStage >= 3 && Math.random() < 0.4) ? -1 : 1;
        wheelTargetSpeed = (Math.random() * 0.5 + 0.5) * maxSpd * dir;
        speedChangeTimer = Math.floor(Math.random() * 90 + 60);
    }
    wheelSpeed += (wheelTargetSpeed - wheelSpeed) * 0.04;
    wheelAngle = normalizeAngle(wheelAngle + wheelSpeed);

    if (stageFlashTimer > 0) stageFlashTimer--;

    if (flyingKnife) {
        if (!flyingKnife.falling) {
            flyingKnife.y += flyingKnife.vy;

            if (flyingKnife.y <= WHEEL_Y + WHEEL_R) {
                const hitLocalAngle = normalizeAngle(Math.PI / 2 - wheelAngle);

                const hitAnotherKnife = stuckAngles.some(
                    stAng => angleDifference(stAng, hitLocalAngle) < MIN_ANGLE_DIFF
                );

                if (hitAnotherKnife) {
                    if (typeof playSoundEffect === 'function') playSoundEffect('error');
                    flyingKnife.falling = true;
                    flyingKnife.vx = (Math.random() < 0.5 ? -1 : 1) * 5;
                    flyingKnife.vy = 6;
                    isGameOver = true;
                } else {
                    if (typeof playTone === 'function') playTone(220, 'square', 0.08, 0.16);
                    stuckAngles.push(hitLocalAngle);
                    knivesLeft--;
                    knifeScore += 10;

                    if (knifeScore > knifeBest) {
                        knifeBest = knifeScore;
                        localStorage.setItem('lametna_knife_best', knifeBest);
                    }

                    knifeSpawnWoodChips(WHEEL_X, WHEEL_Y + WHEEL_R);
                    flyingKnife = null;
                    stageFlashTimer = 4;
                    knifeUpdateUI();

                    if (knivesLeft <= 0) {
                        if (typeof playSoundEffect === 'function') playSoundEffect('success');
                        knifeStage++;
                        setTimeout(() => {
                            if (!isGameOver) knifeSetupStage(knifeStage);
                        }, 450);
                    }
                }
            }
        } else {
            flyingKnife.x += flyingKnife.vx;
            flyingKnife.y += flyingKnife.vy;
            flyingKnife.vy += 0.6;
            flyingKnife.rot += 0.25;

            if (flyingKnife.y > 560) {
                flyingKnife = null;
                knifeStopLoop();
                triggerCelebration('نهاية التحدي 🎯', [
                    { name: 'نقاطك في الجولة', score: knifeScore },
                    { name: 'أعلى سكور مسجل', score: knifeBest }
                ]);
            }
        }
    }

    for (let i = woodParticles.length - 1; i >= 0; i--) {
        const pt = woodParticles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.25;
        pt.alpha -= 0.035;
        if (pt.alpha <= 0) woodParticles.splice(i, 1);
    }
}

function knifeDrawSingleKnife(ctx, x, y, angle, extraRot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + extraRot);

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-6, 18);
    ctx.lineTo(-5, 42);
    ctx.lineTo(5, 42);
    ctx.lineTo(6, 18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 8, 2, 32);

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-10, 42, 20, 5);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-5, 47, 10, 18);

    ctx.restore();
}

function knifeDraw() {
    const canvas = document.getElementById('knifeCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);

    stuckAngles.forEach(localAng => {
        const worldAng = wheelAngle + localAng;
        const tipX = WHEEL_X + Math.cos(worldAng) * (WHEEL_R - 8);
        const tipY = WHEEL_Y + Math.sin(worldAng) * (WHEEL_R - 8);
        knifeDrawSingleKnife(ctx, tipX, tipY, worldAng - Math.PI / 2);
    });

    ctx.save();
    ctx.translate(WHEEL_X, WHEEL_Y);
    ctx.rotate(wheelAngle);

    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_R, 0, Math.PI * 2);
    ctx.fillStyle = stageFlashTimer > 0 ? '#f59e0b' : '#78350f';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, WHEEL_R - 9, 0, Math.PI * 2);
    ctx.fillStyle = '#d97706';
    ctx.fill();

    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3;
    [22, 40, 55].forEach(r => {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
    });

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(32, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (flyingKnife) {
        knifeDrawSingleKnife(ctx, flyingKnife.x, flyingKnife.y, 0, flyingKnife.rot);
    } else if (!isGameOver && knivesLeft > 0) {
        knifeDrawSingleKnife(ctx, WHEEL_X, 440, 0);
    }

    woodParticles.forEach(pt => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.alpha);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
        ctx.restore();
    });

    for (let i = 0; i < knivesLeft; i++) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(20, H - 30 - i * 16, 22, 6);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(14, H - 30 - i * 16, 6, 6);
    }
}

function knifeLoop() {
    knifeUpdate();
    knifeDraw();
    knifeAnimId = requestAnimationFrame(knifeLoop);
}
