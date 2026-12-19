/* =========================================================
   ملف js/core.js - المحرك الأساسي والأصوات ومهرجان الشماريخ
========================================================= */

let soundEnabled = true;
let currentActiveGameId = null;
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    document.getElementById('soundToggleBtn').textContent = soundEnabled ? '🔊' : '🔇';
}

function playTone(freq = 440, type = 'sine', duration = 0.15, vol = 0.15) {
    if (!soundEnabled) return;
    initAudio();
    if (!audioCtx) return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function playSoundEffect(effect) {
    if (!soundEnabled) return;
    if (effect === 'click') playTone(520, 'sine', 0.08, 0.1);
    else if (effect === 'success') {
        playTone(523.25, 'triangle', 0.12, 0.18);
        setTimeout(() => playTone(659.25, 'triangle', 0.12, 0.18), 100);
        setTimeout(() => playTone(783.99, 'triangle', 0.22, 0.2), 200);
    } else if (effect === 'error' || effect === 'explosion') {
        playTone(130, 'sawtooth', 0.35, 0.25);
        setTimeout(() => playTone(85, 'square', 0.3, 0.25), 100);
    } else if (effect === 'tick') {
        playTone(880, 'sine', 0.05, 0.08);
    } else if (effect === 'win') {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => setTimeout(() => playTone(n, 'triangle', 0.25, 0.22), i * 130));
    }
}

/* =========================================================
   التنقل بين الشاشات
========================================================= */
function openGame(screenId) {
    playSoundEffect('click');
    stopAllActiveLoops();

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    document.getElementById('homeBtn').classList.remove('hidden');
    document.getElementById('restartGameBtn').classList.remove('hidden');
    currentActiveGameId = screenId;

    if (screenId === 'fruitScreen' && typeof updateFruitBestUI === 'function') updateFruitBestUI();
    if (screenId === 'memoryScreen' && typeof updateMemoryBestUI === 'function') updateMemoryBestUI();
}

function goHome() {
    playSoundEffect('click');
    stopAllActiveLoops();
    stopFireworks();

    const modal = document.getElementById('celebrationModal');
    if (modal) modal.classList.add('hidden');

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('homeScreen').classList.add('active');
    document.getElementById('homeBtn').classList.add('hidden');
    document.getElementById('restartGameBtn').classList.add('hidden');
    currentActiveGameId = null;
}

function restartActiveGame() {
    if (!currentActiveGameId) return;
    playSoundEffect('click');
    stopAllActiveLoops();
    stopFireworks();

    const modal = document.getElementById('celebrationModal');
    if (modal) modal.classList.add('hidden');

    const activeScreen = document.getElementById(currentActiveGameId);
    activeScreen.querySelectorAll('.panel').forEach((panel, idx) => {
        if (idx === 0) panel.classList.remove('hidden');
        else panel.classList.add('hidden');
    });
}


function stopAllActiveLoops() {
    if (typeof hockeyStopLoop === 'function') hockeyStopLoop();
    if (typeof fruitStopLoop === 'function') fruitStopLoop();
    if (typeof bombClearTimer === 'function') bombClearTimer();
}
/* =========================================================
   🎆 مهرجان الاحتفال والشماريخ والألعاب النارية
========================================================= */
let fireworksAnimId = null;
let fwParticles = [];
let fwRockets = [];
let confettiPieces = [];

function triggerCelebration(winnerName, standingsArray = []) {
    playSoundEffect('win');
    const modal = document.getElementById('celebrationModal');
    document.getElementById('podiumWinnerName').textContent = winnerName;

    const listEl = document.getElementById('podiumStandings');
    listEl.innerHTML = '';

    standingsArray.forEach((item, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🎖️';
        const row = document.createElement('div');
        row.className = 'podium-item';
        row.innerHTML = `<span>${medal} ${item.name}</span><span>${item.score} نقطة</span>`;
        listEl.appendChild(row);
    });

    modal.classList.remove('hidden');
    startFireworks();
}

function replayCurrentGame() {
    playSoundEffect('click');
    stopFireworks();
    document.getElementById('celebrationModal').classList.add('hidden');

    if (currentActiveGameId === 'baraScreen') {
        document.getElementById('baraRoundSummary').classList.add('hidden');
        document.getElementById('baraSetup').classList.remove('hidden');
    } else if (currentActiveGameId === 'hockeyScreen') {
        document.getElementById('hockeyPlay').classList.add('hidden');
        document.getElementById('hockeySetup').classList.remove('hidden');
    } else if (currentActiveGameId === 'xoScreen') {
        document.getElementById('xoPlay').classList.add('hidden');
        document.getElementById('xoSetup').classList.remove('hidden');
    } else if (currentActiveGameId === 'snakeScreen') {
        document.getElementById('snakePlay').classList.add('hidden');
        document.getElementById('snakeSetup').classList.remove('hidden');
    } else if (currentActiveGameId === 'fruitScreen') {
        document.getElementById('fruitPlay').classList.add('hidden');
        document.getElementById('fruitSetup').classList.remove('hidden');
    } else if (currentActiveGameId === 'wheelScreen') {
        document.getElementById('wheelPlay').classList.add('hidden');
        document.getElementById('wheelSetup').classList.remove('hidden');
    } else if (currentActiveGameId === 'bombScreen') {
        document.getElementById('bombPlay').classList.add('hidden');
        document.getElementById('bombSetup').classList.remove('hidden');
    } else if (currentActiveGameId === 'memoryScreen') {
        document.getElementById('memoryPlay').classList.add('hidden');
        document.getElementById('memorySetup').classList.remove('hidden');
    } else if (currentActiveGameId === 'busScreen') {
        document.getElementById('busPlay').classList.add('hidden');
        document.getElementById('busSetup').classList.remove('hidden');
    }
}

function closeCelebrationAndHome() {
    goHome();
}

function startFireworks() {
    const canvas = document.getElementById('fireworksCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    fwParticles = [];
    fwRockets = [];
    confettiPieces = [];

    const colors = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#00c7be', '#32ade6', '#af52de', '#ff2d55'];

    for (let i = 0; i < 90; i++) {
        confettiPieces.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            w: Math.random() * 10 + 5,
            h: Math.random() * 6 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            vy: Math.random() * 3 + 2,
            vx: (Math.random() - 0.5) * 2,
            angle: Math.random() * 360
        });
    }

    function launchRocket() {
        fwRockets.push({
            x: Math.random() * (canvas.width * 0.8) + canvas.width * 0.1,
            y: canvas.height,
            targetY: Math.random() * (canvas.height * 0.45) + 60,
            vy: -(Math.random() * 5 + 8),
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }

    function explodeRocket(x, y, color) {
        playTone(180 + Math.random() * 120, 'sawtooth', 0.12, 0.06);
        for (let i = 0; i < 55; i++) {
            const angle = (Math.PI * 2 * i) / 55;
            const speed = Math.random() * 5 + 1.5;
            fwParticles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                color
            });
        }
    }

    let frameCount = 0;
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        frameCount++;

        if (frameCount % 28 === 0) launchRocket();

        for (let i = fwRockets.length - 1; i >= 0; i--) {
            const r = fwRockets[i];
            r.y += r.vy;
            ctx.beginPath();
            ctx.arc(r.x, r.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = r.color;
            ctx.fill();

            if (r.y <= r.targetY) {
                explodeRocket(r.x, r.y, r.color);
                fwRockets.splice(i, 1);
            }
        }

        for (let i = fwParticles.length - 1; i >= 0; i--) {
            const p = fwParticles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.06;
            p.alpha -= 0.016;

            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
            ctx.restore();

            if (p.alpha <= 0) fwParticles.splice(i, 1);
        }

        confettiPieces.forEach(c => {
            c.y += c.vy;
            c.x += c.vx;
            c.angle += 4;
            if (c.y > canvas.height) {
                c.y = -15;
                c.x = Math.random() * canvas.width;
            }
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate((c.angle * Math.PI) / 180);
            ctx.fillStyle = c.color;
            ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            ctx.restore();
        });

        fireworksAnimId = requestAnimationFrame(animate);
    }

    launchRocket();
    animate();
}

function stopFireworks() {
    if (fireworksAnimId) {
        cancelAnimationFrame(fireworksAnimId);
        fireworksAnimId = null;
    }
}
