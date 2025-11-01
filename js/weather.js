const API_KEY = 'a673e4ec04f4b07071b8000fa9789fa7';
let locationAttempted = false;

console.log('=== Weather.js Starting ===');

// Update weather on page load
window.addEventListener('load', () => {
    console.log('Window loaded, initializing weather...');
    initializeWeather();
});

function initializeWeather() {
    console.log('Initializing weather...');
    
    // First, try to get location
    if (navigator.geolocation) {
        console.log('Geolocation API available');
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                console.log('✓ Geolocation SUCCESS');
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                console.log('Coordinates:', lat, lon);
                locationAttempted = true;
                fetchWeatherByCoordinates(lat, lon);
            },
            (error) => {
                console.warn('✗ Geolocation ERROR:', error.code, error.message);
                locationAttempted = true;
                // Still try to fetch with a default location
                console.log('Using IP geolocation as fallback...');
                fetchWeatherByIPGeolocation();
            },
            {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 0
            }
        );
    } else {
        console.error('Geolocation API NOT available');
        fetchWeatherByIPGeolocation();
    }
    
    // Auto-refresh every 10 minutes
    setInterval(() => {
        console.log('Auto-refreshing weather...');
        initializeWeather();
    }, 10 * 60 * 1000);
}

function fetchWeatherByIPGeolocation() {
    // Use IP-based geolocation as fallback
    console.log('Fetching location via IP geolocation...');
    
    fetch('https://ipapi.co/json/')
        .then(response => response.json())
        .then(data => {
            console.log('✓ IP Geolocation data:', data);
            if (data.latitude && data.longitude) {
                console.log('Got coordinates from IP:', data.latitude, data.longitude);
                fetchWeatherByCoordinates(data.latitude, data.longitude);
            } else {
                throw new Error('No coordinates in IP response');
            }
        })
        .catch(error => {
            console.error('✗ IP Geolocation failed:', error);
            // Final fallback
            console.log('Using hardcoded fallback location: London');
            fetchWeatherByCoordinates(51.5074, -0.1278);
        });
}

function fetchWeatherByCoordinates(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    
    console.log('Fetching weather from OpenWeatherMap...');
    console.log('URL:', url);
    
    fetch(url)
        .then(response => {
            console.log('OpenWeatherMap response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            return response.json();
        })
        .then(data => {
            console.log('✓ Weather data received:', data);
            
            if (data.cod && data.cod !== 200) {
                throw new Error(`API Error: ${data.message}`);
            }
            
            updateWeatherDisplay(data);
        })
        .catch(error => {
            console.error('✗ Weather fetch failed:', error);
            displayWeatherError(error.message);
        });
}

function updateWeatherDisplay(data) {
    console.log('Updating weather display...');
    
    try {
        const location = document.getElementById('weatherLocation');
        const temp = document.getElementById('weatherTemp');
        const description = document.getElementById('weatherDescription');
        const humidity = document.getElementById('weatherHumidity');
        const wind = document.getElementById('weatherWind');
        
        if (!location || !temp || !description || !humidity || !wind) {
            console.error('Weather elements not found in DOM');
            return;
        }
        
        // Extract data with fallbacks
        const cityName = data.name || 'Unknown';
        const country = (data.sys && data.sys.country) || 'XX';
        const temperature = Math.round(data.main.temp);
        const weatherType = (data.weather[0] && data.weather[0].main) || 'Unknown';
        const humidityValue = data.main.humidity || '--';
        const windSpeed = Math.round((data.wind.speed).toFixed(2) * 3.6);
        
        // Update DOM
        location.textContent = `${cityName}, ${country}`;
        temp.textContent = `${temperature}°C`;
        description.textContent = weatherType;
        humidity.textContent = `${humidityValue}%`;
        wind.textContent = `${windSpeed} km/h`;
        
        console.log('✓ Weather display updated successfully');
        console.log(`Weather: ${temperature}°C in ${cityName}`);
        
    } catch (error) {
        console.error('Error updating display:', error);
        displayWeatherError('Display error');
    }
}

function displayWeatherError(errorMessage) {
    console.log('Displaying error:', errorMessage);
    
    try {
        const location = document.getElementById('weatherLocation');
        const temp = document.getElementById('weatherTemp');
        const description = document.getElementById('weatherDescription');
        const humidity = document.getElementById('weatherHumidity');
        const wind = document.getElementById('weatherWind');
        
        if (location) location.textContent = 'Error';
        if (temp) temp.textContent = '--°C';
        if (description) description.textContent = errorMessage;
        if (humidity) humidity.textContent = '--%';
        if (wind) wind.textContent = '-- m/s';
        
        // Make clickable to retry
        const widget = document.querySelector('.weather-widget');
        if (widget) {
            widget.style.cursor = 'pointer';
            widget.style.opacity = '0.7';
            widget.title = 'Click to retry';
            widget.onclick = () => {
                console.log('Retrying weather fetch...');
                widget.style.opacity = '1';
                widget.onclick = null;
                initializeWeather();
            };
        }
    } catch (error) {
        console.error('Error displaying error message:', error);
    }
}

console.log('=== Weather.js Loaded Successfully ===');
