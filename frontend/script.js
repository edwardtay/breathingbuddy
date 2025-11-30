// Onboarding functions - Define first so they're available globally
let onboardingStep = 1;

function nextOnboardingStep() {
    const steps = document.querySelectorAll('.onboarding-step');
    steps[onboardingStep - 1].classList.remove('active');
    onboardingStep++;
    if (onboardingStep <= steps.length) {
        steps[onboardingStep - 1].classList.add('active');
    }
}

function startApp() {
    document.getElementById('onboardingModal').classList.remove('active');
    localStorage.setItem('breatheOnboarded', 'true');
}

// Make functions globally accessible
window.nextOnboardingStep = nextOnboardingStep;
window.startApp = startApp;

const breathingCircle = document.getElementById('breathingCircle');
const instruction = document.getElementById('instruction');
const toggleBtn = document.getElementById('toggleBtn');
const settingsBtn = document.getElementById('settingsBtn');
const techniqueCards = document.querySelectorAll('.technique-card');
const timerDisplay = document.getElementById('timerDisplay');
const settingsModal = document.getElementById('settingsModal');
const closeModal = document.getElementById('closeModal');

const chartBtn = document.getElementById('chartBtn');
const dashboardBtn = document.getElementById('dashboardBtn');
const dashboardOverlay = document.getElementById('dashboardOverlay');
const closeDashboard = document.getElementById('closeDashboard');
const themeBtn = document.getElementById('themeBtn');
const themeModal = document.getElementById('themeModal');
const closeTheme = document.getElementById('closeTheme');
const customModal = document.getElementById('customModal');
const closeCustom = document.getElementById('closeCustom');
const favoritesBtn = document.getElementById('favoritesBtn');
const chartModal = document.getElementById('chartModal');
const favoritesModal = document.getElementById('favoritesModal');
const closeChart = document.getElementById('closeChart');
const closeFavorites = document.getElementById('closeFavorites');
const infoBtn = document.getElementById('infoBtn');
const infoModal = document.getElementById('infoModal');
const closeInfo = document.getElementById('closeInfo');
const quickMuteBtn = document.getElementById('quickMuteBtn');

// Settings elements
const audioToggle = document.getElementById('audioToggle');
const hapticToggle = document.getElementById('hapticToggle');
const backgroundSound = document.getElementById('backgroundSound');
const volumeControl = document.getElementById('volumeControl');
let applyCustomBtn = null;

// Stats elements
const totalSessionsEl = document.getElementById('totalSessions');
const totalMinutesEl = document.getElementById('totalMinutes');
const currentStreakEl = document.getElementById('currentStreak');

let currentTechnique = 'calm';
let isBreathing = false;
let breathingInterval;
let currentStep = 0;
let sessionStartTime = null;
let elapsedSeconds = 0;
let timerInterval = null;
let breathCycles = 0;

// Audio context
let audioContext;
let backgroundAudio = null;
let audioEnabled = true;
let hapticEnabled = true;

// Canvas for particles
const particlesCanvas = document.getElementById('particlesCanvas');
const particlesCtx = particlesCanvas.getContext('2d');
const breathingCanvas = document.getElementById('breathingCanvas');
const breathingCtx = breathingCanvas.getContext('2d');
let particles = [];
let breathingParticles = [];

// Stats
let stats = {
    totalSessions: 0,
    totalMinutes: 0,
    lastSessionDate: null,
    currentStreak: 0,
    bestStreak: 0,
    sessionHistory: [],
    favorites: []
};

const techniques = {
    calm: {
        name: '4-7-8 Calm',
        steps: [
            { action: 'inhale', duration: 4000, text: 'Inhale (nose)', frequency: 396 },
            { action: 'hold', duration: 7000, text: 'Hold', frequency: 528 },
            { action: 'exhale', duration: 8000, text: 'Exhale (mouth)', frequency: 432 }
        ]
    },
    box: {
        name: 'Box Breathing',
        steps: [
            { action: 'inhale', duration: 4000, text: 'Inhale (nose)', frequency: 396 },
            { action: 'hold', duration: 4000, text: 'Hold', frequency: 528 },
            { action: 'exhale', duration: 4000, text: 'Exhale (nose)', frequency: 432 },
            { action: 'hold', duration: 4000, text: 'Hold', frequency: 528 }
        ]
    },
    energize: {
        name: 'Energize',
        steps: [
            { action: 'inhale', duration: 2000, text: 'Inhale (nose)', frequency: 528 },
            { action: 'exhale', duration: 1000, text: 'Exhale (mouth)', frequency: 396 }
        ]
    },
    coherence: {
        name: 'Heart Coherence',
        steps: [
            { action: 'inhale', duration: 5000, text: 'Inhale (nose)', frequency: 432 },
            { action: 'exhale', duration: 5000, text: 'Exhale (nose)', frequency: 396 }
        ]
    },
    wim: {
        name: 'Wim Hof',
        steps: [
            { action: 'inhale', duration: 1500, text: 'Deep inhale', frequency: 528 },
            { action: 'exhale', duration: 1000, text: 'Let go', frequency: 396 },
            { action: 'inhale', duration: 1500, text: 'Deep inhale', frequency: 528 },
            { action: 'exhale', duration: 1000, text: 'Let go', frequency: 396 },
            { action: 'inhale', duration: 1500, text: 'Deep inhale', frequency: 528 },
            { action: 'exhale', duration: 1000, text: 'Let go', frequency: 396 },
            { action: 'inhale', duration: 1500, text: 'Deep inhale', frequency: 528 },
            { action: 'exhale', duration: 1000, text: 'Let go', frequency: 396 },
            { action: 'inhale', duration: 1500, text: 'Deep inhale', frequency: 528 },
            { action: 'exhale', duration: 1000, text: 'Let go', frequency: 396 },
            { action: 'inhale', duration: 2000, text: 'Final deep inhale', frequency: 528 },
            { action: 'hold', duration: 15000, text: 'Hold breath', frequency: 528 }
        ]
    },
    triangle: {
        name: 'Triangle',
        steps: [
            { action: 'inhale', duration: 3000, text: 'Inhale (nose)', frequency: 396 },
            { action: 'hold', duration: 3000, text: 'Hold', frequency: 528 },
            { action: 'exhale', duration: 3000, text: 'Exhale (nose)', frequency: 432 }
        ]
    },
    relax: {
        name: '4-4-4 Relax',
        steps: [
            { action: 'inhale', duration: 4000, text: 'Inhale (nose)', frequency: 396 },
            { action: 'hold', duration: 4000, text: 'Hold gently', frequency: 528 },
            { action: 'exhale', duration: 4000, text: 'Exhale (nose)', frequency: 432 }
        ]
    },
    performance: {
        name: 'Performance',
        steps: [
            { action: 'inhale', duration: 3000, text: 'Power inhale', frequency: 528 },
            { action: 'hold', duration: 2000, text: 'Hold strong', frequency: 639 },
            { action: 'exhale', duration: 3000, text: 'Exhale (mouth)', frequency: 432 },
            { action: 'hold', duration: 1000, text: 'Reset', frequency: 396 }
        ]
    }
};

const backgroundSounds = {
    rain: () => generateNoise('pink'),
    ocean: () => generateNoise('brown'),
    forest: () => generateNoise('pink', 0.3),
    whitenoise: () => generateNoise('white')
};

// Initialize
loadStats();
updateStatsDisplay();
initParticles();
initFavorites();
resizeCanvas();

window.addEventListener('resize', resizeCanvas);

// Check if already onboarded
if (localStorage.getItem('breatheOnboarded')) {
    document.getElementById('onboardingModal').classList.remove('active');
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Space to start/stop
    if (e.code === 'Space' && !e.target.matches('input, textarea')) {
        e.preventDefault();
        toggleBreathing();
    }
    // ESC to exit breathing mode
    if (e.code === 'Escape' && isBreathing) {
        e.preventDefault();
        stopBreathing();
    }
    // F for fullscreen
    if (e.code === 'KeyF' && !e.target.matches('input, textarea')) {
        e.preventDefault();
        toggleFullscreen();
    }
});

// Prevent screen sleep on mobile
let wakeLock = null;
async function requestWakeLock() {
    try {
        if ('wakeLock' in navigator) {
            wakeLock = await navigator.wakeLock.request('screen');
            console.log('Wake Lock active');
        }
    } catch (err) {
        console.log('Wake Lock error:', err);
    }
}

function releaseWakeLock() {
    if (wakeLock) {
        wakeLock.release();
        wakeLock = null;
        console.log('Wake Lock released');
    }
}

// Fullscreen toggle
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log('Fullscreen error:', err);
        });
    } else {
        document.exitFullscreen();
    }
}

// Request notification permission
async function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
    }
}

// Check achievements
function checkAchievements() {
    const achievements = [];
    
    if (stats.totalSessions >= 1 && !stats.achievements?.includes('first')) {
        achievements.push({ id: 'first', title: 'First Breath', desc: 'Complete your first session' });
    }
    if (stats.totalSessions >= 10 && !stats.achievements?.includes('ten')) {
        achievements.push({ id: 'ten', title: 'Dedicated', desc: '10 sessions completed' });
    }
    if (stats.totalSessions >= 100 && !stats.achievements?.includes('hundred')) {
        achievements.push({ id: 'hundred', title: 'Centurion', desc: '100 sessions completed' });
    }
    if (stats.currentStreak >= 7 && !stats.achievements?.includes('week')) {
        achievements.push({ id: 'week', title: 'Week Warrior', desc: '7-day streak' });
    }
    if (stats.totalMinutes >= 60 && !stats.achievements?.includes('hour')) {
        achievements.push({ id: 'hour', title: 'Hour Master', desc: '60 minutes practiced' });
    }
    
    if (achievements.length > 0) {
        if (!stats.achievements) stats.achievements = [];
        achievements.forEach(ach => {
            stats.achievements.push(ach.id);
            showAchievement(ach);
        });
        saveStats();
    }
}

function showAchievement(achievement) {
    const achievementEl = document.createElement('div');
    achievementEl.className = 'achievement-toast';
    achievementEl.innerHTML = `
        <div class="achievement-icon">🏆</div>
        <div class="achievement-content">
            <div class="achievement-title">${achievement.title}</div>
            <div class="achievement-desc">${achievement.desc}</div>
        </div>
    `;
    document.body.appendChild(achievementEl);
    
    setTimeout(() => achievementEl.classList.add('show'), 100);
    setTimeout(() => {
        achievementEl.classList.remove('show');
        setTimeout(() => achievementEl.remove(), 300);
    }, 4000);
}

// Request permissions on load
requestNotificationPermission();

// Event listeners
techniqueCards.forEach(card => {
    card.addEventListener('click', (e) => {
        if (e.target.classList.contains('favorite-icon')) {
            e.stopPropagation();
            toggleFavorite(e.target.dataset.technique);
            return;
        }
        
        if (isBreathing) return;
        
        const technique = card.dataset.technique;
        

        
        techniqueCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        currentTechnique = technique;
        instruction.textContent = 'READY';
    });
});

// Favorite icons click handlers
document.querySelectorAll('.favorite-icon').forEach(icon => {
    icon.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(e.target.dataset.technique);
    });
});

toggleBtn.addEventListener('click', toggleBreathing);
settingsBtn.addEventListener('click', () => settingsModal.classList.add('active'));
closeModal.addEventListener('click', () => settingsModal.classList.remove('active'));
if (chartBtn) chartBtn.addEventListener('click', showProgressChart);
if (dashboardBtn) dashboardBtn.addEventListener('click', showDashboard);
if (closeDashboard) closeDashboard.addEventListener('click', hideDashboard);
if (themeBtn) themeBtn.addEventListener('click', showThemeSelector);
if (closeTheme) closeTheme.addEventListener('click', hideThemeSelector);
if (closeCustom) closeCustom.addEventListener('click', () => customModal.classList.remove('active'));
if (infoBtn) infoBtn.addEventListener('click', () => infoModal.classList.add('active'));
if (closeInfo) closeInfo.addEventListener('click', () => infoModal.classList.remove('active'));

// Quick mute button
if (quickMuteBtn) {
    quickMuteBtn.addEventListener('click', () => {
        audioEnabled = !audioEnabled;
        quickMuteBtn.textContent = audioEnabled ? '🔊' : '🔇';
        quickMuteBtn.classList.toggle('muted', !audioEnabled);
        
        // Also update the settings toggle
        if (audioToggle) audioToggle.checked = audioEnabled;
        
        // Stop background sound if muted
        if (!audioEnabled && backgroundAudio) {
            stopBackgroundSound();
        } else if (audioEnabled && isBreathing && backgroundSound.value !== 'none') {
            playBackgroundSound(backgroundSound.value);
        }
    });
}

const fullscreenBtn = document.getElementById('fullscreenBtn');
if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleFullscreen);
favoritesBtn.addEventListener('click', showFavorites);
closeChart.addEventListener('click', () => chartModal.classList.remove('active'));
closeFavorites.addEventListener('click', () => favoritesModal.classList.remove('active'));

audioToggle.addEventListener('change', (e) => {
    audioEnabled = e.target.checked;
});

hapticToggle.addEventListener('change', (e) => {
    hapticEnabled = e.target.checked;
});

backgroundSound.addEventListener('change', (e) => {
    if (backgroundAudio) {
        stopBackgroundSound();
    }
    if (e.target.value !== 'none' && isBreathing) {
        playBackgroundSound(e.target.value);
    }
});

volumeControl.addEventListener('input', (e) => {
    if (backgroundAudio) {
        backgroundAudio.gain.gain.value = e.target.value / 100;
    }
});

// Setup apply custom button handler using event delegation
document.addEventListener('click', function(e) {
    // Check if clicked element or its parent is the apply button
    const target = e.target.closest('#applyCustom');
    if (target) {
        e.preventDefault();
        e.stopPropagation();
        
        console.log('Apply & Start clicked');
        
        const inhaleInput = document.getElementById('customInhale');
        const holdInput = document.getElementById('customHold');
        const exhaleInput = document.getElementById('customExhale');
        
        if (!inhaleInput || !holdInput || !exhaleInput) {
            console.error('Input fields not found');
            return;
        }
        
        const inhale = parseInt(inhaleInput.value) * 1000;
        const hold = parseInt(holdInput.value) * 1000;
        const exhale = parseInt(exhaleInput.value) * 1000;
        
        console.log('Custom timing:', inhale, hold, exhale);
        
        techniques.custom.steps = [
            { action: 'inhale', duration: inhale, text: 'Inhale (nose)', frequency: 396 },
            { action: 'hold', duration: hold, text: 'Hold', frequency: 528 },
            { action: 'exhale', duration: exhale, text: 'Exhale (nose)', frequency: 432 }
        ];
        
        if (hold === 0) {
            techniques.custom.steps.splice(1, 1);
        }
        
        currentTechnique = 'custom';
        techniqueCards.forEach(c => c.classList.remove('active'));
        const customCard = document.querySelector('[data-technique="custom"]');
        if (customCard) customCard.classList.add('active');
        
        // Close modal
        const modal = document.getElementById('customModal');
        if (modal) {
            modal.classList.remove('active');
            console.log('Modal closed');
        }
        
        // Start breathing immediately
        if (instruction) instruction.textContent = 'READY';
        console.log('Starting breathing...');
        startBreathing();
    }
}, true); // Use capture phase to catch the event earlier

function resizeCanvas() {
    particlesCanvas.width = window.innerWidth;
    particlesCanvas.height = window.innerHeight;
    breathingCanvas.width = 280;
    breathingCanvas.height = 280;
}

function initParticles() {
    particles = [];
    for (let i = 0; i < 50; i++) {
        particles.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            size: Math.random() * 2 + 1,
            opacity: Math.random() * 0.5
        });
    }
    animateParticles();
}

function animateParticles() {
    particlesCtx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);
    
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        
        if (p.x < 0 || p.x > particlesCanvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > particlesCanvas.height) p.vy *= -1;
        
        particlesCtx.beginPath();
        particlesCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        particlesCtx.fillStyle = `rgba(99, 102, 241, ${p.opacity})`;
        particlesCtx.fill();
    });
    
    requestAnimationFrame(animateParticles);
}

function animateBreathingParticles() {
    if (!isBreathing) return;
    
    breathingCtx.clearRect(0, 0, breathingCanvas.width, breathingCanvas.height);
    
    // Add new particles
    if (Math.random() < 0.3) {
        breathingParticles.push({
            x: breathingCanvas.width / 2,
            y: breathingCanvas.height / 2,
            angle: Math.random() * Math.PI * 2,
            speed: Math.random() * 2 + 1,
            size: Math.random() * 3 + 1,
            life: 1
        });
    }
    
    // Update and draw particles
    breathingParticles = breathingParticles.filter(p => {
        p.x += Math.cos(p.angle) * p.speed;
        p.y += Math.sin(p.angle) * p.speed;
        p.life -= 0.01;
        
        if (p.life > 0) {
            breathingCtx.beginPath();
            breathingCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            breathingCtx.fillStyle = `rgba(34, 211, 238, ${p.life * 0.5})`;
            breathingCtx.fill();
            return true;
        }
        return false;
    });
    
    requestAnimationFrame(animateBreathingParticles);
}

function initAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playTone(frequency, duration) {
    if (!audioEnabled) return;
    
    initAudioContext();
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration / 1000);
}

function generateNoise(type, volume = 0.5) {
    initAudioContext();
    
    const bufferSize = 4096;
    const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    if (type === 'white') {
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
    } else if (type === 'pink' || type === 'brown') {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
            output[i] *= 0.11;
            b6 = white * 0.115926;
        }
    }
    
    const noise = audioContext.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;
    
    const gainNode = audioContext.createGain();
    gainNode.gain.value = volume * (volumeControl.value / 100);
    
    noise.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    return { source: noise, gain: gainNode };
}

function playBackgroundSound(soundType) {
    if (soundType === 'none') return;
    
    const soundGenerator = backgroundSounds[soundType];
    if (soundGenerator) {
        backgroundAudio = soundGenerator();
        backgroundAudio.source.start();
    }
}

function stopBackgroundSound() {
    if (backgroundAudio) {
        backgroundAudio.source.stop();
        backgroundAudio = null;
    }
}

function vibrate(pattern) {
    if (hapticEnabled && 'vibrate' in navigator) {
        navigator.vibrate(pattern);
    }
}

function toggleBreathing() {
    if (isBreathing) {
        stopBreathing();
    } else {
        startBreathing();
    }
}

function startBreathing() {
    if (isBreathing) return;
    
    isBreathing = true;
    currentStep = 0;
    sessionStartTime = Date.now();
    elapsedSeconds = 0;
    breathCycles = 0;
    toggleBtn.textContent = 'Stop';
    toggleBtn.classList.add('stop');
    
    // Add breathing-active class to body for focus mode
    document.body.classList.add('breathing-active');
    
    // Prevent screen sleep
    requestWakeLock();
    
    // Show technique name at bottom
    const techniqueLabel = document.getElementById('techniqueLabel');
    if (techniqueLabel) {
        techniqueLabel.textContent = techniques[currentTechnique].name;
    }
    
    const bgSound = backgroundSound.value;
    if (bgSound !== 'none') {
        playBackgroundSound(bgSound);
    }
    
    animateBreathingParticles();
    executeBreathingStep();
}

function executeBreathingStep() {
    if (!isBreathing) return;
    
    const technique = techniques[currentTechnique];
    const step = technique.steps[currentStep];
    
    breathingCircle.className = 'breathing-circle ' + step.action;
    instruction.textContent = step.text;
    
    if (step.action === 'inhale' && currentStep === 0) {
        breathCycles++;
    }
    
    playTone(step.frequency, 200);
    
    if (step.action === 'inhale') {
        vibrate([100, 50, 100]);
    } else if (step.action === 'exhale') {
        vibrate([200]);
    }
    
    breathingInterval = setTimeout(() => {
        currentStep = (currentStep + 1) % technique.steps.length;
        executeBreathingStep();
    }, step.duration);
}

function stopBreathing() {
    isBreathing = false;
    clearTimeout(breathingInterval);
    breathingCircle.className = 'breathing-circle';
    instruction.textContent = 'Session complete';
    toggleBtn.textContent = 'Start';
    toggleBtn.classList.remove('stop');
    breathingParticles = [];
    
    // Remove breathing-active class to restore UI
    document.body.classList.remove('breathing-active');
    
    // Release wake lock
    releaseWakeLock();
    
    // Hide technique label
    const techniqueLabel = document.getElementById('techniqueLabel');
    if (techniqueLabel) {
        techniqueLabel.textContent = '';
    }
    
    stopBackgroundSound();
    
    if (sessionStartTime) {
        const sessionDuration = Math.floor((Date.now() - sessionStartTime) / 1000 / 60);
        const sessionSeconds = Math.floor((Date.now() - sessionStartTime) / 1000);
        if (sessionSeconds >= 10) { // At least 10 seconds
            stats.totalSessions++;
            stats.totalMinutes += sessionDuration;
            stats.sessionHistory.push({
                date: new Date().toISOString(),
                duration: sessionDuration,
                technique: currentTechnique
            });
            updateStreak();
            saveStats();
            updateStatsDisplay();
            checkAchievements();
            
            // Show completion summary
            showCompletionSummary(sessionSeconds, breathCycles);
        }
    }
}

function showCompletionSummary(seconds, cycles) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    const timeText = minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
    
    const summaryEl = document.createElement('div');
    summaryEl.className = 'completion-summary';
    summaryEl.innerHTML = `
        <div class="summary-content">
            <div class="summary-icon">✨</div>
            <h3>Session Complete</h3>
            <div class="summary-stats">
                <div class="summary-stat">
                    <div class="summary-value">${timeText}</div>
                    <div class="summary-label">Duration</div>
                </div>
                <div class="summary-stat">
                    <div class="summary-value">${cycles}</div>
                    <div class="summary-label">Cycles</div>
                </div>
            </div>
            <button class="control-btn" onclick="this.parentElement.parentElement.remove()">Continue</button>
        </div>
    `;
    document.body.appendChild(summaryEl);
    
    setTimeout(() => summaryEl.classList.add('show'), 100);
}

function updateStreak() {
    const today = new Date().toDateString();
    const lastSession = stats.lastSessionDate ? new Date(stats.lastSessionDate).toDateString() : null;
    
    if (lastSession === today) {
        return;
    }
    
    if (!lastSession) {
        stats.currentStreak = 1;
    } else {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();
        
        if (lastSession === yesterdayStr) {
            stats.currentStreak++;
        } else {
            stats.currentStreak = 1;
        }
    }
    
    if (stats.currentStreak > stats.bestStreak) {
        stats.bestStreak = stats.currentStreak;
    }
    
    stats.lastSessionDate = new Date().toISOString();
}

function saveStats() {
    localStorage.setItem('breatheStats', JSON.stringify(stats));
}

function loadStats() {
    const saved = localStorage.getItem('breatheStats');
    if (saved) {
        stats = JSON.parse(saved);
    }
}

function updateStatsDisplay() {
    if (totalSessionsEl) totalSessionsEl.textContent = stats.totalSessions;
    if (totalMinutesEl) totalMinutesEl.textContent = stats.totalMinutes;
    if (currentStreakEl) currentStreakEl.textContent = stats.currentStreak;
    
    // Update dashboard stats
    const dashTotalSessions = document.getElementById('dashTotalSessions');
    const dashTotalMinutes = document.getElementById('dashTotalMinutes');
    const dashCurrentStreak = document.getElementById('dashCurrentStreak');
    
    if (dashTotalSessions) dashTotalSessions.textContent = stats.totalSessions;
    if (dashTotalMinutes) dashTotalMinutes.textContent = stats.totalMinutes;
    if (dashCurrentStreak) dashCurrentStreak.textContent = stats.currentStreak;
}

function showDashboard() {
    dashboardOverlay.classList.add('active');
    updateStatsDisplay();
}

function hideDashboard() {
    dashboardOverlay.classList.remove('active');
}

function showThemeSelector() {
    themeModal.classList.add('active');
}

function hideThemeSelector() {
    themeModal.classList.remove('active');
}

function setTheme(theme) {
    document.body.className = theme;
    localStorage.setItem('breathTheme', theme);
    hideThemeSelector();
}

// Load saved theme
const savedTheme = localStorage.getItem('breathTheme');
if (savedTheme) {
    document.body.className = savedTheme;
}

function showProgressChart() {
    chartModal.classList.add('active');
    
    const canvas = document.getElementById('progressChart');
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = 300;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Get last 7 days of data
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toDateString();
        
        const dayMinutes = stats.sessionHistory
            .filter(s => new Date(s.date).toDateString() === dateStr)
            .reduce((sum, s) => sum + s.duration, 0);
        
        last7Days.push({ date: dateStr.slice(0, 3), minutes: dayMinutes });
    }
    
    // Draw chart
    const maxMinutes = Math.max(...last7Days.map(d => d.minutes), 10);
    const barWidth = canvas.width / 7 - 20;
    const chartHeight = canvas.height - 60;
    
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    
    last7Days.forEach((day, i) => {
        const x = i * (canvas.width / 7) + 10;
        const barHeight = (day.minutes / maxMinutes) * chartHeight;
        const y = canvas.height - barHeight - 30;
        
        // Bar
        ctx.fillStyle = '#6366f1';
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Label
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText(day.date, x + barWidth / 2, canvas.height - 10);
        
        // Value
        if (day.minutes > 0) {
            ctx.fillStyle = '#f1f5f9';
            ctx.fillText(day.minutes + 'm', x + barWidth / 2, y - 5);
        }
    });
    
    // Update stats
    document.getElementById('chartTotalTime').textContent = stats.totalMinutes + ' min';
    const avgSession = stats.totalSessions > 0 ? Math.round(stats.totalMinutes / stats.totalSessions) : 0;
    document.getElementById('chartAvgSession').textContent = avgSession + ' min';
    document.getElementById('chartBestStreak').textContent = stats.bestStreak + ' days';
}

function toggleFavorite(technique) {
    const index = stats.favorites.indexOf(technique);
    const icon = document.querySelector(`.favorite-icon[data-technique="${technique}"]`);
    
    if (index === -1) {
        stats.favorites.push(technique);
        icon.textContent = '★';
        icon.classList.add('favorited');
    } else {
        stats.favorites.splice(index, 1);
        icon.textContent = '☆';
        icon.classList.remove('favorited');
    }
    
    saveStats();
}

function initFavorites() {
    stats.favorites.forEach(technique => {
        const icon = document.querySelector(`.favorite-icon[data-technique="${technique}"]`);
        if (icon) {
            icon.textContent = '★';
            icon.classList.add('favorited');
        }
    });
}

function showFavorites() {
    favoritesModal.classList.add('active');
    const list = document.getElementById('favoritesList');
    
    if (stats.favorites.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: var(--text-dim);">No favorites yet. Click ☆ on any technique to add it.</p>';
        return;
    }
    
    list.innerHTML = stats.favorites.map(tech => {
        const technique = techniques[tech];
        return `
            <div class="favorite-item">
                <div>
                    <h4>${technique.name}</h4>
                    <p>${techniqueCards[0].parentElement.querySelector(`[data-technique="${tech}"] p`).textContent}</p>
                </div>
                <button class="control-btn" onclick="selectTechnique('${tech}')">Use</button>
            </div>
        `;
    }).join('');
}

window.selectTechnique = function(tech) {
    currentTechnique = tech;
    techniqueCards.forEach(c => c.classList.remove('active'));
    document.querySelector(`[data-technique="${tech}"]`).classList.add('active');
    favoritesModal.classList.remove('active');
    instruction.textContent = 'READY';
};

// Close modals on outside click
[settingsModal, chartModal, favoritesModal, customModal].forEach(modal => {
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    }
});


// Share progress
function shareProgress() {
    const text = `I've completed ${stats.totalSessions} breathing sessions on BreathProtocol! 🌬️\n${stats.totalMinutes} minutes practiced | ${stats.currentStreak} day streak 🔥`;
    
    if (navigator.share) {
        navigator.share({
            title: 'BreathProtocol Progress',
            text: text,
            url: window.location.href
        }).catch(err => console.log('Share error:', err));
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(text).then(() => {
            alert('Progress copied to clipboard!');
        });
    }
}

// Daily reminder system
function scheduleDailyReminder() {
    if ('Notification' in window && Notification.permission === 'granted') {
        const reminderTime = localStorage.getItem('reminderTime') || '09:00';
        const [hours, minutes] = reminderTime.split(':');
        
        const now = new Date();
        const scheduledTime = new Date();
        scheduledTime.setHours(parseInt(hours), parseInt(minutes), 0);
        
        if (scheduledTime < now) {
            scheduledTime.setDate(scheduledTime.getDate() + 1);
        }
        
        const timeUntilReminder = scheduledTime - now;
        
        setTimeout(() => {
            new Notification('BreathProtocol Reminder', {
                body: 'Time for your daily breathing practice 🌬️',
                icon: '/icon-192.png',
                badge: '/icon-192.png',
                tag: 'daily-reminder'
            });
            scheduleDailyReminder(); // Schedule next day
        }, timeUntilReminder);
    }
}

// Initialize reminders
scheduleDailyReminder();

// Export stats
function exportStats() {
    const data = {
        totalSessions: stats.totalSessions,
        totalMinutes: stats.totalMinutes,
        currentStreak: stats.currentStreak,
        bestStreak: stats.bestStreak,
        sessionHistory: stats.sessionHistory,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `breathprotocol-stats-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// Make functions globally accessible
window.shareProgress = shareProgress;
window.exportStats = exportStats;
