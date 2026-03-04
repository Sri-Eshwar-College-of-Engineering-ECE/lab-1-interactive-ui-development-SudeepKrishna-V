// Dynamic Information Portal - Main JavaScript File

// Global variables
let currentData = [];
let currentDataType = '';

// DOM Elements
const loadingIndicator = document.getElementById('loadingIndicator');
const errorMessage = document.getElementById('errorMessage');
const contentGrid = document.getElementById('contentGrid');
const noResults = document.getElementById('noResults');
const searchInput = document.getElementById('searchInput');
const darkModeToggle = document.getElementById('darkModeToggle');

// Button elements
const loadPostsBtn = document.getElementById('loadPosts');
const loadUsersBtn = document.getElementById('loadUsers');
const loadCommentsBtn = document.getElementById('loadComments');
const searchBtn = document.getElementById('searchBtn');

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    loadInitialData();
    initializeDarkMode();
});

// Event Listeners
function initializeEventListeners() {
    loadPostsBtn.addEventListener('click', () => fetchData('posts'));
    loadUsersBtn.addEventListener('click', () => fetchData('users'));
    loadCommentsBtn.addEventListener('click', () => fetchData('comments'));
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    darkModeToggle.addEventListener('click', toggleDarkMode);
}

// Dark Mode functionality
function initializeDarkMode() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateDarkModeIcon(savedTheme);
}

function toggleDarkMode() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateDarkModeIcon(newTheme);
}

function updateDarkModeIcon(theme) {
    const icon = darkModeToggle.querySelector('.icon');
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// API Data Fetching with Promises
function fetchData(dataType) {
    currentDataType = dataType;
    showLoading();
    hideError();
    hideNoResults();
    
    // Create a promise that simulates network delay and fetches data
    const dataPromise = new Promise((resolve, reject) => {
        // Simulate network delay
        setTimeout(() => {
            const apiUrl = getApiUrl(dataType);
            
            fetch(apiUrl)
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    return response.json();
                })
                .then(data => {
                    resolve(data);
                })
                .catch(error => {
                    reject(error);
                });
        }, 1000); // 1 second delay to show loading spinner
    });
    
    // Handle the promise
    dataPromise
        .then(data => {
            currentData = data;
            renderData(data, dataType);
            hideLoading();
        })
        .catch(error => {
            console.error('Error fetching data:', error);
            showError();
            hideLoading();
        });
}

// Get appropriate API URL based on data type
function getApiUrl(dataType) {
    const baseUrl = 'https://jsonplaceholder.typicode.com';
    
    switch(dataType) {
        case 'posts':
            return `${baseUrl}/posts?_limit=20`;
        case 'users':
            return `${baseUrl}/users`;
        case 'comments':
            return `${baseUrl}/comments?_limit=20`;
        default:
            return `${baseUrl}/posts`;
    }
}

// Render data to the DOM
function renderData(data, dataType) {
    contentGrid.innerHTML = '';
    
    if (data.length === 0) {
        showNoResults();
        return;
    }
    
    data.forEach(item => {
        const card = createCard(item, dataType);
        contentGrid.appendChild(card);
    });
}

// Create individual card elements
function createCard(item, dataType) {
    const card = document.createElement('article');
    card.className = 'card';
    
    let cardContent = '';
    
    switch(dataType) {
        case 'posts':
            cardContent = `
                <div class="card-id">#${item.id}</div>
                <h3 class="card-title">${escapeHtml(item.title)}</h3>
                <p class="card-body">${escapeHtml(item.body)}</p>
                <div class="card-meta">
                    <span>User ID: ${item.userId}</span>
                    <span>Post ID: ${item.id}</span>
                </div>
            `;
            break;
            
        case 'users':
            cardContent = `
                <div class="card-id">#${item.id}</div>
                <h3 class="card-title">${escapeHtml(item.name)}</h3>
                <p class="card-body">
                    <strong>Email:</strong> ${escapeHtml(item.email)}<br>
                    <strong>Phone:</strong> ${escapeHtml(item.phone)}<br>
                    <strong>Website:</strong> ${escapeHtml(item.website)}
                </p>
                <div class="card-meta">
                    <span>Username: ${escapeHtml(item.username)}</span>
                    <span>Company: ${escapeHtml(item.company.name)}</span>
                </div>
            `;
            break;
            
        case 'comments':
            cardContent = `
                <div class="card-id">#${item.id}</div>
                <h3 class="card-title">${escapeHtml(item.name)}</h3>
                <p class="card-body">${escapeHtml(item.body)}</p>
                <div class="card-meta">
                    <span>Email: ${escapeHtml(item.email)}</span>
                    <span>Post ID: ${item.postId}</span>
                </div>
            `;
            break;
    }
    
    card.innerHTML = cardContent;
    
    // Add click event to card for potential expansion
    card.addEventListener('click', () => {
        handleCardClick(item, dataType);
    });
    
    return card;
}

// Handle card click events
function handleCardClick(item, dataType) {
    console.log(`Card clicked: ${dataType}`, item);
    // You can add modal functionality or detailed view here
}

// Search functionality
function performSearch() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (!searchTerm) {
        renderData(currentData, currentDataType);
        return;
    }
    
    if (currentData.length === 0) {
        showError();
        return;
    }
    
    const filteredData = filterData(currentData, searchTerm, currentDataType);
    
    if (filteredData.length === 0) {
        showNoResults();
        contentGrid.innerHTML = '';
    } else {
        hideNoResults();
        renderData(filteredData, currentDataType);
    }
}

// Filter data based on search term
function filterData(data, searchTerm, dataType) {
    return data.filter(item => {
        switch(dataType) {
            case 'posts':
                return item.title.toLowerCase().includes(searchTerm) || 
                       item.body.toLowerCase().includes(searchTerm);
                       
            case 'users':
                return item.name.toLowerCase().includes(searchTerm) || 
                       item.email.toLowerCase().includes(searchTerm) ||
                       item.username.toLowerCase().includes(searchTerm) ||
                       item.company.name.toLowerCase().includes(searchTerm);
                       
            case 'comments':
                return item.name.toLowerCase().includes(searchTerm) || 
                       item.email.toLowerCase().includes(searchTerm) ||
                       item.body.toLowerCase().includes(searchTerm);
                       
            default:
                return false;
        }
    });
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Loading state management
function showLoading() {
    loadingIndicator.classList.remove('hidden');
    contentGrid.style.opacity = '0.5';
}

function hideLoading() {
    loadingIndicator.classList.add('hidden');
    contentGrid.style.opacity = '1';
}

// Error state management
function showError() {
    errorMessage.classList.remove('hidden');
    contentGrid.innerHTML = '';
}

function hideError() {
    errorMessage.classList.add('hidden');
}

// No results state management
function showNoResults() {
    noResults.classList.remove('hidden');
}

function hideNoResults() {
    noResults.classList.add('hidden');
}

// Load initial data
function loadInitialData() {
    fetchData('posts');
}

// Additional utility functions

// Debounce function for search (optional enhancement)
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add real-time search with debouncing
const debouncedSearch = debounce(performSearch, 300);
searchInput.addEventListener('input', debouncedSearch);

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
    }
    
    // Escape to clear search
    if (e.key === 'Escape' && document.activeElement === searchInput) {
        searchInput.value = '';
        searchInput.blur();
        renderData(currentData, currentDataType);
    }
});

// Add smooth scroll animations
function animateOnScroll() {
    const cards = document.querySelectorAll('.card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });
    
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(card);
    });
}

// Call animation function after data is rendered
const originalRenderData = renderData;
renderData = function(data, dataType) {
    originalRenderData(data, dataType);
    setTimeout(animateOnScroll, 100);
};

// Performance optimization: Virtual scrolling for large datasets
function implementVirtualScrolling() {
    // This is a placeholder for virtual scrolling implementation
    // For large datasets, you would implement virtual scrolling here
    console.log('Virtual scrolling can be implemented for better performance with large datasets');
}

// Service Worker registration for offline support (optional)
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        // This would register a service worker for offline functionality
        console.log('Service Worker support detected');
    }
}

// Initialize performance optimizations
registerServiceWorker();

// Export functions for potential testing
window.PortalApp = {
    fetchData,
    performSearch,
    toggleDarkMode,
    currentData: () => currentData,
    currentDataType: () => currentDataType
};
