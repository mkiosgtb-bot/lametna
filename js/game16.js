/* =========================================================
   ملف js/game16.js - لعبة سباق الأسئلة والسرعة (أونلاين + AI)
   توليد الأسئلة بالذكاء الاصطناعي + ربط PeerJS + 20 سؤال * 20 ثواني
============================================================================= */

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



let qrPeer = null;
let qrIsHost = false;
let qrRoomCode = '';
let qrMyId = '';
let qrMyName = '';
let qrConnections = [];
let qrHostConn = null;

let qrPlayers = {};
let qrQuestionsList = [];
let qrCurrentIdx = 0;
let qrTimerInterval = null;
let qrQuestionStartTime = 0;
let qrHasAnswered = false;
let qrGameStarted = false;
let qrGameFinished = false;

const QR_TOTAL_QUESTIONS = 20;
const QR_QUESTION_SECONDS = 20;
const QR_PREFIX = 'LAMETNA_QR_';


const QR_HISTORY_KEY = 'lametna_qr_used_questions';

function qrGetUsedHistory() {
    try {
        return JSON.parse(localStorage.getItem(QR_HISTORY_KEY) || '[]');
    } catch (e) {
        return [];
    }
}

function qrSaveToUsedHistory(newQuestionsArray) {
    let history = qrGetUsedHistory();
    newQuestionsArray.forEach(item => {
        const cleanQ = item.q.trim();
        if (!history.includes(cleanQ)) {
            history.push(cleanQ);
        }
    });
    // الاحتفاظ بآخر 300 سؤال لمنع امتلاء الذاكرة
    if (history.length > 300) {
        history = history.slice(history.length - 300);
    }
    localStorage.setItem(QR_HISTORY_KEY, JSON.stringify(history));
}


function qrShowStatus(msg, isError = true) {
    const el = document.getElementById('qrStatusMsg');
    if (!el) return;
    el.textContent = msg;
    el.style.borderColor = isError ? '#ef4444' : '#10b981';
    el.style.color = isError ? '#fca5a5' : '#6ee7b7';
    el.classList.remove('hidden');
}

function qrGenerateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

function qrCleanup() {
    if (qrTimerInterval) {
        clearInterval(qrTimerInterval);
        qrTimerInterval = null;
    }
    if (qrPeer) {
        try { qrPeer.destroy(); } catch (e) {}
        qrPeer = null;
    }
    qrConnections = [];
    qrHostConn = null;
    qrPlayers = {};
    qrGameStarted = false;
}

function qrCopyCode() {
    if (!qrRoomCode) return;
    navigator.clipboard.writeText(qrRoomCode).then(() => {
        if (typeof playSoundEffect === 'function') playSoundEffect('click');
        const badge = document.querySelector('.qr-code-display small');
        if (badge) {
            badge.textContent = '✅ تم نسخ الكود!';
            setTimeout(() => badge.textContent = '📋 اضغط للنسخ', 2000);
        }
    });
}
// =========================================================
// 1. إنشاء غرفة (الهوست)
// =========================================================
function qrCreateRoom() {
    const nameInput = document.getElementById('qrPlayerName').value.trim();
    if (!nameInput) {
        qrShowStatus('⚠️ اكتب اسمك الأول قبل ما تعمل غرفة!');
        return;
    }
    if (typeof Peer === 'undefined') {
        qrShowStatus('⚠️ تأكد من اتصالك بالإنترنت لتحميل نظام اللعب الأونلاين.');
        return;
    }

    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    qrCleanup();

    qrIsHost = true;
    qrMyName = nameInput;
    qrRoomCode = qrGenerateCode();
    qrShowStatus('⏳ جاري إنشاء الغرفة وتوليد الكود...', false);

    qrPeer = new Peer(QR_PREFIX + qrRoomCode, PEER_NET_CONFIG); // واستبدل QR_PREFIX ببادئة كل لعبة


    qrPeer.on('open', (id) => {
        qrMyId = id;
        qrPlayers[qrMyId] = { id: qrMyId, name: qrMyName + ' 👑', score: 0, answeredCurrent: false };

        document.getElementById('qrSetup').classList.add('hidden');
        document.getElementById('qrLobby').classList.remove('hidden');
        document.getElementById('qrRoomCodeText').textContent = qrRoomCode;
        document.getElementById('qrHostStartBtn').classList.remove('hidden');
        const topicBox = document.getElementById('qrTopicBox');
        if (topicBox) topicBox.classList.remove('hidden');
        document.getElementById('qrGuestWaitMsg').classList.add('hidden');

        qrUpdateLobbyUI();
    });

    qrPeer.on('connection', (conn) => {
        conn.on('data', (data) => qrHostHandleData(conn, data));
        conn.on('close', () => {
            qrConnections = qrConnections.filter(c => c.peer !== conn.peer);
            delete qrPlayers[conn.peer];
            qrBroadcastState();
            qrUpdateLobbyUI();
        });
    });

    qrPeer.on('error', (err) => {
        qrShowStatus('❌ حصل خطأ في الاتصال: ' + err.type);
    });
}
// =========================================================
// 2. الانضمام لغرفة بكود (الضيف)
// =========================================================
function qrJoinRoom() {
    const nameInput = document.getElementById('qrPlayerName').value.trim();
    const codeInput = document.getElementById('qrJoinCodeInput').value.trim().toUpperCase();

    if (!nameInput) {
        qrShowStatus('⚠️ اكتب اسمك الأول!');
        return;
    }
    if (codeInput.length < 4) {
        qrShowStatus('⚠️ اكتب كود الغرفة الصحيح (5 حروف/أرقام)!');
        return;
    }
    if (typeof Peer === 'undefined') {
        qrShowStatus('⚠️ تأكد من اتصالك بالإنترنت للعب أونلاين.');
        return;
    }

    if (typeof playSoundEffect === 'function') playSoundEffect('click');
    qrCleanup();

    qrIsHost = false;
    qrMyName = nameInput;
    qrRoomCode = codeInput;
    qrShowStatus('⏳ جاري الاتصال بالغرفة...', false);

    qrPeer = new Peer(PEER_NET_CONFIG);



    qrPeer.on('open', (id) => {
        qrMyId = id;
        const conn = qrPeer.connect(QR_PREFIX + qrRoomCode);

        qrHostConn = conn;

                conn.on('open', () => {
            conn.send({ type: 'JOIN', name: qrMyName, guestId: qrMyId });
        });


        conn.on('data', (data) => qrGuestHandleData(data));

               conn.on('close', () => {
            if (!qrGameFinished) {
                alert('انقطع الاتصال بصاحب الغرفة!');
                window.location.href = 'online.html';
            }
        });

    });

    qrPeer.on('error', () => {
        qrShowStatus('❌ مش لاقيين غرفة بالكود ده! تأكد من الكود أو إن صاحب الغرفة فاتحها.');
    });
}

// =========================================================
// 3. تبادل البيانات بين الهوست والضيوف
// =========================================================
function qrHostHandleData(conn, data) {
    if (data.type === 'JOIN') {
        if (qrGameStarted) {
            conn.send({ type: 'REJECTED', reason: 'اللعبة بدأت بالفعل!' });
            return;
        }
        const pId = data.guestId || conn.peer;
        qrConnections.push(conn);
        qrPlayers[pId] = { id: pId, name: data.name, score: 0, answeredCurrent: false };
        if (typeof playSoundEffect === 'function') playSoundEffect('success');
        qrBroadcastState();
        qrUpdateLobbyUI();
    } else if (data.type === 'GUEST_CHOICE') {
        const pId = data.guestId || conn.peer;
        const player = qrPlayers[pId];
        if (!player || player.answeredCurrent) return;

        const correctText = qrQuestionsList[qrCurrentIdx].correctText;
        const isCorrect = (data.chosenText === correctText);
        const earned = isCorrect ? (100 + Math.round(data.remaining * 5)) : 0;

        player.answeredCurrent = true;
        player.score += earned;

        conn.send({ type: 'CHOICE_RESULT', isCorrect, earned, chosenText: data.chosenText, newTotalScore: player.score });
        qrBroadcastScoreboard();

        const allAnswered = Object.values(qrPlayers).every(p => p.answeredCurrent);
        if (allAnswered) {
            qrHostFinishCurrentQuestion();
        }
    }
}


function qrGuestHandleData(data) {
    if (data.type === 'REJECTED') {
        qrShowStatus('❌ ' + data.reason);
        qrCleanup();
    } else if (data.type === 'LOBBY_UPDATE') {
        qrPlayers = data.players;
        document.getElementById('qrSetup').classList.add('hidden');
        document.getElementById('qrLobby').classList.remove('hidden');
        document.getElementById('qrRoomCodeText').textContent = qrRoomCode;
        document.getElementById('qrHostStartBtn').classList.add('hidden');
        document.getElementById('qrGuestWaitMsg').classList.remove('hidden');
        qrUpdateLobbyUI();
    } else if (data.type === 'AI_GENERATING') {
        const waitMsg = document.getElementById('qrGuestWaitMsg');
        if (waitMsg) waitMsg.textContent = '🤖 الذكاء الاصطناعي يجهز 20 سؤال جديد الآن... استعدوا!';
    } else if (data.type === 'NEW_QUESTION') {
        qrPlayers = data.players;
        qrRenderQuestionScreen(data.qIndex, data.questionObj);
    } else if (data.type === 'CHOICE_RESULT') {
        const btns = Array.from(document.querySelectorAll('.qr-opt-btn'));
        const chosenBtn = btns.find(b => b.textContent === data.chosenText);
        if (qrPlayers[qrMyId]) {
            qrPlayers[qrMyId].score = data.newTotalScore;
        }
        qrShowPersonalFeedback(data.isCorrect, data.earned, chosenBtn);
        document.getElementById('qrMyScore').textContent = data.newTotalScore;
    }

    else if (data.type === 'SCORE_UPDATE') {
        qrPlayers = data.players;
        qrRenderLiveScoreboard();
    } else if (data.type === 'REVEAL_ANSWER') {
        qrPlayers = data.players;
        qrRevealCorrectOption(data.correctText);
    } else if (data.type === 'GAME_OVER') {
        qrGameFinished = true;
        const finalStandings = data.standings || [];
        if (typeof triggerCelebration === 'function' && finalStandings.length > 0) {
            triggerCelebration(finalStandings[0].name, finalStandings);
        }
        setTimeout(() => qrCleanup(), 2000);
    }
}


function qrBroadcast(payload) {
    qrConnections.forEach(c => {
        if (c.open) c.send(payload);
    });
}

function qrBroadcastState() {
    qrBroadcast({ type: 'LOBBY_UPDATE', players: qrPlayers });
}

function qrBroadcastScoreboard() {
    qrRenderLiveScoreboard();
    qrBroadcast({ type: 'SCORE_UPDATE', players: qrPlayers });
}

function qrUpdateLobbyUI() {
    const list = Object.values(qrPlayers);
    document.getElementById('qrPlayersCount').textContent = list.length;
    document.getElementById('qrLobbyPlayersList').innerHTML = list.map(p =>
        `<div class="player-tag">${p.name}</div>`
    ).join('');

    if (qrIsHost) {
        const startBtn = document.getElementById('qrHostStartBtn');
        if (list.length >= 2) {
            startBtn.disabled = false;
            startBtn.textContent = `🤖 ابدأ السباق بالذكاء الاصطناعي (${list.length} لاعبين) 🚀`;
        } else {
            startBtn.disabled = true;
            startBtn.textContent = 'في انتظار لاعب آخر على الأقل...';
        }
    }
}
// =========================================================
// 4. توليد 20 سؤال بالذكاء الاصطناعي مع نظام حماية من التأخير
// =========================================================
async function qrFetchSingleBatch(topic, count, apiKey, batchSeed, forbiddenListText) {
    const promptText = `ألف ${count} أسئلة مسابقات جديدة ومبتكرة وغير تقليدية باللغة العربية في مجال (${topic}). لكل سؤال 4 اختيارات وإجابة واحدة صحيحة. ممنوع تماماً تكرار أو تشابه أي سؤال من هذه القائمة: [${forbiddenListText}]. أرجع النتيجة بصيغة JSON Array فقط بدون أي كلام إضافي بهذا الشكل: [{"q":"نص السؤال","options":["اختيار1","اختيار2","اختيار3","اختيار4"],"answer":0}] حيث answer رقم الاختيار الصحيح (0 أو 1 أو 2 أو 3). رقم عشوائي: ${batchSeed}`;

     const response = await fetch("https://gen.pollinations.ai/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: "openai",
            messages: [
                { role: "system", content: "أنت صانع أسئلة مسابقات عربي محترف. تبتكر أسئلة جديدة كلياً وتلتزم بإرجاع JSON Array فقط." },
                { role: "user", content: promptText }
            ],
            temperature: 1.0,
            seed: batchSeed
        })
    });

    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    const rawContent = data.choices[0].message.content || "";

    const jsonMatch = rawContent.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error("No JSON array found");

    const parsed = JSON.parse(jsonMatch[0]);
    if (!Array.isArray(parsed)) throw new Error("Not an array");

    return parsed.map(item => {
        const opts = Array.isArray(item.options) && item.options.length === 4 ? item.options : ["نعم", "لا", "ربما", "غير ذلك"];
        const ansIdx = (typeof item.answer === 'number' && item.answer >= 0 && item.answer < 4) ? item.answer : 0;
        const correctText = opts[ansIdx];
        const shuffledOpts = [...opts].sort(() => Math.random() - 0.5);
        return {
            q: item.q.trim(),
            options: shuffledOpts,
            correctText: correctText
        };
    });
}

async function qrFetchAIQuestions(topic) {
   const apiKey = "sk_5hGaXvkkhEeqG3QHqsU8uPyvy6sVM9oe";
    const usedHistory = qrGetUsedHistory();
    // نأخذ آخر 25 سؤالاً من السجل لإبلاغ الذكاء الاصطناعي بتجنبها
    const forbiddenSample = usedHistory.slice(-25).join(" | ");

    const seed1 = Math.floor(Math.random() * 999999);
    const seed2 = seed1 + 888;

    try {
        const results = await Promise.all([
            qrFetchSingleBatch(topic, 12, apiKey, seed1, forbiddenSample),
            qrFetchSingleBatch(topic + " - معلومات نادرة ومشوقة", 12, apiKey, seed2, forbiddenSample)
        ]);

        const combined = results[0].concat(results[1]);
        // تصفية أي سؤال سبق لعبه أو تكرر بين المجموعتين
        const uniqueQuestions = [];
        const seenInThisBatch = new Set();

        for (const item of combined) {
            if (!usedHistory.includes(item.q) && !seenInThisBatch.has(item.q)) {
                seenInThisBatch.add(item.q);
                uniqueQuestions.push(item);
            }
        }

        if (uniqueQuestions.length < 10) throw new Error("Insufficient unique AI questions");
        return uniqueQuestions.slice(0, QR_TOTAL_QUESTIONS);
    } catch (err) {
        console.warn("AI fallback triggered:", err);
        return null;
    }
}

async function qrHostStartGame() {
    if (!qrIsHost || Object.keys(qrPlayers).length < 2) return;
    if (typeof playSoundEffect === 'function') playSoundEffect('click');

    const startBtn = document.getElementById('qrHostStartBtn');
    startBtn.disabled = true;
    startBtn.textContent = '🤖 الذكاء الاصطناعي يؤلف 20 سؤال جديد حصرياً... ⏳';

    qrBroadcast({ type: 'AI_GENERATING' });

    const topicEl = document.getElementById('qrAiTopic');
    const selectedTopic = topicEl ? topicEl.value : 'معلومات عامة متنوعة وممتعة';

    let generated = await qrFetchAIQuestions(selectedTopic);

    // في حالة استخدام البنك الاحتياطي، نستبعد أيضاً كل الأسئلة التي تم لعبها سابقاً
    if (!generated || generated.length < QR_TOTAL_QUESTIONS) {
        const usedHistory = qrGetUsedHistory();
        const rawPool = (typeof MIL_QUESTIONS !== 'undefined' && MIL_QUESTIONS.length >= 20)
            ? [...MIL_QUESTIONS]
            : [];

        let unusedPool = rawPool.filter(item => !usedHistory.includes(item.q.trim()));
        // إذا انتهت كل أسئلة البنك الاحتياطي، نصفر السجل ونبدأ دورة جديدة
        if (unusedPool.length < QR_TOTAL_QUESTIONS) {
            localStorage.removeItem(QR_HISTORY_KEY);
            unusedPool = rawPool;
        }

        generated = unusedPool.sort(() => Math.random() - 0.5).slice(0, QR_TOTAL_QUESTIONS).map(item => {
            const correctText = item.options[item.answer];
            const shuffledOpts = [...item.options].sort(() => Math.random() - 0.5);
            return {
                q: item.q.trim(),
                options: shuffledOpts,
                correctText: correctText
            };
        });
    }

    // حفظ الـ 20 سؤال الجديدة في سجل الأسئلة المستخدمة لمنع تكرارها مستقبلاً
    qrSaveToUsedHistory(generated);

    qrQuestionsList = generated;
    qrGameStarted = true;
    qrGameFinished = false;
    qrCurrentIdx = 0;

    qrHostSendNextQuestion();
}

function qrHostSendNextQuestion() {
    if (qrCurrentIdx >= qrQuestionsList.length) {
        qrGameFinished = true;

        const finalStandings = Object.values(qrPlayers)
            .sort((a, b) => b.score - a.score)
            .map(p => ({ name: p.name, score: p.score }));

        // إرسال الترتيب الفعلي لكل الموبايلات أولاً
        qrBroadcast({ type: 'GAME_OVER', standings: finalStandings });

        // عرض الشماريخ والترتيب الفعلي عند الهوست
        if (typeof triggerCelebration === 'function' && finalStandings.length > 0) {
            triggerCelebration(finalStandings[0].name, finalStandings);
        }

        // تأخير قفل الاتصال ثانيتين لضمان وصول الرسالة للموبايلات
        setTimeout(() => {
            qrCleanup();
        }, 2000);
        return;
    }

    Object.values(qrPlayers).forEach(p => p.answeredCurrent = false);
    const qObj = qrQuestionsList[qrCurrentIdx];

    const safeQuestion = { q: qObj.q, options: qObj.options };
    qrBroadcast({
        type: 'NEW_QUESTION',
        qIndex: qrCurrentIdx,
        questionObj: safeQuestion,
        players: qrPlayers
    });

    qrRenderQuestionScreen(qrCurrentIdx, safeQuestion);
}



function qrRenderQuestionScreen(qIndex, qObj) {
    if (qrTimerInterval) clearInterval(qrTimerInterval);

    document.getElementById('qrLobby').classList.add('hidden');
    document.getElementById('qrPlay').classList.remove('hidden');
    document.getElementById('qrRoundFeedback').classList.add('hidden');

    qrCurrentIdx = qIndex;
    qrHasAnswered = false;
    qrQuestionStartTime = performance.now();

    document.getElementById('qrQNum').textContent = qIndex + 1;
    document.getElementById('qrMyScore').textContent = qrPlayers[qrMyId]?.score || 0;
    document.getElementById('qrQuestionText').textContent = qObj.q;

    const grid = document.getElementById('qrOptionsGrid');
    grid.innerHTML = '';

    qObj.options.forEach(optText => {
        const btn = document.createElement('button');
        btn.className = 'qr-opt-btn';
        btn.textContent = optText;
        btn.onclick = () => qrSubmitAnswer(optText, btn);
        grid.appendChild(btn);
    });

    qrRenderLiveScoreboard();

    const timerText = document.getElementById('qrTimerText');
    const progBar = document.getElementById('qrProgressBar');
    progBar.style.width = '100%';
    progBar.style.background = '#10b981';

    qrTimerInterval = setInterval(() => {
        const elapsed = (performance.now() - qrQuestionStartTime) / 1000;
        const remaining = Math.max(0, QR_QUESTION_SECONDS - elapsed);

        timerText.textContent = remaining.toFixed(1);
        const pct = (remaining / QR_QUESTION_SECONDS) * 100;
        progBar.style.width = pct + '%';

        if (remaining <= 3) {
            progBar.style.background = '#ef4444';
        } else if (remaining <= 6) {
            progBar.style.background = '#f59e0b';
        }

        if (remaining <= 0) {
            clearInterval(qrTimerInterval);
            qrTimerInterval = null;
            if (qrIsHost) {
                qrHostFinishCurrentQuestion();
            }
        }
    }, 100);
}

function qrSubmitAnswer(chosenText, clickedBtn) {
    if (qrHasAnswered) return;
    qrHasAnswered = true;

    const elapsed = (performance.now() - qrQuestionStartTime) / 1000;
    const remaining = Math.max(0, QR_QUESTION_SECONDS - elapsed);

    document.querySelectorAll('.qr-opt-btn').forEach(b => b.disabled = true);

    if (qrIsHost) {
        const correctText = qrQuestionsList[qrCurrentIdx].correctText;
        const isCorrect = (chosenText === correctText);
        const earned = isCorrect ? (100 + Math.round(remaining * 10)) : 0;

        qrPlayers[qrMyId].answeredCurrent = true;
        qrPlayers[qrMyId].score += earned;

        qrShowPersonalFeedback(isCorrect, earned, clickedBtn);
        qrBroadcastScoreboard();

        const allAnswered = Object.values(qrPlayers).every(p => p.answeredCurrent);
        if (allAnswered) {
            qrHostFinishCurrentQuestion();
        }
    } else {
              qrHostConn.send({
            type: 'GUEST_CHOICE',
            guestId: qrMyId,
            chosenText: chosenText,
            remaining: remaining
        });

        clickedBtn.style.borderColor = '#f59e0b';
        clickedBtn.style.background = 'rgba(245, 158, 11, 0.25)';
        const fb = document.getElementById('qrRoundFeedback');
        fb.textContent = '⏳ تم تسجيل إجابتك.. في انتظار باقي اللاعبين!';
        fb.style.borderColor = '#f59e0b';
        fb.style.color = '#fbbf24';
        fb.classList.remove('hidden');
    }
}

function qrShowPersonalFeedback(isCorrect, earned, btn) {
    const fb = document.getElementById('qrRoundFeedback');
    if (isCorrect) {
        if (btn) btn.classList.add('correct-ans');
        if (typeof playSoundEffect === 'function') playSoundEffect('success');
        fb.textContent = `⚡ إجابة صحيحة وسريعة! كسبت +${earned} نقطة`;
        fb.style.borderColor = '#10b981';
        fb.style.color = '#6ee7b7';
    } else {
        if (btn) btn.classList.add('wrong-ans');
        if (typeof playSoundEffect === 'function') playSoundEffect('error');
        fb.textContent = '❌ إجابة خاطئة! (0 نقطة)';
        fb.style.borderColor = '#ef4444';
        fb.style.color = '#fca5a5';
    }
    document.getElementById('qrMyScore').textContent = qrPlayers[qrMyId]?.score || 0;
    fb.classList.remove('hidden');
}

function qrHostFinishCurrentQuestion() {
    if (qrTimerInterval) {
        clearInterval(qrTimerInterval);
        qrTimerInterval = null;
    }
    const correctText = qrQuestionsList[qrCurrentIdx].correctText;
    qrBroadcast({ type: 'REVEAL_ANSWER', correctText: correctText, players: qrPlayers });
    qrRevealCorrectOption(correctText);

    setTimeout(() => {
        qrCurrentIdx++;
        qrHostSendNextQuestion();
    }, 2500);
}

function qrRevealCorrectOption(correctText) {
    if (qrTimerInterval) {
        clearInterval(qrTimerInterval);
        qrTimerInterval = null;
    }
    document.querySelectorAll('.qr-opt-btn').forEach(b => {
        b.disabled = true;
        if (b.textContent === correctText) {
            b.classList.add('correct-ans');
        }
    });
    qrRenderLiveScoreboard();
}

function qrRenderLiveScoreboard() {
    const sorted = Object.values(qrPlayers).sort((a, b) => b.score - a.score);
    document.getElementById('qrLiveScoreboard').innerHTML = sorted.map((p, idx) => {
        const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '🔹';
        const statusIcon = p.answeredCurrent ? '✅' : '⏳';
        return `<div class="score-row">
            <span>${medal} ${p.name} <small>${statusIcon}</small></span>
            <span>${p.score} نقطة</span>
        </div>`;
    }).join('');
}

