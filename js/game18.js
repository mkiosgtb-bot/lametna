/* =========================================================
   ملف js/game18.js - لعبة بلياردو 8-Ball أونلاين (2 لاعبين)
   ربط PeerJS بنظام الأكواد + فيزياء تصادم حقيقية + قوانين 8-Ball
========================================================= */



let plPeer = null;
let plIsHost = false;
let plRoomCode = '';
let plMyName = '';
let plOppName = 'المنافس';
let plConn = null;
let plAnimId = null;


const PL_PREFIX = 'LAMETNA_POOL_';
const PL_W = 340;
const PL_H = 560;
const PL_BALL_R = 11;
const PL_POCKET_R = 24;
const PL_CUSHION = 18;
const PL_FRICTION = 0.986;

const PL_POCKETS = new Array(
    { x: 18, y: 18 },
    { x: PL_W - 18, y: 18 },
    { x: 14, y: PL_H / 2 },
    { x: PL_W - 14, y: PL_H / 2 },
    { x: 18, y: PL_H - 18 },
    { x: PL_W - 18, y: PL_H - 18 }
);

let plBalls = new Array();
let plMyTurn = false;
let plBallsMoving = false;
let plAimAngle = -Math.PI / 2;
let plMyGroup = null;
let plOppGroup = null;
let plPocketedThisTurn = new Array();
let plCuePocketed = false;
let plEightPocketed = false;
let plGameOver = false;


function plShowStatus(msg, isError = true) {
    const el = document.getElementById('plStatusMsg');
    if (!el) return;
    el.textContent = msg;
    el.style.borderColor = isError ? '#ef4444' : '#10b981';
    el.style.color = isError ? '#fca5a5' : '#6ee7b7';
    el.classList.remove('hidden');
}

function plGenerateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

function plCleanup() {
    if (plAnimId) {
        cancelAnimationFrame(plAnimId);
        plAnimId = null;
    }
    if (plPeer) {
        try { plPeer.destroy(); } catch (e) {}
        plPeer = null;
    }
    plConn = null;
}

function plCopyCode() {
    if (!plRoomCode) return;
    navigator.clipboard.writeText(plRoomCode).then(() => {
        if (typeof playSoundEffect === 'function') playSoundEffect('click');
        const badge = document.querySelector('#plLobby .qr-code-display small');
        if (badge) {
            badge.textContent = '✅ تم نسخ الكود!';
            setTimeout(() => badge.textContent = '📋 اضغط للنسخ', 2000);
        }
    });
}

// =========================================================
// 1. إنشاء غرفة البلياردو (الهوست)
// =========================================================
function plCreateRoom() {
    const nameInput = document.getElementById('plPlayerName').value.trim();
    if (!nameInput) {
        plShowStatus('⚠️ اكتب اسمك الأول قبل ما تعمل طاولة!');
        return;
    }
    if (typeof Peer === 'undefined') {
        plShowStatus('⚠️ تأكد من اتصالك بالإنترنت لتحميل نظام اللعب الأونلاين.');
        return;
    }

    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    plCleanup();

    plIsHost = true;
    plMyName = nameInput;
    plRoomCode = plGenerateCode();
    plShowStatus('⏳ جاري تجهيز طاولة البلياردو...', false);

    const localPeer = new Peer(PL_PREFIX + plRoomCode, window.PEER_NET_CONFIG);
    plPeer = localPeer;

    localPeer.on('open', () => {
        document.getElementById('plSetup').classList.add('hidden');
        document.getElementById('plLobby').classList.remove('hidden');
        document.getElementById('plRoomCodeText').textContent = plRoomCode;
        document.getElementById('plHostStartBtn').classList.remove('hidden');
        document.getElementById('plGuestWaitMsg').classList.add('hidden');
        plUpdateLobbyUI(false);
    });

    localPeer.on('connection', (conn) => {
        if (plConn) {
            conn.on('open', () => conn.send({ type: 'FULL' }));
            return;
        }
        plConn = conn;
        conn.on('data', (data) => plHandleNetData(data));
        conn.on('close', () => {
            if (!plGameOver) {
                alert('انسحب المنافس من الطاولة!');
                window.location.href = 'online.html';
            }
        });
    });

    localPeer.on('error', (err) => {
        plShowStatus('❌ خطأ في الاتصال: ' + err.type);
    });
}

function plJoinRoom() {
    const nameInput = document.getElementById('plPlayerName').value.trim();
    const codeInput = document.getElementById('plJoinCodeInput').value.trim().toUpperCase();

    if (!nameInput) {
        plShowStatus('⚠️ اكتب اسمك الأول!');
        return;
    }
    if (codeInput.length < 4) {
        plShowStatus('⚠️ اكتب كود الطاولة الصحيح!');
        return;
    }
    if (typeof Peer === 'undefined') {
        plShowStatus('⚠️ تأكد من اتصالك بالإنترنت.');
        return;
    }

    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    plCleanup();

    plIsHost = false;
    plMyName = nameInput;
    plRoomCode = codeInput;
    plShowStatus('⏳ جاري الدخول للطاولة...', false);

    const localPeer = new Peer(window.PEER_NET_CONFIG);
    plPeer = localPeer;

    localPeer.on('open', () => {
        const conn = localPeer.connect(PL_PREFIX + plRoomCode);
        plConn = conn;

        conn.on('open', () => {
            conn.send({ type: 'JOIN', name: plMyName });
        });

        conn.on('data', (data) => plHandleNetData(data));

        conn.on('close', () => {
            if (!plGameOver) {
                alert('انقطع الاتصال بصاحب الطاولة!');
                window.location.href = 'online.html';
            }
        });
    });

    localPeer.on('error', () => {
        plShowStatus('❌ مش لاقيين طاولة بالكود ده! تأكد من الكود.');
    });
}


function plHandleNetData(data) {
    if (data.type === 'FULL') {
        plShowStatus('❌ الطاولة مكتملة (2 لاعبين فقط)!');
        plCleanup();
    } else if (data.type === 'JOIN') {
        plOppName = data.name;
        if (typeof playSoundEffect === 'function') playSoundEffect('success');
        plConn.send({ type: 'WELCOME', hostName: plMyName });
        plUpdateLobbyUI(true);
    } else if (data.type === 'WELCOME') {
        plOppName = data.hostName;
        document.getElementById('plSetup').classList.add('hidden');
        document.getElementById('plLobby').classList.remove('hidden');
        document.getElementById('plRoomCodeText').textContent = plRoomCode;
        document.getElementById('plHostStartBtn').classList.add('hidden');
        document.getElementById('plGuestWaitMsg').classList.remove('hidden');
        plUpdateLobbyUI(true);
    } else if (data.type === 'START_MATCH') {
        plInitMatch(false);
    } else if (data.type === 'AIM_SYNC') {
        plAimAngle = data.angle;
    } else if (data.type === 'SHOT_FIRED') {
        plApplyShot(data.angle, data.power, false);
    } else if (data.type === 'STATE_SYNC') {
        plBalls = data.balls;
        plMyTurn = !data.senderTurn;
        plMyGroup = data.oppGroup;
        plOppGroup = data.senderGroup;
        plUpdateHUD();
    } else if (data.type === 'MATCH_OVER') {
        plEndMatch(data.winnerName, data.loserName);
    }
}

function plUpdateLobbyUI(hasOpponent) {
    const countEl = document.getElementById('plPlayersCount');
    const listEl = document.getElementById('plLobbyPlayersList');
    const startBtn = document.getElementById('plHostStartBtn');

    if (hasOpponent) {
        countEl.textContent = '2';
        listEl.innerHTML = `
            <div class="player-tag" style="border-color: #38bdf8;">🎱 ${plMyName}</div>
            <div class="player-tag" style="border-color: #fb7185;">🎱 ${plOppName}</div>
        `;
        if (plIsHost) {
            startBtn.disabled = false;
            startBtn.textContent = 'ابدأ مباراة البلياردو الآن 🚀';
        }
    } else {
        countEl.textContent = '1';
        listEl.innerHTML = `<div class="player-tag">🎱 ${plMyName} 👑</div>`;
        if (plIsHost) {
            startBtn.disabled = true;
            startBtn.textContent = 'في انتظار دخول المنافس...';
        }
    }
}

function plHostStartGame() {
    if (!plIsHost || !plConn) return;
    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    plConn.send({ type: 'START_MATCH' });
    plInitMatch(true);
}
// =========================================================
// 3. تهيئة الطاولة ورصّ الكور (15 كرة + الكرة البيضاء)
// =========================================================
function plInitMatch(startAsMyTurn) {
    document.getElementById('plLobby').classList.add('hidden');
    document.getElementById('plPlay').classList.remove('hidden');

    plMyTurn = startAsMyTurn;
    plBallsMoving = false;
    plMyGroup = null;
    plOppGroup = null;
    plGameOver = false;

    document.getElementById('plNameP1').textContent = plMyName;
    document.getElementById('plNameP2').textContent = plOppName;

    // رص المثلث
    plBalls = [];
    // 0: الكرة البيضاء
    plBalls.push({ id: 0, x: PL_W / 2, y: PL_H - 130, vx: 0, vy: 0, color: '#ffffff', type: 'cue', pocketed: false });

    const ballColors = [
        '#eab308', '#2563eb', '#dc2626', '#7e22ce', '#ea580c', '#16a34a', '#991b1b',
        '#0f172a',
        '#eab308', '#2563eb', '#dc2626', '#7e22ce', '#ea580c', '#16a34a', '#991b1b'
    ];

        const rackOrder = new Array(1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15);

    let idx = 0;
    const startX = PL_W / 2;
    const startY = 175;
    const spacing = PL_BALL_R * 2 + 1;

    for (let row = 0; row < 5; row++) {
        for (let col = 0; col <= row; col++) {
            const bNum = rackOrder[idx++];
            const bx = startX + (col - row / 2) * spacing;
            const by = startY - row * (spacing * 0.87);
            const bType = bNum === 8 ? 'eight' : (bNum < 8 ? 'solid' : 'stripe');
            plBalls.push({
                id: bNum,
                x: bx,
                y: by,
                vx: 0,
                vy: 0,
                color: ballColors[bNum - 1],
                type: bType,
                pocketed: false
            });
        }
    }

    plUpdateHUD();
    plBindControls();
    plLoop();
}

function plUpdateHUD() {
    const turnBadge = document.getElementById('plTurnBadge');
    const shootBtn = document.getElementById('plShootBtn');
    const statusBanner = document.getElementById('plStatusBanner');

    const groupLabel = (g) => g === 'solid' ? '(سادة 🟡)' : g === 'stripe' ? '(مخطط 🦓)' : '(غير محدد)';
    document.getElementById('plTypeP1').textContent = groupLabel(plMyGroup);
    document.getElementById('plTypeP2').textContent = groupLabel(plOppGroup);

    if (plBallsMoving) {
        turnBadge.textContent = 'الكور تتحرك... ⏳';
        shootBtn.disabled = true;
    } else if (plMyTurn) {
        turnBadge.textContent = 'دورك في اللعب 🎯';
        turnBadge.style.color = '#10b981';
        shootBtn.disabled = false;
        statusBanner.textContent = '🎯 اسحب على الطاولة لتوجيه العصا، ثم اضغط "اضرب"';
    } else {
        turnBadge.textContent = `دور ${plOppName} ⏳`;
        turnBadge.style.color = '#fb7185';
        shootBtn.disabled = true;
        statusBanner.textContent = `👀 انتظر حتى ينتهي ${plOppName} من ضربته...`;
    }
}

function plBindControls() {
    const canvas = document.getElementById('plCanvas');
    if (!canvas) return;

    function updateAim(clientX, clientY) {
        if (!plMyTurn || plBallsMoving || plGameOver) return;
        const cue = plBalls[0];
        if (!cue || cue.pocketed) return;

        const rect = canvas.getBoundingClientRect();
        const mx = (clientX - rect.left) * (PL_W / rect.width);
        const my = (clientY - rect.top) * (PL_H / rect.height);

        plAimAngle = Math.atan2(my - cue.y, mx - cue.x);
        if (plConn && plConn.open) {
            plConn.send({ type: 'AIM_SYNC', angle: plAimAngle });
        }
    }

    canvas.onmousemove = (e) => { if (e.buttons === 1) updateAim(e.clientX, e.clientY); };
    canvas.onmousedown = (e) => updateAim(e.clientX, e.clientY);
    canvas.ontouchstart = (e) => { e.preventDefault(); updateAim(e.touches[0].clientX, e.touches[0].clientY); };
    canvas.ontouchmove = (e) => { e.preventDefault(); updateAim(e.touches[0].clientX, e.touches[0].clientY); };
}

function plExecuteShot() {
    if (!plMyTurn || plBallsMoving || plGameOver) return;
    const power = Number(document.getElementById('plPowerSlider').value) || 14;

    if (plConn && plConn.open) {
        plConn.send({ type: 'SHOT_FIRED', angle: plAimAngle, power: power });
    }
    plApplyShot(plAimAngle, power, true);
}

function plApplyShot(angle, power, isLocalShooter) {
    const cue = plBalls[0];
    if (!cue) return;

    if (typeof playTone === 'function') playTone(180, 'triangle', 0.1, 0.25);

    cue.vx = Math.cos(angle) * power;
    cue.vy = Math.sin(angle) * power;
    plBallsMoving = true;
    plPocketedThisTurn = [];
    plCuePocketed = false;
    plEightPocketed = false;

    plUpdateHUD();
}
// =========================================================
// 4. محرك الفيزياء المحسّن (دخول الكور بسلاسة + تصادم واقعي)
// =========================================================
function plUpdatePhysics() {
    if (!plBallsMoving || plGameOver) return;

    let anyMoving = false;

    for (const b of plBalls) {
        if (b.pocketed) continue;

        b.x += b.vx;
        b.y += b.vy;
        b.vx *= PL_FRICTION;
        b.vy *= PL_FRICTION;

        if (Math.hypot(b.vx, b.vy) < 0.09) {
            b.vx = 0;
            b.vy = 0;
        } else {
            anyMoving = true;
        }

        // 1. فحص السقوط في الجيوب أولاً (قبل ارتداد الحوائط عشان الكورة متتصدش بره الجيب!)
        let fellInPocket = false;
        for (const pk of PL_POCKETS) {
            const distToPocket = Math.hypot(b.x - pk.x, b.y - pk.y);
            if (distToPocket < PL_POCKET_R) {
                b.pocketed = true;
                b.vx = 0;
                b.vy = 0;
                fellInPocket = true;
                if (typeof playSoundEffect === 'function') playSoundEffect('success');

                if (b.type === 'cue') plCuePocketed = true;
                else if (b.type === 'eight') plEightPocketed = true;
                else plPocketedThisTurn.push(b);
                break;
            }
        }
        if (fellInPocket) continue;

        // 2. ارتداد الحوائط فقط إذا كانت الكورة بعيدة عن فتحات الجيوب
        const nearCornerY = (b.y < 38 || b.y > PL_H - 38);
        const nearSidePocketY = Math.abs(b.y - PL_H / 2) < 26;
        const nearCornerX = (b.x < 38 || b.x > PL_W - 38);

        if (!nearCornerY && !nearSidePocketY) {
            if (b.x - PL_BALL_R < PL_CUSHION) { b.x = PL_CUSHION + PL_BALL_R; b.vx *= -0.86; }
            if (b.x + PL_BALL_R > PL_W - PL_CUSHION) { b.x = PL_W - PL_CUSHION - PL_BALL_R; b.vx *= -0.86; }
        }
        if (!nearCornerX) {
            if (b.y - PL_BALL_R < PL_CUSHION) { b.y = PL_CUSHION + PL_BALL_R; b.vy *= -0.86; }
            if (b.y + PL_BALL_R > PL_H - PL_CUSHION) { b.y = PL_H - PL_CUSHION - PL_BALL_R; b.vy *= -0.86; }
        }
    }

    // 3. تصادم الكور ببعضها
    for (let i = 0; i < plBalls.length; i++) {
        for (let j = i + 1; j < plBalls.length; j++) {
            const b1 = plBalls[i];
            const b2 = plBalls[j];
            if (b1.pocketed || b2.pocketed) continue;

            const dx = b2.x - b1.x;
            const dy = b2.y - b1.y;
            const dist = Math.hypot(dx, dy);

            if (dist < PL_BALL_R * 2 && dist > 0) {
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = (PL_BALL_R * 2 - dist) / 2;

                b1.x -= nx * overlap;
                b1.y -= ny * overlap;
                b2.x += nx * overlap;
                b2.y += ny * overlap;

                const dvx = b2.vx - b1.vx;
                const dvy = b2.vy - b1.vy;
                const dot = dvx * nx + dvy * ny;

                if (dot < 0) {
                    const impulse = dot * 0.95;
                    b1.vx += impulse * nx;
                    b1.vy += impulse * ny;
                    b2.vx -= impulse * nx;
                    b2.vy -= impulse * ny;
                    if (typeof playTone === 'function') playTone(620, 'sine', 0.03, 0.08);
                }
            }
        }
    }

    if (!anyMoving) {
        plBallsMoving = false;
        if (plMyTurn) {
            plEvaluateTurnRules();
        }
    }
}

function plEvaluateTurnRules() {
    if (plCuePocketed) {
        const cue = plBalls[0];
        cue.pocketed = false;
        cue.x = PL_W / 2;
        cue.y = PL_H - 130;
    }

      if (plEightPocketed) {
        const myRemaining = plBalls.filter(b => !b.pocketed && b.type === plMyGroup).length;
        const iWon = (plMyGroup !== null && myRemaining === 0 && !plCuePocketed);
        const winner = iWon ? plMyName : plOppName;
        const loser = iWon ? plOppName : plMyName;

        if (plConn && plConn.open) {
            plConn.send({ type: 'MATCH_OVER', winnerName: winner, loserName: loser });
        }
        setTimeout(() => {
            plEndMatch(winner, loser);
        }, 700);
        return;
    }


    if (plMyGroup === null && plPocketedThisTurn.length > 0 && !plCuePocketed) {
        plMyGroup = plPocketedThisTurn[0].type;
        plOppGroup = plMyGroup === 'solid' ? 'stripe' : 'solid';
    }

    const scoredOwnBall = plPocketedThisTurn.some(b => b.type === plMyGroup);
    if (!scoredOwnBall || plCuePocketed) {
        plMyTurn = false;
    }

    plUpdateHUD();

    if (plConn && plConn.open) {
        plConn.send({
            type: 'STATE_SYNC',
            balls: plBalls,
            senderTurn: plMyTurn,
            senderGroup: plMyGroup,
            oppGroup: plOppGroup
        });
    }
}

// =========================================================
// 5. رسم الطاولة والكور وعصا البلياردو
// =========================================================
function plDrawScene() {
    const canvas = document.getElementById('plCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, PL_W, PL_H);

    // 1. قماش الجوخ الأخضر بإضاءة احترافية متدرجة
    const feltGrad = ctx.createRadialGradient(PL_W / 2, PL_H / 2, 30, PL_W / 2, PL_H / 2, PL_H * 0.65);
    feltGrad.addColorStop(0, '#10b981');
    feltGrad.addColorStop(0.55, '#059669');
    feltGrad.addColorStop(1, '#064e3b');
    ctx.fillStyle = feltGrad;
    ctx.fillRect(0, 0, PL_W, PL_H);

    // 2. حواف الباندات (Cushions) بظل واقعي
    ctx.fillStyle = '#047857';
    ctx.fillRect(0, 0, PL_W, PL_CUSHION);
    ctx.fillRect(0, PL_H - PL_CUSHION, PL_W, PL_CUSHION);
    ctx.fillRect(0, 0, PL_CUSHION, PL_H);
    ctx.fillRect(PL_W - PL_CUSHION, 0, PL_CUSHION, PL_H);

    // مسامير التوجيه الذهبية على الحواف
    ctx.fillStyle = '#fbbf24';
    const diamondsY = new Array(PL_H * 0.25, PL_H * 0.75);
    diamondsY.forEach(dy => {
        ctx.beginPath(); ctx.arc(8, dy, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(PL_W - 8, dy, 2.5, 0, Math.PI * 2); ctx.fill();
    });

    // خط البداية ونقطة الرص
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(PL_CUSHION, PL_H - 130);
    ctx.lineTo(PL_W - PL_CUSHION, PL_H - 130);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(PL_W / 2, 175, 3, 0, Math.PI * 2);
    ctx.fill();

    // 3. الجيوب الستة بحلقات معدنية أنيقة
    for (const pk of PL_POCKETS) {
        ctx.beginPath();
        ctx.arc(pk.x, pk.y, PL_POCKET_R + 3, 0, Math.PI * 2);
        ctx.fillStyle = '#78350f';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pk.x, pk.y, PL_POCKET_R - 2, 0, Math.PI * 2);
        ctx.fillStyle = '#090d16';
        ctx.fill();
    }

    // 4. رسم الكور بتأثير ثلاثي الأبعاد (ظل + لمعة إضاءة)
    for (const b of plBalls) {
        if (b.pocketed) continue;

        // ظل الكورة على الطاولة
        ctx.beginPath();
        ctx.arc(b.x + 2.5, b.y + 3, PL_BALL_R, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.fill();

        // جسم الكورة
        ctx.beginPath();
        ctx.arc(b.x, b.y, PL_BALL_R, 0, Math.PI * 2);
        ctx.fillStyle = b.type === 'stripe' ? '#f8fafc' : b.color;
        ctx.fill();

        // الشريط الملون للكور المخططة
        if (b.type === 'stripe') {
            ctx.save();
            ctx.beginPath();
            ctx.arc(b.x, b.y, PL_BALL_R, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = b.color;
            ctx.fillRect(b.x - PL_BALL_R, b.y - 5.5, PL_BALL_R * 2, 11);
            ctx.restore();
        }

        // دائرة الرقم
        if (b.id > 0) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(b.x, b.y, 5.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 8px Cairo';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(b.id, b.x, b.y + 0.5);
        }

        // لمعة إضاءة 3D أعلى يسار الكورة
        const gloss = ctx.createRadialGradient(b.x - 3.5, b.y - 3.5, 0.5, b.x - 3.5, b.y - 3.5, 6);
        gloss.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
        gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = gloss;
        ctx.beginPath();
        ctx.arc(b.x, b.y, PL_BALL_R, 0, Math.PI * 2);
        ctx.fill();
    }

    // 5. خط التصويب الذكي (Ghost Ball) وعصا البلياردو المتحركة مع القوة
    const cue = plBalls[0];
    if (!plBallsMoving && cue && !cue.pocketed && !plGameOver) {
        const dx = Math.cos(plAimAngle);
        const dy = Math.sin(plAimAngle);

        let minDist = 260;
        let hitBall = null;

        for (const target of plBalls) {
            if (target.id === 0 || target.pocketed) continue;
            const toBallX = target.x - cue.x;
            const toBallY = target.y - cue.y;
            const proj = toBallX * dx + toBallY * dy;
            if (proj > 0 && proj < minDist) {
                const perpSq = (toBallX * toBallX + toBallY * toBallY) - (proj * proj);
                const minSep = PL_BALL_R * 2;
                if (perpSq < minSep * minSep) {
                    const hitDist = proj - Math.sqrt(minSep * minSep - perpSq);
                    if (hitDist > 0 && hitDist < minDist) {
                        minDist = hitDist;
                        hitBall = target;
                    }
                }
            }
        }

        const endX = cue.x + dx * minDist;
        const endY = cue.y + dy * minDist;

        // رسم خط النشان
        ctx.save();
        ctx.strokeStyle = plMyTurn ? 'rgba(251, 191, 36, 0.85)' : 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(cue.x, cue.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // رسم دائرة الكورة الشبحية ومؤشر اتجاه الكورة الهدف
        if (hitBall && plMyTurn) {
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(endX, endY, PL_BALL_R, 0, Math.PI * 2);
            ctx.strokeStyle = '#fbbf24';
            ctx.stroke();

            const deflectAngle = Math.atan2(hitBall.y - endY, hitBall.x - endX);
            ctx.beginPath();
            ctx.moveTo(hitBall.x, hitBall.y);
            ctx.lineTo(hitBall.x + Math.cos(deflectAngle) * 45, hitBall.y + Math.sin(deflectAngle) * 45);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }
        ctx.restore();

        // العصا الاحترافية (تنسحب للخلف حسب شريط القوة)
        const powerVal = Number(document.getElementById('plPowerSlider')?.value || 14);
        const pullback = 16 + (powerVal - 3) * 1.4;

        ctx.save();
        ctx.translate(cue.x, cue.y);
        ctx.rotate(plAimAngle + Math.PI);

        // ظل العصا
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fillRect(pullback, 2, 135, 6);

        // خشب العصا المتدرج
        const cueGrad = ctx.createLinearGradient(pullback, 0, pullback + 135, 0);
        cueGrad.addColorStop(0, '#fef3c7');
        cueGrad.addColorStop(0.45, '#d97706');
        cueGrad.addColorStop(0.5, '#1e293b');
        cueGrad.addColorStop(1, '#451a03');
        ctx.fillStyle = cueGrad;
        ctx.fillRect(pullback, -3.5, 135, 7);

        // رأس العصا الأزرق
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(pullback, -3.5, 5, 7);
        ctx.restore();
    }
}


function plLoop() {
    plUpdatePhysics();
    plDrawScene();
    if (!plGameOver) {
        plAnimId = requestAnimationFrame(plLoop);
    }
}

function plEndMatch(winnerName, loserName) {
    if (plGameOver && !plPeer) return;
    plGameOver = true;

    const standings = [
        { name: winnerName + ' 🎱', score: 100 },
        { name: loserName, score: 0 }
    ];

    if (typeof triggerCelebration === 'function') {
        triggerCelebration(winnerName, standings);
    }

    // تأخير قفل الاتصال ثانيتين لضمان وصول النتيجة للمنافس
    setTimeout(() => {
        plCleanup();
    }, 2000);
}

