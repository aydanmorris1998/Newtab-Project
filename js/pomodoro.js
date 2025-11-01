let timerInterval = null;
let isRunning = false;
let isPaused = false;
let timeLeft = 25 * 60;
let totalTime = 25 * 60;
let lastUpdateTime = Date.now();
let audioContext = null;

const timerDisplay = document.getElementById('timerDisplay');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const workTimeInput = document.getElementById('workTime');

// Format time to MM:SS
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Update display
function updateDisplay() {
    timerDisplay.textContent = formatTime(timeLeft);
}

// Initialize audio context early
function initializeAudioContext() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext && !audioContext) {
            audioContext = new AudioContext();
            // Resume immediately if suspended
            if (audioContext.state === 'suspended') {
                audioContext.resume().catch(e => console.log('Audio resume failed:', e));
            }
        }
    } catch (e) {
        console.log('Audio context initialization error:', e);
    }
}

// Play ding sound notification - plays even when tab is not active
function playDingSound() {
    try {
        // Initialize audio context if not already done
        if (!audioContext) {
            initializeAudioContext();
        }
        
        if (!audioContext) {
            console.log('Audio context not available');
            return;
        }
        
        // Resume audio context if suspended
        if (audioContext.state === 'suspended') {
            audioContext.resume().then(() => {
                createDingOscillators(audioContext);
            }).catch(e => {
                console.log('Audio context resume error:', e);
                createDingOscillators(audioContext);
            });
        } else {
            createDingOscillators(audioContext);
        }
    } catch (e) {
        console.log('Audio error:', e);
    }
}

function createDingOscillators(ctx) {
    try {
        // Create oscillators for a pleasant ding sound
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        // First note (higher frequency)
        osc1.frequency.value = 800;
        osc1.type = 'sine';
        
        // Second note (lower frequency) for harmony
        osc2.frequency.value = 600;
        osc2.type = 'sine';
        
        // Fade out envelope
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
        
        osc1.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + 0.8);
        
        osc2.start(ctx.currentTime + 0.1);
        osc2.stop(ctx.currentTime + 0.9);
    } catch (e) {
        console.log('Oscillator error:', e);
    }
}

// Accurate timer that compensates for background tab slowdown
function updateTimerAccurately() {
    const now = Date.now();
    const elapsed = Math.floor((now - lastUpdateTime) / 1000);
    
    if (elapsed >= 1) {
        timeLeft -= elapsed;
        lastUpdateTime = now;
        updateDisplay();
        
        if (timeLeft <= 0) {
            timeLeft = 0;
            completeSession();
        }
    }
}

// Start timer
function startTimer() {
    if (isRunning) return;
    
    // Initialize audio context when timer starts
    initializeAudioContext();
    
    isRunning = true;
    isPaused = false;
    startBtn.textContent = 'Running';
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    workTimeInput.disabled = true;
    lastUpdateTime = Date.now();
    
    // Use more frequent updates (100ms instead of 1000ms) to catch up with background tab slowdown
    timerInterval = setInterval(() => {
        updateTimerAccurately();
    }, 100);
}

// Pause/Resume timer
function pauseResume() {
    if (!isRunning) return;
    
    if (isPaused) {
        // Resume
        isPaused = false;
        pauseBtn.textContent = 'Pause';
        lastUpdateTime = Date.now();
        timerInterval = setInterval(() => {
            updateTimerAccurately();
        }, 100);
    } else {
        // Pause
        isPaused = true;
        pauseBtn.textContent = 'Resume';
        clearInterval(timerInterval);
    }
}

// Complete session
function completeSession() {
    clearInterval(timerInterval);
    isRunning = false;
    isPaused = false;
    
    // Play ding notification - works even when not on tab
    playDingSound();
    
    // Reset
    resetTimer();
}

// Reset timer
function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    isPaused = false;
    
    const workTime = parseInt(workTimeInput.value);
    timeLeft = workTime * 60;
    totalTime = timeLeft;
    lastUpdateTime = Date.now();
    
    updateDisplay();
    startBtn.textContent = 'Start';
    startBtn.disabled = false;
    pauseBtn.textContent = 'Pause';
    pauseBtn.disabled = false;
    workTimeInput.disabled = false;
}

// Update time when input changes
workTimeInput.addEventListener('change', () => {
    if (!isRunning) {
        timeLeft = parseInt(workTimeInput.value) * 60;
        totalTime = timeLeft;
        updateDisplay();
    }
});

// Resume audio on user interaction
document.addEventListener('click', () => {
    initializeAudioContext();
});

document.addEventListener('keydown', () => {
    initializeAudioContext();
});

// Event listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseResume);
resetBtn.addEventListener('click', resetTimer);

// Initialize audio context on page load
window.addEventListener('load', () => {
    initializeAudioContext();
});

// Initialize display
updateDisplay();

console.log('pomodoro.js loaded');
