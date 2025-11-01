// Array of celebration emojis
const celebrationEmojis = ['🎉', '🎊', '✨', '⭐', '🌟', '💫', '🎈', '🎁', '👏', '🙌', '💯', '🔥'];
let confettiEnabled = localStorage.getItem('confettiEnabled') !== 'false';

function createFallingEmojis() {
    // Check if confetti is enabled
    if (!confettiEnabled) {
        console.log('Confetti is disabled');
        return;
    }

    console.log('Falling emojis triggered');
    const container = document.getElementById('emojiContainer');
    
    if (!container) {
        console.error('Emoji container not found');
        return;
    }
    
    const emojiCount = 500;
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    
    for (let i = 0; i < emojiCount; i++) {
        const emoji = celebrationEmojis[Math.floor(Math.random() * celebrationEmojis.length)];
        const emojiElement = document.createElement('div');
        emojiElement.className = 'falling-emoji';
        emojiElement.textContent = emoji;
        
        // Spread emojis evenly across entire screen width
        const randomX = Math.random() * screenWidth;
        emojiElement.style.left = randomX + 'px';
        emojiElement.style.top = '-50px';
        
        // Random start delay for staggered effect
        const delay = Math.random() * 300;
        emojiElement.style.animationDelay = delay + 'ms';
        
        // Random sizes for depth effect
        const size = 30 + Math.random() * 30;
        emojiElement.style.fontSize = size + 'px';
        
        const speeds = ['fast', 'medium', 'slow'];
        const randomSpeed = speeds[Math.floor(Math.random() * speeds.length)];
        emojiElement.classList.add(randomSpeed);
        
        // More horizontal drift
        const drift = (Math.random() - 0.5) * 300;
        emojiElement.style.setProperty('--drift', drift + 'px');
        
        // Random rotation
        const rotation = Math.random() * 360;
        emojiElement.style.setProperty('--rotation', rotation + 'deg');
        
        container.appendChild(emojiElement);
        
        const duration = randomSpeed === 'fast' ? 2000 : randomSpeed === 'medium' ? 3000 : 4000;
        setTimeout(() => {
            if (emojiElement.parentElement) {
                emojiElement.remove();
            }
        }, duration + delay);
    }
}

// Setup confetti toggle
window.addEventListener('DOMContentLoaded', () => {
    const confettiToggle = document.getElementById('confettiToggle');
    
    // Set initial state
    confettiToggle.checked = confettiEnabled;
    
    // Listen for changes
    confettiToggle.addEventListener('change', () => {
        confettiEnabled = confettiToggle.checked;
        localStorage.setItem('confettiEnabled', confettiEnabled);
        console.log('Confetti ' + (confettiEnabled ? 'enabled' : 'disabled'));
    });
});

// Add drift and rotation animations to CSS dynamically
const driftStyle = document.createElement('style');
driftStyle.textContent = `
    @keyframes drift {
        0% { transform: translateX(0px) rotate(0deg); }
        100% { transform: translateX(var(--drift, 0px)) rotate(var(--rotation, 360deg)); }
    }
`;
document.head.appendChild(driftStyle);

console.log('confetti.js loaded');
