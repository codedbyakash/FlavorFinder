// DOM Elements
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const mealsContainer = document.getElementById('meals');
const mealDetailsContainer = document.getElementById('meal-details');
const backBtn = document.getElementById('back-btn');
const errorContainer = document.getElementById('error-container');
const resultHeading = document.getElementById('result-heading');
const searchesTodayElement = document.getElementById('searches-today');

// API URLs
const BASE_URL = 'https://www.themealdb.com/api/json/v1/1/';
const SEARCH_URL = `${BASE_URL}search.php?s=`;
const LOOKUP_URL = `${BASE_URL}lookup.php?i=`;

// State variables
let searchCount = 0;

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

// Quick search functionality
document.querySelectorAll('.quick-tag').forEach(tag => {
    tag.addEventListener('click', () => {
        const searchTerm = tag.getAttribute('data-search');
        searchInput.value = searchTerm;
        performSearch(searchTerm);
    });
});

searchBtn.addEventListener('click', () => {
    const searchTerm = searchInput.value.trim();
    if (searchTerm) {
        performSearch(searchTerm);
    }
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const searchTerm = searchInput.value.trim();
        if (searchTerm) {
            performSearch(searchTerm);
        }
    }
});

backBtn.addEventListener('click', hideMealDetails);

// Add click handler for meal cards
mealsContainer.addEventListener('click', handleMealClick);

// Main Functions
async function performSearch(searchTerm) {
    showLoading();
    hideError();
    hideMealDetails();
    
    searchCount++;
    searchesTodayElement.textContent = searchCount;
    
    try {
        const response = await fetch(`${SEARCH_URL}${searchTerm}`);
        const data = await response.json();
        
        if (data.meals) {
            displayMeals(data.meals, searchTerm);
        } else {
            showError();
            clearMeals();
        }
    } catch (error) {
        console.error('Error fetching meals:', error);
        showError();
        clearMeals();
    }
}

function displayMeals(meals, searchTerm) {
    resultHeading.innerHTML = `<h2 class="section-title">Found ${meals.length} amazing recipes for "${searchTerm}"</h2>`;
    
    mealsContainer.innerHTML = '';
    
    meals.forEach((meal, index) => {
        const mealElement = document.createElement('div');
        mealElement.className = 'meal-card fade-in';
        mealElement.style.animationDelay = `${index * 0.1}s`;
        mealElement.setAttribute('data-meal-id', meal.idMeal);
        
        const difficulty = getDifficulty();
        const estimatedTime = getEstimatedTime();
        
        mealElement.innerHTML = `
            <div style="position: relative; overflow: hidden;">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="meal-image">
                <div class="meal-overlay">
                    <i class="fas fa-eye"></i> View Recipe
                </div>
            </div>
            <div class="meal-info">
                <h3 class="meal-title">${meal.strMeal}</h3>
                <span class="meal-category">${meal.strCategory}</span>
                <div class="meal-meta">
                    <div class="meal-difficulty difficulty-${difficulty.toLowerCase()}">
                        <i class="fas fa-chart-bar"></i>
                        ${difficulty}
                    </div>
                    <div class="meal-time">
                        <i class="fas fa-clock"></i>
                        ${estimatedTime}
                    </div>
                </div>
            </div>
        `;
        
        mealsContainer.appendChild(mealElement);
    });
}

async function handleMealClick(e) {
    const mealCard = e.target.closest('.meal-card');
    if (!mealCard) return;
    
    const mealId = mealCard.getAttribute('data-meal-id');
    
    if (mealId) {
        await showMealDetails(mealId);
    }
}

async function showMealDetails(mealId) {
    showLoading();
    
    try {
        const response = await fetch(`${LOOKUP_URL}${mealId}`);
        const data = await response.json();
        
        if (data.meals && data.meals[0]) {
            displayMealDetails(data.meals[0]);
        }
    } catch (error) {
        console.error('Error fetching meal details:', error);
        showError();
    }
}

function displayMealDetails(meal) {
    const ingredients = getIngredients(meal);
    
    const detailsHTML = `
        <div class="meal-details-content">
            <div>
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="meal-details-image">
            </div>
            <div class="meal-details-info">
                <h2>${meal.strMeal}</h2>
                <div class="meal-category">${meal.strCategory} • ${meal.strArea || 'International'}</div>
                
                <div class="ingredients-section">
                    <h3><i class="fas fa-shopping-basket"></i> Ingredients</h3>
                    <div class="ingredients-grid">
                        ${ingredients.map(ing => `
                            <div class="ingredient-item">
                                <i class="fas fa-check ingredient-icon"></i>
                                <span>${ing}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                ${meal.strYoutube ? `
                    <a href="${meal.strYoutube}" target="_blank" class="youtube-link">
                        <i class="fab fa-youtube"></i>
                        Watch Video Tutorial
                    </a>
                ` : ''}
            </div>
            
            <div class="instructions-section">
                <h3><i class="fas fa-list-ol"></i> Instructions</h3>
                <div class="instructions-text">
                    ${meal.strInstructions.replace(/\n/g, '<br><br>')}
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('meal-details-content').innerHTML = detailsHTML;
    mealDetailsContainer.classList.remove('hidden');
    mealsContainer.parentElement.style.display = 'none';
    resultHeading.style.display = 'none';
    
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getIngredients(meal) {
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim()) {
            ingredients.push(`${measure ? measure.trim() + ' ' : ''}${ingredient.trim()}`);
        }
    }
    return ingredients;
}

function getDifficulty() {
    const difficulties = ['Easy', 'Medium', 'Hard'];
    return difficulties[Math.floor(Math.random() * difficulties.length)];
}

function getEstimatedTime() {
    const times = ['15 min', '30 min', '45 min', '1 hour', '1.5 hours'];
    return times[Math.floor(Math.random() * times.length)];
}

function showLoading() {
    mealsContainer.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
        </div>
    `;
}

function showError() {
    errorContainer.classList.remove('hidden');
}

function hideError() {
    errorContainer.classList.add('hidden');
}

function clearMeals() {
    mealsContainer.innerHTML = '';
    resultHeading.innerHTML = '';
}

function hideMealDetails() {
    mealDetailsContainer.classList.add('hidden');
    mealsContainer.parentElement.style.display = 'block';
    resultHeading.style.display = 'block';
}

function initializeApp() {
    // Initialize with a random search
    const initialSearches = ['chicken', 'pasta', 'beef', 'fish'];
    const randomSearch = initialSearches[Math.floor(Math.random() * initialSearches.length)];
    setTimeout(() => performSearch(randomSearch), 1000);
}