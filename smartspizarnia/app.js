// ==================== KONFIGURACJA ====================
// WKLEJ TUTAJ SWÓJ KLUCZ API GOOGLE GEMINI
// Wejdź na: https://ai.google.dev/
// Kliknij "Get API key" i skopiuj klucz

const GEMINI_API_KEY = "WKLEJ_TUTAJ_SWOJ_KLUCZ_API";
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

// ==================== DANE APLIKACJI ====================
let appData = {
    products: JSON.parse(localStorage.getItem('products')) || [
        { id: 1, name: "Pomidory Bio", quantity: 500, unit: "g", expiry: 1, category: "Warzywa" },
        { id: 2, name: "Marchewka", quantity: 2.5, unit: "kg", expiry: 3, category: "Warzywa" },
        { id: 3, name: "Truskawki", quantity: 1, unit: "kg", expiry: 0, category: "Owoce" },
        { id: 4, name: "Mleko Ekologiczne", quantity: 1, unit: "l", expiry: 2, category: "Nabiał" },
        { id: 5, name: "Ser Żółty", quantity: 200, unit: "g", expiry: 5, category: "Nabiał" },
        { id: 6, name: "Kurczak Filet", quantity: 800, unit: "g", expiry: 2, category: "Mięso" },
    ],
    shoppingList: JSON.parse(localStorage.getItem('shoppingList')) || [],
    exchangeOffers: JSON.parse(localStorage.getItem('exchangeOffers')) || [
        { id: 1, product: "Pomidory Bio", quantity: "2 kg", owner: "Anna Kowalski", avatar: "👩", desc: "Świeże, własnej uprawy", status: "available" },
        { id: 2, product: "Marchewka", quantity: "3 kg", owner: "Piotr Lewandowski", avatar: "👨", desc: "Ze swojego ogrodu", status: "available" },
        { id: 3, product: "Truskawki Organiczne", quantity: "1.5 kg", owner: "Maria Nowak", avatar: "👩‍🦰", desc: "Smaczne, bez pestycydów", status: "available" },
        { id: 4, product: "Sałata", quantity: "1 kg", owner: "Tomasz Górski", avatar: "👨‍💼", desc: "Świeża z rynku", status: "reserved" },
    ],
    userStats: JSON.parse(localStorage.getItem('userStats')) || {
        points: 1250,
        level: 5,
        xp: 650,
        savedFood: 2847.5,
        activeUsers: 1247,
        communityScore: 8.7
    }
};

// ==================== INICJALIZACJA ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    loadTheme();
    switchTab('dashboard');
    updateAllData();
    setupEventListeners();
    setTimeout(initCharts, 300);
}

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

// ==================== PRZEŁĄCZANIE ZAKŁADEK ====================
function switchTab(tabName) {
    // Ukryj wszystkie zakładki
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Pokaż wybraną zakładkę
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }

    // Aktualizuj przyciski menu
    document.querySelectorAll('.menu-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Przewiń na górę strony
    const mainContainer = document.querySelector('.main-container');
    if (mainContainer) {
        mainContainer.scrollTop = 0;
    }

    // Odśwież wykresy jeśli dashboard
    if (tabName === 'dashboard') {
        setTimeout(refreshCharts, 300);
    }
}

// ==================== MOTYW CIEMNY/JASNY ====================
function toggleTheme() {
    const body = document.body;
    const themeIcon = document.getElementById('themeIcon');
    const themeText = document.getElementById('themeText');

    body.classList.toggle('light-mode');

    if (body.classList.contains('light-mode')) {
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Tryb Jasny';
        localStorage.setItem('theme', 'light');
    } else {
        themeIcon.textContent = '🌙';
        themeText.textContent = 'Tryb Ciemny';
        localStorage.setItem('theme', 'dark');
    }
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    const body = document.body;
    const themeIcon = document.getElementById('themeIcon');
    const themeText = document.getElementById('themeText');

    if (savedTheme === 'light') {
        body.classList.add('light-mode');
        themeIcon.textContent = '☀️';
        themeText.textContent = 'Tryb Jasny';
    } else {
        body.classList.remove('light-mode');
        themeIcon.textContent = '🌙';
        themeText.textContent = 'Tryb Ciemny';
    }
}

// ==================== AKTUALIZACJA DANYCH ====================
function updateAllData() {
    updateLiveStats();
    renderUrgentProducts();
    renderFridgeProducts();
    renderExchangeOffers();
    renderShoppingList();
}

function updateLiveStats() {
    document.getElementById('activeUsers').textContent = appData.userStats.activeUsers.toLocaleString();
    document.getElementById('savedFood').textContent = (appData.userStats.savedFood / 1000).toFixed(1) + 'K kg';
    document.getElementById('userPointsTop').textContent = appData.userStats.points.toLocaleString();
    document.getElementById('userPointsDash').textContent = appData.userStats.points.toLocaleString();
    document.getElementById('savedFoodMain').textContent = appData.userStats.savedFood.toLocaleString();
    document.getElementById('communityScore').textContent = appData.userStats.communityScore;
    
    // Poziom
    document.getElementById('userLevel').textContent = appData.userStats.level;
    document.getElementById('userXP').textContent = appData.userStats.xp;
    document.getElementById('levelBarFill').style.width = (appData.userStats.xp % 100) + '%';

    // Licznik pilnych produktów
    const urgentCount = appData.products.filter(p => p.expiry <= 3).length;
    document.getElementById('urgentCount').textContent = urgentCount;
}

// ==================== DASHBOARD ====================
function renderUrgentProducts() {
    const container = document.getElementById('urgentProductsList');
    if (!container) return;

    const urgentProducts = appData.products.filter(p => p.expiry <= 3).sort((a, b) => a.expiry - b.expiry);

    if (urgentProducts.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">Wszystkie produkty są świeże! ✅</p>';
        return;
    }

    let html = '';
    urgentProducts.forEach(product => {
        const expiryText = product.expiry === 0 ? '⏰ Dziś!' : `⚠️ ${product.expiry} dni`;
        html += `
            <div class="product-alert-item">
                <div>
                    <div class="product-alert-name">📦 ${product.name}</div>
                    <div class="product-alert-meta">${product.quantity}${product.unit} • ${product.category}</div>
                </div>
                <div class="product-alert-expiry">${expiryText}</div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// ==================== LISTA ZAKUPÓW ====================
function addToShoppingList() {
    const name = document.getElementById('shoppingItemName').value.trim();
    const quantity = document.getElementById('shoppingItemQuantity').value.trim();
    const category = document.getElementById('shoppingItemCategory').value;
    const purchaseDate = document.getElementById('shoppingItemDate').value;

    if (!name || !quantity || !purchaseDate) {
        showNotification('Wypełnij wszystkie pola!', 'error');
        return;
    }

    const item = {
        id: Date.now(),
        name,
        quantity,
        category,
        purchaseDate,
        purchased: false,
        addedDate: new Date().toISOString()
    };

    appData.shoppingList.push(item);
    saveData();

    // Reset formularza
    document.getElementById('shoppingItemName').value = '';
    document.getElementById('shoppingItemQuantity').value = '';
    document.getElementById('shoppingItemDate').value = '';

    addPoints(5);
    renderShoppingList();
    showNotification('✅ Przedmiot dodany do listy! +5 pkt', 'success');
}

function renderShoppingList() {
    const container = document.getElementById('shoppingListContainer');
    if (!container) return;

    if (appData.shoppingList.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🛒</div>
                <p>Twoja lista zakupów jest pusta</p>
                <small>Dodaj produkty, które chcesz kupić</small>
            </div>
        `;
        return;
    }

    // Sortuj po dacie planowanego zakupu
    const sorted = [...appData.shoppingList].sort((a, b) => new Date(a.purchaseDate) - new Date(b.purchaseDate));

    let html = '';
    sorted.forEach((item, index) => {
        const purchaseDate = new Date(item.purchaseDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        purchaseDate.setHours(0, 0, 0, 0);

        const daysUntil = Math.ceil((purchaseDate - today) / (1000 * 60 * 60 * 24));
        let dateLabel = '';
        let urgencyClass = '';

        if (daysUntil < 0) {
            dateLabel = `⏰ Zaplanowane ${Math.abs(daysUntil)} dni temu`;
            urgencyClass = 'urgent';
        } else if (daysUntil === 0) {
            dateLabel = '📅 Dzisiaj!';
            urgencyClass = 'today';
        } else if (daysUntil === 1) {
            dateLabel = '📅 Jutro';
            urgencyClass = 'tomorrow';
        } else if (daysUntil <= 7) {
            dateLabel = `📅 Za ${daysUntil} dni`;
            urgencyClass = 'soon';
        } else {
            dateLabel = `📅 ${purchaseDate.toLocaleDateString('pl-PL')}`;
            urgencyClass = 'later';
        }

        const categoryIcon = getCategoryIcon(item.category);
        const checkedClass = item.purchased ? 'purchased' : '';
        const checkedIcon = item.purchased ? '✓' : '';

        html += `
            <div class="shopping-list-item ${urgencyClass} ${checkedClass}" style="animation-delay: ${index * 0.05}s;">
                <div class="shopping-item-checkbox" onclick="togglePurchased(${item.id})">
                    <div class="checkbox-inner">${checkedIcon}</div>
                </div>
                <div class="shopping-item-content">
                    <div class="shopping-item-name">${categoryIcon} ${item.name}</div>
                    <div class="shopping-item-meta">${item.quantity}</div>
                </div>
                <div class="shopping-item-date ${urgencyClass}-date">
                    ${dateLabel}
                </div>
                <button class="shopping-item-delete" onclick="deleteFromShoppingList(${item.id})" title="Usuń">
                    ✕
                </button>
            </div>
        `;
    });

    container.innerHTML = html;

    // Update counter
    const purchasedCount = appData.shoppingList.filter(i => i.purchased).length;
    const totalCount = appData.shoppingList.length;
    const counter = document.getElementById('shoppingListCounter');
    if (counter) {
        counter.textContent = `${purchasedCount}/${totalCount} zakupiono`;
    }
}

function togglePurchased(id) {
    const item = appData.shoppingList.find(i => i.id === id);
    if (item) {
        item.purchased = !item.purchased;
        saveData();
        renderShoppingList();
        
        if (item.purchased) {
            showNotification('✅ Przedmiot zaznaczony jako kupiony! +10 pkt', 'success');
            addPoints(10);
        }
    }
}

function deleteFromShoppingList(id) {
    appData.shoppingList = appData.shoppingList.filter(i => i.id !== id);
    saveData();
    renderShoppingList();
    showNotification('🗑️ Przedmiot usunięty', 'success');
}

function getCategoryIcon(category) {
    const icons = {
        'Warzywa': '🥬',
        'Owoce': '🍎',
        'Nabiał': '🥛',
        'Mięso': '🥩',
        'Rybę': '🐟',
        'Napoje': '🧃',
        'Piekarskie': '🍞',
        'Remaining': '🛒'
    };
    return icons[category] || icons['Remaining'];
}

// ==================== LODÓWKA ====================
function addProductToFridge() {
    const name = document.getElementById('productName').value.trim();
    const quantity = parseFloat(document.getElementById('productQuantity').value);
    const unit = document.getElementById('productUnit').value;
    const category = document.getElementById('productCategory').value;
    const expiry = document.getElementById('productExpiry').value;

    if (!name || !quantity || !expiry) {
        showNotification('Wypełnij wszystkie pola!', 'error');
        return;
    }

    // Oblicz dni do ważności
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiryDate = new Date(expiry);
    expiryDate.setHours(0, 0, 0, 0);
    const daysLeft = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

    const product = {
        id: Date.now(),
        name,
        quantity,
        unit,
        category,
        expiry: daysLeft
    };

    appData.products.push(product);
    saveData();

    // Reset formularza
    document.getElementById('productName').value = '';
    document.getElementById('productQuantity').value = '';
    document.getElementById('productExpiry').value = '';

    // Dodaj punkty
    addPoints(10);

    renderFridgeProducts();
    renderUrgentProducts();
    showNotification('✅ Produkt dodany! +10 pkt', 'success');
}

function renderFridgeProducts() {
    const container = document.getElementById('fridgeProductsList');
    if (!container) return;

    if (appData.products.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">Lodówka jest pusta. Dodaj produkty!</p>';
        return;
    }

    let html = '';
    appData.products.forEach(product => {
        const expiryClass = product.expiry === 0 ? 'urgent' : product.expiry <= 3 ? 'warning' : 'ok';
        const expiryText = product.expiry === 0 ? '⏰ Dziś' : product.expiry === 1 ? '⚠️ Jutro' : `📅 ${product.expiry} dni`;

        html += `
            <div class="fridge-product-card ${expiryClass}">
                <div class="fridge-product-header">
                    <div class="fridge-product-name">${product.name}</div>
                    <button class="btn-delete-product" onclick="deleteProductFromFridge(${product.id})" title="Usuń">✕</button>
                </div>
                <div class="fridge-product-details">
                    <span>📊 ${product.quantity}${product.unit}</span>
                    <span>📁 ${product.category}</span>
                </div>
                <div class="fridge-product-expiry ${expiryClass}">
                    ${expiryText}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function deleteProductFromFridge(id) {
    appData.products = appData.products.filter(p => p.id !== id);
    saveData();
    renderFridgeProducts();
    renderUrgentProducts();
    showNotification('Produkt usunięty', 'success');
}

function searchProducts() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const container = document.getElementById('fridgeProductsList');

    const filtered = appData.products.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">Nie znaleziono produktów</p>';
        return;
    }

    let html = '';
    filtered.forEach(product => {
        const expiryClass = product.expiry === 0 ? 'urgent' : product.expiry <= 3 ? 'warning' : 'ok';
        const expiryText = product.expiry === 0 ? '⏰ Dziś' : product.expiry === 1 ? '⚠️ Jutro' : `📅 ${product.expiry} dni`;

        html += `
            <div class="fridge-product-card ${expiryClass}">
                <div class="fridge-product-header">
                    <div class="fridge-product-name">${product.name}</div>
                    <button class="btn-delete-product" onclick="deleteProductFromFridge(${product.id})" title="Usuń">✕</button>
                </div>
                <div class="fridge-product-details">
                    <span>📊 ${product.quantity}${product.unit}</span>
                    <span>📁 ${product.category}</span>
                </div>
                <div class="fridge-product-expiry ${expiryClass}">
                    ${expiryText}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// ==================== AI PRZEPISY ====================
async function generateAIRecipes() {
    const ingredientsInput = document.getElementById('ingredientsInput');
    const outputContainer = document.getElementById('recipesOutput');

    const ingredients = ingredientsInput.value.trim();

    if (!ingredients) {
        showNotification('Wpisz składniki!', 'error');
        return;
    }

    if (GEMINI_API_KEY === "WKLEJ_TUTAJ_SWOJ_KLUCZ_API") {
        outputContainer.innerHTML = `
            <div class="error-message">
                <strong>❌ Błąd Konfiguracji</strong><br>
                Klucz API nie jest skonfigurowany!<br><br>
                <strong>Instrukcja:</strong><br>
                1. Wejdź na <a href="https://ai.google.dev/" target="_blank" style="color: var(--accent);">https://ai.google.dev/</a><br>
                2. Kliknij "Get API key"<br>
                3. Skopiuj klucz<br>
                4. Wklej w pliku <code>app.js</code> linie 5-6
            </div>
        `;
        return;
    }

    showLoader(outputContainer);

    try {
        const prompt = `Na podstawie tych składników: ${ingredients}

Zaproponuj 2-3 przepisy kulinarne. Dla każdego przepisu podaj:
- Nazwę dania (jako <h3>)
- Listę potrzebnych składników (jako <ul><li>)
- Instrukcje przygotowania (jako <ol><li>)
- Czas przygotowania i liczbę porcji

Formatuj odpowiedź w HTML. Bądź konkretny i praktyczny.`;

        const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            throw new Error('Pusta odpowiedź z API');
        }

        const recipeText = data.candidates[0].content.parts[0].text;

        outputContainer.innerHTML = `
            <div class="recipe-item">
                ${recipeText}
            </div>
        `;

        addPoints(25);
        showNotification('✨ Przepis wygenerowany! +25 pkt', 'success');

    } catch (error) {
        console.error('Błąd:', error);
        outputContainer.innerHTML = `
            <div class="error-message">
                <strong>❌ Błąd Generowania Przepisu</strong><br>
                ${error.message}<br><br>
                <strong>Możliwe przyczyny:</strong><br>
                • Klucz API jest nieprawidłowy<br>
                • Przekroczono limit zapytań<br>
                • Brak połączenia internetowego
            </div>
        `;
    }
}

function showLoader(container) {
    container.innerHTML = `
        <div class="recipes-loading">
            <div class="spinner"></div>
            <p style="color: var(--text-secondary);">🧑‍🍳 Szef kuchni AI myśli...</p>
        </div>
    `;
}

// ==================== WYMIANA SĄSIEDZKA ====================
function addExchangeOffer() {
    const product = document.getElementById('offerProduct').value.trim();
    const quantity = document.getElementById('offerQuantity').value.trim();
    const description = document.getElementById('offerDescription').value.trim();

    if (!product || !quantity) {
        showNotification('Podaj produkty i ilość!', 'error');
        return;
    }

    const offer = {
        id: Date.now(),
        product,
        quantity,
        owner: 'Ty',
        avatar: '👤',
        desc: description || 'Brak dodatkowych informacji',
        status: 'available'
    };

    appData.exchangeOffers.unshift(offer);
    saveData();

    // Reset formularza
    document.getElementById('offerProduct').value = '';
    document.getElementById('offerQuantity').value = '';
    document.getElementById('offerDescription').value = '';

    addPoints(20);
    renderExchangeOffers();
    showNotification('✅ Ogłoszenie opublikowane! +20 pkt', 'success');
}

function renderExchangeOffers() {
    const table = document.getElementById('exchangeOffersTable');
    if (!table) return;

    const offersCount = document.getElementById('offersCount');
    if (offersCount) {
        offersCount.textContent = appData.exchangeOffers.length + ' aktywne oferty';
    }

    let html = '';
    appData.exchangeOffers.forEach((offer, index) => {
        const statusClass = offer.status === 'available' ? 'available' : 'reserved';
        const statusText = offer.status === 'available' ? '✅ Dostępne' : '⏳ Zarezerwowane';
        const buttonText = offer.status === 'available' ? 'Zainteresuj się' : 'Niedostępne';
        const isDisabled = offer.status !== 'available' ? 'disabled' : '';

        html += `
            <tr class="exchange-row">
                <td class="product-name">${offer.product}</td>
                <td class="owner-info">
                    <span class="owner-avatar">${offer.avatar}</span>
                    <span class="owner-name">${offer.owner}</span>
                </td>
                <td>${offer.quantity}</td>
                <td>${offer.desc}</td>
                <td><span class="status ${statusClass}">${statusText}</span></td>
                <td>
                    <button class="btn-exchange ${isDisabled}" onclick="initiateExchange('${offer.product}', ${index})" ${isDisabled}>
                        ${buttonText}
                    </button>
                </td>
            </tr>
        `;
    });

    table.innerHTML = html;
}

function initiateExchange(product, index) {
    showNotification(`✅ Zainteresowanie wyrażone dla: ${product}`, 'success');
    addPoints(15);
}

// ==================== SYSTEM PUNKTÓW ====================
function addPoints(amount) {
    appData.userStats.points += amount;
    appData.userStats.xp += amount;

    // Level up na każde 1000 XP
    while (appData.userStats.xp >= 1000) {
        appData.userStats.level++;
        appData.userStats.xp -= 1000;
        showNotification(`🎉 Nowy Poziom! Poziom ${appData.userStats.level}!`, 'success');
    }

    saveData();
    updateLiveStats();
}

// ==================== WYKRESY ====================
let charts = {};

function initCharts() {
    initActivityChart();
    initProductsChart();
}

function initActivityChart() {
    const el = document.getElementById('activityChart');
    if (!el || typeof Chart === 'undefined') return;

    const ctx = el.getContext('2d');
    charts.activity = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Pon', 'Wto', 'Śro', 'Czw', 'Pią', 'Sob', 'Nie'],
            datasets: [{
                label: 'Ocalona żywność (kg)',
                data: [245, 320, 180, 450, 390, 520, 340],
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: 'rgb(59, 130, 246)',
                pointBorderColor: 'white',
                pointBorderWidth: 2,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: getCSS('--text-primary'),
                        font: { size: 12, weight: '600' }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: getCSS('--text-secondary') },
                    grid: { color: 'rgba(100, 100, 100, 0.1)' }
                },
                x: {
                    ticks: { color: getCSS('--text-secondary') },
                    grid: { color: 'rgba(100, 100, 100, 0.1)' }
                }
            }
        }
    });
}

function initProductsChart() {
    const el = document.getElementById('productsChart');
    if (!el || typeof Chart === 'undefined') return;

    const categories = {};
    appData.products.forEach(p => {
        categories[p.category] = (categories[p.category] || 0) + p.quantity;
    });

    const ctx = el.getContext('2d');
    charts.products = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categories),
            datasets: [{
                data: Object.values(categories),
                backgroundColor: [
                    'rgb(59, 130, 246)',
                    'rgb(34, 197, 94)',
                    'rgb(249, 115, 22)',
                    'rgb(239, 68, 68)',
                    'rgb(139, 92, 246)',
                    'rgb(14, 165, 233)',
                ],
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: getCSS('--text-primary'),
                        font: { size: 12 }
                    }
                }
            }
        }
    });
}

function refreshCharts() {
    Object.values(charts).forEach(chart => {
        if (chart) chart.resize();
    });
}

function getCSS(variable) {
    return getComputedStyle(document.body).getPropertyValue(variable).trim();
}

// ==================== NOTYFIKACJE ====================
function showNotification(message, type = 'success') {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background-color: ${type === 'success' ? 'var(--success)' : 'var(--danger)'};
        color: white;
        border-radius: 0.5rem;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        font-weight: 600;
        animation: slideIn 0.3s ease-in-out;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ==================== ZAPIS DANYCH ====================
function saveData() {
    localStorage.setItem('products', JSON.stringify(appData.products));
    localStorage.setItem('shoppingList', JSON.stringify(appData.shoppingList));
    localStorage.setItem('exchangeOffers', JSON.stringify(appData.exchangeOffers));
    localStorage.setItem('userStats', JSON.stringify(appData.userStats));
}

// ==================== DEBUG ====================
console.log('✅ SmartSpiżarnia App Załadowana');
console.log('📌 Aby korzystać z AI: wklej klucz API w linii 5 pliku app.js');

// Animacje
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);
