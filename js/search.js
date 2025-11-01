const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');

// Handle search form submission
searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const query = searchInput.value.trim();
    
    if (query === '') {
        alert('Please enter a search query!');
        return;
    }
    
    // Open Google search in a new tab
    const googleSearchUrl = `https://google.com/search?q=${encodeURIComponent(query)}`;
    window.open(googleSearchUrl, '_blank');
    
    // Clear the search input
    searchInput.value = '';
    searchInput.focus();
});

// Allow pressing Enter to search
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchForm.dispatchEvent(new Event('submit'));
    }
});

console.log('search.js loaded');
