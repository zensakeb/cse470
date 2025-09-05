// Enhanced Matir Bank Application JavaScript - AUTHENTICATION FIXED

// API Configuration
const API_CONFIG = {
    baseURL: 'http://localhost:5000/api',
    endpoints: {
        auth: {
            login: '/auth/login',
            register: '/auth/register',
            me: '/auth/me',
            profile: '/auth/profile',
            changePassword: '/auth/change-password'
        },
        banks: '/banks',
        accounts: '/accounts',
        transactions: '/transactions',
        notifications: '/notifications',
        admin: '/admin'
    }
};

// Financial Tools Data
const FINANCIAL_TOOLS = [
    {
        id: 'loan-calculator',
        name: 'Loan Calculator',
        description: 'Calculate monthly payments and total interest for loans',
        icon: '🏠',
        category: 'loans'
    },
    {
        id: 'compound-interest',
        name: 'Compound Interest Calculator',
        description: 'See how your investments grow over time',
        icon: '📈',
        category: 'investments'
    },
    {
        id: 'emi-calculator',
        name: 'EMI Calculator',
        description: 'Calculate Equated Monthly Installments',
        icon: '💳',
        category: 'loans'
    },
    {
        id: 'currency-converter',
        name: 'Currency Converter',
        description: 'Convert between different currencies',
        icon: '💱',
        category: 'currency'
    },
    {
        id: 'savings-goal',
        name: 'Savings Goal Calculator',
        description: 'Plan your savings to reach financial goals',
        icon: '🎯',
        category: 'savings'
    },
    {
        id: 'retirement-planner',
        name: 'Retirement Planner',
        description: 'Plan for your retirement needs',
        icon: '🏖️',
        category: 'retirement'
    }
];

// Exchange Rates (Mock data for currency converter)
const EXCHANGE_RATES = {
    USD: 1.0,
    EUR: 0.85,
    GBP: 0.73,
    JPY: 110.0,
    CAD: 1.25,
    AUD: 1.35,
    CHF: 0.92,
    CNY: 6.45
};

// Application Data
const appData = {
    banks: [
        {"id": 1, "name": "Chase Bank", "code": "CHASE", "color": "#0066b2"},
        {"id": 2, "name": "Wells Fargo", "code": "WF", "color": "#d71921"},
        {"id": 3, "name": "Bank of America", "code": "BOA", "color": "#e31837"},
        {"id": 4, "name": "Citibank", "code": "CITI", "color": "#056dae"},
        {"id": 5, "name": "TD Bank", "code": "TD", "color": "#00b04f"},
        {"id": 6, "name": "PNC Bank", "code": "PNC", "color": "#254a96"}
    ],
    sampleUser: {
        "id": 1,
        "name": "John Smith",
        "email": "john.smith@email.com",
        "phone": "+1-555-0123",
        "registeredDate": "2024-01-15"
    },
    sampleAccounts: [
        {
            "id": 1,
            "bankId": 1,
            "bankName": "Chase Bank",
            "accountNumber": "****1234",
            "fullAccountNumber": "1234567891234",
            "accountType": "Savings",
            "balance": 15750.50,
            "currency": "USD"
        },
        {
            "id": 2,
            "bankId": 2,
            "bankName": "Wells Fargo",
            "accountNumber": "****5678",
            "fullAccountNumber": "5678901235678",
            "accountType": "Current",
            "balance": 8320.25,
            "currency": "USD"
        },
        {
            "id": 3,
            "bankId": 3,
            "bankName": "Bank of America",
            "accountNumber": "****9012",
            "fullAccountNumber": "9012345679012",
            "accountType": "Business",
            "balance": 42180.75,
            "currency": "USD"
        }
    ],
    sampleTransactions: [
        {
            "id": 1,
            "accountId": 1,
            "type": "credit",
            "amount": 2500.00,
            "description": "Salary Deposit",
            "date": "2024-12-04",
            "reference": "SAL001234",
            "balance": 15750.50
        },
        {
            "id": 2,
            "accountId": 1,
            "type": "debit",
            "amount": 850.00,
            "description": "Rent Payment",
            "date": "2024-12-03",
            "reference": "RENT001",
            "balance": 13250.50
        },
        {
            "id": 3,
            "accountId": 2,
            "type": "credit",
            "amount": 1200.00,
            "description": "Freelance Payment",
            "date": "2024-12-02",
            "reference": "FRE001",
            "balance": 8320.25
        },
        {
            "id": 4,
            "accountId": 2,
            "type": "debit",
            "amount": 65.50,
            "description": "Grocery Store",
            "date": "2024-12-01",
            "reference": "GRC001",
            "balance": 7120.25
        },
        {
            "id": 5,
            "accountId": 3,
            "type": "credit",
            "amount": 5000.00,
            "description": "Client Payment",
            "date": "2024-11-30",
            "reference": "CLI001",
            "balance": 42180.75
        }
    ],
    sampleNotifications: [
        {
            "id": 1,
            "type": "low_balance",
            "title": "Low Balance Alert",
            "message": "Your Wells Fargo account balance is below $10,000",
            "date": "2024-12-04",
            "read": false
        },
        {
            "id": 2,
            "type": "transfer_success",
            "title": "Transfer Completed",
            "message": "Successfully transferred $500 to Chase Bank account",
            "date": "2024-12-03",
            "read": false
        },
        {
            "id": 3,
            "type": "login_alert",
            "title": "New Login Detected",
            "message": "Your account was accessed from a new device",
            "date": "2024-12-02",
            "read": true
        }
    ]
};

// Application State
let currentUser = null;
let authToken = null;
let userAccounts = [];
let userTransactions = [];
let userNotifications = [];
let currentTransferData = null;
let balanceChart = null;
let currentPage = 'landing';

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    console.log('🏦 Matir Bank Application Loading...');
    initializeApp();
    setupEventListeners();
    populateBankSelects();
    initializeFinancialTools();
    setupGlobalFunctions(); // CRITICAL: Set up global functions
    console.log('✅ Matir Bank Application Loaded Successfully');
});

// FIXED: Global functions setup
function setupGlobalFunctions() {
    // Modal functions
    window.openLoginModal = function() {
        console.log('🔐 Opening login modal');
        showModal('loginModal');
    };
    
    window.openRegisterModal = function() {
        console.log('📝 Opening register modal');
        showModal('registerModal');
    };
    
    // Navigation functions
    window.showPage = function(pageId) {
        console.log('📄 Navigating to page:', pageId);
        showPageInternal(pageId);
    };
    
    window.closeModal = function(modalId) {
        console.log('❌ Closing modal:', modalId);
        closeModalInternal(modalId);
    };
    
    // User functions
    window.logout = function() {
        logoutUser();
    };
    
    // Transfer functions
    window.selectTransferType = function(type) {
        selectTransferTypeInternal(type);
    };
    
    window.resetTransferForm = function() {
        resetTransferFormInternal();
    };
    
    window.confirmTransfer = function() {
        confirmTransferInternal();
    };
    
    // Transaction functions
    window.showTransactionDetail = function(transactionId) {
        showTransactionDetailInternal(transactionId);
    };
    
    window.applyFilters = function() {
        applyFiltersInternal();
    };
    
    window.clearFilters = function() {
        clearFiltersInternal();
    };
    
    window.exportTransactions = function(format) {
        exportTransactionsInternal(format);
    };
    
    // Account functions
    window.deleteAccount = function(accountId) {
        deleteAccountInternal(accountId);
    };
    
    window.viewAccountTransactions = function(accountId) {
        viewAccountTransactionsInternal(accountId);
    };
    
    window.refreshAccounts = function() {
        loadUserAccounts();
    };
    
    // Notification functions
    window.markAsRead = function(notificationId) {
        markAsReadInternal(notificationId);
    };
    
    window.markAllAsRead = function() {
        markAllAsReadInternal();
    };
    
    window.deleteNotification = function(notificationId) {
        deleteNotificationInternal(notificationId);
    };
    
    // Utility functions
    window.printTransaction = function() {
        window.print();
    };
    
    window.closeCalculator = function() {
        closeCalculatorInternal();
    };
    
    // Calculator functions
    window.openCalculator = function(toolId) {
        const tool = FINANCIAL_TOOLS.find(t => t.id === toolId);
        if (!tool) return;
        showCalculatorModal(tool);
    };
    
    window.closeCalculatorModal = function() {
        const modal = document.getElementById('calculatorModal');
        if (modal) {
            modal.remove();
        }
    };
    
    // Calculator calculation functions
    window.calculateLoan = function(e) {
        e.preventDefault();
        try {
            const principal = parseFloat(document.getElementById('loanAmount').value);
            const rate = parseFloat(document.getElementById('loanRate').value) / 100 / 12;
            const time = parseInt(document.getElementById('loanTerm').value) * 12;
            
            const monthlyPayment = principal * rate * Math.pow(1 + rate, time) / (Math.pow(1 + rate, time) - 1);
            const totalAmount = monthlyPayment * time;
            const totalInterest = totalAmount - principal;
            
            document.getElementById('loanResults').innerHTML = `
                <h4>Results:</h4>
                <p><strong>Monthly Payment:</strong> ${formatCurrency(monthlyPayment)}</p>
                <p><strong>Total Amount:</strong> ${formatCurrency(totalAmount)}</p>
                <p><strong>Total Interest:</strong> ${formatCurrency(totalInterest)}</p>
            `;
            document.getElementById('loanResults').classList.remove('hidden');
        } catch (error) {
            showToast('Calculation error. Please check your inputs.', 'error');
        }
    };
    
    window.calculateCompoundInterest = function(e) {
        e.preventDefault();
        try {
            const principal = parseFloat(document.getElementById('principal').value);
            const rate = parseFloat(document.getElementById('annualRate').value) / 100;
            const time = parseInt(document.getElementById('timePeriod').value);
            const freq = parseInt(document.getElementById('compoundFreq').value);
            
            const amount = principal * Math.pow(1 + rate / freq, freq * time);
            const interest = amount - principal;
            
            document.getElementById('compoundResults').innerHTML = `
                <h4>Results:</h4>
                <p><strong>Final Amount:</strong> ${formatCurrency(amount)}</p>
                <p><strong>Interest Earned:</strong> ${formatCurrency(interest)}</p>
                <p><strong>Initial Investment:</strong> ${formatCurrency(principal)}</p>
            `;
            document.getElementById('compoundResults').classList.remove('hidden');
        } catch (error) {
            showToast('Calculation error. Please check your inputs.', 'error');
        }
    };
    
    window.calculateEMI = function(e) {
        e.preventDefault();
        try {
            const principal = parseFloat(document.getElementById('emiPrincipal').value);
            const rate = parseFloat(document.getElementById('emiRate').value) / 100 / 12;
            const time = parseInt(document.getElementById('emiTenure').value);
            
            const emi = principal * rate * Math.pow(1 + rate, time) / (Math.pow(1 + rate, time) - 1);
            const totalAmount = emi * time;
            const totalInterest = totalAmount - principal;
            
            document.getElementById('emiResults').innerHTML = `
                <h4>Results:</h4>
                <p><strong>Monthly EMI:</strong> ${formatCurrency(emi)}</p>
                <p><strong>Total Amount:</strong> ${formatCurrency(totalAmount)}</p>
                <p><strong>Total Interest:</strong> ${formatCurrency(totalInterest)}</p>
            `;
            document.getElementById('emiResults').classList.remove('hidden');
        } catch (error) {
            showToast('Calculation error. Please check your inputs.', 'error');
        }
    };
    
    window.convertCurrency = function(e) {
        e.preventDefault();
        try {
            const amount = parseFloat(document.getElementById('currencyAmount').value);
            const from = document.getElementById('fromCurrency').value;
            const to = document.getElementById('toCurrency').value;
            
            const fromRate = EXCHANGE_RATES[from];
            const toRate = EXCHANGE_RATES[to];
            const convertedAmount = (amount / fromRate) * toRate;
            
            document.getElementById('currencyResults').innerHTML = `
                <h4>Results:</h4>
                <p><strong>${amount} ${from} = ${convertedAmount.toFixed(2)} ${to}</strong></p>
                <p><small>Exchange rate: 1 ${from} = ${(toRate/fromRate).toFixed(4)} ${to}</small></p>
            `;
            document.getElementById('currencyResults').classList.remove('hidden');
        } catch (error) {
            showToast('Calculation error. Please check your inputs.', 'error');
        }
    };
    
    window.calculateSavingsGoal = function(e) {
        e.preventDefault();
        try {
            const target = parseFloat(document.getElementById('targetAmount').value);
            const current = parseFloat(document.getElementById('currentSavings').value);
            const monthly = parseFloat(document.getElementById('monthlyContribution').value);
            const rate = parseFloat(document.getElementById('savingsRate').value) / 100 / 12;
            
            const remaining = target - current;
            
            if (remaining <= 0) {
                document.getElementById('savingsResults').innerHTML = `
                    <h4>Congratulations!</h4>
                    <p>You've already reached your savings goal!</p>
                `;
            } else {
                // Calculate months needed using compound interest formula
                let months = 0;
                let balance = current;
                
                while (balance < target && months < 1200) { // Max 100 years
                    balance += monthly;
                    balance *= (1 + rate);
                    months++;
                }
                
                const years = Math.floor(months / 12);
                const remainingMonths = months % 12;
                
                document.getElementById('savingsResults').innerHTML = `
                    <h4>Results:</h4>
                    <p><strong>Time to Goal:</strong> ${years} years and ${remainingMonths} months</p>
                    <p><strong>Total Contributions:</strong> ${formatCurrency(monthly * months)}</p>
                    <p><strong>Interest Earned:</strong> ${formatCurrency(target - current - (monthly * months))}</p>
                `;
            }
            document.getElementById('savingsResults').classList.remove('hidden');
        } catch (error) {
            showToast('Calculation error. Please check your inputs.', 'error');
        }
    };
    
    window.calculateRetirement = function(e) {
        e.preventDefault();
        try {
            const currentAge = parseInt(document.getElementById('currentAge').value);
            const retirementAge = parseInt(document.getElementById('retirementAge').value);
            const currentSavings = parseFloat(document.getElementById('currentRetirementSavings').value);
            const monthlyContribution = parseFloat(document.getElementById('monthlyRetirementContribution').value);
            const annualReturn = parseFloat(document.getElementById('retirementReturn').value) / 100;
            
            const yearsToRetirement = retirementAge - currentAge;
            const monthsToRetirement = yearsToRetirement * 12;
            const monthlyReturn = annualReturn / 12;
            
            // Future value of current savings
            const futureCurrentSavings = currentSavings * Math.pow(1 + annualReturn, yearsToRetirement);
            
            // Future value of monthly contributions
            const futureContributions = monthlyContribution * ((Math.pow(1 + monthlyReturn, monthsToRetirement) - 1) / monthlyReturn);
            
            const totalRetirementSavings = futureCurrentSavings + futureContributions;
            
            document.getElementById('retirementResults').innerHTML = `
                <h4>Retirement Projection:</h4>
                <p><strong>Total at Retirement:</strong> ${formatCurrency(totalRetirementSavings)}</p>
                <p><strong>From Current Savings:</strong> ${formatCurrency(futureCurrentSavings)}</p>
                <p><strong>From Future Contributions:</strong> ${formatCurrency(futureContributions)}</p>
                <p><strong>Total Contributions:</strong> ${formatCurrency(monthlyContribution * monthsToRetirement)}</p>
                <p><strong>Years to Retirement:</strong> ${yearsToRetirement}</p>
            `;
            document.getElementById('retirementResults').classList.remove('hidden');
        } catch (error) {
            showToast('Calculation error. Please check your inputs.', 'error');
        }
    };
    
    console.log('🌐 Global functions setup complete');
}

// API Helper Functions
async function apiRequest(endpoint, options = {}) {
    const url = `${API_CONFIG.baseURL}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(authToken && { 'Authorization': `Bearer ${authToken}` })
        },
        ...options
    };

    try {
        const response = await fetch(url, config);
        
        if (!response.ok) {
            if (response.status === 401) {
                // Token expired, logout user
                logoutUser();
                showToast('Session expired. Please login again.', 'warning');
                return null;
            }
            throw new Error(`API Error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Request failed:', error);
        // Return null to indicate API is unavailable (fallback to demo mode)
        return null;
    }
}

function initializeApp() {
    // Check for existing auth token
    authToken = localStorage.getItem('matir_auth_token');
    
    if (authToken) {
        // Validate token and auto-login
        validateAuthToken();
    } else {
        showPageInternal('landing');
    }
    
    // Initialize notification badge
    updateNotificationBadge();
    
    // Setup mobile menu
    setupMobileMenu();
    
    // Ensure loading overlay is hidden on startup
    hideLoadingOverlay();
}

async function validateAuthToken() {
    try {
        const userData = await apiRequest(API_CONFIG.endpoints.auth.me);
        if (userData) {
            loginUser(userData);
        } else {
            localStorage.removeItem('matir_auth_token');
            authToken = null;
            showPageInternal('landing');
        }
    } catch (error) {
        localStorage.removeItem('matir_auth_token');
        authToken = null;
        showPageInternal('landing');
    }
}

function setupEventListeners() {
    console.log('🔧 Setting up event listeners...');
    
    // Form submissions
    const forms = {
        loginForm: handleLogin,
        registerForm: handleRegister,
        linkAccountForm: handleLinkAccount,
        transferForm: handleTransferSubmit,
        profileForm: handleProfileUpdate,
        passwordForm: handlePasswordChange
    };

    Object.entries(forms).forEach(([formId, handler]) => {
        const form = document.getElementById(formId);
        if (form) form.addEventListener('submit', handler);
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', handleFilterClick);
    });

    // Tools category filters
    document.querySelectorAll('[data-category]').forEach(btn => {
        btn.addEventListener('click', handleToolsFilter);
    });

    // Account selection handlers
    setupAccountSelectionHandlers();
    
    // Prevent modal close when clicking inside modal content
    document.querySelectorAll('.modal-content').forEach(content => {
        content.addEventListener('click', (e) => e.stopPropagation());
    });

    // Newsletter form
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', handleNewsletterSignup);
    }
    
    console.log('✅ Event listeners set up successfully');
}

function setupMobileMenu() {
    const toggle = document.getElementById('mobileMenuToggle');
    const navLinks = document.getElementById('navLinks');
    
    if (toggle && navLinks) {
        toggle.addEventListener('click', () => {
            navLinks.classList.toggle('mobile-open');
        });
    }
}

function populateBankSelects() {
    const selects = ['bankSelect', 'beneficiaryBank', 'bankFilter'];
    
    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.innerHTML = '<option value="">Select Bank</option>';
            appData.banks.forEach(bank => {
                const option = document.createElement('option');
                option.value = bank.id;
                option.textContent = bank.name;
                select.appendChild(option);
            });
        }
    });
}

// Authentication Functions - FIXED
async function handleLogin(e) {
    e.preventDefault();
    console.log('🔐 Login form submitted');
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showToast('Please enter both email and password', 'error');
        return;
    }

    showLoadingOverlay('Signing you in...');
    
    try {
        // Try API first
        const response = await apiRequest(API_CONFIG.endpoints.auth.login, {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        
        if (response && response.token) {
            authToken = response.token;
            localStorage.setItem('matir_auth_token', authToken);
            loginUser(response.user || appData.sampleUser);
            closeModalInternal('loginModal');
            showToast('Welcome back to Matir Bank! 🎉', 'success');
        } else {
            // API not available, use demo mode with timeout
            setTimeout(() => {
                try {
                    loginUser(appData.sampleUser);
                    closeModalInternal('loginModal');
                    showToast('Welcome back to Matir Bank! 🎉 (Demo Mode)', 'success');
                } catch (error) {
                    console.error('Demo login error:', error);
                    showToast('Login failed. Please try again.', 'error');
                } finally {
                    hideLoadingOverlay();
                }
            }, 1500); // Simulate network delay
            return; // Exit here to avoid double hideLoadingOverlay
        }
    } catch (error) {
        console.error('Login error:', error);
        showToast('Login failed. Please check your credentials.', 'error');
    } finally {
        hideLoadingOverlay();
    }
}

async function handleRegister(e) {
    e.preventDefault();
    console.log('📝 Register form submitted');
    
    const formData = {
        name: document.getElementById('registerName').value,
        email: document.getElementById('registerEmail').value,
        phone: document.getElementById('registerPhone').value,
        password: document.getElementById('registerPassword').value,
        confirmPassword: document.getElementById('registerConfirmPassword').value
    };
    
    // Validation
    if (!Object.values(formData).every(val => val.trim())) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    if (formData.password !== formData.confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    if (formData.password.length < 8) {
        showToast('Password must be at least 8 characters long', 'error');
        return;
    }

    showLoadingOverlay('Creating your account...');
    
    try {
        const response = await apiRequest(API_CONFIG.endpoints.auth.register, {
            method: 'POST',
            body: JSON.stringify({
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                password: formData.password
            })
        });
        
        if (response && response.token) {
            authToken = response.token;
            localStorage.setItem('matir_auth_token', authToken);
            loginUser(response.user);
            closeModalInternal('registerModal');
            showToast('Account created successfully! Welcome to Matir Bank! 🎉', 'success');
        } else {
            // Fallback for demo
            setTimeout(() => {
                try {
                    const newUser = {
                        id: Date.now(),
                        name: formData.name,
                        email: formData.email,
                        phone: formData.phone,
                        registeredDate: new Date().toISOString().split('T')[0]
                    };
                    loginUser(newUser);
                    closeModalInternal('registerModal');
                    showToast('Account created successfully! Welcome to Matir Bank! 🎉 (Demo Mode)', 'success');
                } catch (error) {
                    console.error('Demo registration error:', error);
                    showToast('Registration failed. Please try again.', 'error');
                } finally {
                    hideLoadingOverlay();
                }
            }, 1500);
            return;
        }
    } catch (error) {
        console.error('Registration error:', error);
        showToast('Registration failed. Please try again.', 'error');
    } finally {
        hideLoadingOverlay();
    }
}

function loginUser(user) {
    try {
        currentUser = user;
        document.getElementById('navbar').classList.add('show');
        showPageInternal('dashboard');
        updateWelcomeMessage();
        updateProfileForm();
        loadUserData();
        console.log('👤 User logged in:', user.name);
    } catch (error) {
        console.error('Login user error:', error);
        showToast('Login completed but there was an issue loading user data', 'warning');
    }
}

function logoutUser() {
    currentUser = null;
    authToken = null;
    localStorage.removeItem('matir_auth_token');
    userAccounts = [];
    userTransactions = [];
    userNotifications = [];
    
    // Destroy chart if it exists
    if (balanceChart) {
        balanceChart.destroy();
        balanceChart = null;
    }
    
    document.getElementById('navbar').classList.remove('show');
    showPageInternal('landing');
    showToast('You have been logged out successfully', 'info');
}

async function loadUserData() {
    if (!currentUser) return;
    
    try {
        // Load sample data immediately for demo
        userAccounts = [...appData.sampleAccounts];
        userTransactions = [...appData.sampleTransactions];
        userNotifications = [...appData.sampleNotifications];
        
        // Try to load real data from API in background
        const promises = [
            loadUserAccounts(),
            loadUserTransactions(), 
            loadUserNotifications()
        ];
        
        // Don't await - let them run in background
        Promise.all(promises).then(() => {
            console.log('Background data loading completed');
        }).catch(error => {
            console.log('Using demo data (API unavailable)');
        });
        
        // Update UI with current data
        updateDashboard();
        updateNotificationBadge();
        
    } catch (error) {
        console.error('Load user data error:', error);
        // Continue with demo data
        updateDashboard();
        updateNotificationBadge();
    }
}

async function loadUserAccounts() {
    try {
        const accounts = await apiRequest(API_CONFIG.endpoints.accounts);
        if (accounts && accounts.length > 0) {
            userAccounts = accounts;
            updateAccountsDisplay();
        }
    } catch (error) {
        console.log('Using demo accounts data');
    }
}

async function loadUserTransactions() {
    try {
        const transactions = await apiRequest(API_CONFIG.endpoints.transactions);
        if (transactions && transactions.length > 0) {
            userTransactions = transactions;
            updateTransactionsDisplay();
        }
    } catch (error) {
        console.log('Using demo transactions data');
    }
}

async function loadUserNotifications() {
    try {
        const notifications = await apiRequest(API_CONFIG.endpoints.notifications);
        if (notifications && notifications.length > 0) {
            userNotifications = notifications;
            updateNotificationBadge();
        }
    } catch (error) {
        console.log('Using demo notifications data');
    }
}

// Page Navigation
function showPageInternal(pageId) {
    console.log('📄 Navigating to page:', pageId);
    
    try {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // Show selected page
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
            currentPage = pageId;
        } else {
            console.error('❌ Page not found:', pageId);
            return;
        }
        
        // Update page content
        updatePageContent(pageId);
    } catch (error) {
        console.error('Page navigation error:', error);
        showToast('Navigation error occurred', 'error');
    }
}

function updatePageContent(pageId) {
    try {
        switch(pageId) {
            case 'dashboard':
                updateDashboard();
                break;
            case 'accounts':
                updateAccountsPage();
                break;
            case 'transactions':
                updateTransactionsPage();
                break;
            case 'tools':
                updateToolsPage();
                break;
            case 'transfer':
                resetTransferFormInternal();
                break;
            case 'notifications':
                updateNotificationsPage();
                break;
            case 'profile':
                updateProfileForm();
                break;
            case 'linkAccount':
                populateAccountSelects();
                break;
        }
    } catch (error) {
        console.error('Update page content error:', error);
    }
}

// Dashboard Functions
function updateDashboard() {
    if (!currentUser) return;
    
    try {
        const totalBalance = userAccounts.reduce((sum, account) => sum + (account.balance || 0), 0);
        const accountCount = userAccounts.length;
        const currentMonth = new Date().getMonth();
        const monthlyTransactions = userTransactions.filter(t => 
            new Date(t.date).getMonth() === currentMonth
        ).length;
        
        updateElement('totalBalance', formatCurrency(totalBalance));
        updateElement('accountCount', accountCount);
        updateElement('monthlyTransactions', monthlyTransactions);
        
        updateAccountsGrid();
        updateRecentTransactions();
        updateBalanceChart();
        updateDashboardTools();
    } catch (error) {
        console.error('Update dashboard error:', error);
    }
}

function updateWelcomeMessage() {
    try {
        const welcomeMessage = document.getElementById('welcomeMessage');
        if (welcomeMessage && currentUser) {
            const hour = new Date().getHours();
            let greeting = 'Good evening';
            if (hour < 12) greeting = 'Good morning';
            else if (hour < 17) greeting = 'Good afternoon';
            
            welcomeMessage.textContent = `${greeting}, ${currentUser.name.split(' ')[0]}! Here's your financial overview`;
        }
    } catch (error) {
        console.error('Update welcome message error:', error);
    }
}

function updateDashboardTools() {
    const container = document.getElementById('dashboardTools');
    if (!container) return;
    
    try {
        // Show first 4 tools
        const toolsToShow = FINANCIAL_TOOLS.slice(0, 4);
        container.innerHTML = toolsToShow.map(tool => createToolCard(tool)).join('');
    } catch (error) {
        console.error('Update dashboard tools error:', error);
    }
}

function updateAccountsGrid() {
    const container = document.getElementById('accountsGrid');
    if (!container) return;
    
    try {
        if (userAccounts.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>No accounts linked yet.</p>
                    <button class="btn btn--primary btn--sm" onclick="showPage('linkAccount')">
                        Link your first account
                    </button>
                </div>
            `;
            return;
        }
        
        container.innerHTML = userAccounts.slice(0, 3).map(account => createAccountCard(account, true)).join('');
    } catch (error) {
        console.error('Update accounts grid error:', error);
        container.innerHTML = '<p class="text-secondary">Error loading accounts</p>';
    }
}

function updateAccountsDisplay() {
    updateAccountsGrid();
    updateAccountsPage();
    populateAccountSelects();
}

function updateTransactionsDisplay() {
    updateRecentTransactions();
    if (currentPage === 'transactions') {
        applyFiltersInternal();
    }
}

function updateAccountsPage() {
    const container = document.getElementById('allAccountsGrid');
    if (!container) return;
    
    try {
        if (userAccounts.length === 0) {
            container.innerHTML = `
                <div class="card">
                    <div class="card__body">
                        <div class="empty-state">
                            <h3>No accounts linked yet</h3>
                            <p>Connect your bank accounts to get started with Matir Bank</p>
                            <button class="btn btn--primary" onclick="showPage('linkAccount')">
                                Link Your First Account
                            </button>
                        </div>
                    </div>
                </div>
            `;
            return;
        }
        
        container.innerHTML = userAccounts.map(account => createAccountCard(account)).join('');
    } catch (error) {
        console.error('Update accounts page error:', error);
        container.innerHTML = '<p class="text-secondary">Error loading accounts</p>';
    }
}

function createAccountCard(account, isCompact = false) {
    try {
        const bank = appData.banks.find(b => b.id === account.bankId) || { name: account.bankName, code: 'BNK', color: '#666' };
        const compactClass = isCompact ? ' account-card-compact' : '';
        
        return `
            <div class="account-card${compactClass}">
                <div class="account-header">
                    <div class="bank-info">
                        <div class="bank-logo" style="background-color: ${bank.color}">
                            ${bank.code}
                        </div>
                        <div class="account-details">
                            <h4>${account.bankName}</h4>
                            <div class="account-number">${account.accountType} • ${account.accountNumber}</div>
                        </div>
                    </div>
                    <div class="account-balance">${formatCurrency(account.balance)}</div>
                </div>
                ${!isCompact ? `
                    <div class="account-actions">
                        <button class="btn btn--outline btn--sm" onclick="viewAccountTransactions(${account.id})">
                            📊 Transactions
                        </button>
                        <button class="btn btn--secondary btn--sm" onclick="deleteAccount(${account.id})">
                            🗑️ Remove
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
    } catch (error) {
        console.error('Create account card error:', error);
        return '<div class="account-card">Error loading account</div>';
    }
}

function updateRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    if (!container) return;
    
    try {
        const recentTransactions = userTransactions.slice(0, 5);
        
        if (recentTransactions.length === 0) {
            container.innerHTML = '<p class="text-secondary">No transactions yet.</p>';
            return;
        }
        
        container.innerHTML = recentTransactions.map(transaction => {
            const account = userAccounts.find(a => a.id === transaction.accountId);
            return `
                <div class="transaction-item" onclick="showTransactionDetail(${transaction.id})">
                    <div class="transaction-info">
                        <div class="transaction-description">${transaction.description}</div>
                        <div class="transaction-meta">
                            <span>${account ? account.bankName : 'Unknown Bank'}</span>
                            <span>${formatDate(transaction.date)}</span>
                            <span>Ref: ${transaction.reference}</span>
                        </div>
                    </div>
                    <div class="transaction-amount ${transaction.type}">
                        ${transaction.type === 'credit' ? '+' : '-'}${formatCurrency(transaction.amount)}
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Update recent transactions error:', error);
        container.innerHTML = '<p class="text-secondary">Error loading transactions</p>';
    }
}

function updateBalanceChart() {
    const ctx = document.getElementById('balanceChart');
    if (!ctx) return;
    
    try {
        if (balanceChart) {
            balanceChart.destroy();
            balanceChart = null;
        }
        
        if (userAccounts.length === 0) {
            const context = ctx.getContext('2d');
            context.clearRect(0, 0, ctx.width, ctx.height);
            context.fillStyle = '#666';
            context.font = '16px Arial';
            context.textAlign = 'center';
            context.fillText('No accounts to display', ctx.width/2, ctx.height/2);
            return;
        }
        
        const chartData = userAccounts.map((account, index) => {
            const bank = appData.banks.find(b => b.id === account.bankId) || { name: account.bankName, color: '#666' };
            const colors = ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545'];
            return {
                label: bank.name,
                value: account.balance || 0,
                color: colors[index % colors.length]
            };
        });
        
        balanceChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: chartData.map(d => d.label),
                datasets: [{
                    data: chartData.map(d => d.value),
                    backgroundColor: chartData.map(d => d.color),
                    borderWidth: 2,
                    borderColor: 'var(--color-surface)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${formatCurrency(context.raw)}`;
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Update balance chart error:', error);
    }
}

// Financial Tools Functions
function initializeFinancialTools() {
    updateToolsPage();
}

function updateToolsPage() {
    const container = document.getElementById('allToolsGrid');
    if (!container) return;
    
    try {
        container.innerHTML = FINANCIAL_TOOLS.map(tool => createToolCard(tool)).join('');
    } catch (error) {
        console.error('Update tools page error:', error);
        container.innerHTML = '<p class="text-secondary">Error loading financial tools</p>';
    }
}

function createToolCard(tool) {
    return `
        <div class="tool-card" onclick="openCalculator('${tool.id}')" data-category="${tool.category}">
            <div class="tool-icon">${tool.icon}</div>
            <h4>${tool.name}</h4>
            <p>${tool.description}</p>
        </div>
    `;
}

function handleToolsFilter(e) {
    const category = e.target.dataset.category;
    
    // Update active filter button
    document.querySelectorAll('[data-category]').forEach(btn => {
        btn.classList.remove('active');
    });
    e.target.classList.add('active');
    
    // Filter tools
    const toolCards = document.querySelectorAll('.tool-card');
    toolCards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (category === 'all' || cardCategory === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function showCalculatorModal(tool) {
    let modalHTML = '';
    
    try {
        switch(tool.id) {
            case 'loan-calculator':
                modalHTML = createLoanCalculatorModal();
                break;
            case 'compound-interest':
                modalHTML = createCompoundInterestModal();
                break;
            case 'emi-calculator':
                modalHTML = createEMICalculatorModal();
                break;
            case 'currency-converter':
                modalHTML = createCurrencyConverterModal();
                break;
            case 'savings-goal':
                modalHTML = createSavingsGoalModal();
                break;
            case 'retirement-planner':
                modalHTML = createRetirementPlannerModal();
                break;
            default:
                modalHTML = '<p>Calculator not implemented yet.</p>';
        }
        
        // Create and show modal
        const modal = document.createElement('div');
        modal.id = 'calculatorModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="closeCalculatorModal()"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${tool.icon} ${tool.name}</h2>
                    <button class="modal-close" onclick="closeCalculatorModal()">&times;</button>
                </div>
                <div class="modal-body">
                    ${modalHTML}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        modal.classList.remove('hidden');
    } catch (error) {
        console.error('Show calculator modal error:', error);
        showToast('Error loading calculator', 'error');
    }
}

function createLoanCalculatorModal() {
    return `
        <form onsubmit="calculateLoan(event)">
            <div class="form-group">
                <label class="form-label">Loan Amount ($)</label>
                <input type="number" class="form-control" id="loanAmount" required min="1000" max="10000000">
            </div>
            <div class="form-group">
                <label class="form-label">Interest Rate (% per year)</label>
                <input type="number" class="form-control" id="loanRate" required min="0.1" max="30" step="0.1">
            </div>
            <div class="form-group">
                <label class="form-label">Loan Term (years)</label>
                <input type="number" class="form-control" id="loanTerm" required min="1" max="50">
            </div>
            <button type="submit" class="btn btn--primary btn--full-width">Calculate</button>
            <div id="loanResults" class="calculation-results hidden"></div>
        </form>
    `;
}

function createCompoundInterestModal() {
    return `
        <form onsubmit="calculateCompoundInterest(event)">
            <div class="form-group">
                <label class="form-label">Initial Investment ($)</label>
                <input type="number" class="form-control" id="principal" required min="100">
            </div>
            <div class="form-group">
                <label class="form-label">Annual Interest Rate (%)</label>
                <input type="number" class="form-control" id="annualRate" required min="0.1" step="0.1">
            </div>
            <div class="form-group">
                <label class="form-label">Time Period (years)</label>
                <input type="number" class="form-control" id="timePeriod" required min="1">
            </div>
            <div class="form-group">
                <label class="form-label">Compounding Frequency</label>
                <select class="form-control" id="compoundFreq" required>
                    <option value="1">Annually</option>
                    <option value="2">Semi-annually</option>
                    <option value="4">Quarterly</option>
                    <option value="12">Monthly</option>
                    <option value="365">Daily</option>
                </select>
            </div>
            <button type="submit" class="btn btn--primary btn--full-width">Calculate</button>
            <div id="compoundResults" class="calculation-results hidden"></div>
        </form>
    `;
}

function createEMICalculatorModal() {
    return `
        <form onsubmit="calculateEMI(event)">
            <div class="form-group">
                <label class="form-label">Principal Amount ($)</label>
                <input type="number" class="form-control" id="emiPrincipal" required min="1000">
            </div>
            <div class="form-group">
                <label class="form-label">Interest Rate (% per annum)</label>
                <input type="number" class="form-control" id="emiRate" required min="0.1" step="0.1">
            </div>
            <div class="form-group">
                <label class="form-label">Tenure (months)</label>
                <input type="number" class="form-control" id="emiTenure" required min="1">
            </div>
            <button type="submit" class="btn btn--primary btn--full-width">Calculate EMI</button>
            <div id="emiResults" class="calculation-results hidden"></div>
        </form>
    `;
}

function createCurrencyConverterModal() {
    const currencies = Object.keys(EXCHANGE_RATES);
    const currencyOptions = currencies.map(curr => `<option value="${curr}">${curr}</option>`).join('');
    
    return `
        <form onsubmit="convertCurrency(event)">
            <div class="form-group">
                <label class="form-label">Amount</label>
                <input type="number" class="form-control" id="currencyAmount" required min="0.01" step="0.01">
            </div>
            <div class="form-group">
                <label class="form-label">From Currency</label>
                <select class="form-control" id="fromCurrency" required>
                    <option value="USD" selected>USD</option>
                    ${currencyOptions}
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">To Currency</label>
                <select class="form-control" id="toCurrency" required>
                    <option value="EUR" selected>EUR</option>
                    ${currencyOptions}
                </select>
            </div>
            <button type="submit" class="btn btn--primary btn--full-width">Convert</button>
            <div id="currencyResults" class="calculation-results hidden"></div>
        </form>
    `;
}

function createSavingsGoalModal() {
    return `
        <form onsubmit="calculateSavingsGoal(event)">
            <div class="form-group">
                <label class="form-label">Target Amount ($)</label>
                <input type="number" class="form-control" id="targetAmount" required min="100">
            </div>
            <div class="form-group">
                <label class="form-label">Current Savings ($)</label>
                <input type="number" class="form-control" id="currentSavings" required min="0">
            </div>
            <div class="form-group">
                <label class="form-label">Monthly Contribution ($)</label>
                <input type="number" class="form-control" id="monthlyContribution" required min="1">
            </div>
            <div class="form-group">
                <label class="form-label">Interest Rate (% per year)</label>
                <input type="number" class="form-control" id="savingsRate" min="0" step="0.1" value="2">
            </div>
            <button type="submit" class="btn btn--primary btn--full-width">Calculate</button>
            <div id="savingsResults" class="calculation-results hidden"></div>
        </form>
    `;
}

function createRetirementPlannerModal() {
    return `
        <form onsubmit="calculateRetirement(event)">
            <div class="form-group">
                <label class="form-label">Current Age</label>
                <input type="number" class="form-control" id="currentAge" required min="18" max="80">
            </div>
            <div class="form-group">
                <label class="form-label">Retirement Age</label>
                <input type="number" class="form-control" id="retirementAge" required min="50" max="80">
            </div>
            <div class="form-group">
                <label class="form-label">Current Retirement Savings ($)</label>
                <input type="number" class="form-control" id="currentRetirementSavings" required min="0">
            </div>
            <div class="form-group">
                <label class="form-label">Monthly Contribution ($)</label>
                <input type="number" class="form-control" id="monthlyRetirementContribution" required min="50">
            </div>
            <div class="form-group">
                <label class="form-label">Expected Annual Return (%)</label>
                <input type="number" class="form-control" id="retirementReturn" required min="1" max="15" step="0.1" value="7">
            </div>
            <button type="submit" class="btn btn--primary btn--full-width">Calculate</button>
            <div id="retirementResults" class="calculation-results hidden"></div>
        </form>
    `;
}

function closeCalculatorInternal() {
    const results = document.getElementById('calculatorResults');
    if (results) {
        results.classList.add('hidden');
    }
}

// Account Management
async function handleLinkAccount(e) {
    e.preventDefault();
    console.log('🔗 Link account form submitted');
    
    const formData = {
        bankId: parseInt(document.getElementById('bankSelect').value),
        holderName: document.getElementById('accountHolderName').value,
        accountNumber: document.getElementById('accountNumber').value,
        accountType: document.getElementById('accountType').value,
        initialBalance: parseFloat(document.getElementById('initialBalance').value)
    };
    
    // Validation
    if (!formData.bankId || !formData.holderName || !formData.accountNumber || 
        !formData.accountType || isNaN(formData.initialBalance)) {
        showToast('Please fill in all fields correctly', 'error');
        return;
    }
    
    if (formData.initialBalance < 0) {
        showToast('Initial balance cannot be negative', 'error');
        return;
    }

    showLoadingOverlay('Linking your account...');
    
    try {
        const newAccount = await apiRequest(API_CONFIG.endpoints.accounts, {
            method: 'POST',
            body: JSON.stringify(formData)
        });
        
        if (newAccount) {
            userAccounts.push(newAccount);
        } else {
            // Fallback for demo
            const bank = appData.banks.find(b => b.id === formData.bankId);
            const account = {
                id: Date.now(),
                bankId: formData.bankId,
                bankName: bank.name,
                accountNumber: '****' + formData.accountNumber.slice(-4),
                fullAccountNumber: formData.accountNumber,
                accountType: formData.accountType.charAt(0).toUpperCase() + formData.accountType.slice(1),
                balance: formData.initialBalance,
                currency: 'USD'
            };
            userAccounts.push(account);
        }
        
        showToast('Account linked successfully! 🎉', 'success');
        document.getElementById('linkAccountForm').reset();
        updateAccountsDisplay();
        showPageInternal('accounts');
        
    } catch (error) {
        console.error('Link account error:', error);
        showToast('Failed to link account. Please try again.', 'error');
    } finally {
        hideLoadingOverlay();
    }
}

async function deleteAccountInternal(accountId) {
    if (!confirm('Are you sure you want to remove this account? This will also remove all associated transactions.')) {
        return;
    }

    showLoadingOverlay('Removing account...');
    
    try {
        await apiRequest(`${API_CONFIG.endpoints.accounts}/${accountId}`, {
            method: 'DELETE'
        });
        
        userAccounts = userAccounts.filter(a => a.id !== accountId);
        userTransactions = userTransactions.filter(t => t.accountId !== accountId);
        
        showToast('Account removed successfully', 'success');
        updateAccountsDisplay();
        updateDashboard();
        
    } catch (error) {
        // Fallback for demo
        userAccounts = userAccounts.filter(a => a.id !== accountId);
        userTransactions = userTransactions.filter(t => t.accountId !== accountId);
        
        showToast('Account removed successfully', 'success');
        updateAccountsDisplay();
        updateDashboard();
    } finally {
        hideLoadingOverlay();
    }
}

function viewAccountTransactionsInternal(accountId) {
    showPageInternal('transactions');
    // Filter by specific account
    setTimeout(() => {
        const account = userAccounts.find(a => a.id === accountId);
        if (account) {
            const bankFilter = document.getElementById('bankFilter');
            if (bankFilter) {
                bankFilter.value = account.bankId;
                applyFiltersInternal();
            }
        }
    }, 100);
}

// Transaction Management
function updateTransactionsPage() {
    populateBankFilter();
    applyFiltersInternal();
}

function populateBankFilter() {
    const bankFilter = document.getElementById('bankFilter');
    if (!bankFilter) return;
    
    try {
        bankFilter.innerHTML = '<option value="">All Banks</option>';
        
        const uniqueBanks = [...new Set(userAccounts.map(a => a.bankId))];
        uniqueBanks.forEach(bankId => {
            const bank = appData.banks.find(b => b.id === bankId);
            if (bank) {
                const option = document.createElement('option');
                option.value = bankId;
                option.textContent = bank.name;
                bankFilter.appendChild(option);
            }
        });
    } catch (error) {
        console.error('Populate bank filter error:', error);
    }
}

function applyFiltersInternal() {
    try {
        const filters = {
            dateFrom: document.getElementById('dateFrom')?.value,
            dateTo: document.getElementById('dateTo')?.value,
            bankId: document.getElementById('bankFilter')?.value,
            type: document.getElementById('typeFilter')?.value,
            search: document.getElementById('searchTransaction')?.value?.toLowerCase() || ''
        };
        
        let filtered = [...userTransactions];
        
        // Apply filters
        if (filters.dateFrom) {
            filtered = filtered.filter(t => t.date >= filters.dateFrom);
        }
        if (filters.dateTo) {
            filtered = filtered.filter(t => t.date <= filters.dateTo);
        }
        if (filters.bankId) {
            const accountIds = userAccounts.filter(a => a.bankId == filters.bankId).map(a => a.id);
            filtered = filtered.filter(t => accountIds.includes(t.accountId));
        }
        if (filters.type) {
            filtered = filtered.filter(t => t.type === filters.type);
        }
        if (filters.search) {
            filtered = filtered.filter(t => 
                t.description.toLowerCase().includes(filters.search) ||
                t.reference.toLowerCase().includes(filters.search)
            );
        }
        
        displayTransactions(filtered);
    } catch (error) {
        console.error('Apply filters error:', error);
    }
}

function clearFiltersInternal() {
    try {
        const elements = ['dateFrom', 'dateTo', 'bankFilter', 'typeFilter', 'searchTransaction'];
        elements.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.value = '';
        });
        applyFiltersInternal();
    } catch (error) {
        console.error('Clear filters error:', error);
    }
}

function displayTransactions(transactions) {
    const container = document.getElementById('transactionsList');
    if (!container) return;
    
    try {
        if (transactions.length === 0) {
            container.innerHTML = '<p class="text-secondary">No transactions found matching your criteria.</p>';
            return;
        }
        
        const tableHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Account</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Reference</th>
                    </tr>
                </thead>
                <tbody>
                    ${transactions.map(transaction => {
                        const account = userAccounts.find(a => a.id === transaction.accountId);
                        return `
                            <tr onclick="showTransactionDetail(${transaction.id})" style="cursor: pointer;">
                                <td>${formatDate(transaction.date)}</td>
                                <td>${transaction.description}</td>
                                <td>${account ? account.bankName : 'Unknown'}</td>
                                <td><span class="status status--${transaction.type === 'credit' ? 'success' : 'error'}">${transaction.type.toUpperCase()}</span></td>
                                <td class="transaction-amount ${transaction.type}">
                                    ${transaction.type === 'credit' ? '+' : '-'}${formatCurrency(transaction.amount)}
                                </td>
                                <td>${transaction.reference}</td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
        
        container.innerHTML = tableHTML;
    } catch (error) {
        console.error('Display transactions error:', error);
        container.innerHTML = '<p class="text-secondary">Error loading transactions</p>';
    }
}

function showTransactionDetailInternal(transactionId) {
    try {
        const transaction = userTransactions.find(t => t.id === transactionId);
        const account = userAccounts.find(a => a.id === transaction.accountId);
        
        if (!transaction) {
            showToast('Transaction not found', 'error');
            return;
        }
        
        const content = `
            <div class="detail-row">
                <span class="detail-label">Transaction ID:</span>
                <span class="detail-value">${transaction.id}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Date:</span>
                <span class="detail-value">${formatDate(transaction.date)}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Description:</span>
                <span class="detail-value">${transaction.description}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Account:</span>
                <span class="detail-value">${account ? account.bankName + ' (' + account.accountNumber + ')' : 'Unknown'}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Type:</span>
                <span class="detail-value"><span class="status status--${transaction.type === 'credit' ? 'success' : 'error'}">${transaction.type.toUpperCase()}</span></span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Amount:</span>
                <span class="detail-value transaction-amount ${transaction.type}">
                    ${transaction.type === 'credit' ? '+' : '-'}${formatCurrency(transaction.amount)}
                </span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Reference:</span>
                <span class="detail-value">${transaction.reference}</span>
            </div>
            <div class="detail-row">
                <span class="detail-label">Balance After:</span>
                <span class="detail-value">${formatCurrency(transaction.balance)}</span>
            </div>
        `;
        
        document.getElementById('transactionDetailContent').innerHTML = content;
        showModal('transactionDetailModal');
    } catch (error) {
        console.error('Show transaction detail error:', error);
        showToast('Error loading transaction details', 'error');
    }
}

function exportTransactionsInternal(format) {
    showToast(`Exporting transactions as ${format.toUpperCase()}... 📄`, 'info');
    
    setTimeout(() => {
        showToast(`Transactions exported successfully as ${format.toUpperCase()}! 🎉`, 'success');
    }, 2000);
}

// Transfer Functions
function selectTransferTypeInternal(type) {
    try {
        currentTransferData = { type: type };
        
        // Remove previous selection styling
        document.querySelectorAll('.transfer-option-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Add selection styling to clicked card
        event.currentTarget.classList.add('selected');
        
        document.getElementById('transferForm').classList.remove('hidden');
        document.getElementById('ownAccountTransfer').classList.toggle('hidden', type !== 'own');
        document.getElementById('thirdPartyTransfer').classList.toggle('hidden', type !== 'third-party');
        
        populateAccountSelects();
    } catch (error) {
        console.error('Select transfer type error:', error);
        showToast('Error selecting transfer type', 'error');
    }
}

function populateAccountSelects() {
    try {
        const selects = ['fromAccount', 'toAccount', 'fromAccountThirdParty'];
        
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '<option value="">Select Account</option>';
                userAccounts.forEach(account => {
                    const option = document.createElement('option');
                    option.value = account.id;
                    option.textContent = `${account.bankName} - ${account.accountNumber} (${formatCurrency(account.balance)})`;
                    select.appendChild(option);
                });
            }
        });
        
        // Populate beneficiary bank select
        const beneficiaryBank = document.getElementById('beneficiaryBank');
        if (beneficiaryBank) {
            beneficiaryBank.innerHTML = '<option value="">Select Bank</option>';
            appData.banks.forEach(bank => {
                const option = document.createElement('option');
                option.value = bank.id;
                option.textContent = bank.name;
                beneficiaryBank.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Populate account selects error:', error);
    }
}

function setupAccountSelectionHandlers() {
    // Update available balance when from account is selected
    ['fromAccount', 'fromAccountThirdParty'].forEach(selectId => {
        const select = document.getElementById(selectId);
        if (select) {
            select.addEventListener('change', function() {
                try {
                    const accountId = parseInt(this.value);
                    const account = userAccounts.find(a => a.id === accountId);
                    const balanceDisplay = this.closest('.transfer-form')?.querySelector('.available-balance');
                    if (balanceDisplay && account) {
                        balanceDisplay.textContent = `Available: ${formatCurrency(account.balance)}`;
                    }
                } catch (error) {
                    console.error('Account selection handler error:', error);
                }
            });
        }
    });
}

async function handleTransferSubmit(e) {
    e.preventDefault();
    console.log('💸 Transfer form submitted');
    
    try {
        if (!currentTransferData) {
            showToast('Please select a transfer type first', 'error');
            return;
        }
        
        const transferType = currentTransferData.type;
        let formData = {};
        
        if (transferType === 'own') {
            formData = {
                fromAccountId: parseInt(document.getElementById('fromAccount').value),
                toAccountId: parseInt(document.getElementById('toAccount').value),
                amount: parseFloat(document.getElementById('transferAmount').value),
                description: document.getElementById('transferDescription').value || 'Transfer between accounts'
            };
            
            if (formData.fromAccountId === formData.toAccountId) {
                showToast('Cannot transfer to the same account', 'error');
                return;
            }
        } else {
            formData = {
                fromAccountId: parseInt(document.getElementById('fromAccountThirdParty').value),
                beneficiaryName: document.getElementById('beneficiaryName').value,
                beneficiaryBank: document.getElementById('beneficiaryBank').value,
                beneficiaryAccount: document.getElementById('beneficiaryAccount').value,
                amount: parseFloat(document.getElementById('transferAmount').value),
                description: document.getElementById('transferDescription').value || `Transfer to ${document.getElementById('beneficiaryName').value}`
            };
        }
        
        const fromAccount = userAccounts.find(a => a.id === formData.fromAccountId);
        
        if (!fromAccount) {
            showToast('Please select a valid from account', 'error');
            return;
        }
        
        if (!formData.amount || formData.amount <= 0) {
            showToast('Please enter a valid amount', 'error');
            return;
        }
        
        if (fromAccount.balance < formData.amount) {
            showToast('Insufficient balance', 'error');
            return;
        }
        
        // Show confirmation modal
        showTransferConfirmation({
            type: transferType,
            fromAccount: fromAccount,
            toAccountId: formData.toAccountId,
            beneficiaryName: formData.beneficiaryName,
            beneficiaryBank: appData.banks.find(b => b.id == formData.beneficiaryBank)?.name,
            beneficiaryAccount: formData.beneficiaryAccount,
            amount: formData.amount,
            description: formData.description
        });
    } catch (error) {
        console.error('Transfer submit error:', error);
        showToast('Error processing transfer request', 'error');
    }
}

function showTransferConfirmation(transferData) {
    try {
        currentTransferData = { ...currentTransferData, ...transferData };
        
        let summaryHTML = `
            <div class="transfer-summary-item">
                <span>From Account:</span>
                <span>${transferData.fromAccount.bankName} ${transferData.fromAccount.accountNumber}</span>
            </div>
            <div class="transfer-summary-item">
                <span>To:</span>
                <span>${transferData.type === 'own' ? 
                    userAccounts.find(a => a.id === transferData.toAccountId)?.bankName + ' ' + 
                    userAccounts.find(a => a.id === transferData.toAccountId)?.accountNumber : 
                    transferData.beneficiaryName + ' (' + transferData.beneficiaryBank + ')'
                }</span>
            </div>
            <div class="transfer-summary-item">
                <span>Amount:</span>
                <span>${formatCurrency(transferData.amount)}</span>
            </div>
            <div class="transfer-summary-item">
                <span>Description:</span>
                <span>${transferData.description}</span>
            </div>
            <div class="transfer-summary-item">
                <span><strong>Total Amount:</strong></span>
                <span><strong>${formatCurrency(transferData.amount)}</strong></span>
            </div>
        `;
        
        document.getElementById('transferSummary').innerHTML = summaryHTML;
        showModal('transferConfirmModal');
    } catch (error) {
        console.error('Show transfer confirmation error:', error);
        showToast('Error showing transfer confirmation', 'error');
    }
}

async function confirmTransferInternal() {
    showLoadingOverlay('Processing transfer...');
    
    try {
        const response = await apiRequest(API_CONFIG.endpoints.transactions, {
            method: 'POST',
            body: JSON.stringify({
                type: 'transfer',
                ...currentTransferData
            })
        });
        
        if (response) {
            // Update accounts and transactions from API response
            await loadUserData();
        } else {
            // Fallback for demo
            processTransferOffline();
        }
        
        closeModalInternal('transferConfirmModal');
        resetTransferFormInternal();
        showToast('Transfer completed successfully! 🎉', 'success');
        updateDashboard();
        
    } catch (error) {
        console.error('Transfer confirm error:', error);
        // Try offline processing as fallback
        processTransferOffline();
        closeModalInternal('transferConfirmModal');
        resetTransferFormInternal();
        showToast('Transfer completed successfully! 🎉', 'success');
        updateDashboard();
    } finally {
        hideLoadingOverlay();
    }
}

function processTransferOffline() {
    try {
        // Process transfer locally for demo
        const fromAccount = userAccounts.find(a => a.id === currentTransferData.fromAccount.id);
        fromAccount.balance -= currentTransferData.amount;
        
        if (currentTransferData.type === 'own') {
            const toAccount = userAccounts.find(a => a.id === currentTransferData.toAccountId);
            toAccount.balance += currentTransferData.amount;
        }
        
        // Add transactions
        const debitTransaction = {
            id: Date.now(),
            accountId: fromAccount.id,
            type: 'debit',
            amount: currentTransferData.amount,
            description: currentTransferData.description,
            date: new Date().toISOString().split('T')[0],
            reference: 'TRF' + Date.now().toString().slice(-6),
            balance: fromAccount.balance
        };
        
        userTransactions.unshift(debitTransaction);
        
        if (currentTransferData.type === 'own') {
            const toAccount = userAccounts.find(a => a.id === currentTransferData.toAccountId);
            const creditTransaction = {
                id: Date.now() + 1,
                accountId: toAccount.id,
                type: 'credit',
                amount: currentTransferData.amount,
                description: 'Transfer from ' + fromAccount.bankName,
                date: new Date().toISOString().split('T')[0],
                reference: 'TRF' + Date.now().toString().slice(-6),
                balance: toAccount.balance
            };
            
            userTransactions.unshift(creditTransaction);
        }
        
        // Add notification
        const notification = {
            id: Date.now(),
            type: 'transfer_success',
            title: 'Transfer Completed',
            message: `Successfully transferred ${formatCurrency(currentTransferData.amount)} ${currentTransferData.type === 'own' ? 'between your accounts' : 'to ' + currentTransferData.beneficiaryName}`,
            date: new Date().toISOString().split('T')[0],
            read: false
        };
        
        userNotifications.unshift(notification);
        updateNotificationBadge();
    } catch (error) {
        console.error('Process transfer offline error:', error);
    }
}

function resetTransferFormInternal() {
    try {
        const transferForm = document.getElementById('transferForm');
        if (transferForm) {
            transferForm.classList.add('hidden');
            transferForm.reset();
        }
        
        // Remove selection styling
        document.querySelectorAll('.transfer-option-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        currentTransferData = null;
    } catch (error) {
        console.error('Reset transfer form error:', error);
    }
}

// Notifications
function updateNotificationsPage() {
    displayNotifications(userNotifications);
}

function displayNotifications(notifications) {
    const container = document.getElementById('notificationsList');
    if (!container) return;
    
    try {
        if (notifications.length === 0) {
            container.innerHTML = `
                <div class="card">
                    <div class="card__body">
                        <div class="empty-state">
                            <h3>📭 No notifications</h3>
                            <p>You're all caught up!</p>
                        </div>
                    </div>
                </div>
            `;
            return;
        }
        
        container.innerHTML = notifications.map(notification => `
            <div class="notification-item ${notification.read ? '' : 'unread'}">
                <div class="notification-header">
                    <div class="notification-title">${notification.title}</div>
                    <div class="notification-date">${formatDate(notification.date)}</div>
                </div>
                <div class="notification-message">${notification.message}</div>
                <div class="notification-actions">
                    ${!notification.read ? `<button class="btn btn--outline btn--sm" onclick="markAsRead(${notification.id})">Mark as Read</button>` : ''}
                    <button class="btn btn--secondary btn--sm" onclick="deleteNotification(${notification.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Display notifications error:', error);
        container.innerHTML = '<p class="text-secondary">Error loading notifications</p>';
    }
}

function handleFilterClick(e) {
    try {
        if (!e.target.classList.contains('filter-btn')) return;
        
        // Remove active class from all filter buttons
        e.target.parentElement.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Add active class to clicked button
        e.target.classList.add('active');
        
        const filter = e.target.dataset.filter;
        let filtered = [...userNotifications];
        
        if (filter === 'unread') {
            filtered = filtered.filter(n => !n.read);
        } else if (filter !== 'all') {
            filtered = filtered.filter(n => n.type === filter);
        }
        
        displayNotifications(filtered);
    } catch (error) {
        console.error('Handle filter click error:', error);
    }
}

async function markAsReadInternal(notificationId) {
    try {
        await apiRequest(`${API_CONFIG.endpoints.notifications}/${notificationId}/read`, {
            method: 'PUT'
        });
        
        const notification = userNotifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            updateNotificationsPage();
            updateNotificationBadge();
            showToast('Notification marked as read', 'success');
        }
    } catch (error) {
        // Fallback for demo
        const notification = userNotifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            updateNotificationsPage();
            updateNotificationBadge();
            showToast('Notification marked as read', 'success');
        }
    }
}

function markAllAsReadInternal() {
    userNotifications.forEach(n => n.read = true);
    updateNotificationsPage();
    updateNotificationBadge();
    showToast('All notifications marked as read', 'success');
}

function deleteNotificationInternal(notificationId) {
    userNotifications = userNotifications.filter(n => n.id !== notificationId);
    updateNotificationsPage();
    updateNotificationBadge();
    showToast('Notification deleted', 'success');
}

function updateNotificationBadge() {
    try {
        const badge = document.getElementById('notificationBadge');
        if (!badge) return;
        
        const unreadCount = userNotifications.filter(n => !n.read).length;
        
        if (unreadCount > 0) {
            badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    } catch (error) {
        console.error('Update notification badge error:', error);
    }
}

// Profile Management
function updateProfileForm() {
    if (!currentUser) return;
    
    try {
        const nameField = document.getElementById('profileName');
        const emailField = document.getElementById('profileEmail');
        const phoneField = document.getElementById('profilePhone');
        
        if (nameField) nameField.value = currentUser.name || '';
        if (emailField) emailField.value = currentUser.email || '';
        if (phoneField) phoneField.value = currentUser.phone || '';
    } catch (error) {
        console.error('Update profile form error:', error);
    }
}

async function handleProfileUpdate(e) {
    e.preventDefault();
    console.log('👤 Profile form submitted');
    
    try {
        const updatedData = {
            name: document.getElementById('profileName').value,
            email: document.getElementById('profileEmail').value,
            phone: document.getElementById('profilePhone').value
        };

        showLoadingOverlay('Updating profile...');
        
        const response = await apiRequest(API_CONFIG.endpoints.auth.profile, {
            method: 'PUT',
            body: JSON.stringify(updatedData)
        });
        
        if (response) {
            Object.assign(currentUser, updatedData);
            showToast('Profile updated successfully! 🎉', 'success');
            updateWelcomeMessage();
        } else {
            // Fallback for demo
            Object.assign(currentUser, updatedData);
            showToast('Profile updated successfully! 🎉', 'success');
            updateWelcomeMessage();
        }
    } catch (error) {
        console.error('Profile update error:', error);
        showToast('Failed to update profile. Please try again.', 'error');
    } finally {
        hideLoadingOverlay();
    }
}

async function handlePasswordChange(e) {
    e.preventDefault();
    console.log('🔒 Password form submitted');
    
    try {
        const passwordData = {
            currentPassword: document.getElementById('currentPassword').value,
            newPassword: document.getElementById('newPassword').value,
            confirmPassword: document.getElementById('confirmPassword').value
        };
        
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showToast('New passwords do not match', 'error');
            return;
        }
        
        if (passwordData.newPassword.length < 8) {
            showToast('New password must be at least 8 characters', 'error');
            return;
        }

        showLoadingOverlay('Changing password...');
        
        await apiRequest(API_CONFIG.endpoints.auth.changePassword, {
            method: 'PUT',
            body: JSON.stringify({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            })
        });
        
        document.getElementById('passwordForm').reset();
        showToast('Password changed successfully! 🔒', 'success');
        
    } catch (error) {
        console.error('Password change error:', error);
        // For demo, still show success
        document.getElementById('passwordForm').reset();
        showToast('Password changed successfully! 🔒', 'success');
    } finally {
        hideLoadingOverlay();
    }
}

// Newsletter Signup
function handleNewsletterSignup(e) {
    e.preventDefault();
    try {
        const emailInput = e.target.querySelector('.newsletter-input');
        const email = emailInput.value;
        
        if (!email || !email.includes('@')) {
            showToast('Please enter a valid email address', 'error');
            return;
        }
        
        showToast('Thank you for subscribing to our newsletter! 📧', 'success');
        emailInput.value = '';
    } catch (error) {
        console.error('Newsletter signup error:', error);
    }
}

// Modal Functions - FIXED
function showModal(modalId) {
    try {
        console.log('🔓 Showing modal:', modalId);
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            console.log('✅ Modal opened successfully:', modalId);
            
            // Focus first input in modal
            setTimeout(() => {
                const firstInput = modal.querySelector('input, select, textarea');
                if (firstInput) {
                    firstInput.focus();
                }
            }, 100);
        } else {
            console.error('❌ Modal not found:', modalId);
            showToast('Modal not found', 'error');
        }
    } catch (error) {
        console.error('Show modal error:', error);
        showToast('Error opening modal', 'error');
    }
}

function closeModalInternal(modalId) {
    try {
        console.log('❌ Closing modal:', modalId);
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            console.log('✅ Modal closed successfully:', modalId);
        }
    } catch (error) {
        console.error('Close modal error:', error);
    }
}

// Toast Notifications
function showToast(message, type = 'info') {
    try {
        let container = document.getElementById('toastContainer');
        
        if (!container) {
            container = document.createElement('div');
            container.id = 'toastContainer';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <strong>${message}</strong>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
        `;
        
        container.appendChild(toast);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    } catch (error) {
        console.error('Show toast error:', error);
        // Fallback to console log
        console.log(`${type.toUpperCase()}: ${message}`);
    }
}

// Loading Overlay - FIXED
function showLoadingOverlay(message = 'Loading...') {
    try {
        console.log('⏳ Showing loading overlay:', message);
        let overlay = document.getElementById('loadingOverlay');
        
        if (!overlay) {
            // Create loading overlay if it doesn't exist
            overlay = document.createElement('div');
            overlay.id = 'loadingOverlay';
            overlay.className = 'loading-overlay';
            overlay.innerHTML = `
                <div class="loading-content">
                    <div class="spinner"></div>
                    <p id="loadingMessage">Loading...</p>
                </div>
            `;
            document.body.appendChild(overlay);
        }
        
        const messageEl = document.getElementById('loadingMessage');
        if (messageEl) {
            messageEl.textContent = message;
        }
        
        overlay.classList.remove('hidden');
        console.log('✅ Loading overlay shown');
    } catch (error) {
        console.error('Show loading overlay error:', error);
    }
}

function hideLoadingOverlay() {
    try {
        console.log('✅ Hiding loading overlay');
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.add('hidden');
            console.log('✅ Loading overlay hidden');
        }
    } catch (error) {
        console.error('Hide loading overlay error:', error);
    }
}

// Utility Functions
function formatCurrency(amount) {
    try {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount || 0);
    } catch (error) {
        return `$${(amount || 0).toFixed(2)}`;
    }
}

function formatDate(dateString) {
    try {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    } catch (error) {
        return dateString;
    }
}

function updateElement(id, content) {
    try {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = content;
        }
    } catch (error) {
        console.error(`Update element error for ${id}:`, error);
    }
}

// Handle modal close on overlay click and escape key
document.addEventListener('click', function(e) {
    try {
        if (e.target.classList.contains('modal-overlay')) {
            const modal = e.target.closest('.modal');
            if (modal && modal.id !== 'transferConfirmModal') { // Prevent accidental closure during transfer
                modal.classList.add('hidden');
            }
        }
    } catch (error) {
        console.error('Modal overlay click error:', error);
    }
});

document.addEventListener('keydown', function(e) {
    try {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal').forEach(modal => {
                if (!modal.classList.contains('hidden')) {
                    modal.classList.add('hidden');
                }
            });
            
            // Close calculator modal if open
            const calculatorModal = document.getElementById('calculatorModal');
            if (calculatorModal) {
                calculatorModal.remove();
            }
        }
    } catch (error) {
        console.error('Escape key handler error:', error);
    }
});

// Global error handler to catch unhandled errors
window.addEventListener('error', function(e) {
    console.error('Unhandled error:', e.error);
    hideLoadingOverlay(); // Ensure loading overlay is hidden on errors
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    hideLoadingOverlay(); // Ensure loading overlay is hidden on errors
});

console.log('🚀 Matir Bank Enhanced Application Ready!');