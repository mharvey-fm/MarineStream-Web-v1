const emailService = require('./emailService');

/**
 * Quote Service
 * Handles all quote-related operations including:
 * - Quote submission and storage
 * - Quote retrieval and export
 * - Quote validation
 * - Email notifications
 */
class QuoteService {
    constructor(database) {
        this.db = database;
    }

    /**
     * Submit a new quote request
     */
    async submitQuote(quoteData) {
        try {
            const { quoteNumber, customerDetails, items, estimatedRange } = quoteData;

            // Validate quote data
            const validation = this.validateQuoteData(quoteData);
            if (!validation.isValid) {
                throw new Error(validation.errors[0]);
            }

            // Check if quote number already exists
            const existingQuote = await this.db.prepare('SELECT id FROM quotes WHERE quote_number = $1').get(quoteNumber);
            if (existingQuote) {
                throw new Error('Quote number already exists');
            }

            // Insert quote into database
            const stmt = this.db.prepare(`
                INSERT INTO quotes (
                    quote_number, customer_name, customer_company, customer_email, 
                    customer_phone, customer_role, customer_message, quote_items, estimated_total
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id
            `);
            
            const result = await stmt.run(
                quoteNumber,
                customerDetails.name,
                customerDetails.company,
                customerDetails.email,
                customerDetails.phone || null,
                customerDetails.role || null,
                customerDetails.message || null,
                JSON.stringify(items),
                estimatedRange || 'Custom Quote'
            );

            // Send email notification
            await emailService.sendQuoteNotification(quoteNumber, customerDetails, items, estimatedRange);

            return {
                success: true,
                message: 'Quote request submitted successfully',
                quoteId: result.lastInsertRowid,
                quoteNumber: quoteNumber
            };

        } catch (error) {
            console.error('Quote submission error:', error);
            throw error;
        }
    }

    /**
     * Get all quotes with optional filtering
     */
    async getAllQuotes(options = {}) {
        try {
            const { format = 'json', limit, offset, sortBy = 'created_at', sortOrder = 'DESC' } = options;
            
            let query = 'SELECT * FROM quotes';
            const params = [];

            // Add sorting
            query += ` ORDER BY ${sortBy} ${sortOrder}`;

            // Add pagination
            if (limit) {
                query += ' LIMIT ?';
                params.push(limit);
                
                if (offset) {
                    query += ' OFFSET ?';
                    params.push(offset);
                }
            }

            // Convert SQLite-style placeholders to PostgreSQL-style
            let pgQuery = query;
            let pgParams = [];
            if (params.length > 0) {
                pgQuery = query.replace(/LIMIT \?/g, 'LIMIT $1');
                pgQuery = pgQuery.replace(/OFFSET \?/g, 'OFFSET $2');
                pgParams = params;
            }
            
            const quotes = await this.db.prepare(pgQuery).all(...pgParams);
            
            // For CSV format, we need to parse items for processing
            if (format === 'csv') {
                const processedQuotes = quotes.map(quote => ({
                    ...quote,
                    quote_items: JSON.parse(quote.quote_items || '[]')
                }));
                return this.convertQuotesToCSV(processedQuotes);
            }
            
            // For JSON format, keep quote_items as string for admin console compatibility
            return {
                success: true,
                count: quotes.length,
                data: quotes
            };

        } catch (error) {
            console.error('Get quotes error:', error);
            throw error;
        }
    }

    /**
     * Get a specific quote by ID
     */
    async getQuoteById(quoteId) {
        try {
            const quote = await this.db.prepare('SELECT * FROM quotes WHERE id = $1').get(quoteId);
            
            if (!quote) {
                throw new Error('Quote not found');
            }

            // Keep quote_items as string for admin console compatibility
            return {
                success: true,
                data: quote
            };

        } catch (error) {
            console.error('Get quote by ID error:', error);
            throw error;
        }
    }

    /**
     * Get quote by quote number
     */
    async getQuoteByNumber(quoteNumber) {
        try {
            const quote = await this.db.prepare('SELECT * FROM quotes WHERE quote_number = $1').get(quoteNumber);
            
            if (!quote) {
                throw new Error('Quote not found');
            }

            // Keep quote_items as string for admin console compatibility
            return {
                success: true,
                data: quote
            };

        } catch (error) {
            console.error('Get quote by number error:', error);
            throw error;
        }
    }

    /**
     * Convert quotes to CSV format
     */
    convertQuotesToCSV(quotes) {
        const csvHeader = 'ID,Quote Number,Customer Name,Company,Email,Phone,Role,Message,Items,Estimated Total,Created At,Updated At\n';
        const csvData = quotes.map(quote => {
            // quote_items is already parsed as array in the calling function
            const itemsStr = Array.isArray(quote.quote_items) 
                ? quote.quote_items.map(item => `${item.name} (${item.price})`).join('; ')
                : 'No items';
            return `${quote.id},"${quote.quote_number}","${quote.customer_name}","${quote.customer_company}","${quote.customer_email}","${quote.customer_phone || ''}","${quote.customer_role || ''}","${quote.customer_message || ''}","${itemsStr}","${quote.estimated_total || ''}","${quote.created_at}","${quote.updated_at}"`;
        }).join('\n');

        return {
            success: true,
            data: csvHeader + csvData,
            count: quotes.length,
            format: 'csv'
        };
    }

    /**
     * Update quote status
     */
    async updateQuoteStatus(quoteId, status, notes = null) {
        try {
            const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
            if (!validStatuses.includes(status)) {
                throw new Error('Invalid status. Must be one of: ' + validStatuses.join(', '));
            }

            const stmt = this.db.prepare(`
                UPDATE quotes 
                SET status = $1, 
                    notes = COALESCE($2, notes),
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = $3
            `);
            
            const result = await stmt.run(status, notes, quoteId);
            
            if (result.changes === 0) {
                throw new Error('Quote not found');
            }

            return {
                success: true,
                message: 'Quote status updated successfully'
            };

        } catch (error) {
            console.error('Update quote status error:', error);
            throw error;
        }
    }

    /**
     * Get quote statistics
     */
    async getQuoteStats() {
        try {
            const totalQuotes = await this.db.prepare('SELECT COUNT(*) as count FROM quotes').get();
            const recentQuotes = await this.db.prepare('SELECT COUNT(*) as count FROM quotes WHERE created_at > NOW() - INTERVAL \'30 days\'').get();
            const quotesByStatus = await this.db.prepare('SELECT status, COUNT(*) as count FROM quotes GROUP BY status ORDER BY count DESC').all();
            const topCompanies = await this.db.prepare('SELECT customer_company, COUNT(*) as count FROM quotes WHERE customer_company IS NOT NULL GROUP BY customer_company ORDER BY count DESC LIMIT 10').all();

            return {
                success: true,
                stats: {
                    total_quotes: totalQuotes.count,
                    recent_quotes_30_days: recentQuotes.count,
                    quotes_by_status: quotesByStatus,
                    top_companies: topCompanies
                }
            };

        } catch (error) {
            console.error('Quote stats error:', error);
            throw error;
        }
    }

    /**
     * Delete a quote
     */
    async deleteQuote(quoteId) {
        try {
            const stmt = this.db.prepare('DELETE FROM quotes WHERE id = $1');
            const result = await stmt.run(quoteId);
            
            if (result.changes === 0) {
                throw new Error('Quote not found');
            }

            return {
                success: true,
                message: 'Quote deleted successfully'
            };

        } catch (error) {
            console.error('Delete quote error:', error);
            throw error;
        }
    }

    /**
     * Generate next quote number
     */
    async generateQuoteNumber(prefix = 'MS') {
        try {
            const currentYear = new Date().getFullYear();
            const yearSuffix = currentYear.toString().slice(-2);
            
            // Get the highest quote number for this year
            const lastQuote = await this.db.prepare(`
                SELECT quote_number FROM quotes 
                WHERE quote_number LIKE $1 
                ORDER BY quote_number DESC 
                LIMIT 1
            `).get(`${prefix}${yearSuffix}%`);

            let nextNumber = 1;
            if (lastQuote) {
                const lastNumber = parseInt(lastQuote.quote_number.slice(-4));
                nextNumber = lastNumber + 1;
            }

            const quoteNumber = `${prefix}${yearSuffix}${nextNumber.toString().padStart(4, '0')}`;
            
            return {
                success: true,
                quoteNumber: quoteNumber
            };

        } catch (error) {
            console.error('Generate quote number error:', error);
            throw error;
        }
    }

    /**
     * Validate quote data
     */
    validateQuoteData(quoteData) {
        const { quoteNumber, customerDetails, items } = quoteData;
        
        const errors = [];

        // Validate quote number
        if (!quoteNumber || quoteNumber.trim() === '') {
            errors.push('Quote number is required');
        }

        // Validate customer details
        if (!customerDetails) {
            errors.push('Customer details are required');
        } else {
            if (!customerDetails.name || customerDetails.name.trim() === '') {
                errors.push('Customer name is required');
            }
            if (!customerDetails.company || customerDetails.company.trim() === '') {
                errors.push('Customer company is required');
            }
            if (!customerDetails.email || !emailService.isValidEmail(customerDetails.email)) {
                errors.push('Valid customer email is required');
            }
        }

        // Validate items
        if (!items || !Array.isArray(items) || items.length === 0) {
            errors.push('At least one quote item is required');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }
}

module.exports = QuoteService;
