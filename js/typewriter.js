const greetings = [
    "Hey there! How are you doing today?",
    "Welcome! What's on your mind?",
    "Hello! Ready to be productive?",
    "Hi! Let's make today count!",
    "Greetings! How's your day going?"
];

function typeGreeting() {
    const greetingElement = document.getElementById('greeting');
    const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
    
    let index = 0;
    greetingElement.textContent = '';
    
    function type() {
        if (index < randomGreeting.length) {
            greetingElement.textContent += randomGreeting.charAt(index);
            index++;
            setTimeout(type, 50); // 50ms delay between characters
        }
    }
    
    type();
}

// Type greeting when page loads
window.addEventListener('load', typeGreeting);
