// State management
let subscriptionsData = [];
let quotesData = [];
let currentSort = { 
    subscriptions: { field: 'created_at', ascending: false },
    quotes: { field: 'created_at', ascending: false }
};

// DOM Elements
const subscriptionSearchInput = document.getElementById('subscriptionSearchInput');
const quoteSearchInput = document.getElementById('quoteSearchInput');
const subscriptionsTableBody = document.getElementById('subscriptionsTableBody');
const quotesTableBody = document.getElementById('quotesTableBody');
const loadingSpinner = document.querySelector('.loading-spinner');
const errorAlert = document.getElementById('errorAlert');
const errorMessage = document.getElementById('errorMessage');
const quoteDetailsModal = new bootstrap.Modal(document.getElementById('quoteDetailsModal'));
const quoteDetailsContent = document.getElementById('quoteDetailsContent');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchAllData();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    subscriptionSearchInput.addEventListener('input', (e) => handleSearch('subscriptions', e));
    quoteSearchInput.addEventListener('input', (e) => handleSearch('quotes', e));
    

}

// Fetch all data
async function fetchAllData() {
    showLoading(true);
    try {
        await Promise.all([
            fetchSubscriptions(),
            fetchQuotes()
        ]);
        updateStats();
    } catch (error) {
        showError(error.message);
    } finally {
        showLoading(false);
    }
}

// Fetch subscriptions data
async function fetchSubscriptions() {
    try {
        const response = await fetch('/api/export');
        if (!response.ok) throw new Error('Failed to fetch subscriptions');
        
        const data = await response.json();
        if (!data.success) throw new Error(data.message || 'Failed to fetch subscriptions');
        
        subscriptionsData = data.data;
        displaySubscriptions(subscriptionsData);
    } catch (error) {
        showError(error.message);
    }
}

// Fetch quotes data
async function fetchQuotes() {
    try {
        const response = await fetch('/api/quotes');
        if (!response.ok) throw new Error('Failed to fetch quotes');
        
        const data = await response.json();
        if (!data.success) throw new Error(data.message || 'Failed to fetch quotes');
        
        quotesData = data.data;
        displayQuotes(quotesData);
    } catch (error) {
        showError(error.message);
    }
}

// Update statistics
function updateStats() {
    // Total subscriptions
    document.getElementById('totalSubscriptions').textContent = subscriptionsData.length;

    // Total quotes
    document.getElementById('totalQuotes').textContent = quotesData.length;

    // Total quotes
    document.getElementById('pendingQuotes').textContent = quotesData.length;

    // Recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentSubscriptions = subscriptionsData.filter(sub => new Date(sub.created_at) > thirtyDaysAgo);
    const recentQuotes = quotesData.filter(quote => new Date(quote.created_at) > thirtyDaysAgo);
    document.getElementById('recentActivity').textContent = recentSubscriptions.length + recentQuotes.length;
}

// Display subscriptions in table
function displaySubscriptions(subscriptions) {
    subscriptionsTableBody.innerHTML = '';
    
    subscriptions.forEach(subscription => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(subscription.name || '-')}</td>
            <td>${escapeHtml(subscription.email)}</td>
            <td>${escapeHtml(subscription.company || '-')}</td>
            <td>${escapeHtml(subscription.role || '-')}</td>
            <td>${formatDate(subscription.created_at)}</td>
        `;
        subscriptionsTableBody.appendChild(row);
    });
}

// Display quotes in table
function displayQuotes(quotes) {
    quotesTableBody.innerHTML = '';
    
    quotes.forEach(quote => {
        // Parse quote items to show in table
        let items = [];
        try {
            items = JSON.parse(quote.quote_items);
        } catch (e) {
            items = [];
        }
        
        // Create a summary of items for the table
        const itemsSummary = items.length > 0 
            ? items.map(item => `${item.name} (${item.price})`).join(', ')
            : 'No items specified';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${escapeHtml(quote.quote_number)}</strong></td>
            <td>${escapeHtml(quote.customer_name)}</td>
            <td>${escapeHtml(quote.customer_company)}</td>
            <td>${escapeHtml(quote.customer_email)}</td>
            <td class="quote-items-summary" title="${escapeHtml(itemsSummary)}">
                ${items.length > 0 ? items.length + ' item(s)' : 'No items'}
            </td>
            <td>${escapeHtml(quote.estimated_total || 'Custom Quote')}</td>
            <td>${formatDate(quote.created_at)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewQuoteDetails(${quote.id})">
                    <i class='bx bx-show'></i> View
                </button>
            </td>
        `;
        quotesTableBody.appendChild(row);
    });
}

// Sort table
function sortTable(type, field) {
    if (currentSort[type].field === field) {
        currentSort[type].ascending = !currentSort[type].ascending;
    } else {
        currentSort[type] = { field, ascending: true };
    }

    let data = type === 'subscriptions' ? subscriptionsData : quotesData;
    const sortedData = [...data].sort((a, b) => {
        let valueA = (a[field] || '').toLowerCase();
        let valueB = (b[field] || '').toLowerCase();
        
        if (field === 'created_at') {
            valueA = new Date(a[field]);
            valueB = new Date(b[field]);
        }

        if (valueA < valueB) return currentSort[type].ascending ? -1 : 1;
        if (valueA > valueB) return currentSort[type].ascending ? 1 : -1;
        return 0;
    });

    if (type === 'subscriptions') {
        displaySubscriptions(sortedData);
    } else {
        displayQuotes(sortedData);
    }
}

// Handle search
function handleSearch(type, event) {
    const searchTerm = event.target.value.toLowerCase();
    const data = type === 'subscriptions' ? subscriptionsData : quotesData;
    
    const filteredData = data.filter(item => {
        if (type === 'subscriptions') {
            return (
                (item.name || '').toLowerCase().includes(searchTerm) ||
                item.email.toLowerCase().includes(searchTerm) ||
                (item.company || '').toLowerCase().includes(searchTerm) ||
                (item.role || '').toLowerCase().includes(searchTerm)
            );
        } else {
            // Parse quote items for search
            let items = [];
            try {
                items = JSON.parse(item.quote_items || '[]');
            } catch (e) {
                items = [];
            }
            const itemsText = items.map(item => `${item.name} ${item.category} ${item.price}`).join(' ');
            
            return (
                (item.quote_number || '').toLowerCase().includes(searchTerm) ||
                (item.customer_name || '').toLowerCase().includes(searchTerm) ||
                (item.customer_company || '').toLowerCase().includes(searchTerm) ||
                (item.customer_email || '').toLowerCase().includes(searchTerm) ||
                (item.estimated_total || '').toLowerCase().includes(searchTerm) ||
                itemsText.toLowerCase().includes(searchTerm)
            );
        }
    });

    if (type === 'subscriptions') {
        displaySubscriptions(filteredData);
    } else {
        displayQuotes(filteredData);
    }
}

// View quote details
function viewQuoteDetails(quoteId) {
    console.log('Viewing quote details for ID:', quoteId);
    // Convert to number for consistent comparison
    const numericQuoteId = parseInt(quoteId, 10);
    const quote = quotesData.find(q => q.id === numericQuoteId);
    if (!quote) {
        console.error('Quote not found:', quoteId);
        showError('Quote not found');
        return;
    }
    
    // Parse quote items
    let items = [];
    try {
        items = JSON.parse(quote.quote_items);
    } catch (e) {
        items = [];
    }

    const itemsHtml = items.length > 0 ? items.map((item, index) => `
        <div class="card mb-2">
            <div class="card-body">
                <div class="row align-items-center">
                    <div class="col-md-1">
                        <span class="badge bg-secondary">${index + 1}</span>
                    </div>
                    <div class="col-md-6">
                        <h6 class="mb-1">${escapeHtml(item.name)}</h6>
                        <small class="text-muted">
                            <i class='bx bx-category'></i> ${escapeHtml(item.category)}
                        </small>
                    </div>
                    <div class="col-md-3">
                        <span class="badge bg-primary fs-6">${escapeHtml(item.price)}</span>
                    </div>
                    <div class="col-md-2 text-end">
                        <i class='bx bx-package text-muted'></i>
                    </div>
                </div>
            </div>
        </div>
    `).join('') : '<div class="alert alert-info"><i class="bx bx-info-circle"></i> No items specified in this quote request.</div>';

    quoteDetailsContent.innerHTML = `
        <div class="row mb-4">
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">
                        <h6 class="mb-0"><i class='bx bx-user'></i> Customer Information</h6>
                    </div>
                    <div class="card-body">
                        <p><strong>Name:</strong> ${escapeHtml(quote.customer_name)}</p>
                        <p><strong>Company:</strong> ${escapeHtml(quote.customer_company)}</p>
                        <p><strong>Email:</strong> ${escapeHtml(quote.customer_email)}</p>
                        <p><strong>Phone:</strong> ${escapeHtml(quote.customer_phone || 'Not provided')}</p>
                        <p><strong>Role:</strong> ${escapeHtml(quote.customer_role || 'Not specified')}</p>
                        ${quote.customer_message ? `<p><strong>Message:</strong> ${escapeHtml(quote.customer_message)}</p>` : ''}
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">
                        <h6 class="mb-0"><i class='bx bx-file'></i> Quote Information</h6>
                    </div>
                    <div class="card-body">
                        <p><strong>Quote Number:</strong> <code>${escapeHtml(quote.quote_number)}</code></p>
                        <p><strong>Estimated Total:</strong> <span class="badge bg-success">${escapeHtml(quote.estimated_total || 'Custom Quote')}</span></p>
                        <p><strong>Created:</strong> ${formatDate(quote.created_at)}</p>
                        <p><strong>Updated:</strong> ${formatDate(quote.updated_at)}</p>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="card">
            <div class="card-header">
                <h6 class="mb-0"><i class='bx bx-list-ul'></i> Requested Items (${items.length})</h6>
            </div>
            <div class="card-body">
                ${itemsHtml}
            </div>
        </div>
    `;

    quoteDetailsModal.show();
}



// Export subscriptions to CSV
function exportSubscriptionsToCsv() {
    const link = document.createElement('a');
    link.href = '/api/export?format=csv';
    link.download = 'marinestream-subscriptions.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Export quotes to CSV
function exportQuotesToCsv() {
    const link = document.createElement('a');
    link.href = '/api/quotes?format=csv';
    link.download = 'marinestream-quotes.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Utility functions
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function showLoading(show) {
    loadingSpinner.style.display = show ? 'inline-block' : 'none';
}

function showError(message) {
    errorMessage.textContent = message;
    errorAlert.style.display = 'block';
    setTimeout(() => {
        errorAlert.style.display = 'none';
    }, 5000);
}

function showSuccess(message) {
    // Create success alert
    const successAlert = document.createElement('div');
    successAlert.className = 'alert alert-success alert-dismissible fade show';
    successAlert.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 1000;';
    successAlert.innerHTML = `
        <strong>Success!</strong> ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    document.body.appendChild(successAlert);
    
    setTimeout(() => {
        successAlert.remove();
    }, 3000);
} 