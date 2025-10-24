/*
 * AgroMarket - Main Application Logic
 * LocalStorage as Mock Database
 * All features: Auth, Products, Inventory, Chat, Reviews, Analytics
 */

// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    API_URL: 'https://your-api-base-url.com', // Replace when integrating real API
    APP_TOKEN_KEY: 'APP_TOKEN',
    USER_ROLE_KEY: 'USER_ROLE',
    USER_DATA_KEY: 'USER_DATA',
    THEME_KEY: 'THEME',
};

// ============================================
// UTILITY FUNCTIONS
// ============================================
const Utils = {
    // Generate unique ID
    generateId() {
        return '_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    },

    // Format currency
    formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    },

    // Format date
    formatDate(date) {
        return new Intl.DateTimeFormat('es-MX', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(new Date(date));
    },

    // Format relative time
    formatRelativeTime(date) {
        const now = new Date();
        const diff = now - new Date(date);
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Ahora';
        if (minutes < 60) return `Hace ${minutes} min`;
        if (hours < 24) return `Hace ${hours}h`;
        if (days < 7) return `Hace ${days}d`;
        return Utils.formatDate(date);
    },

    // Generate stars HTML
    generateStars(rating) {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5;
        let html = '';
        
        for (let i = 0; i < fullStars; i++) {
            html += '⭐';
        }
        if (halfStar) html += '⭐';
        
        return html;
    }
};

// ============================================
// TOAST NOTIFICATIONS
// ============================================
const Toast = {
    show(message, type = 'info', title = '') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || 'ℹ'}</div>
            <div class="toast-content">
                ${title ? `<div class="toast-title">${title}</div>` : ''}
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">&times;</button>
        `;

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.onclick = () => toast.remove();

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    },

    success(message, title = 'Éxito') {
        this.show(message, 'success', title);
    },

    error(message, title = 'Error') {
        this.show(message, 'error', title);
    },

    warning(message, title = 'Advertencia') {
        this.show(message, 'warning', title);
    },

    info(message, title = '') {
        this.show(message, 'info', title);
    }
};

// Add slideOut animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ============================================
// THEME MANAGER
// ============================================
const ThemeManager = {
    init() {
        const savedTheme = localStorage.getItem(CONFIG.THEME_KEY) || 'light';
        this.setTheme(savedTheme);

        document.querySelectorAll('.theme-toggle').forEach(btn => {
            btn.addEventListener('click', () => this.toggle());
        });
    },

    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(CONFIG.THEME_KEY, theme);
    },

    toggle() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        this.setTheme(next);
    }
};

// ============================================
// STORAGE MANAGER (Mock Database)
// ============================================
const Storage = {
    // Get data
    get(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },

    // Set data
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },

    // Remove data
    remove(key) {
        localStorage.removeItem(key);
    },

    // Initialize default data
    initDefaults() {
        if (!this.get('products')) {
            this.set('products', this.generateSampleProducts());
        }
        if (!this.get('users')) {
            this.set('users', []);
        }
        if (!this.get('chats')) {
            this.set('chats', []);
        }
        if (!this.get('reviews')) {
            this.set('reviews', []);
        }
        if (!this.get('orders')) {
            this.set('orders', []);
        }
        if (!this.get('inventory')) {
            this.set('inventory', {});
        }
        if (!this.get('favorites')) {
            this.set('favorites', []);
        }
        if (!this.get('compareList')) {
            this.set('compareList', []);
        }
        if (!this.get('activity')) {
            this.set('activity', []);
        }
    },

    // Generate sample products
    generateSampleProducts() {
        const categories = ['maiz', 'cacahuate', 'sorgo', 'frijol', 'chile'];
        const locations = ['Sinaloa', 'Jalisco', 'Guanajuato', 'Michoacán', 'Sonora'];
        const products = [];

        for (let i = 0; i < 12; i++) {
            products.push({
                id: Utils.generateId(),
                titulo: `Producto ${i + 1}`,
                categoria: categories[Math.floor(Math.random() * categories.length)],
                precioMXN: Math.floor(Math.random() * 5000) + 1000,
                descripcion: 'Producto agrícola de alta calidad.',
                ubicacion: locations[Math.floor(Math.random() * locations.length)],
                volumen: `${Math.floor(Math.random() * 100) + 10} toneladas`,
                stock: Math.floor(Math.random() * 10000) + 1000,
                imagen: `https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=300&fit=crop`,
                fecha_publicacion: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
                productorId: 'sample-productor',
                productorName: 'Productor Demo',
                rating: (Math.random() * 2 + 3).toFixed(1),
                ventas: Math.floor(Math.random() * 50),
                vistas: Math.floor(Math.random() * 200) + 50
            });
        }

        return products;
    }
};

// ============================================
// AUTHENTICATION
// ============================================
const Auth = {
    // Check if user is authenticated
    isAuthenticated() {
        return !!localStorage.getItem(CONFIG.APP_TOKEN_KEY);
    },

    // Get current user
    getCurrentUser() {
        return Storage.get(CONFIG.USER_DATA_KEY);
    },

    // Get user role
    getUserRole() {
        return localStorage.getItem(CONFIG.USER_ROLE_KEY);
    },

    // Login
    login(email, password) {
        const users = Storage.get('users') || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            const token = 'jwt_' + Utils.generateId();
            localStorage.setItem(CONFIG.APP_TOKEN_KEY, token);
            localStorage.setItem(CONFIG.USER_ROLE_KEY, user.role);
            Storage.set(CONFIG.USER_DATA_KEY, user);
            return { success: true, user };
        }

        return { success: false, message: 'Credenciales incorrectas' };
    },

    // Register
    register(data) {
        const users = Storage.get('users') || [];
        
        if (users.find(u => u.email === data.email)) {
            return { success: false, message: 'El correo ya está registrado' };
        }

        const newUser = {
            id: Utils.generateId(),
            ...data,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        Storage.set('users', users);

        // Auto login
        const token = 'jwt_' + Utils.generateId();
        localStorage.setItem(CONFIG.APP_TOKEN_KEY, token);
        localStorage.setItem(CONFIG.USER_ROLE_KEY, newUser.role);
        Storage.set(CONFIG.USER_DATA_KEY, newUser);

        return { success: true, user: newUser };
    },

    // Logout
    logout() {
        localStorage.removeItem(CONFIG.APP_TOKEN_KEY);
        localStorage.removeItem(CONFIG.USER_ROLE_KEY);
        Storage.remove(CONFIG.USER_DATA_KEY);
        window.location.href = 'index.html';
    },

    // Redirect if not authenticated
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'login.html';
        }
    },

    // Redirect to dashboard based on role
    redirectToDashboard() {
        const role = this.getUserRole();
        if (role === 'productor') {
            window.location.href = 'panel-productor.html';
        } else if (role === 'empresa') {
            window.location.href = 'panel-empresa.html';
        }
    }
};

// ============================================
// PRODUCTS MANAGER
// ============================================
const Products = {
    // Get all products
    getAll() {
        return Storage.get('products') || [];
    },

    // Get product by ID
    getById(id) {
        const products = this.getAll();
        return products.find(p => p.id === id);
    },

    // Get products by producer
    getByProducer(productorId) {
        const products = this.getAll();
        return products.filter(p => p.productorId === productorId);
    },

    // Create product
    create(data) {
        const products = this.getAll();
        const user = Auth.getCurrentUser();

        const newProduct = {
            id: Utils.generateId(),
            ...data,
            productorId: user.id,
            productorName: user.name,
            fecha_publicacion: new Date().toISOString(),
            rating: '0',
            ventas: 0,
            vistas: 0
        };

        products.push(newProduct);
        Storage.set('products', products);

        // Add to inventory
        Inventory.initProduct(newProduct.id, data.stock || 0);

        // Add activity
        Activity.add(`Nuevo producto publicado: ${data.titulo}`, 'product');

        return { success: true, product: newProduct };
    },

    // Update product
    update(id, data) {
        const products = this.getAll();
        const index = products.findIndex(p => p.id === id);

        if (index === -1) {
            return { success: false, message: 'Producto no encontrado' };
        }

        products[index] = { ...products[index], ...data };
        Storage.set('products', products);

        return { success: true, product: products[index] };
    },

    // Delete product
    delete(id) {
        const products = this.getAll();
        const filtered = products.filter(p => p.id !== id);
        Storage.set('products', filtered);
        return { success: true };
    },

    // Search products
    search(query, filters = {}) {
        let products = this.getAll();

        // Text search
        if (query) {
            query = query.toLowerCase();
            products = products.filter(p => 
                p.titulo.toLowerCase().includes(query) ||
                p.descripcion.toLowerCase().includes(query) ||
                p.categoria.toLowerCase().includes(query)
            );
        }

        // Category filter
        if (filters.categoria) {
            products = products.filter(p => p.categoria === filters.categoria);
        }

        // Price range
        if (filters.priceMin) {
            products = products.filter(p => p.precioMXN >= parseFloat(filters.priceMin));
        }
        if (filters.priceMax) {
            products = products.filter(p => p.precioMXN <= parseFloat(filters.priceMax));
        }

        // Location
        if (filters.location) {
            const loc = filters.location.toLowerCase();
            products = products.filter(p => p.ubicacion.toLowerCase().includes(loc));
        }

        // Rating
        if (filters.rating) {
            products = products.filter(p => parseFloat(p.rating) >= parseFloat(filters.rating));
        }

        // Sort
        if (filters.sort) {
            switch (filters.sort) {
                case 'price-low':
                    products.sort((a, b) => a.precioMXN - b.precioMXN);
                    break;
                case 'price-high':
                    products.sort((a, b) => b.precioMXN - a.precioMXN);
                    break;
                case 'rating':
                    products.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
                    break;
                case 'recent':
                default:
                    products.sort((a, b) => new Date(b.fecha_publicacion) - new Date(a.fecha_publicacion));
            }
        }

        return products;
    }
};

// ============================================
// INVENTORY MANAGER
// ============================================
const Inventory = {
    // Get all inventory
    getAll() {
        return Storage.get('inventory') || {};
    },

    // Get inventory for product
    get(productId) {
        const inventory = this.getAll();
        return inventory[productId] || { stock: 0, movements: [] };
    },

    // Initialize product inventory
    initProduct(productId, initialStock) {
        const inventory = this.getAll();
        inventory[productId] = {
            stock: initialStock,
            lowStockThreshold: Math.floor(initialStock * 0.2),
            movements: [{
                type: 'initial',
                quantity: initialStock,
                date: new Date().toISOString(),
                note: 'Stock inicial'
            }]
        };
        Storage.set('inventory', inventory);
    },

    // Update stock
    updateStock(productId, quantity, type = 'adjustment', note = '') {
        const inventory = this.getAll();
        
        if (!inventory[productId]) {
            this.initProduct(productId, 0);
        }

        const item = inventory[productId];
        item.stock += quantity;

        item.movements.push({
            type,
            quantity,
            date: new Date().toISOString(),
            note
        });

        Storage.set('inventory', inventory);

        // Check for low stock
        if (item.stock <= item.lowStockThreshold) {
            Notifications.add(`Stock bajo: Producto ${productId}`, 'warning');
        }

        return { success: true, newStock: item.stock };
    },

    // Get low stock products
    getLowStock() {
        const inventory = this.getAll();
        const lowStockProducts = [];

        Object.keys(inventory).forEach(productId => {
            const item = inventory[productId];
            if (item.stock <= item.lowStockThreshold) {
                const product = Products.getById(productId);
                if (product) {
                    lowStockProducts.push({
                        ...product,
                        currentStock: item.stock,
                        threshold: item.lowStockThreshold
                    });
                }
            }
        });

        return lowStockProducts;
    }
};

// ============================================
// CHAT MANAGER
// ============================================
const Chat = {
    // Get all chats for user
    getChats(userId) {
        const chats = Storage.get('chats') || [];
        return chats.filter(c => c.participantIds.includes(userId));
    },

    // Get chat by ID
    getById(chatId) {
        const chats = Storage.get('chats') || [];
        return chats.find(c => c.id === chatId);
    },

    // Create or get existing chat
    getOrCreate(user1Id, user2Id, user1Name, user2Name) {
        const chats = Storage.get('chats') || [];
        
        // Check if chat exists
        let chat = chats.find(c => 
            c.participantIds.includes(user1Id) && c.participantIds.includes(user2Id)
        );

        if (chat) {
            return chat;
        }

        // Create new chat
        chat = {
            id: Utils.generateId(),
            participantIds: [user1Id, user2Id],
            participants: {
                [user1Id]: user1Name,
                [user2Id]: user2Name
            },
            messages: [],
            createdAt: new Date().toISOString(),
            lastMessage: null
        };

        chats.push(chat);
        Storage.set('chats', chats);

        return chat;
    },

    // Send message
    sendMessage(chatId, senderId, text) {
        const chats = Storage.get('chats') || [];
        const chat = chats.find(c => c.id === chatId);

        if (!chat) {
            return { success: false, message: 'Chat no encontrado' };
        }

        const message = {
            id: Utils.generateId(),
            senderId,
            text,
            timestamp: new Date().toISOString(),
            read: false
        };

        chat.messages.push(message);
        chat.lastMessage = text;
        chat.lastMessageTime = message.timestamp;

        Storage.set('chats', chats);

        return { success: true, message };
    },

    // Get unread count
    getUnreadCount(userId) {
        const chats = this.getChats(userId);
        let count = 0;

        chats.forEach(chat => {
            chat.messages.forEach(msg => {
                if (msg.senderId !== userId && !msg.read) {
                    count++;
                }
            });
        });

        return count;
    },

    // Mark as read
    markAsRead(chatId, userId) {
        const chats = Storage.get('chats') || [];
        const chat = chats.find(c => c.id === chatId);

        if (chat) {
            chat.messages.forEach(msg => {
                if (msg.senderId !== userId) {
                    msg.read = true;
                }
            });
            Storage.set('chats', chats);
        }
    }
};

// ============================================
// REVIEWS MANAGER
// ============================================
const Reviews = {
    // Get all reviews
    getAll() {
        return Storage.get('reviews') || [];
    },

    // Get reviews for user
    getByUser(userId) {
        const reviews = this.getAll();
        return reviews.filter(r => r.reviewedUserId === userId);
    },

    // Add review
    add(reviewedUserId, reviewerName, rating, comment) {
        const reviews = this.getAll();

        const review = {
            id: Utils.generateId(),
            reviewedUserId,
            reviewerName,
            rating,
            comment,
            date: new Date().toISOString()
        };

        reviews.push(review);
        Storage.set('reviews', reviews);

        // Update user's average rating
        this.updateUserRating(reviewedUserId);

        return { success: true, review };
    },

    // Update user rating
    updateUserRating(userId) {
        const reviews = this.getByUser(userId);
        if (reviews.length === 0) return;

        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        
        // Update user data
        const users = Storage.get('users') || [];
        const user = users.find(u => u.id === userId);
        if (user) {
            user.rating = avgRating.toFixed(1);
            Storage.set('users', users);
        }
    },

    // Get average rating
    getAverageRating(userId) {
        const reviews = this.getByUser(userId);
        if (reviews.length === 0) return 0;
        return (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
    }
};

// ============================================
// ORDERS MANAGER
// ============================================
const Orders = {
    // Get all orders
    getAll() {
        return Storage.get('orders') || [];
    },

    // Get orders by user
    getByUser(userId) {
        const orders = this.getAll();
        return orders.filter(o => o.buyerId === userId || o.sellerId === userId);
    },

    // Create order
    create(productId, quantity, buyerId) {
        const orders = this.getAll();
        const product = Products.getById(productId);
        const buyer = Auth.getCurrentUser();

        if (!product) {
            return { success: false, message: 'Producto no encontrado' };
        }

        const order = {
            id: Utils.generateId(),
            productId,
            productName: product.titulo,
            quantity,
            pricePerUnit: product.precioMXN,
            totalPrice: product.precioMXN * quantity,
            buyerId,
            buyerName: buyer.name,
            sellerId: product.productorId,
            sellerName: product.productorName,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        orders.push(order);
        Storage.set('orders', orders);

        // Update inventory
        Inventory.updateStock(productId, -quantity, 'sale', `Pedido #${order.id}`);

        // Add activity
        Activity.add(`Nuevo pedido: ${product.titulo}`, 'order');

        return { success: true, order };
    }
};

// ============================================
// FAVORITES MANAGER
// ============================================
const Favorites = {
    // Get all favorites for user
    get(userId) {
        const favorites = Storage.get('favorites') || [];
        return favorites.filter(f => f.userId === userId);
    },

    // Add to favorites
    add(userId, productId) {
        const favorites = Storage.get('favorites') || [];
        
        // Check if already exists
        if (favorites.find(f => f.userId === userId && f.productId === productId)) {
            return { success: false, message: 'Ya está en favoritos' };
        }

        favorites.push({
            id: Utils.generateId(),
            userId,
            productId,
            addedAt: new Date().toISOString()
        });

        Storage.set('favorites', favorites);
        return { success: true };
    },

    // Remove from favorites
    remove(userId, productId) {
        const favorites = Storage.get('favorites') || [];
        const filtered = favorites.filter(f => !(f.userId === userId && f.productId === productId));
        Storage.set('favorites', filtered);
        return { success: true };
    },

    // Check if is favorite
    isFavorite(userId, productId) {
        const favorites = this.get(userId);
        return favorites.some(f => f.productId === productId);
    },

    // Get favorite products
    getProducts(userId) {
        const favorites = this.get(userId);
        return favorites.map(f => Products.getById(f.productId)).filter(Boolean);
    }
};

// ============================================
// COMPARE MANAGER
// ============================================
const Compare = {
    // Get compare list
    get() {
        return Storage.get('compareList') || [];
    },

    // Add to compare
    add(productId) {
        const list = this.get();
        
        if (list.length >= 3) {
            return { success: false, message: 'Máximo 3 productos' };
        }

        if (list.includes(productId)) {
            return { success: false, message: 'Ya está en la lista' };
        }

        list.push(productId);
        Storage.set('compareList', list);
        return { success: true };
    },

    // Remove from compare
    remove(productId) {
        const list = this.get();
        const filtered = list.filter(id => id !== productId);
        Storage.set('compareList', filtered);
        return { success: true };
    },

    // Clear all
    clear() {
        Storage.set('compareList', []);
        return { success: true };
    },

    // Get products
    getProducts() {
        const list = this.get();
        return list.map(id => Products.getById(id)).filter(Boolean);
    }
};

// ============================================
// ACTIVITY FEED
// ============================================
const Activity = {
    // Add activity
    add(text, type = 'info') {
        const activities = Storage.get('activity') || [];
        
        activities.unshift({
            id: Utils.generateId(),
            text,
            type,
            timestamp: new Date().toISOString()
        });

        // Keep only last 50
        if (activities.length > 50) {
            activities.length = 50;
        }

        Storage.set('activity', activities);
    },

    // Get recent activities
    getRecent(limit = 10) {
        const activities = Storage.get('activity') || [];
        return activities.slice(0, limit);
    }
};

// ============================================
// NOTIFICATIONS
// ============================================
const Notifications = {
    // Add notification
    add(message, type = 'info') {
        // For now, just show toast
        Toast.show(message, type);
        
        // In real app, this would create a persistent notification
        // that user can view in a notifications panel
    }
};

// ============================================
// ANALYTICS
// ============================================
const Analytics = {
    // Get producer statistics
    getProducerStats(productorId) {
        const products = Products.getByProducer(productorId);
        const reviews = Reviews.getByUser(productorId);
        const orders = Orders.getAll().filter(o => o.sellerId === productorId);

        const totalSales = orders.reduce((sum, o) => sum + o.totalPrice, 0);
        const totalProducts = products.length;
        const avgRating = reviews.length > 0 
            ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
            : 0;

        // Sales by month (mock data)
        const salesByMonth = this.generateMonthlySales(orders);

        // Best selling products
        const productSales = {};
        orders.forEach(order => {
            productSales[order.productName] = (productSales[order.productName] || 0) + order.totalPrice;
        });

        return {
            totalSales,
            totalProducts,
            totalOrders: orders.length,
            avgRating,
            salesByMonth,
            productSales
        };
    },

    // Get company statistics
    getCompanyStats(companyId) {
        const orders = Orders.getAll().filter(o => o.buyerId === companyId);
        const favorites = Favorites.get(companyId);

        const totalSpent = orders.reduce((sum, o) => sum + o.totalPrice, 0);
        const uniqueSuppliers = [...new Set(orders.map(o => o.sellerId))].length;

        // Purchase trends
        const purchasesByMonth = this.generateMonthlySales(orders);

        // Category breakdown
        const categoryBreakdown = {};
        orders.forEach(order => {
            const product = Products.getById(order.productId);
            if (product) {
                const cat = product.categoria;
                categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + order.totalPrice;
            }
        });

        return {
            totalSpent,
            totalOrders: orders.length,
            uniqueSuppliers,
            totalSearches: Math.floor(Math.random() * 100) + 50, // Mock
            purchasesByMonth,
            categoryBreakdown
        };
    },

    // Generate monthly sales data
    generateMonthlySales(orders) {
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
        const data = months.map(() => 0);

        orders.forEach(order => {
            const month = new Date(order.createdAt).getMonth();
            if (month < 6) {
                data[month] += order.totalPrice;
            }
        });

        return { labels: months, data };
    }
};

// ============================================
// INITIALIZE APP
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize storage
    Storage.initDefaults();

    // Initialize theme
    ThemeManager.init();

    // Register service worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.error('Service Worker registration failed:', err));
    }

    // Route to appropriate page handler
    const path = window.location.pathname;

    if (path.includes('login.html')) {
        initLoginPage();
    } else if (path.includes('panel-productor.html')) {
        Auth.requireAuth();
        initProductorPanel();
    } else if (path.includes('panel-empresa.html')) {
        Auth.requireAuth();
        initEmpresaPanel();
    } else {
        initHomePage();
    }
});

// ============================================
// PAGE INITIALIZERS
// ============================================

// HOME PAGE
function initHomePage() {
    // Login button
    const btnLogin = document.getElementById('btnLogin');
    if (btnLogin) {
        btnLogin.addEventListener('click', () => {
            window.location.href = 'login.html';
        });
    }

    // Load products
    loadHomeProducts();

    // Search
    const searchBtn = document.querySelector('.btn-search');
    const searchInput = document.getElementById('searchInput');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performSearch();
        });
    }

    // Quick filters
    document.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const category = chip.dataset.category;
            document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            loadHomeProducts({ categoria: category });
        });
    });

    // Advanced filters toggle
    const btnFilters = document.querySelector('[data-testid="btn-filters"]');
    const filtersPanel = document.getElementById('filtersPanel');
    
    if (btnFilters && filtersPanel) {
        btnFilters.addEventListener('click', () => {
            filtersPanel.style.display = filtersPanel.style.display === 'none' ? 'block' : 'none';
        });
    }

    // Apply filters
    const applyFiltersBtn = document.getElementById('applyFilters');
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', performSearch);
    }
}

function loadHomeProducts(filters = {}) {
    const products = Products.search('', filters);
    const grid = document.getElementById('productsGrid');
    const noResults = document.getElementById('noResults');

    if (!grid) return;

    if (products.length === 0) {
        grid.style.display = 'none';
        if (noResults) noResults.style.display = 'block';
        return;
    }

    grid.style.display = 'grid';
    if (noResults) noResults.style.display = 'none';

    grid.innerHTML = products.map(product => `
        <div class="product-card" data-testid="product-card-${product.id}">
            <div class="product-image" style="background-image: url('${product.imagen}')">
                ${product.ventas > 20 ? '<div class="product-badge">Popular</div>' : ''}
            </div>
            <div class="product-content">
                <div class="product-category">${product.categoria}</div>
                <h3 class="product-title">${product.titulo}</h3>
                <div class="product-rating">
                    <span class="stars">${Utils.generateStars(parseFloat(product.rating))}</span>
                    <span class="rating-value">${product.rating}</span>
                </div>
                <div class="product-meta">
                    <div class="product-price">${Utils.formatCurrency(product.precioMXN)}</div>
                    <div class="product-location">📍 ${product.ubicacion}</div>
                </div>
                <div class="product-actions">
                    <button class="btn-primary" onclick="viewProductDetail('${product.id}')">Ver Detalle</button>
                </div>
            </div>
        </div>
    `).join('');
}

function performSearch() {
    const query = document.getElementById('searchInput')?.value || '';
    const filters = {
        categoria: document.getElementById('categoryFilter')?.value || '',
        priceMin: document.getElementById('priceMin')?.value || '',
        priceMax: document.getElementById('priceMax')?.value || '',
        location: document.getElementById('locationFilter')?.value || '',
        rating: document.getElementById('ratingFilter')?.value || '',
        sort: document.getElementById('sortFilter')?.value || 'recent'
    };

    loadHomeProducts({ ...filters, query });
}

function viewProductDetail(productId) {
    Toast.info('Inicia sesión para ver detalles completos');
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1500);
}

// LOGIN PAGE
function initLoginPage() {
    // Tab switching
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.dataset.tab;
            
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            document.getElementById('loginForm').style.display = targetTab === 'login' ? 'block' : 'none';
            document.getElementById('registerForm').style.display = targetTab === 'register' ? 'block' : 'none';
        });
    });

    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            const result = Auth.login(email, password);
            
            if (result.success) {
                Toast.success('Inicio de sesión exitoso');
                setTimeout(() => Auth.redirectToDashboard(), 1000);
            } else {
                Toast.error(result.message);
            }
        });
    }

    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const data = {
                name: document.getElementById('registerName').value,
                email: document.getElementById('registerEmail').value,
                password: document.getElementById('registerPassword').value,
                role: document.getElementById('registerRole').value,
                phone: document.getElementById('registerPhone').value,
                location: document.getElementById('registerLocation').value
            };

            const result = Auth.register(data);
            
            if (result.success) {
                Toast.success('Registro exitoso');
                setTimeout(() => Auth.redirectToDashboard(), 1000);
            } else {
                Toast.error(result.message);
            }
        });
    }
}

// PRODUCTOR PANEL
function initProductorPanel() {
    const user = Auth.getCurrentUser();
    
    // Update user info
    document.getElementById('userName').textContent = user.name;
    document.getElementById('pageTitle').textContent = 'Dashboard';

    // Logout
    document.getElementById('btnLogout')?.addEventListener('click', () => Auth.logout());

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            switchView(view);
        });
    });

    // New product button
    document.getElementById('btnNewProduct')?.addEventListener('click', () => openProductModal());

    // Product form
    document.getElementById('productForm')?.addEventListener('submit', handleProductSubmit);

    // Modal close
    document.querySelectorAll('.modal-close, [data-dismiss="modal"]').forEach(btn => {
        btn.addEventListener('click', () => closeModal());
    });

    // Load initial dashboard
    loadProductorDashboard();
    loadUnreadCount();
}

function switchView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(v => {
        v.style.display = 'none';
        v.classList.remove('active');
    });

    // Show selected view
    const view = document.getElementById(`${viewName}View`);
    if (view) {
        view.style.display = 'block';
        view.classList.add('active');
    }

    // Update nav
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === viewName) {
            item.classList.add('active');
        }
    });

    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        productos: 'Mis Productos',
        inventario: 'Inventario',
        chats: 'Mensajes',
        reviews: 'Calificaciones',
        buscar: 'Buscar Productos',
        favoritos: 'Favoritos',
        comparador: 'Comparador',
        pedidos: 'Mis Pedidos',
        analitica: 'Analítica'
    };
    document.getElementById('pageTitle').textContent = titles[viewName] || viewName;

    // Load view data
    switch(viewName) {
        case 'dashboard':
            loadProductorDashboard();
            break;
        case 'productos':
            loadProductorProducts();
            break;
        case 'inventario':
            loadInventory();
            break;
        case 'chats':
            loadChats();
            break;
        case 'reviews':
            loadReviews();
            break;
    }
}

function loadProductorDashboard() {
    const user = Auth.getCurrentUser();
    const stats = Analytics.getProducerStats(user.id);

    // Update stats
    document.getElementById('totalProducts').textContent = stats.totalProducts;
    document.getElementById('totalSales').textContent = Utils.formatCurrency(stats.totalSales);
    document.getElementById('totalMessages').textContent = Chat.getChats(user.id).length;
    document.getElementById('avgRating').textContent = stats.avgRating;

    // Create charts
    createSalesChart(stats.salesByMonth);
    createProductsChart(stats.productSales);

    // Load activity feed
    loadActivityFeed();
}

function createSalesChart(data) {
    const canvas = document.getElementById('salesChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Ventas (MXN)',
                data: data.data,
                backgroundColor: '#10b981',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function createProductsChart(productSales) {
    const canvas = document.getElementById('productsChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const topProducts = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: topProducts.map(p => p[0]),
            datasets: [{
                data: topProducts.map(p => p[1]),
                backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

function loadActivityFeed() {
    const activities = Activity.getRecent(10);
    const feed = document.getElementById('activityFeed');
    
    if (!feed) return;

    const icons = {
        product: '📦',
        order: '🛒',
        message: '💬',
        review: '⭐',
        info: 'ℹ️'
    };

    feed.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">${icons[activity.type] || icons.info}</div>
            <div class="activity-content">
                <div class="activity-text">${activity.text}</div>
                <div class="activity-time">${Utils.formatRelativeTime(activity.timestamp)}</div>
            </div>
        </div>
    `).join('');
}

function loadProductorProducts() {
    const user = Auth.getCurrentUser();
    const products = Products.getByProducer(user.id);
    const list = document.getElementById('productsList');

    if (!list) return;

    list.innerHTML = products.map(product => {
        const inventory = Inventory.get(product.id);
        return `
            <div class="product-item" data-testid="product-item-${product.id}">
                <div class="product-item-image" style="background-image: url('${product.imagen}')"></div>
                <div class="product-item-content">
                    <div class="product-item-header">
                        <div>
                            <h4 class="product-item-title">${product.titulo}</h4>
                            <div class="product-category">${product.categoria}</div>
                        </div>
                        <div class="product-item-status active">Activo</div>
                    </div>
                    <div class="product-item-meta">
                        <span>💰 ${Utils.formatCurrency(product.precioMXN)}</span>
                        <span>📦 Stock: ${inventory.stock} kg</span>
                        <span>👁️ ${product.vistas} vistas</span>
                        <span>⭐ ${product.rating}</span>
                    </div>
                    <div class="product-item-actions">
                        <button class="btn-primary" onclick="editProduct('${product.id}')">Editar</button>
                        <button class="btn-secondary" onclick="deleteProduct('${product.id}')">Eliminar</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function openProductModal(productId = null) {
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    const title = document.getElementById('productModalTitle');

    if (productId) {
        const product = Products.getById(productId);
        title.textContent = 'Editar Producto';
        
        document.getElementById('productId').value = product.id;
        document.getElementById('productTitle').value = product.titulo;
        document.getElementById('productCategory').value = product.categoria;
        document.getElementById('productPrice').value = product.precioMXN;
        document.getElementById('productVolume').value = product.volumen;
        document.getElementById('productLocation').value = product.ubicacion;
        document.getElementById('productStock').value = Inventory.get(product.id).stock;
        document.getElementById('productDescription').value = product.descripcion;
        document.getElementById('productImage').value = product.imagen || '';
    } else {
        title.textContent = 'Nuevo Producto';
        form.reset();
        document.getElementById('productId').value = '';
    }

    modal.classList.add('active');
}

function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

function handleProductSubmit(e) {
    e.preventDefault();

    const productId = document.getElementById('productId').value;
    const data = {
        titulo: document.getElementById('productTitle').value,
        categoria: document.getElementById('productCategory').value,
        precioMXN: parseFloat(document.getElementById('productPrice').value),
        volumen: document.getElementById('productVolume').value,
        ubicacion: document.getElementById('productLocation').value,
        stock: parseInt(document.getElementById('productStock').value),
        descripcion: document.getElementById('productDescription').value,
        imagen: document.getElementById('productImage').value || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=300&fit=crop'
    };

    let result;
    if (productId) {
        result = Products.update(productId, data);
        Inventory.updateStock(productId, data.stock - Inventory.get(productId).stock, 'adjustment', 'Ajuste manual');
        Toast.success('Producto actualizado');
    } else {
        result = Products.create(data);
        Toast.success('Producto creado');
    }

    if (result.success) {
        closeModal();
        loadProductorProducts();
    } else {
        Toast.error(result.message);
    }
}

function editProduct(productId) {
    openProductModal(productId);
}

function deleteProduct(productId) {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
        Products.delete(productId);
        Toast.success('Producto eliminado');
        loadProductorProducts();
    }
}

function loadInventory() {
    const user = Auth.getCurrentUser();
    const products = Products.getByProducer(user.id);
    const inventoryList = document.getElementById('inventoryList');
    const lowStockAlerts = document.getElementById('lowStockAlerts');

    if (inventoryList) {
        inventoryList.innerHTML = products.map(product => {
            const inv = Inventory.get(product.id);
            const percentage = (inv.stock / (inv.lowStockThreshold * 5)) * 100;
            const isLow = inv.stock <= inv.lowStockThreshold;

            return `
                <div class="inventory-item">
                    <div class="inventory-info">
                        <h4>${product.titulo}</h4>
                        <div class="inventory-stock">
                            <span>${inv.stock} kg disponibles</span>
                            <div class="stock-bar">
                                <div class="stock-fill ${isLow ? 'low' : ''}" style="width: ${Math.min(percentage, 100)}%"></div>
                            </div>
                        </div>
                    </div>
                    <div class="inventory-actions">
                        <button class="btn-secondary" onclick="adjustStock('${product.id}', -100)">-100</button>
                        <button class="btn-secondary" onclick="adjustStock('${product.id}', 100)">+100</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Low stock alerts
    const lowStock = Inventory.getLowStock();
    if (lowStockAlerts) {
        if (lowStock.length === 0) {
            lowStockAlerts.innerHTML = '<p style="color: var(--text-secondary)">No hay alertas de inventario bajo</p>';
        } else {
            lowStockAlerts.innerHTML = lowStock.map(product => `
                <div class="alert warning">
                    <strong>${product.titulo}</strong> - Stock actual: ${product.currentStock} kg (Umbral: ${product.threshold} kg)
                </div>
            `).join('');
        }
    }
}

function adjustStock(productId, amount) {
    Inventory.updateStock(productId, amount, 'adjustment', 'Ajuste manual');
    Toast.success('Stock actualizado');
    loadInventory();
}

function loadChats() {
    const user = Auth.getCurrentUser();
    const chats = Chat.getChats(user.id);
    const chatListItems = document.getElementById('chatListItems');

    if (!chatListItems) return;

    if (chats.length === 0) {
        chatListItems.innerHTML = '<p style="padding: 1rem; color: var(--text-secondary)">No hay conversaciones</p>';
        return;
    }

    chatListItems.innerHTML = chats.map(chat => {
        const otherUserId = chat.participantIds.find(id => id !== user.id);
        const otherUserName = chat.participants[otherUserId];
        const unreadCount = chat.messages.filter(m => m.senderId !== user.id && !m.read).length;

        return `
            <div class="chat-list-item" onclick="openChat('${chat.id}')" data-testid="chat-${chat.id}">
                <div class="chat-list-item-header">
                    <div class="chat-list-item-name">${otherUserName}</div>
                    <div class="chat-list-item-time">${Utils.formatRelativeTime(chat.lastMessageTime || chat.createdAt)}</div>
                </div>
                <div class="chat-list-item-message">
                    ${chat.lastMessage || 'Nueva conversación'}
                    ${unreadCount > 0 ? `<span class="badge">${unreadCount}</span>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

function openChat(chatId) {
    const user = Auth.getCurrentUser();
    const chat = Chat.getById(chatId);
    const chatWindow = document.getElementById('chatWindow');

    if (!chat || !chatWindow) return;

    // Mark as read
    Chat.markAsRead(chatId, user.id);
    loadUnreadCount();

    const otherUserId = chat.participantIds.find(id => id !== user.id);
    const otherUserName = chat.participants[otherUserId];

    chatWindow.innerHTML = `
        <div class="chat-header">
            <h3>${otherUserName}</h3>
        </div>
        <div class="chat-messages" id="chatMessages">
            ${chat.messages.map(msg => `
                <div class="chat-message ${msg.senderId === user.id ? 'own' : ''}">
                    <div class="chat-message-avatar">${msg.senderId === user.id ? user.name[0] : otherUserName[0]}</div>
                    <div class="chat-message-content">
                        <div class="chat-message-bubble">${msg.text}</div>
                        <div class="chat-message-time">${Utils.formatRelativeTime(msg.timestamp)}</div>
                    </div>
                </div>
            `).join('')}
        </div>
        <div class="chat-input-container">
            <input type="text" id="chatInput" placeholder="Escribe un mensaje..." data-testid="chat-input">
            <button class="btn-primary" onclick="sendMessage('${chatId}')" data-testid="send-message">Enviar</button>
        </div>
    `;

    // Scroll to bottom
    const messagesDiv = document.getElementById('chatMessages');
    if (messagesDiv) {
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    // Enter to send
    document.getElementById('chatInput')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage(chatId);
    });
}

function sendMessage(chatId) {
    const user = Auth.getCurrentUser();
    const input = document.getElementById('chatInput');
    const text = input.value.trim();

    if (!text) return;

    Chat.sendMessage(chatId, user.id, text);
    input.value = '';
    openChat(chatId);
}

function loadReviews() {
    const user = Auth.getCurrentUser();
    const reviews = Reviews.getByUser(user.id);
    const avgRating = Reviews.getAverageRating(user.id);
    
    document.getElementById('overallRating').textContent = avgRating;
    document.getElementById('overallStars').innerHTML = Utils.generateStars(parseFloat(avgRating));
    document.getElementById('reviewCount').textContent = `${reviews.length} calificaciones`;

    const reviewsList = document.getElementById('reviewsList');
    if (!reviewsList) return;

    if (reviews.length === 0) {
        reviewsList.innerHTML = '<p style="color: var(--text-secondary)">Aún no tienes calificaciones</p>';
        return;
    }

    reviewsList.innerHTML = reviews.map(review => `
        <div class="review-item">
            <div class="review-header">
                <div class="review-author">${review.reviewerName}</div>
                <div class="review-date">${Utils.formatDate(review.date)}</div>
            </div>
            <div class="review-rating">${Utils.generateStars(review.rating)}</div>
            <div class="review-text">${review.comment}</div>
        </div>
    `).join('');
}

function loadUnreadCount() {
    const user = Auth.getCurrentUser();
    const unreadCount = Chat.getUnreadCount(user.id);
    const badge = document.getElementById('unreadCount');
    if (badge) {
        badge.textContent = unreadCount;
        badge.style.display = unreadCount > 0 ? 'block' : 'none';
    }
}

// EMPRESA PANEL
function initEmpresaPanel() {
    const user = Auth.getCurrentUser();
    
    // Update user info
    document.getElementById('userName').textContent = user.name;
    document.getElementById('pageTitle').textContent = 'Buscar Productos';

    // Logout
    document.getElementById('btnLogout')?.addEventListener('click', () => Auth.logout());

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            switchEmpresaView(view);
        });
    });

    // Search
    const searchBtn = document.querySelector('.btn-search');
    const searchInput = document.getElementById('searchInput');
    
    if (searchBtn) searchBtn.addEventListener('click', performEmpresaSearch);
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performEmpresaSearch();
        });
    }

    // Apply filters
    document.getElementById('applyFilters')?.addEventListener('click', performEmpresaSearch);

    // Compare actions
    document.getElementById('btnClearCompare')?.addEventListener('click', clearCompare);

    // Load initial view
    loadEmpresaBuscar();
    updateCounters();
}

function switchEmpresaView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(v => {
        v.style.display = 'none';
        v.classList.remove('active');
    });

    // Show selected view
    const view = document.getElementById(`${viewName}View`);
    if (view) {
        view.style.display = 'block';
        view.classList.add('active');
    }

    // Update nav
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === viewName) {
            item.classList.add('active');
        }
    });

    // Update page title
    const titles = {
        buscar: 'Buscar Productos',
        favoritos: 'Favoritos',
        comparador: 'Comparador',
        pedidos: 'Mis Pedidos',
        chats: 'Mensajes',
        analitica: 'Analítica'
    };
    document.getElementById('pageTitle').textContent = titles[viewName] || viewName;

    // Load view data
    switch(viewName) {
        case 'buscar':
            loadEmpresaBuscar();
            break;
        case 'favoritos':
            loadFavoritos();
            break;
        case 'comparador':
            loadComparador();
            break;
        case 'pedidos':
            loadPedidos();
            break;
        case 'chats':
            loadChats();
            break;
        case 'analitica':
            loadEmpresaAnalitica();
            break;
    }
}

function loadEmpresaBuscar() {
    performEmpresaSearch();
}

function performEmpresaSearch() {
    const query = document.getElementById('searchInput')?.value || '';
    const filters = {
        categoria: document.getElementById('categoryFilter')?.value || '',
        priceMin: document.getElementById('priceMin')?.value || '',
        priceMax: document.getElementById('priceMax')?.value || '',
        location: document.getElementById('locationFilter')?.value || '',
        rating: document.getElementById('ratingFilter')?.value || '',
        sort: document.getElementById('sortFilter')?.value || 'recent'
    };

    const products = Products.search(query, filters);
    renderEmpresaProducts(products);
}

function renderEmpresaProducts(products) {
    const grid = document.getElementById('productsGrid');
    const noResults = document.getElementById('noResults');
    const user = Auth.getCurrentUser();

    if (!grid) return;

    if (products.length === 0) {
        grid.style.display = 'none';
        if (noResults) noResults.style.display = 'block';
        return;
    }

    grid.style.display = 'grid';
    if (noResults) noResults.style.display = 'none';

    grid.innerHTML = products.map(product => {
        const isFav = Favorites.isFavorite(user.id, product.id);
        const inCompare = Compare.get().includes(product.id);

        return `
            <div class="product-card" data-testid="product-card-${product.id}">
                <div class="product-image" style="background-image: url('${product.imagen}')">
                    ${product.ventas > 20 ? '<div class="product-badge">Popular</div>' : ''}
                </div>
                <div class="product-content">
                    <div class="product-category">${product.categoria}</div>
                    <h3 class="product-title">${product.titulo}</h3>
                    <div class="product-rating">
                        <span class="stars">${Utils.generateStars(parseFloat(product.rating))}</span>
                        <span class="rating-value">${product.rating}</span>
                    </div>
                    <div class="product-meta">
                        <div class="product-price">${Utils.formatCurrency(product.precioMXN)}</div>
                        <div class="product-location">📍 ${product.ubicacion}</div>
                    </div>
                    <div class="product-actions">
                        <button class="btn-primary" onclick="showInterest('${product.id}')">Me Interesa</button>
                        <button class="btn-secondary ${isFav ? 'active' : ''}" onclick="toggleFavorite('${product.id}')" title="Favoritos">
                            ${isFav ? '❤️' : '🤍'}
                        </button>
                        <button class="btn-secondary ${inCompare ? 'active' : ''}" onclick="toggleCompare('${product.id}')" title="Comparar">
                            📊
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function showInterest(productId) {
    const user = Auth.getCurrentUser();
    const product = Products.getById(productId);
    
    // Create/open chat with producer
    const chat = Chat.getOrCreate(user.id, product.productorId, user.name, product.productorName);
    
    // Send initial message
    Chat.sendMessage(chat.id, user.id, `Hola, estoy interesado en tu producto: ${product.titulo}`);
    
    Toast.success('Mensaje enviado al productor');
    
    // Switch to chats view
    setTimeout(() => switchEmpresaView('chats'), 1000);
}

function toggleFavorite(productId) {
    const user = Auth.getCurrentUser();
    const isFav = Favorites.isFavorite(user.id, productId);

    if (isFav) {
        Favorites.remove(user.id, productId);
        Toast.info('Eliminado de favoritos');
    } else {
        Favorites.add(user.id, productId);
        Toast.success('Agregado a favoritos');
    }

    updateCounters();
    performEmpresaSearch();
}

function toggleCompare(productId) {
    const inCompare = Compare.get().includes(productId);

    if (inCompare) {
        Compare.remove(productId);
        Toast.info('Eliminado del comparador');
    } else {
        const result = Compare.add(productId);
        if (result.success) {
            Toast.success('Agregado al comparador');
        } else {
            Toast.error(result.message);
        }
    }

    updateCounters();
    performEmpresaSearch();
}

function loadFavoritos() {
    const user = Auth.getCurrentUser();
    const products = Favorites.getProducts(user.id);
    const grid = document.getElementById('favoritosGrid');
    const noFavorites = document.getElementById('noFavorites');

    if (!grid) return;

    if (products.length === 0) {
        grid.style.display = 'none';
        if (noFavorites) noFavorites.style.display = 'flex';
        return;
    }

    grid.style.display = 'grid';
    if (noFavorites) noFavorites.style.display = 'none';

    grid.innerHTML = products.map(product => `
        <div class="product-card" data-testid="fav-product-${product.id}">
            <div class="product-image" style="background-image: url('${product.imagen}')"></div>
            <div class="product-content">
                <div class="product-category">${product.categoria}</div>
                <h3 class="product-title">${product.titulo}</h3>
                <div class="product-rating">
                    <span class="stars">${Utils.generateStars(parseFloat(product.rating))}</span>
                    <span class="rating-value">${product.rating}</span>
                </div>
                <div class="product-meta">
                    <div class="product-price">${Utils.formatCurrency(product.precioMXN)}</div>
                    <div class="product-location">📍 ${product.ubicacion}</div>
                </div>
                <div class="product-actions">
                    <button class="btn-primary" onclick="showInterest('${product.id}')">Contactar</button>
                    <button class="btn-secondary" onclick="toggleFavorite('${product.id}')">❤️ Quitar</button>
                </div>
            </div>
        </div>
    `).join('');
}

function loadComparador() {
    const products = Compare.getProducts();
    const container = document.getElementById('compareContainer');
    const noCompare = document.getElementById('noCompare');

    if (!container) return;

    if (products.length === 0) {
        container.style.display = 'none';
        if (noCompare) noCompare.style.display = 'flex';
        return;
    }

    container.style.display = 'block';
    if (noCompare) noCompare.style.display = 'none';

    container.innerHTML = `
        <table class="compare-table">
            <thead>
                <tr>
                    <th>Atributo</th>
                    ${products.map(p => `
                        <th>
                            <div class="compare-product-header">
                                <div class="compare-product-image" style="background-image: url('${p.imagen}')"></div>
                                <div class="compare-product-name">${p.titulo}</div>
                                <button class="btn-secondary" onclick="toggleCompare('${p.id}')">✕</button>
                            </div>
                        </th>
                    `).join('')}
                </tr>
            </thead>
            <tbody>
                <tr>
                    <th>Precio</th>
                    ${products.map(p => `<td>${Utils.formatCurrency(p.precioMXN)}</td>`).join('')}
                </tr>
                <tr>
                    <th>Categoría</th>
                    ${products.map(p => `<td>${p.categoria}</td>`).join('')}
                </tr>
                <tr>
                    <th>Ubicación</th>
                    ${products.map(p => `<td>${p.ubicacion}</td>`).join('')}
                </tr>
                <tr>
                    <th>Volumen</th>
                    ${products.map(p => `<td>${p.volumen}</td>`).join('')}
                </tr>
                <tr>
                    <th>Calificación</th>
                    ${products.map(p => `<td>${Utils.generateStars(parseFloat(p.rating))} ${p.rating}</td>`).join('')}
                </tr>
                <tr>
                    <th>Productor</th>
                    ${products.map(p => `<td>${p.productorName}</td>`).join('')}
                </tr>
                <tr>
                    <th>Acciones</th>
                    ${products.map(p => `
                        <td>
                            <button class="btn-primary" onclick="showInterest('${p.id}')">Contactar</button>
                        </td>
                    `).join('')}
                </tr>
            </tbody>
        </table>
    `;
}

function clearCompare() {
    Compare.clear();
    Toast.info('Comparador limpiado');
    updateCounters();
    loadComparador();
}

function loadPedidos() {
    const user = Auth.getCurrentUser();
    const orders = Orders.getByUser(user.id);
    const ordersList = document.getElementById('ordersList');

    if (!ordersList) return;

    if (orders.length === 0) {
        ordersList.innerHTML = '<p style="color: var(--text-secondary)">No tienes pedidos aún</p>';
        return;
    }

    ordersList.innerHTML = orders.map(order => `
        <div class="order-item">
            <div class="order-header">
                <div class="order-id">Pedido #${order.id.substring(0, 8)}</div>
                <div class="order-status ${order.status}">${order.status === 'pending' ? 'Pendiente' : order.status === 'completed' ? 'Completado' : 'Cancelado'}</div>
            </div>
            <div class="order-details">
                <div>Producto: ${order.productName}</div>
                <div>Cantidad: ${order.quantity}</div>
                <div>Total: ${Utils.formatCurrency(order.totalPrice)}</div>
                <div>Fecha: ${Utils.formatDate(order.createdAt)}</div>
            </div>
        </div>
    `).join('');
}

function loadEmpresaAnalitica() {
    const user = Auth.getCurrentUser();
    const stats = Analytics.getCompanyStats(user.id);

    // Update stats
    document.getElementById('totalSearches').textContent = stats.totalSearches;
    document.getElementById('totalOrders').textContent = stats.totalOrders;
    document.getElementById('totalSpent').textContent = Utils.formatCurrency(stats.totalSpent);
    document.getElementById('totalSuppliers').textContent = stats.uniqueSuppliers;

    // Create charts
    createPurchaseTrendsChart(stats.purchasesByMonth);
    createCategoryChart(stats.categoryBreakdown);
}

function createPurchaseTrendsChart(data) {
    const canvas = document.getElementById('purchaseTrendsChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Compras (MXN)',
                data: data.data,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function createCategoryChart(categoryData) {
    const canvas = document.getElementById('categoryChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const categories = Object.keys(categoryData);
    const values = Object.values(categoryData);

    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: categories,
            datasets: [{
                data: values,
                backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

function updateCounters() {
    const user = Auth.getCurrentUser();
    
    const favCount = Favorites.get(user.id).length;
    const compareCount = Compare.get().length;
    const unreadCount = Chat.getUnreadCount(user.id);

    const favBadge = document.getElementById('favoritesCount');
    const compareBadge = document.getElementById('compareCount');
    const unreadBadge = document.getElementById('unreadCount');

    if (favBadge) {
        favBadge.textContent = favCount;
        favBadge.style.display = favCount > 0 ? 'inline-block' : 'none';
    }

    if (compareBadge) {
        compareBadge.textContent = compareCount;
        compareBadge.style.display = compareCount > 0 ? 'inline-block' : 'none';
    }

    if (unreadBadge) {
        unreadBadge.textContent = unreadCount;
        unreadBadge.style.display = unreadCount > 0 ? 'inline-block' : 'none';
    }
}

// Make functions globally accessible
window.viewProductDetail = viewProductDetail;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.adjustStock = adjustStock;
window.openChat = openChat;
window.sendMessage = sendMessage;
window.showInterest = showInterest;
window.toggleFavorite = toggleFavorite;
window.toggleCompare = toggleCompare;
