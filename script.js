const BOARD_WIDTH = 1000;
const BOARD_HEIGHT = 620;
const THREAD_UNIT_LENGTH = 260;

const levels = [
    {
        title: "The First Crack",
        hint: "Connect every glowing bobbin without crossing a thread.",
        spool: 7,
        anchors: [
            { id: "west", name: "West ledge", x: 78, y: 310, pole: "+" },
            { id: "a", name: "Support A", x: 260, y: 170, pole: "−" },
            { id: "b", name: "Support B", x: 500, y: 435, pole: "+" },
            { id: "c", name: "Support C", x: 740, y: 170, pole: "−" },
            { id: "east", name: "East ledge", x: 922, y: 310, pole: "+" }
        ],
        supports: ["a", "b", "c"]
    },
    {
        title: "The Winding Shelf",
        hint: "Five supports now hold the crossing. Plan your thread lengths.",
        spool: 11,
        anchors: [
            { id: "west", name: "West ledge", x: 78, y: 310, pole: "+" },
            { id: "a", name: "Support A", x: 220, y: 160, pole: "−" },
            { id: "b", name: "Support B", x: 360, y: 455, pole: "+" },
            { id: "c", name: "Support C", x: 500, y: 160, pole: "−" },
            { id: "d", name: "Support D", x: 640, y: 455, pole: "+" },
            { id: "e", name: "Support E", x: 780, y: 160, pole: "−" },
            { id: "east", name: "East ledge", x: 922, y: 310, pole: "+" }
        ],
        supports: ["a", "b", "c", "d", "e"]
    },
    {
        title: "The Great Blue Gap",
        hint: "Seven supports, one spool. Keep the route steady and economical.",
        spool: 15,
        anchors: [
            { id: "west", name: "West ledge", x: 78, y: 310, pole: "+" },
            { id: "a", name: "Support A", x: 180, y: 160, pole: "−" },
            { id: "b", name: "Support B", x: 287, y: 460, pole: "+" },
            { id: "c", name: "Support C", x: 394, y: 160, pole: "−" },
            { id: "d", name: "Support D", x: 500, y: 460, pole: "+" },
            { id: "e", name: "Support E", x: 606, y: 160, pole: "−" },
            { id: "f", name: "Support F", x: 713, y: 460, pole: "+" },
            { id: "g", name: "Support G", x: 820, y: 160, pole: "−" },
            { id: "east", name: "East ledge", x: 922, y: 310, pole: "+" }
        ],
        supports: ["a", "b", "c", "d", "e", "f", "g"]
    }
];

const SAVE_KEY = "glacierBobbinSaveV1";
const tutorialSteps = [
    { title: "Pick a bobbin", text: "Each glowing circle is an anchor. Tap or click one to select it; Pip will mark your choice." },
    { title: "Draw a thread", text: "Choose a second anchor to connect the pair, or drag from the first bobbin to the second. The thread stays taut between them." },
    { title: "Pair opposite poles", text: "Blue + and amber − bobbins attract. A valid thread always joins opposite polarities; the signs alternate along a stable route." },
    { title: "Mind the spool", text: "Every thread costs spool based on its length: one unit for each 260 board-distance units, rounded up. Undo returns that thread's cost." },
    { title: "Build a stable bridge", text: "A bridge is stable when one non-crossing route joins WEST to EAST through every glowing support bobbin." },
    { title: "Make the crossing", text: "Connect supports in order, keep some spool for an efficient crossing, and complete all three levels to earn your stars and badges." }
];
const achievementDefinitions = [
    { id: "first-bridge", name: "First Bridge", description: "Complete Level 1." },
    { id: "thread-master", name: "Thread Master", description: "Earn three stars on a level." },
    { id: "perfect-crossing", name: "Perfect Crossing", description: "Complete a level without undoing a thread." },
    { id: "glacier-explorer", name: "Glacier Explorer", description: "Complete all three levels." },
    { id: "spool-saver", name: "Spool Saver", description: "Finish a level with spool remaining." }
];

function readSavedProgress() {
    const defaults = {
        completedLevels: [],
        unlockedLevel: 1,
        bestScore: 0,
        levelStars: [0, 0, 0],
        achievements: [],
        tutorialSeen: false,
        settings: { sound: true, music: false, animations: true }
    };

    try {
        const stored = window.localStorage.getItem(SAVE_KEY);
        if (!stored) return defaults;
        const parsed = JSON.parse(stored);
        if (!parsed || typeof parsed !== "object") return defaults;
        const completedLevels = Array.isArray(parsed.completedLevels)
            ? parsed.completedLevels.filter((index) => Number.isInteger(index) && index >= 0 && index < levels.length)
            : defaults.completedLevels;
        const levelStars = Array.isArray(parsed.levelStars)
            ? levels.map((_, index) => Math.max(0, Math.min(3, Number(parsed.levelStars[index]) || 0)))
            : defaults.levelStars;
        const validAchievementIds = achievementDefinitions.map((achievement) => achievement.id);
        const achievements = Array.isArray(parsed.achievements)
            ? parsed.achievements.filter((id) => validAchievementIds.includes(id))
            : defaults.achievements;
        const settings = parsed.settings && typeof parsed.settings === "object" ? parsed.settings : {};

        return {
            completedLevels,
            unlockedLevel: Math.max(1, Math.min(levels.length, Number(parsed.unlockedLevel) || 1)),
            bestScore: Math.max(0, Number(parsed.bestScore) || 0),
            levelStars,
            achievements,
            tutorialSeen: Boolean(parsed.tutorialSeen),
            settings: {
                sound: typeof settings.sound === "boolean" ? settings.sound : defaults.settings.sound,
                music: typeof settings.music === "boolean" ? settings.music : defaults.settings.music,
                animations: typeof settings.animations === "boolean" ? settings.animations : defaults.settings.animations
            }
        };
    } catch (error) {
        console.warn("Glacier Bobbin could not read saved progress.", error);
        return defaults;
    }
}

const savedProgress = readSavedProgress();

const elements = {
    menu: document.querySelector("#menuScreen"),
    levelSelect: document.querySelector("#levelSelectScreen"),
    levelCards: document.querySelector("#levelCards"),
    tutorial: document.querySelector("#tutorialScreen"),
    instructions: document.querySelector("#instructionsScreen"),
    settings: document.querySelector("#settingsScreen"),
    tutorialStepIndicator: document.querySelector("#tutorialStepIndicator"),
    tutorialStepTitle: document.querySelector("#tutorialStepTitle"),
    tutorialStepText: document.querySelector("#tutorialStepText"),
    tutorialProgress: document.querySelector("#tutorialProgress"),
    tutorialBackBtn: document.querySelector("#tutorialBackBtn"),
    tutorialNextBtn: document.querySelector("#tutorialNextBtn"),
    game: document.querySelector("#gameScreen"),
    pause: document.querySelector("#pauseScreen"),
    completion: document.querySelector("#completionScreen"),
    victory: document.querySelector("#victoryScreen"),
    board: document.querySelector("#gameBoard"),
    gameStatus: document.querySelector("#gameStatus"),
    levelValue: document.querySelector("#levelValue"),
    spoolValue: document.querySelector("#spoolValue"),
    scoreValue: document.querySelector("#scoreValue"),
    levelTitle: document.querySelector("#levelTitle"),
    levelHint: document.querySelector("#levelHint"),
    completionTitle: document.querySelector("#completionTitle"),
    completionMessage: document.querySelector("#completionMessage"),
    levelScoreValue: document.querySelector("#levelScoreValue"),
    completionStars: document.querySelector("#completionStars"),
    nextLevelBtn: document.querySelector("#nextLevelBtn"),
    victoryLevels: document.querySelector("#victoryLevels"),
    victoryScore: document.querySelector("#victoryScore"),
    victoryStars: document.querySelector("#victoryStars"),
    victorySpoolUsed: document.querySelector("#victorySpoolUsed"),
    victoryAchievements: document.querySelector("#victoryAchievements"),
    soundEnabled: document.querySelector("#soundEnabled"),
    musicEnabled: document.querySelector("#musicEnabled"),
    animationsEnabled: document.querySelector("#animationsEnabled"),
    toast: document.querySelector("#toast"),
    undoBtn: document.querySelector("#undoBtn"),
    hintBtn: document.querySelector("#hintBtn")
};

const state = {
    screen: "menu",
    levelIndex: 0,
    score: 0,
    levelAward: 0,
    totalSpoolUsed: 0,
    levelSpoolUsed: 0,
    levelUndoCount: 0,
    runStars: 0,
    levelStarsAward: 0,
    remaining: 0,
    connections: [],
    selectedAnchor: null,
    isDragging: false,
    completed: false,
    connectionResolutionPending: false,
    pendingConnectionCost: 0,
    hintPair: null,
    tutorialStep: 0,
    tutorialReturnScreen: "levelSelect",
    instructionsReturnScreen: "menu",
    completedLevels: new Set(savedProgress.completedLevels),
    unlockedLevel: savedProgress.unlockedLevel,
    bestScore: savedProgress.bestScore,
    levelStars: savedProgress.levelStars,
    achievements: new Set(savedProgress.achievements),
    tutorialSeen: savedProgress.tutorialSeen,
    settings: savedProgress.settings,
    nextEdgeId: 1,
    toastTimer: 0
};

let audioContext = null;
let musicOscillators = [];
let musicGain = null;
let toastQueue = [];

function currentLevel() {
    return levels[state.levelIndex];
}

function getAnchor(id) {
    return currentLevel().anchors.find((anchor) => anchor.id === id);
}

function saveProgress() {
    try {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify({
            completedLevels: Array.from(state.completedLevels),
            unlockedLevel: state.unlockedLevel,
            bestScore: state.bestScore,
            levelStars: state.levelStars,
            totalStars: totalBestStars(),
            achievements: Array.from(state.achievements),
            tutorialSeen: state.tutorialSeen,
            settings: state.settings
        }));
    } catch (error) {
        console.warn("Glacier Bobbin could not save progress.", error);
    }
}

function getAudioContext() {
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) return null;
    if (!audioContext) audioContext = new AudioContextType();
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
}

function playSound(name) {
    if (!state.settings.sound) return;
    const context = getAudioContext();
    if (!context) return;

    const patterns = {
        click: [{ frequency: 480, duration: 0.055, volume: 0.025 }],
        connect: [{ frequency: 560, duration: 0.1, volume: 0.045 }, { frequency: 760, duration: 0.13, delay: 0.07, volume: 0.04 }],
        invalid: [{ frequency: 210, duration: 0.16, volume: 0.04 }],
        hint: [{ frequency: 620, duration: 0.09, volume: 0.035 }, { frequency: 780, duration: 0.12, delay: 0.09, volume: 0.035 }],
        undo: [{ frequency: 430, duration: 0.09, volume: 0.035 }],
        complete: [{ frequency: 520, duration: 0.2, volume: 0.05 }, { frequency: 660, duration: 0.22, delay: 0.12, volume: 0.05 }, { frequency: 830, duration: 0.28, delay: 0.25, volume: 0.05 }],
        achievement: [{ frequency: 740, duration: 0.13, volume: 0.045 }, { frequency: 990, duration: 0.2, delay: 0.11, volume: 0.045 }],
        victory: [{ frequency: 523, duration: 0.24, volume: 0.05 }, { frequency: 659, duration: 0.24, delay: 0.16, volume: 0.05 }, { frequency: 784, duration: 0.3, delay: 0.32, volume: 0.05 }, { frequency: 1046, duration: 0.42, delay: 0.5, volume: 0.05 }]
    };
    const notes = patterns[name];
    if (!notes) return;

    for (const note of notes) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const startAt = context.currentTime + (note.delay || 0);
        oscillator.type = name === "invalid" ? "triangle" : "sine";
        oscillator.frequency.setValueAtTime(note.frequency, startAt);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(note.volume, startAt + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + note.duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + note.duration + 0.02);
    }
}

function startMusic() {
    if (!state.settings.music || musicOscillators.length > 0) return;
    const context = getAudioContext();
    if (!context) return;
    const master = context.createGain();
    master.gain.setValueAtTime(0.012, context.currentTime);
    master.connect(context.destination);

    for (const frequency of [110, 164.81]) {
        const oscillator = context.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, context.currentTime);
        oscillator.connect(master);
        oscillator.start();
        musicOscillators.push(oscillator);
    }
    musicGain = master;
}

function stopMusic() {
    musicOscillators.forEach((oscillator) => {
        oscillator.stop();
        oscillator.disconnect();
    });
    musicOscillators = [];
    if (musicGain) musicGain.disconnect();
    musicGain = null;
}

function initializeSettings() {
    elements.soundEnabled.checked = state.settings.sound;
    elements.musicEnabled.checked = state.settings.music;
    elements.animationsEnabled.checked = state.settings.animations;
    updateAnimationPreference();
}

function unlockAchievement(id) {
    if (state.achievements.has(id)) return;
    const achievement = achievementDefinitions.find((entry) => entry.id === id);
    if (!achievement) return;
    state.achievements.add(id);
    saveProgress();
    showToast(`Achievement unlocked: ${achievement.name}`);
    playSound("achievement");
}

function renderVictoryAchievements() {
    const earned = achievementDefinitions.filter((achievement) => state.achievements.has(achievement.id));
    elements.victoryAchievements.innerHTML = earned.length
        ? `<div class="victory-achievement-list">${earned.map((achievement) => `<span class="achievement-badge" title="${achievement.description}">🏅 ${achievement.name}</span>`).join("")}</div>`
        : '<p class="achievement-empty">Your next adventure awaits new badges.</p>';
}

function updateAnimationPreference() {
    const systemPrefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.body.classList.toggle("reduce-motion", !state.settings.animations || systemPrefersReducedMotion);
}

function resetSavedProgress() {
    if (!window.confirm("Reset completed levels, stars, achievements, and best score? Your sound and animation settings will be kept.")) return;
    state.completedLevels.clear();
    state.unlockedLevel = 1;
    state.bestScore = 0;
    state.levelStars = levels.map(() => 0);
    state.achievements.clear();
    state.tutorialSeen = false;
    state.score = 0;
    state.totalSpoolUsed = 0;
    state.runStars = 0;
    saveProgress();
    renderLevelSelection();
    showToast("Saved game progress has been reset.");
}

function totalBestStars() {
    return state.levelStars.reduce((sum, stars) => sum + stars, 0);
}

function renderLevelSelection() {
    const difficulties = ["Chill", "Frosty", "Blizzard"];
    document.querySelector("#levelSelectBestScore").textContent = `PERSONAL BEST: ${state.bestScore.toLocaleString()} · ${totalBestStars()} / ${levels.length * 3} STARS`;
    elements.levelCards.innerHTML = levels.map((level, index) => {
        const isCompleted = state.completedLevels.has(index);
        const isUnlocked = index + 1 <= state.unlockedLevel;
        const status = isCompleted ? "Completed" : isUnlocked ? "Ready to play" : "🔒 Locked";
        const stars = "★".repeat(state.levelStars[index]) + "☆".repeat(3 - state.levelStars[index]);
        const cardClasses = [
            "level-card",
            isCompleted ? "is-completed" : "",
            isUnlocked ? "" : "is-locked"
        ].filter(Boolean).join(" ");

        return `
            <button class="${cardClasses}" type="button" data-level-index="${index}" ${isUnlocked ? "" : "disabled"}>
                <span class="level-card-number">LEVEL ${index + 1} · ${difficulties[index]}</span>
                <strong>${level.title}</strong>
                <small>${level.supports.length} support bobbins · ${level.spool} spool units</small>
                <span class="level-card-status">${status} · ${stars}</span>
            </button>
        `;
    }).join("");
}

function renderTutorialStep() {
    const step = tutorialSteps[state.tutorialStep];
    elements.tutorialStepIndicator.textContent = `Step ${state.tutorialStep + 1} of ${tutorialSteps.length}`;
    elements.tutorialStepTitle.textContent = step.title;
    elements.tutorialStepText.textContent = step.text;
    elements.tutorialProgress.style.width = `${((state.tutorialStep + 1) / tutorialSteps.length) * 100}%`;
    elements.tutorialBackBtn.disabled = state.tutorialStep === 0;
    elements.tutorialNextBtn.textContent = state.tutorialStep === tutorialSteps.length - 1 ? "Choose a level" : "Next";
}

function openTutorial(returnScreen) {
    state.tutorialStep = 0;
    state.tutorialReturnScreen = returnScreen;
    renderTutorialStep();
    showScreen("tutorial");
}

function finishTutorial() {
    state.tutorialSeen = true;
    saveProgress();
    if (state.tutorialReturnScreen === "levelSelect") renderLevelSelection();
    showScreen(state.tutorialReturnScreen);
}

function openLevelSelection() {
    state.score = 0;
    state.totalSpoolUsed = 0;
    state.runStars = 0;
    if (!state.tutorialSeen) {
        openTutorial("levelSelect");
        return;
    }
    renderLevelSelection();
    showScreen("levelSelect");
}

function selectLevel(index) {
    if (!Number.isInteger(index) || index < 0 || index >= levels.length || index + 1 > state.unlockedLevel) return;
    state.score = 0;
    state.levelAward = 0;
    state.totalSpoolUsed = 0;
    state.runStars = 0;
    startLevel(index);
}

function openInstructions(returnScreen) {
    state.instructionsReturnScreen = returnScreen;
    showScreen("instructions");
}

function showScreen(name) {
    state.screen = name;
    elements.menu.hidden = name !== "menu";
    elements.levelSelect.hidden = name !== "levelSelect";
    elements.tutorial.hidden = name !== "tutorial";
    elements.instructions.hidden = name !== "instructions";
    elements.settings.hidden = name !== "settings";
    elements.game.hidden = name !== "game";
    elements.pause.hidden = name !== "pause";
    elements.completion.hidden = name !== "completion";
    elements.victory.hidden = name !== "victory";
    updateUndoButton();
    updateHintButton();
    if (name === "game" && state.connectionResolutionPending) {
        scheduleConnectionResolution(state.pendingConnectionCost);
    }
}

function updateStatus(message, isError = false) {
    elements.gameStatus.textContent = message;
    elements.gameStatus.classList.toggle("is-error", isError);
    elements.gameStatus.classList.toggle("is-success", !isError && message.startsWith("Thread secured"));
}

function updateStats() {
    elements.levelValue.textContent = `${state.levelIndex + 1} / ${levels.length}`;
    elements.spoolValue.textContent = String(state.remaining);
    elements.scoreValue.textContent = state.score.toLocaleString();
    updateUndoButton();
}

function updateUndoButton() {
    if (!elements.undoBtn) return;
    elements.undoBtn.disabled = state.screen !== "game" ||
        state.completed ||
        state.connectionResolutionPending ||
        state.connections.length === 0;
}

function updateHintButton() {
    if (!elements.hintBtn) return;
    elements.hintBtn.disabled = state.screen !== "game" ||
        state.completed ||
        state.connectionResolutionPending;
}

function setAnchorSelection(id) {
    state.selectedAnchor = id;
    elements.board.querySelectorAll(".anchor").forEach((anchorElement) => {
        const selected = anchorElement.dataset.anchorId === id;
        anchorElement.classList.toggle("is-selected", selected);
        anchorElement.setAttribute("aria-pressed", String(selected));
    });
    updatePreviewThread(null);
}

function showToast(message) {
    toastQueue.push(message);
    if (state.toastTimer) return;

    const showNext = () => {
        const nextMessage = toastQueue.shift();
        if (!nextMessage) {
            state.toastTimer = 0;
            elements.toast.hidden = true;
            return;
        }
        elements.toast.textContent = nextMessage;
        elements.toast.hidden = false;
        state.toastTimer = window.setTimeout(showNext, 2400);
    };

    showNext();
}

function startLevel(index) {
    state.levelIndex = index;
    state.remaining = currentLevel().spool;
    state.levelSpoolUsed = 0;
    state.levelUndoCount = 0;
    state.levelStarsAward = 0;
    state.connections = [];
    state.selectedAnchor = null;
    state.hintPair = null;
    state.isDragging = false;
    state.completed = false;
    state.connectionResolutionPending = false;
    state.pendingConnectionCost = 0;
    state.nextEdgeId = 1;
    elements.levelTitle.textContent = currentLevel().title;
    elements.levelHint.textContent = currentLevel().hint;
    updateStats();
    updateStatus("Choose a glowing bobbin to begin a connection.");
    renderBoard();
    showScreen("game");
}

function startRun() {
    state.score = 0;
    state.levelAward = 0;
    state.totalSpoolUsed = 0;
    state.runStars = 0;
    state.levelStarsAward = 0;
    startLevel(0);
}

function svgBackground() {
    return `
        <defs>
            <linearGradient id="skyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#75bed9"/>
                <stop offset="56%" stop-color="#c5eaf0"/>
                <stop offset="100%" stop-color="#effaff"/>
            </linearGradient>
            <linearGradient id="iceGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#f2fdff"/>
                <stop offset="46%" stop-color="#b9e8f3"/>
                <stop offset="100%" stop-color="#79bbd3"/>
            </linearGradient>
            <linearGradient id="cliffGradient" x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stop-color="#e7f8fb"/>
                <stop offset="42%" stop-color="#80bcd1"/>
                <stop offset="100%" stop-color="#356b91"/>
            </linearGradient>
            <linearGradient id="chasmGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#294f70"/>
                <stop offset="35%" stop-color="#122f50"/>
                <stop offset="100%" stop-color="#071a33"/>
            </linearGradient>
            <radialGradient id="sunGlow">
                <stop offset="0%" stop-color="#fffbe0" stop-opacity=".85"/>
                <stop offset="100%" stop-color="#fffbe0" stop-opacity="0"/>
            </radialGradient>
            <filter id="softGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="7" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
        </defs>
        <rect width="1000" height="620" fill="url(#skyGradient)"/>
        <circle cx="800" cy="104" r="115" fill="url(#sunGlow)"/>
        <circle cx="800" cy="104" r="25" fill="#fffde8" opacity=".8"/>
        <g fill="#f3fcff" opacity=".55">
            <path d="M75 115q20-22 44 0 24-19 47 5H65q-8-4 10-5z"/>
            <path d="M690 205q18-20 41 0 25-18 46 5H680q-8-3 10-5z"/>
        </g>
        <path d="M0 278 123 112 197 207 303 73 420 252 539 112 665 265 799 88 1000 272V390H0Z" fill="#84b7cf"/>
        <path d="m123 112 45 63-31-16-18 24-20-19zM303 73l69 107-44-31-28 15-24-34-30 20zM539 112l63 77-44-25-24 18-21-26-23 17zM799 88l75 111-47-35-27 21-26-35-24 14z" fill="#f6fdff" opacity=".95"/>
        <path d="M0 314 150 202 245 295 370 176 485 305 625 200 752 310 877 190 1000 297V420H0Z" fill="#a5d0df"/>
        <path d="M0 287 148 291 201 326 268 352 315 620H0Z" fill="url(#cliffGradient)"/>
        <path d="M1000 287 852 291 799 326 732 352 685 620H1000Z" fill="url(#cliffGradient)"/>
        <path d="M0 287 148 291 201 326 268 352" fill="none" stroke="#f4fdff" stroke-width="13" opacity=".95"/>
        <path d="M1000 287 852 291 799 326 732 352" fill="none" stroke="#f4fdff" stroke-width="13" opacity=".95"/>
        <path d="M268 352 340 384 405 366 474 422 534 394 604 369 672 392 732 352 685 620H315Z" fill="url(#chasmGradient)"/>
        <path d="m315 620 39-190 42 21 55-16 60 43 57-28 60 20 44-32 60 182z" fill="#102b49" opacity=".75"/>
        <path d="M356 426 397 480M655 421 612 473M464 454l27 45M535 450l-23 65" fill="none" stroke="#668eaa" stroke-width="4" opacity=".3"/>
        <path d="M152 293 240 328 286 354M848 293 760 328 714 354" fill="none" stroke="#75c5dd" stroke-width="4" opacity=".85"/>
        <g fill="#eafaff" opacity=".62">
            <path d="m73 388 52-13-19 17 42 9-63 7 11-11z"/>
            <path d="m878 390 54-18-19 21 42 4-67 13 13-12z"/>
            <path d="m57 485 70-18-25 21 37 8-83 9 15-12z"/>
            <path d="m859 495 67-22-21 25 37 3-81 14 12-13z"/>
        </g>
        <g fill="#f8fdff" opacity=".9">
            <circle cx="190" cy="112" r="2"/><circle cx="433" cy="166" r="2"/>
            <circle cx="714" cy="94" r="2"/><circle cx="905" cy="230" r="2"/>
            <circle cx="574" cy="65" r="2"/><circle cx="78" cy="211" r="2"/>
        </g>
        <text x="500" y="584" text-anchor="middle" fill="#a8d7e8" opacity=".2" font-size="30" font-weight="800" letter-spacing="12">GLACIER PASS</text>
    `;
}

function anchorMarkup(anchor, supportSet) {
    const isSupport = supportSet.has(anchor.id);
    const isBank = anchor.id === "west" || anchor.id === "east";
    const isSelected = state.selectedAnchor === anchor.id;
    const isHinted = state.hintPair && state.hintPair.includes(anchor.id);
    const poleClass = anchor.pole === "+" ? "polarity-positive" : "polarity-negative";
    const supportClass = isSupport ? "support-anchor" : "bank-anchor";
    const poleName = anchor.pole === "+" ? "north positive" : "south negative";
    const label = isBank ? (anchor.id === "west" ? "WEST" : "EAST") : anchor.id.toUpperCase();
    const supportLabel = isSupport ? " required support" : " ledge";

    return `
        <g class="anchor ${poleClass} ${supportClass}${isSelected ? " is-selected" : ""}${isHinted ? " is-hinted" : ""}" data-anchor-id="${anchor.id}" role="button" tabindex="0" aria-pressed="${isSelected}" aria-label="${anchor.name}, ${poleName} pole${supportLabel}">
            <circle class="anchor-hit" cx="${anchor.x}" cy="${anchor.y}" r="55"/>
            <circle class="anchor-focus" cx="${anchor.x}" cy="${anchor.y}" r="34"/>
            <circle class="anchor-halo" cx="${anchor.x}" cy="${anchor.y}" r="25"/>
            <circle class="anchor-core" cx="${anchor.x}" cy="${anchor.y}" r="17"/>
            <text class="anchor-pole" x="${anchor.x}" y="${anchor.y + 6}" text-anchor="middle">${anchor.pole}</text>
            <text class="anchor-label" x="${anchor.x}" y="${anchor.y + 51}" text-anchor="middle">${label}</text>
            <title>${anchor.name} · ${poleName} pole</title>
        </g>
    `;
}

function connectionMarkup(connection) {
    const start = getAnchor(connection.from);
    const end = getAnchor(connection.to);
    const description = `${start.name} to ${end.name}, ${connection.cost} spool ${connection.cost === 1 ? "unit" : "units"}`;

    return `
        <g class="thread-group" data-thread-group="${connection.id}">
            <line class="thread-shadow" x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}"/>
            <line class="thread-line" pathLength="1" x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}"/>
            <line class="thread-shine" x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}"/>
            <line class="thread-hit" x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}" data-edge-id="${connection.id}" role="button" tabindex="0" aria-label="Remove thread: ${description}"/>
            <title>${description}</title>
        </g>
    `;
}

function renderBoard() {
    const supportSet = new Set(currentLevel().supports);
    const connectionsMarkup = state.connections.map(connectionMarkup).join("");
    const anchorsMarkup = currentLevel().anchors.map((anchor) => anchorMarkup(anchor, supportSet)).join("");
    const hintStart = state.hintPair ? getAnchor(state.hintPair[0]) : null;
    const hintEnd = state.hintPair ? getAnchor(state.hintPair[1]) : null;
    const hintMarkup = hintStart && hintEnd
        ? `<line class="hint-thread" x1="${hintStart.x}" y1="${hintStart.y}" x2="${hintEnd.x}" y2="${hintEnd.y}"/>`
        : "";

    elements.board.innerHTML = `
        ${svgBackground()}
        <g class="bank-markers" aria-hidden="true">
            <path d="M36 281v-29h84v29M880 281v-29h84v29" fill="none" stroke="#f7fdff" stroke-width="3" opacity=".7"/>
            <path d="M48 269h60M892 269h60" fill="none" stroke="#6bbbd6" stroke-width="4" stroke-linecap="round"/>
        </g>
        <g class="threads">${connectionsMarkup}</g>
        ${hintMarkup}
        <line id="previewThread" class="preview-thread" x1="0" y1="0" x2="0" y2="0" visibility="hidden"/>
        <g class="anchors">${anchorsMarkup}</g>
    `;
    updateSpoolMeter();
    updateUndoButton();
}

function updateSpoolMeter() {
    const meter = document.querySelector("#spoolMeter");
    const meterTrack = document.querySelector("#spoolTrack");
    if (!meter || !meterTrack) return;
    const ratio = state.remaining / currentLevel().spool;
    meter.style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`;
    meterTrack.setAttribute("aria-valuenow", String(state.remaining));
    meterTrack.setAttribute("aria-valuemax", String(currentLevel().spool));
}

function updatePreviewThread(point) {
    const line = document.querySelector("#previewThread");
    if (!line) return;
    if (!state.selectedAnchor || !point) {
        line.setAttribute("visibility", "hidden");
        return;
    }
    const start = getAnchor(state.selectedAnchor);
    line.setAttribute("x1", String(start.x));
    line.setAttribute("y1", String(start.y));
    line.setAttribute("x2", String(point.x));
    line.setAttribute("y2", String(point.y));
    line.setAttribute("visibility", "visible");
}

function boardPointFromClient(clientX, clientY) {
    const bounds = elements.board.getBoundingClientRect();
    return {
        x: ((clientX - bounds.left) / bounds.width) * BOARD_WIDTH,
        y: ((clientY - bounds.top) / bounds.height) * BOARD_HEIGHT
    };
}

function distanceBetween(first, second) {
    return Math.hypot(second.x - first.x, second.y - first.y);
}

function threadCost(first, second) {
    return Math.max(1, Math.ceil(distanceBetween(first, second) / THREAD_UNIT_LENGTH));
}

function orientation(a, b, c) {
    return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function pointOnSegment(point, start, end) {
    const tolerance = 0.0001;
    return Math.abs(orientation(start, end, point)) < tolerance &&
        point.x >= Math.min(start.x, end.x) - tolerance &&
        point.x <= Math.max(start.x, end.x) + tolerance &&
        point.y >= Math.min(start.y, end.y) - tolerance &&
        point.y <= Math.max(start.y, end.y) + tolerance;
}

function segmentsIntersect(a, b, c, d) {
    const first = orientation(a, b, c);
    const second = orientation(a, b, d);
    const third = orientation(c, d, a);
    const fourth = orientation(c, d, b);

    if (first * second < 0 && third * fourth < 0) return true;
    return pointOnSegment(c, a, b) || pointOnSegment(d, a, b) ||
        pointOnSegment(a, c, d) || pointOnSegment(b, c, d);
}

function connectionCrosses(start, end) {
    return state.connections.some((connection) => {
        if (connection.from === start.id || connection.to === start.id ||
            connection.from === end.id || connection.to === end.id) {
            return false;
        }
        return segmentsIntersect(start, end, getAnchor(connection.from), getAnchor(connection.to));
    });
}

function hasStableBridge() {
    const required = new Set(currentLevel().supports);
    const visited = new Set(["west"]);

    function search(anchorId) {
        if (anchorId === "east") {
            return Array.from(required).every((supportId) => visited.has(supportId));
        }

        for (const connection of state.connections) {
            let nextAnchor = null;
            if (connection.from === anchorId) nextAnchor = connection.to;
            if (connection.to === anchorId) nextAnchor = connection.from;
            if (!nextAnchor || visited.has(nextAnchor)) continue;

            visited.add(nextAnchor);
            if (search(nextAnchor)) return true;
            visited.delete(nextAnchor);
        }
        return false;
    }

    return search("west");
}

function hasRouteToEast() {
    const visited = new Set(["west"]);

    function search(anchorId) {
        if (anchorId === "east") return true;
        for (const connection of state.connections) {
            let nextAnchor = null;
            if (connection.from === anchorId) nextAnchor = connection.to;
            if (connection.to === anchorId) nextAnchor = connection.from;
            if (!nextAnchor || visited.has(nextAnchor)) continue;
            visited.add(nextAnchor);
            if (search(nextAnchor)) return true;
            visited.delete(nextAnchor);
        }
        return false;
    }

    return search("west");
}

function starsForLevel() {
    if (state.remaining > 0 && state.levelUndoCount === 0) return 3;
    if (state.remaining > 0 || state.levelUndoCount === 0) return 2;
    return 1;
}

function renderStarRating(stars) {
    elements.completionStars.setAttribute("aria-label", `${stars} of 3 stars earned`);
    elements.completionStars.innerHTML = [1, 2, 3].map((star) =>
        `<span class="${star <= stars ? "earned-star" : "unearned-star"}" aria-hidden="true">★</span>`
    ).join("");
}

function completeLevel() {
    state.completed = true;
    state.connectionResolutionPending = false;
    state.pendingConnectionCost = 0;
    setAnchorSelection(null);
    state.isDragging = false;
    updateStats();

    state.levelSpoolUsed = currentLevel().spool - state.remaining;
    state.totalSpoolUsed += state.levelSpoolUsed;
    state.levelStarsAward = starsForLevel();
    state.runStars += state.levelStarsAward;
    state.levelAward = 350 + state.remaining * 100;
    state.score += state.levelAward;
    state.completedLevels.add(state.levelIndex);
    state.unlockedLevel = Math.min(levels.length, Math.max(state.unlockedLevel, state.levelIndex + 2));
    state.levelStars[state.levelIndex] = Math.max(state.levelStars[state.levelIndex], state.levelStarsAward);
    state.bestScore = Math.max(state.bestScore, state.score);
    saveProgress();
    updateStats();
    elements.levelScoreValue.textContent = state.levelAward.toLocaleString();
    renderStarRating(state.levelStarsAward);
    renderLevelSelection();
    playSound(state.levelIndex === levels.length - 1 ? "victory" : "complete");

    if (state.levelIndex === 0) unlockAchievement("first-bridge");
    if (state.levelStarsAward === 3) unlockAchievement("thread-master");
    if (state.levelUndoCount === 0) unlockAchievement("perfect-crossing");
    if (state.remaining > 0) unlockAchievement("spool-saver");
    if (state.completedLevels.size === levels.length) unlockAchievement("glacier-explorer");

    if (state.levelIndex === levels.length - 1) {
        elements.victoryLevels.textContent = `${state.completedLevels.size} / ${levels.length}`;
        elements.victoryScore.textContent = state.score.toLocaleString();
        elements.victoryStars.textContent = `${state.runStars} / ${levels.length * 3}`;
        elements.victorySpoolUsed.textContent = `${state.totalSpoolUsed} units`;
        renderVictoryAchievements();
        showScreen("victory");
        return;
    }

    elements.completionTitle.textContent = "Across the crevasse!";
    elements.completionMessage.textContent = `A stable bridge! You earned ${state.levelStarsAward} ${state.levelStarsAward === 1 ? "star" : "stars"} and ${state.levelAward.toLocaleString()} points.`;
    elements.nextLevelBtn.innerHTML = 'Next level <span aria-hidden="true">→</span>';
    showScreen("completion");
}

function addConnection(firstId, secondId) {
    if (state.completed || state.connectionResolutionPending) return;
    if (firstId === secondId) {
        updateStatus("Choose a different bobbin to make a thread.", true);
        playSound("invalid");
        return;
    }

    const first = getAnchor(firstId);
    const second = getAnchor(secondId);
    if (first.pole === second.pole) {
        updateStatus("Those bobbins have matching poles. Pair a + with a −.", true);
        playSound("invalid");
        return;
    }

    const alreadyConnected = state.connections.some((connection) =>
        (connection.from === firstId && connection.to === secondId) ||
        (connection.from === secondId && connection.to === firstId));
    if (alreadyConnected) {
        updateStatus("Those bobbins already share a thread. Select a thread to remove it.", true);
        playSound("invalid");
        return;
    }

    if (connectionCrosses(first, second)) {
        updateStatus("That thread would cross another. Choose a clear route.", true);
        playSound("invalid");
        return;
    }

    const cost = threadCost(first, second);
    if (cost > state.remaining) {
        showToast(`That span needs ${cost} spool ${cost === 1 ? "unit" : "units"}; only ${state.remaining} remain.`);
        updateStatus("Not enough spool for that span. Try a shorter connection or restart.", true);
        playSound("invalid");
        return;
    }

    state.connections.push({
        id: state.nextEdgeId++,
        from: firstId,
        to: secondId,
        cost
    });
    state.remaining -= cost;
    state.selectedAnchor = secondId;
    state.hintPair = null;
    state.isDragging = false;
    state.connectionResolutionPending = true;
    state.pendingConnectionCost = cost;
    updateStats();
    renderBoard();
    playSound("connect");
    scheduleConnectionResolution(cost);
}

function scheduleConnectionResolution(cost) {
    window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
            if (!state.connectionResolutionPending || state.screen !== "game" || state.completed) return;
            state.connectionResolutionPending = false;
            state.pendingConnectionCost = 0;
            updateUndoButton();
            updateHintButton();

            if (hasStableBridge()) {
                completeLevel();
            } else if (hasRouteToEast()) {
                updateStatus("The cliffs are linked, but every glowing support must be on the same route.");
            } else {
                updateStatus(`Thread secured (${cost} spool ${cost === 1 ? "unit" : "units"}). ${state.remaining} remain.`);
            }
        });
    });
}

function removeConnection(edgeId) {
    if (state.completed || state.connectionResolutionPending) return;
    const index = state.connections.findIndex((connection) => connection.id === edgeId);
    if (index < 0) return;
    const [connection] = state.connections.splice(index, 1);
    state.remaining = Math.min(currentLevel().spool, state.remaining + connection.cost);
    state.levelUndoCount += 1;
    state.selectedAnchor = null;
    state.hintPair = null;
    state.isDragging = false;
    updateStats();
    renderBoard();
    updateStatus(`Thread removed. ${connection.cost} spool ${connection.cost === 1 ? "unit is" : "units are"} back.`);
    playSound("undo");
}

function undoConnection() {
    if (state.screen !== "game" || state.completed || state.connectionResolutionPending || state.connections.length === 0) return;
    const connection = state.connections.pop();
    state.remaining = Math.min(currentLevel().spool, state.remaining + connection.cost);
    state.levelUndoCount += 1;
    state.selectedAnchor = null;
    state.hintPair = null;
    state.isDragging = false;
    updateStats();
    renderBoard();
    updateStatus(`Undid the last thread and restored ${connection.cost} spool ${connection.cost === 1 ? "unit" : "units"}.`);
    playSound("undo");
}

function showHint() {
    if (state.screen !== "game" || state.completed || state.connectionResolutionPending) return;
    const route = ["west", ...currentLevel().supports, "east"];
    let recommended = null;

    for (let index = 0; index < route.length - 1; index += 1) {
        const from = route[index];
        const to = route[index + 1];
        const isConnected = state.connections.some((connection) =>
            (connection.from === from && connection.to === to) ||
            (connection.from === to && connection.to === from));
        if (!isConnected) {
            recommended = [from, to];
            break;
        }
    }

    if (!recommended) {
        updateStatus("Pip says: Your route is ready — check that every bridge span is linked.");
        return;
    }

    state.hintPair = recommended;
    renderBoard();
    const first = getAnchor(recommended[0]);
    const second = getAnchor(recommended[1]);
    updateStatus(`Pip says: Connect ${first.name} to ${second.name}. Opposite poles make the strongest bridge.`);
    playSound("hint");
}

function activateAnchor(anchorId) {
    if (state.screen !== "game" || state.completed || state.connectionResolutionPending) return;
    if (!state.selectedAnchor) {
        setAnchorSelection(anchorId);
        const anchor = getAnchor(anchorId);
        updateStatus(`${anchor.name} selected. Choose an opposite-polarity bobbin.`);
        return;
    }

    if (state.selectedAnchor === anchorId) {
        setAnchorSelection(null);
        updateStatus("Selection cleared. Choose a bobbin to begin a connection.");
        return;
    }

    addConnection(state.selectedAnchor, anchorId);
}

function handleBoardPointerDown(event) {
    const anchorElement = event.target.closest("[data-anchor-id]");
    if (!anchorElement || state.screen !== "game" || state.completed || state.connectionResolutionPending) return;
    event.preventDefault();
    const anchorId = anchorElement.dataset.anchorId;

    if (state.selectedAnchor) {
        state.isDragging = false;
        activateAnchor(anchorId);
        return;
    }

    setAnchorSelection(anchorId);
    state.isDragging = true;
    updateStatus(`${getAnchor(anchorId).name} selected. Release on another bobbin or tap one.`);
}

function handlePointerMove(event) {
    if (!state.isDragging || !state.selectedAnchor || state.screen !== "game") return;
    updatePreviewThread(boardPointFromClient(event.clientX, event.clientY));
}

function handlePointerUp(event) {
    if (!state.isDragging || !state.selectedAnchor) return;
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const anchorElement = target && target.closest ? target.closest("[data-anchor-id]") : null;
    state.isDragging = false;

    if (anchorElement && anchorElement.dataset.anchorId !== state.selectedAnchor) {
        activateAnchor(anchorElement.dataset.anchorId);
        return;
    }

    updatePreviewThread(null);
    if (anchorElement) {
        updateStatus(`${getAnchor(state.selectedAnchor).name} selected. Choose an opposite-polarity bobbin.`);
    }
}

function handleBoardKeydown(event) {
    const anchorElement = event.target.closest("[data-anchor-id]");
    if (anchorElement && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        activateAnchor(anchorElement.dataset.anchorId);
        return;
    }

    const threadElement = event.target.closest("[data-edge-id]");
    if (threadElement && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        removeConnection(Number(threadElement.dataset.edgeId));
    }
}

function handleBoardClick(event) {
    const threadElement = event.target.closest("[data-edge-id]");
    if (threadElement) removeConnection(Number(threadElement.dataset.edgeId));
}

document.querySelector("#startBtn").addEventListener("click", openLevelSelection);
document.querySelector("#instructionsBtn").addEventListener("click", () => openInstructions("menu"));
document.querySelector("#settingsBtn").addEventListener("click", () => showScreen("settings"));
document.querySelector("#tutorialLaunchBtn").addEventListener("click", () => openTutorial(state.instructionsReturnScreen));
document.querySelector("#instructionsBackBtn").addEventListener("click", () => showScreen(state.instructionsReturnScreen));
document.querySelector("#settingsBackBtn").addEventListener("click", () => showScreen("menu"));
document.querySelector("#resetProgressBtn").addEventListener("click", resetSavedProgress);
document.querySelector("#levelSelectBackBtn").addEventListener("click", () => showScreen("menu"));
document.querySelector("#levelSelectTutorialBtn").addEventListener("click", () => openTutorial("levelSelect"));
elements.levelCards.addEventListener("click", (event) => {
    const levelButton = event.target.closest("[data-level-index]");
    if (levelButton && !levelButton.disabled) selectLevel(Number(levelButton.dataset.levelIndex));
});
document.querySelector("#tutorialBackBtn").addEventListener("click", () => {
    if (state.tutorialStep === 0) return;
    state.tutorialStep -= 1;
    renderTutorialStep();
});
document.querySelector("#tutorialNextBtn").addEventListener("click", () => {
    if (state.tutorialStep === tutorialSteps.length - 1) {
        finishTutorial();
        return;
    }
    state.tutorialStep += 1;
    renderTutorialStep();
});
document.querySelector("#tutorialSkipBtn").addEventListener("click", finishTutorial);
document.querySelector("#homeBtn").addEventListener("click", (event) => {
    event.preventDefault();
    showScreen("menu");
});
document.querySelector("#restartBtn").addEventListener("click", () => startLevel(state.levelIndex));
document.querySelector("#undoBtn").addEventListener("click", undoConnection);
document.querySelector("#hintBtn").addEventListener("click", showHint);
document.querySelector("#pauseBtn").addEventListener("click", () => showScreen("pause"));
document.querySelector("#resumeBtn").addEventListener("click", () => showScreen("game"));
document.querySelector("#pauseRestartBtn").addEventListener("click", () => startLevel(state.levelIndex));
document.querySelector("#pauseHowToBtn").addEventListener("click", () => openInstructions("pause"));
document.querySelector("#pauseMenuBtn").addEventListener("click", () => showScreen("menu"));
document.querySelector("#completionRestartBtn").addEventListener("click", () => {
    state.score = Math.max(0, state.score - state.levelAward);
    state.totalSpoolUsed = Math.max(0, state.totalSpoolUsed - state.levelSpoolUsed);
    state.runStars = Math.max(0, state.runStars - state.levelStarsAward);
    state.levelAward = 0;
    state.levelStarsAward = 0;
    startLevel(state.levelIndex);
});
elements.nextLevelBtn.addEventListener("click", () => {
    state.levelAward = 0;
    state.levelStarsAward = 0;
    startLevel(state.levelIndex + 1);
});
document.querySelector("#playAgainBtn").addEventListener("click", startRun);
document.querySelector("#mainMenuBtn").addEventListener("click", () => showScreen("menu"));
elements.soundEnabled.addEventListener("change", () => {
    state.settings.sound = elements.soundEnabled.checked;
    saveProgress();
});
elements.musicEnabled.addEventListener("change", () => {
    state.settings.music = elements.musicEnabled.checked;
    if (state.settings.music) startMusic();
    else stopMusic();
    saveProgress();
});
elements.animationsEnabled.addEventListener("change", () => {
    state.settings.animations = elements.animationsEnabled.checked;
    updateAnimationPreference();
    saveProgress();
});

elements.board.addEventListener("pointerdown", handleBoardPointerDown);
elements.board.addEventListener("click", handleBoardClick);
elements.board.addEventListener("keydown", handleBoardKeydown);
document.addEventListener("pointermove", handlePointerMove);
document.addEventListener("pointerup", handlePointerUp);
document.addEventListener("pointercancel", () => {
    state.isDragging = false;
    updatePreviewThread(null);
});
document.addEventListener("click", (event) => {
    if (!event.target.closest("button")) return;
    playSound("click");
    if (state.settings.music) startMusic();
});

elements.board.setAttribute("viewBox", `0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`);
initializeSettings();
renderLevelSelection();
showScreen("menu");
