/* =========================================================
   ملف js/game16.js - لعبة سباق الأسئلة والسرعة (أونلاين + AI)
   توليد الأسئلة بالذكاء الاصطناعي + ربط PeerJS + 20 سؤال × 10 ثواني
========================================================= */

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

const QR_TOTAL_QUESTIONS = 20;
const QR_QUESTION_SECONDS = 10;
const QR_PREFIX = 'LAMETNA_QR_';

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

    qrPeer = new Peer(QR_PREFIX + qrRoomCode);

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

    qrPeer = new Peer();

    qrPeer.on('open', (id) => {
        qrMyId = id;
        const conn = qrPeer.connect(QR_PREFIX + qrRoomCode, { reliable: true });
        qrHostConn = conn;

        conn.on('open', () => {
            conn.send({ type: 'JOIN', name: qrMyName });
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
        qrConnections.push(conn);
        qrPlayers[conn.peer] = { id: conn.peer, name: data.name, score: 0, answeredCurrent: false };
        if (typeof playSoundEffect === 'function') playSoundEffect('success');
        qrBroadcastState();
        qrUpdateLobbyUI();
    } else if (data.type === 'GUEST_CHOICE') {
        const player = qrPlayers[conn.peer];
        if (!player || player.answeredCurrent) return;

        const correctText = qrQuestionsList[qrCurrentIdx].correctText;
        const isCorrect = (data.chosenText === correctText);
        const earned = isCorrect ? (100 + Math.round(data.remaining * 10)) : 0;

        player.answeredCurrent = true;
        player.score += earned;

        conn.send({ type: 'CHOICE_RESULT', isCorrect, earned, chosenText: data.chosenText });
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
        qrShowPersonalFeedback(data.isCorrect, data.earned, chosenBtn);
        document.getElementById('qrMyScore').textContent = (qrPlayers[qrMyId]?.score || 0) + data.earned;
    } else if (data.type === 'SCORE_UPDATE') {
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
        setTimeout(() => qrCleanup(), 1500);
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
async function qrFetchSingleBatch(topic, count, apiKey, batchSeed) {
    const promptText = `ألف ${count} أسئلة مسابقات قصيرة وممتعة باللغة العربية في مجال (${topic}). لكل سؤال 4 اختيارات وإجابة واحدة صحيحة. أرجع النتيجة بصيغة JSON Array فقط بدون أي كلام إضافي بهذا الشكل: [{"q":"نص السؤال","options":["اختيار1","اختيار2","اختيار3","اختيار4"],"answer":0}] حيث answer رقم الاختيار الصحيح (0 أو 1 أو 2 أو 3). رقم عشوائي: ${batchSeed}`;

      const response = await fetch("https://gen.pollinations.ai/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: "openai",
            messages: [
                { role: "system", content: "أنت صانع أسئلة مسابقات عربي. أرجع مصفوفة JSON فقط بدون أي شرح أو مقدمات." },
                { role: "user", content: promptText }
            ],
            temperature: 0.9,
            seed: batchSeed
        })
    });

    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    const rawContent = data.choices[0].message.content || "";

    // استخراج مصفوفة JSON سواء رجعت مباشرة أو جوه نص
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
            q: item.q,
            options: shuffledOpts,
            correctText: correctText
        };
    });
}

async function qrFetchAIQuestions(topic) {
    // ⬇️ حط مفتاحك الجديد هنا ⬇️
    const apiKey = "sk_5hGaXvkkhEeqG3QHqsU8uPyvy6sVM9oe";

    const seed1 = Math.floor(Math.random() * 999999);
    const seed2 = seed1 + 777;

    try {
        // طلب مجموعتين (10 + 10) في نفس الثانية لسرعة فائقة
        const results = await Promise.all([
            qrFetchSingleBatch(topic, 10, apiKey, seed1),
            qrFetchSingleBatch(topic + " - أسئلة مختلفة تماماً", 10, apiKey, seed2)
        ]);

        const combined = results[0].concat(results[1]);
        if (combined.length < 10) throw new Error("Insufficient AI questions");

        console.log("✅ تم توليد الأسئلة بالذكاء الاصطناعي بنجاح:", combined.length);
        return combined.slice(0, QR_TOTAL_QUESTIONS);
    } catch (err) {
        console.error("❌ سبب رجوع الذكاء الاصطناعي للاحتياطي:", err);
        return null;
    }
}




async function qrHostStartGame() {
    if (!qrIsHost || Object.keys(qrPlayers).length < 2) return;
    if (typeof playSoundEffect === 'function') playSoundEffect('click');

    const startBtn = document.getElementById('qrHostStartBtn');
    startBtn.disabled = true;
    startBtn.textContent = '🤖 الذكاء الاصطناعي يؤلف 20 سؤال جديد الآن... ⏳';

    qrBroadcast({ type: 'AI_GENERATING' });

    const topicEl = document.getElementById('qrAiTopic');
    const selectedTopic = topicEl ? topicEl.value : 'معلومات عامة متنوعة وممتعة';

    let generated = await qrFetchAIQuestions(selectedTopic);

    if (!generated || generated.length < QR_TOTAL_QUESTIONS) {
        const fallbackPool = [
            { q: "ما هو أسرع حيوان بري في العالم؟", options: ["الفهد", "الأسد", "الغزال", "النمر"], answer: 0 },
            { q: "كم عدد قارات العالم؟", options: ["5", "6", "7", "8"], answer: 2 },
            { q: "ما هو أطول نهر في العالم؟", options: ["الأمازون", "النيل", "الفرات", "المسيسيبي"], answer: 1 },
            { q: "ما هي عاصمة اليابان؟", options: ["بكين", "طوكيو", "سيول", "بانكوك"], answer: 1 },
            { q: "كم عدد ألوان قوس قزح؟", options: ["5 ألوان", "6 ألوان", "7 ألوان", "8 ألوان"], answer: 2 },
            { q: "ما هو الكوكب الملقب بالكوكب الأحمر؟", options: ["الزهرة", "المشتري", "المريخ", "عطارد"], answer: 2 },
            { q: "كم عدد أيام السنة الكبيسة؟", options: ["364 يوم", "365 يوم", "367 يوم", "366 يوم"], answer: 3 },
            { q: "ما هي أكبر دولة عربية من حيث المساحة؟", options: ["السعودية", "الجزائر", "مصر", "السودان"], answer: 1 },
            { q: "ما هو أسرع شيء في الكون؟", options: ["الصوت", "الرياح", "الصاروخ", "الضوء"], answer: 3 },
            { q: "كم عظمة في جسم الإنسان البالغ؟", options: ["206 عظمة", "250 عظمة", "190 عظمة", "300 عظمة"], answer: 0 },
            { q: "ما هو أكبر محيط في العالم؟", options: ["المحيط الأطلسي", "المحيط الهندي", "المحيط الهادئ", "المحيط المتجمد"], answer: 2 },
            { q: "كم عدد أرجل العنكبوت؟", options: ["4 أرجل", "6 أرجل", "10 أرجل", "8 أرجل"], answer: 3 },
            { q: "ما هو الكوكب الأقرب إلى الشمس؟", options: ["عطارد", "الزهرة", "المريخ", "الأرض"], answer: 0 },
            { q: "ما هو الكوكب الأكبر حجماً في المجموعة الشمسية؟", options: ["زحل", "نبتون", "المشتري", "أورانوس"], answer: 2 },
            { q: "كم عدد لاعبي فريق كرة السلة الأساسيين لكل فريق؟", options: ["5 لاعبين", "6 لاعبين", "7 لاعبين", "8 لاعبين"], answer: 0 },
            { q: "ما هو أصلب معدن طبيعي على وجه الأرض؟", options: ["الذهب", "الألماس", "البلاتين", "التيتانيوم"], answer: 1 },
            { q: "كم عدد قلوب الأخطبوط؟", options: ["3 قلوب", "قلب واحد", "قلبان", "4 قلوب"], answer: 0 },
            { q: "ما هو العنصر الكيميائي الذي رمزه Au؟", options: ["الفضة", "الذهب", "النحاس", "الحديد"], answer: 1 },
            { q: "في أي عام هبط الإنسان على سطح القمر لأول مرة؟", options: ["1965", "1969", "1972", "1959"], answer: 1 },
            { q: "ما هي أصغر دولة في العالم من حيث المساحة؟", options: ["موناكو", "الفاتيكان", "سان مارينو", "مالطا"], answer: 1 }
        ];

        const pool = (typeof MIL_QUESTIONS !== 'undefined' && MIL_QUESTIONS.length >= 20)
            ? [...MIL_QUESTIONS]
            : fallbackPool;

        generated = pool.sort(() => Math.random() - 0.5).slice(0, QR_TOTAL_QUESTIONS).map(item => {
            const correctText = item.options[item.answer];
            const shuffledOpts = [...item.options].sort(() => Math.random() - 0.5);
            return {
                q: item.q,
                options: shuffledOpts,
                correctText: correctText
            };
        });
    }

    qrQuestionsList = generated;
    qrGameStarted = true;
    qrCurrentIdx = 0;

    qrHostSendNextQuestion();
}
function qrHostSendNextQuestion() {
    if (qrCurrentIdx >= qrQuestionsList.length) {
        qrGameFinished = true;

        // تجهيز الترتيب النهائي بالأسماء والنقط الحقيقية لكل اللاعبين
        const finalStandings = Object.values(qrPlayers)
            .sort((a, b) => b.score - a.score)
            .map(p => ({ name: p.name, score: p.score }));

        // إرسال الترتيب الجاهز لكل الموبايلات المتصلة
        qrBroadcast({ type: 'GAME_OVER', standings: finalStandings });

        // عرض شاشة الفوز والشماريخ عند الهوست
        if (typeof triggerCelebration === 'function' && finalStandings.length > 0) {
            triggerCelebration(finalStandings[0].name, finalStandings);
        }

        // تأخير قفل الاتصال ثانيتين لضمان وصول الشاشة لكل الموبايلات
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

