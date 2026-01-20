// Wonder Works - Main Application JavaScript

// ============================================
// CHAMELEON 10 INVENTORY
// These are the ONLY items the AI can use
// ============================================
const CHAMELEON_10 = [
    { id: 1, name: "Soft Faux Fur", emoji: "🧸", description: "Fluffy, comforting texture", homeAlt: "A soft blanket or stuffed animal" },
    { id: 2, name: "Rough Sandpaper", emoji: "🪨", description: "Gritty, rough surface", homeAlt: "An emery board or rough sponge" },
    { id: 3, name: "Crinkly Foil", emoji: "✨", description: "Shiny, noisy texture", homeAlt: "Aluminum foil or crisp wrapper" },
    { id: 4, name: "Smooth River Stone", emoji: "🪨", description: "Cool, polished surface", homeAlt: "A smooth pebble or glass bead" },
    { id: 5, name: "Bumpy Bubble Wrap", emoji: "🫧", description: "Poppable, tactile bumps", homeAlt: "Bubble wrap or textured mat" },
    { id: 6, name: "Soft Cotton Ball", emoji: "☁️", description: "Light, airy fluff", homeAlt: "Cotton balls or cotton pads" },
    { id: 7, name: "Stretchy Elastic Band", emoji: "🔵", description: "Bouncy, stretchy feel", homeAlt: "A hair tie or rubber band" },
    { id: 8, name: "Feathery Plume", emoji: "🪶", description: "Delicate, tickly softness", homeAlt: "A feather or soft brush" },
    { id: 9, name: "Wooden Block", emoji: "🪵", description: "Natural, warm texture", homeAlt: "A wooden spoon or block" },
    { id: 10, name: "Velvet Ribbon", emoji: "🎀", description: "Silky smooth luxury", homeAlt: "A velvet scarf or soft fabric" }
];

// ============================================
// CART FUNCTIONALITY
// ============================================
let cart = JSON.parse(localStorage.getItem('wonderworks_cart')) || [];

function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');

    if (cartCount) {
        cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="text-center text-gray-400 py-12">
                    <span class="text-6xl">🛒</span>
                    <p class="mt-4">Your cart is empty</p>
                </div>
            `;
        } else {
            cartItems.innerHTML = cart.map(item => `
                <div class="flex items-center gap-4 py-4 border-b">
                    <div class="w-16 h-16 bg-gradient-to-br from-purple/20 to-mint/20 rounded-xl flex items-center justify-center">
                        <span class="text-2xl">📦</span>
                    </div>
                    <div class="flex-1">
                        <h4 class="font-bold text-purple">${item.name}</h4>
                        <p class="text-gray-500 text-sm">£${item.price.toFixed(2)}</p>
                    </div>
                    <div class="flex items-center gap-2">
                        <button onclick="updateQuantity('${item.id}', -1)" class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 transition">-</button>
                        <span class="w-8 text-center font-bold">${item.quantity}</span>
                        <button onclick="updateQuantity('${item.id}', 1)" class="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 transition">+</button>
                    </div>
                    <button onclick="removeFromCart('${item.id}')" class="text-gray-400 hover:text-red-500 transition">
                        🗑️
                    </button>
                </div>
            `).join('');
        }
    }

    if (cartTotal) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = `£${total.toFixed(2)}`;
    }

    localStorage.setItem('wonderworks_cart', JSON.stringify(cart));
}

function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id, name, price, quantity: 1 });
    }

    updateCartUI();
    showNotification(`${name} added to cart!`);

    // Open cart sidebar briefly
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');
    if (sidebar && overlay) {
        sidebar.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        setTimeout(() => {
            sidebar.classList.add('translate-x-full');
            overlay.classList.add('hidden');
        }, 2000);
    }
}

function updateQuantity(id, delta) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            updateCartUI();
        }
    }
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');

    if (sidebar && overlay) {
        sidebar.classList.toggle('translate-x-full');
        overlay.classList.toggle('hidden');
    }
}

function checkout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }

    // In production, this would redirect to Stripe Checkout
    showNotification('Redirecting to checkout...', 'success');

    // Simulate Stripe checkout
    setTimeout(() => {
        alert('DEMO MODE: In production, this would open Stripe Checkout.\n\nTotal: £' + cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2));
    }, 500);
}

// ============================================
// NOTIFICATIONS
// ============================================
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `fixed bottom-4 right-4 px-6 py-3 rounded-full font-bold text-white shadow-lg z-50 transition-all transform translate-y-0 ${type === 'error' ? 'bg-red-500' : 'bg-mint'}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('translate-y-20', 'opacity-0');
        setTimeout(() => notification.remove(), 300);
    }, 2500);
}

// ============================================
// CHAMELEON 10 DISPLAY
// ============================================
function renderChameleon10() {
    const container = document.getElementById('chameleon-items');
    if (!container) return;

    container.innerHTML = CHAMELEON_10.map(item => `
        <div class="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center hover:bg-white/20 transition">
            <span class="text-3xl">${item.emoji}</span>
            <p class="font-bold mt-2">${item.name}</p>
            <p class="text-sm opacity-80">${item.description}</p>
        </div>
    `).join('');
}

// ============================================
// QUICK VIEW MODAL
// ============================================
function quickView(productId) {
    const products = {
        'deep-space': {
            name: 'Deep Space Adventure',
            description: 'Blast off on a tactile journey through the cosmos! Luna discovers that space isn\'t just vast and dark—it\'s full of textures waiting to be explored. Feel the rough surface of an asteroid, the smooth hull of a spaceship, and the soft clouds of a distant planet.',
            items: [1, 2, 4, 6, 9], // Chameleon 10 item IDs
            pages: 5,
            age: '3-7'
        },
        'school': {
            name: 'The First Day of School',
            description: 'Starting school can be overwhelming, but familiar textures bring comfort. Join Alex on their first day as they discover that school is full of friendly textures—from the smooth desk to the fuzzy carpet in reading corner.',
            items: [1, 5, 7, 9, 10],
            pages: 5,
            age: '3-6'
        },
        'teddy': {
            name: 'The Lost Teddy',
            description: 'When Teddy goes missing, it\'s up to you to follow the tactile clues and bring him home. A heartwarming story about friendship, perseverance, and the comfort of familiar textures.',
            items: [1, 3, 6, 8, 10],
            pages: 5,
            age: '2-5'
        }
    };

    const product = products[productId];
    if (!product) return;

    const itemsUsed = product.items.map(id => CHAMELEON_10.find(item => item.id === id));

    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

    modal.innerHTML = `
        <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div class="p-8">
                <div class="flex justify-between items-start mb-6">
                    <h2 class="text-3xl font-bold text-purple">${product.name}</h2>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-400 hover:text-gray-600 text-3xl">&times;</button>
                </div>

                <p class="text-gray-600 mb-6">${product.description}</p>

                <div class="grid grid-cols-2 gap-4 mb-6">
                    <div class="bg-purple/5 rounded-xl p-4">
                        <p class="text-sm text-gray-500">Pages</p>
                        <p class="font-bold text-purple">${product.pages} pages</p>
                    </div>
                    <div class="bg-mint/5 rounded-xl p-4">
                        <p class="text-sm text-gray-500">Age Range</p>
                        <p class="font-bold text-mint">${product.age} years</p>
                    </div>
                </div>

                <h3 class="font-bold text-purple mb-3">Sensory Items Included:</h3>
                <div class="flex flex-wrap gap-2 mb-6">
                    ${itemsUsed.map(item => `
                        <span class="bg-gray-100 px-3 py-2 rounded-full text-sm">
                            ${item.emoji} ${item.name}
                        </span>
                    `).join('')}
                </div>

                <button onclick="addToCart('${productId}', '${product.name}', 24.99); this.closest('.fixed').remove();" class="w-full bg-purple hover:bg-purple-dark text-white py-4 rounded-full font-bold transition">
                    Add to Cart - £24.99
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

// ============================================
// INITIALIZE
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
    renderChameleon10();
});
