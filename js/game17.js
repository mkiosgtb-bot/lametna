/* =========================================================
   ملف js/game17.js - لعبة سباق العربيات المباشر (2 لاعبين أونلاين)
   ربط PeerJS بنظام الأكواد + 4 حارات + تيربو وعوائق + متابعة حية
========================================================= */

const PEER_NET_CONFIG = {
    debug: 1,
    config: {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun2.l.google.com:19302' },
            { urls: 'stun:global.stun.twilio.com:3478' }
        ]
    }
};



let crPeer = null;
let crIsHost = false;
let crRoomCode = '';
let crMyName = '';
let crOppName = 'المنافس';
let crConn = null;
let crAnimId = null;
let crSyncInterval = null;

const CR_PREFIX = 'LAMETNA_RACE_';
const CR_FINISH_DISTANCE = 45000; // سباق ملحمي مدته 3 دقايق تقريباً


// حالة السباق
let crRaceActive = false;
let crMyLane = 1;       // من 0 إلى 3 (4 حارات)
let crMyDist = 0;
let crMySpeed = 0;
let crMyTurboTimer = 0;
let crMyStunTimer = 0;

let crOppLane = 2;
let crOppDist = 0;

let crObstacles = [];
let crPickups = [];
let crRoadOffset = 0;
let crFrameCount = 0;
let crWinnerDeclared = false;

function crShowStatus(msg, isError = true) {
    const el = document.getElementById('crStatusMsg');
    if (!el) return;
    el.textContent = msg;
    el.style.borderColor = isError ? '#ef4444' : '#10b981';
    el.style.color = isError ? '#fca5a5' : '#6ee7b7';
    el.classList.remove('hidden');
}

function crGenerateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

function crCleanup() {
    crRaceActive = false;
    if (crAnimId) {
        cancelAnimationFrame(crAnimId);
        crAnimId = null;
    }
    if (crSyncInterval) {
        clearInterval(crSyncInterval);
        crSyncInterval = null;
    }
    if (crPeer) {
        try { crPeer.destroy(); } catch (e) {}
        crPeer = null;
    }
    crConn = null;
}

function crCopyCode() {
    if (!crRoomCode) return;
    navigator.clipboard.writeText(crRoomCode).then(() => {
        if (typeof playSoundEffect === 'function') playSoundEffect('click');
        const badge = document.querySelector('#crLobby .qr-code-display small');
        if (badge) {
            badge.textContent = '✅ تم نسخ الكود!';
            setTimeout(() => badge.textContent = '📋 اضغط للنسخ', 2000);
        }
    });
}

// =========================================================
// 1. إنشاء غرفة السباق (الهوست)
// =========================================================
function crCreateRoom() {
    const nameInput = document.getElementById('crPlayerName').value.trim();
    if (!nameInput) {
        crShowStatus('⚠️ اكتب اسمك الأول قبل إنشاء السباق!');
        return;
    }
    if (typeof Peer === 'undefined') {
        crShowStatus('⚠️ تأكد من اتصالك بالإنترنت لتحميل نظام اللعب الأونلاين.');
        return;
    }

    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    crCleanup();

    crIsHost = true;
    crMyName = nameInput;
    crRoomCode = crGenerateCode();
    crShowStatus('⏳ جاري تجهيز مضمار السباق...', false);

    crPeer = new Peer(QR_PREFIX + qrRoomCode, PEER_NET_CONFIG); // واستبدل QR_PREFIX ببادئة كل لعبة


    crPeer.on('open', () => {
        document.getElementById('crSetup').classList.add('hidden');
        document.getElementById('crLobby').classList.remove('hidden');
        document.getElementById('crRoomCodeText').textContent = crRoomCode;
        document.getElementById('crHostStartBtn').classList.remove('hidden');
        document.getElementById('crGuestWaitMsg').classList.add('hidden');
        crUpdateLobbyUI(false);
    });

    crPeer.on('connection', (conn) => {
        if (crConn) {
            conn.on('open', () => conn.send({ type: 'FULL' }));
            return;
        }
        crConn = conn;
        conn.on('data', (data) => crHandleNetData(data));
        conn.on('close', () => {
            if (!crWinnerDeclared) {
                alert('انسحب المنافس من السباق!');
                window.location.href = 'online.html';
            }
        });
    });

    crPeer.on('error', (err) => {
        crShowStatus('❌ خطأ في الاتصال: ' + err.type);
    });
}

// =========================================================
// 2. الانضمام لسباق بكود (الضيف)
// =========================================================
function crJoinRoom() {
    const nameInput = document.getElementById('crPlayerName').value.trim();
    const codeInput = document.getElementById('crJoinCodeInput').value.trim().toUpperCase();

    if (!nameInput) {
        crShowStatus('⚠️ اكتب اسمك الأول!');
        return;
    }
    if (codeInput.length < 4) {
        crShowStatus('⚠️ اكتب كود السباق الصحيح!');
        return;
    }
    if (typeof Peer === 'undefined') {
        crShowStatus('⚠️ تأكد من اتصالك بالإنترنت.');
        return;
    }

    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    crCleanup();

    crIsHost = false;
    crMyName = nameInput;
    crRoomCode = codeInput;
    crShowStatus('⏳ جاري الدخول لحلبة السباق...', false);

    crPeer = new Peer(PEER_NET_CONFIG);


    crPeer.on('open', () => {
        const conn = qrPeer.connect(QR_PREFIX + qrRoomCode);

        crConn = conn;

        conn.on('open', () => {
            conn.send({ type: 'JOIN', name: crMyName });
        });

        conn.on('data', (data) => crHandleNetData(data));

        conn.on('close', () => {
            if (!crWinnerDeclared) {
                alert('انقطع الاتصال بصاحب الغرفة!');
                window.location.href = 'online.html';
            }
        });
    });

    crPeer.on('error', () => {
        crShowStatus('❌ مش لاقيين سباق بالكود ده! تأكد من الكود.');
    });
}

function crHandleNetData(data) {
    if (data.type === 'FULL') {
        crShowStatus('❌ السباق ده مكتمل (2 لاعبين فقط)!');
        crCleanup();
    } else if (data.type === 'JOIN') {
        crOppName = data.name;
        if (typeof playSoundEffect === 'function') playSoundEffect('success');
        crConn.send({ type: 'WELCOME', hostName: crMyName });
        crUpdateLobbyUI(true);
    } else if (data.type === 'WELCOME') {
        crOppName = data.hostName;
        document.getElementById('crSetup').classList.add('hidden');
        document.getElementById('crLobby').classList.remove('hidden');
        document.getElementById('crRoomCodeText').textContent = crRoomCode;
        document.getElementById('crHostStartBtn').classList.add('hidden');
        document.getElementById('crGuestWaitMsg').classList.remove('hidden');
        crUpdateLobbyUI(true);
    } else if (data.type === 'START_RACE') {
        crBeginCountdownAndRace();
    } else if (data.type === 'POS_SYNC') {
        crOppLane = data.lane;
        crOppDist = data.dist;
    } else if (data.type === 'FINISH_WIN') {
        crFinishRace(data.winnerName, data.winnerDist, data.loserName, data.loserDist);
    }
}

function crUpdateLobbyUI(hasOpponent) {
    const countEl = document.getElementById('crPlayersCount');
    const listEl = document.getElementById('crLobbyPlayersList');
    const startBtn = document.getElementById('crHostStartBtn');

    if (hasOpponent) {
        countEl.textContent = '2';
        listEl.innerHTML = `
            <div class="player-tag" style="border-color: #38bdf8;">🔵 ${crMyName}</div>
            <div class="player-tag" style="border-color: #fb7185;">🔴 ${crOppName}</div>
        `;
        if (crIsHost) {
            startBtn.disabled = false;
            startBtn.textContent = 'اطلق إشارة السباق الآن 🏁';
        }
    } else {
        countEl.textContent = '1';
        listEl.innerHTML = `<div class="player-tag">🔵 ${crMyName} 👑</div>`;
        if (crIsHost) {
            startBtn.disabled = true;
            startBtn.textContent = 'في انتظار دخول المنافس...';
        }
    }
}

function crHostStartRace() {
    if (!crIsHost || !crConn) return;
    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    crConn.send({ type: 'START_RACE' });
    crBeginCountdownAndRace();
}
// =========================================================
// 3. العد التنازلي ومحرك القيادة والسباق المباشر
// =========================================================
function crBeginCountdownAndRace() {
    document.getElementById('crLobby').classList.add('hidden');
    document.getElementById('crPlay').classList.remove('hidden');

    crMyLane = crIsHost ? 1 : 2;
    crOppLane = crIsHost ? 2 : 1;
    crMyDist = 0;
    crOppDist = 0;
    crMySpeed = 0;
    crMyTurboTimer = 0;
    crMyStunTimer = 0;
    crObstacles = [];
    crPickups = [];
    crRoadOffset = 0;
    crFrameCount = 0;
    crWinnerDeclared = false;
    crRaceActive = false;

    crBindKeyboard();
    crUpdateTrackerUI();

    const cdEl = document.getElementById('crCountdownOverlay');
    cdEl.classList.remove('hidden');
    let count = 3;
    cdEl.textContent = count;
    if (typeof playTone === 'function') playTone(440, 'sine', 0.15, 0.2);

    const cdTimer = setInterval(() => {
        count--;
        if (count > 0) {
            cdEl.textContent = count;
            if (typeof playTone === 'function') playTone(440, 'sine', 0.15, 0.2);
        } else if (count === 0) {
            cdEl.textContent = 'انطلق! 🚀';
            if (typeof playTone === 'function') playTone(880, 'triangle', 0.3, 0.25);
            crRaceActive = true;
            crMySpeed = 7.5;
            crStartSyncLoop();
        } else {
            clearInterval(cdTimer);
            cdEl.classList.add('hidden');
        }
    }, 850);

    crRaceLoop();
}

function crBindKeyboard() {
    window.onkeydown = (e) => {
        const screen = document.getElementById('carRaceScreen');
        if (!screen || !screen.classList.contains('active')) return;
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') crMoveLane(-1);
        if (e.code === 'ArrowRight' || e.code === 'KeyD') crMoveLane(1);
    };
}

function crMoveLane(dir) {
    if (!crRaceActive || crWinnerDeclared) return;
    const nextLane = crMyLane + dir;
    if (nextLane >= 0 && nextLane <= 3) {
        crMyLane = nextLane;
        if (typeof playTone === 'function') playTone(520, 'sine', 0.05, 0.1);
    }
}

function crStartSyncLoop() {
    if (crSyncInterval) clearInterval(crSyncInterval);
    crSyncInterval = setInterval(() => {
        if (crConn && crConn.open && crRaceActive) {
            crConn.send({ type: 'POS_SYNC', lane: crMyLane, dist: crMyDist });
        }
    }, 60);
}

function crUpdateTrackerUI() {
    const myPct = Math.min(100, Math.floor((crMyDist / CR_FINISH_DISTANCE) * 100));
    const oppPct = Math.min(100, Math.floor((crOppDist / CR_FINISH_DISTANCE) * 100));

    document.getElementById('crLabelMe').textContent = `🔵 ${crMyName}: ${myPct}%`;
    document.getElementById('crLabelOpp').textContent = `🔴 ${crOppName}: ${oppPct}%`;
    document.getElementById('crMarkerMe').style.left = `${myPct}%`;
    document.getElementById('crMarkerOpp').style.left = `${oppPct}%`;
}

function crUpdatePhysics() {
    if (!crRaceActive || crWinnerDeclared) return;
    crFrameCount++;

    const raceProgress = Math.min(1, crMyDist / CR_FINISH_DISTANCE);

    // 3 مراحل سرعة خلال الـ 3 دقايق
    let targetSpeed = 8.2 + (raceProgress * 4.5);
    if (crMyStunTimer > 0) {
        crMyStunTimer--;
        targetSpeed = 3.2;
    } else if (crMyTurboTimer > 0) {
        crMyTurboTimer--;
        targetSpeed = 14.5 + (raceProgress * 4.0);
    }

    crMySpeed += (targetSpeed - crMySpeed) * 0.1;
    crMyDist += crMySpeed * 0.45;
    crRoadOffset = (crRoadOffset + crMySpeed) % 40;

    // زيادة كثافة العربيات تدريجياً مع الوقت
    const spawnRate = raceProgress > 0.66 ? 24 : (raceProgress > 0.33 ? 30 : 36);
    if (crFrameCount % spawnRate === 0) {
        const lane = Math.floor(Math.random() * 4);
        const colors = ['#f59e0b', '#10b981', '#a855f7', '#e2e8f0'];
        crObstacles.push({
            lane: lane,
            y: -70,
            speed: crMySpeed * 0.55,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }

    // علامات التيربو (⚡) مستمرة طوال الـ 3 دقايق
    if (crFrameCount % 75 === 0) {
        const lane = Math.floor(Math.random() * 4);
        crPickups.push({ lane: lane, y: -50 });
    }

    const myCarY = 415;

    // تحديث العوائق وفحص التصادم
    for (let i = crObstacles.length - 1; i >= 0; i--) {
        const obs = crObstacles[i];
        obs.y += (crMySpeed - 2.5);

        if (obs.lane === crMyLane && Math.abs(obs.y - myCarY) < 52) {
            crObstacles.splice(i, 1);
            crMyStunTimer = 45;
            crMyTurboTimer = 0;
            if (typeof playSoundEffect === 'function') playSoundEffect('error');
            continue;
        }
        if (obs.y > 580) crObstacles.splice(i, 1);
    }

    // تحديث التيربو وفحص التقاطه
    for (let i = crPickups.length - 1; i >= 0; i--) {
        const pk = crPickups[i];
        pk.y += crMySpeed;

        if (pk.lane === crMyLane && Math.abs(pk.y - myCarY) < 48) {
            crPickups.splice(i, 1);
            crMyTurboTimer = 85;
            crMyStunTimer = 0;
            if (typeof playSoundEffect === 'function') playSoundEffect('success');
            continue;
        }
        if (pk.y > 580) crPickups.splice(i, 1);
    }

    crUpdateTrackerUI();

    // فحص الوصول لخط النهاية
    if (crMyDist >= CR_FINISH_DISTANCE && !crWinnerDeclared) {
        crWinnerDeclared = true;
        crRaceActive = false;
        if (crConn && crConn.open) {
            crConn.send({
                type: 'FINISH_WIN',
                winnerName: crMyName,
                winnerDist: Math.floor(crMyDist),
                loserName: crOppName,
                loserDist: Math.floor(crOppDist)
            });
        }
        crFinishRace(crMyName, Math.floor(crMyDist), crOppName, Math.floor(crOppDist));
    }
}

function crDrawCar(ctx, x, y, mainColor, isGhost = false, hasTurbo = false) {
    ctx.save();
    if (isGhost) ctx.globalAlpha = 0.55;

    // نار التيربو خلف العربية
    if (hasTurbo) {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(x - 10, y + 32);
        ctx.lineTo(x, y + 52 + Math.random() * 12);
        ctx.lineTo(x + 10, y + 32);
        ctx.closePath();
        ctx.fill();
    }

    // جسم العربية
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.roundRect(x - 20, y - 32, 40, 64, 10);
    ctx.fill();

    // زجاج العربية الأمامي والخلفي
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 15, y - 16, 30, 14);
    ctx.fillRect(x - 14, y + 12, 28, 10);

    // كشافات أمامية
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x - 16, y - 33, 8, 4);
    ctx.fillRect(x + 8, y - 33, 8, 4);

    ctx.restore();
}

function crDrawScene() {
    const canvas = document.getElementById('crCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const laneW = W / 4;

    ctx.clearRect(0, 0, W, H);

    // أرضية الأسفلت
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, W, H);

    // خطوط الحارات المتقطعة المتحركة
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 3;
    ctx.setLineDash([22, 18]);
    ctx.lineDashOffset = -crRoadOffset;

    for (let l = 1; l < 4; l++) {
        ctx.beginPath();
        ctx.moveTo(l * laneW, 0);
        ctx.lineTo(l * laneW, H);
        ctx.stroke();
    }
    ctx.setLineDash([]);

    // رسم خط النهاية لو قربنا منه
    const distToFinish = CR_FINISH_DISTANCE - crMyDist;
    if (distToFinish < 220) {
        const finishY = 415 - (distToFinish * 2.2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, finishY, W, 16);
        ctx.fillStyle = '#000000';
        for (let bx = 0; bx < W; bx += 20) {
            ctx.fillRect(bx, finishY, 10, 8);
            ctx.fillRect(bx + 10, finishY + 8, 10, 8);
        }
    }

    // رسم التيربو (⚡)
    ctx.font = '28px Cairo';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    crPickups.forEach(pk => {
        const cx = pk.lane * laneW + laneW / 2;
        ctx.fillText('⚡', cx, pk.y);
    });

    // رسم عربيات العوائق
    crObstacles.forEach(obs => {
        const cx = obs.lane * laneW + laneW / 2;
        crDrawCar(ctx, cx, obs.y, obs.color, false, false);
    });

    // رسم عربية المنافس (تظهر نسبياً حسب فرق المسافة بينكما)
    const diffDist = crOppDist - crMyDist;
    const oppScreenY = 415 - (diffDist * 2.2);
    if (oppScreenY > -80 && oppScreenY < H + 80) {
        const oppX = crOppLane * laneW + laneW / 2;
        crDrawCar(ctx, oppX, oppScreenY, '#fb7185', true, false);
    }

    // رسم عربيتك أنت (أزرق نيون)
    const myX = crMyLane * laneW + laneW / 2;
    const blink = crMyStunTimer > 0 && Math.floor(crMyStunTimer / 4) % 2 === 0;
    if (!blink) {
        crDrawCar(ctx, myX, 415, '#38bdf8', false, crMyTurboTimer > 0);
    }
}

function crRaceLoop() {
    crUpdatePhysics();
    crDrawScene();
    if (!crWinnerDeclared) {
        crAnimId = requestAnimationFrame(crRaceLoop);
    }
}

function crFinishRace(winnerName, winnerDist, loserName, loserDist) {
    if (crWinnerDeclared && !crRaceActive && !crPeer) return;
    crWinnerDeclared = true;
    crRaceActive = false;

    const standings = [
        { name: winnerName + ' 🏁', score: winnerDist },
        { name: loserName, score: loserDist }
    ];

    if (typeof triggerCelebration === 'function') {
        triggerCelebration(winnerName, standings);
    }

    // تأخير قفل الاتصال ثانيتين لضمان ظهور الشاشة عند المنافس وعدم ظهور رسالة انقطاع الاتصال
    setTimeout(() => {
        crCleanup();
    }, 2000);
}

