const emailService = require('./emailService');

/**
 * Newsletter Service
 * Handles all newsletter/subscription operations including:
 * - Subscription management
 * - Lead storage
 * - Export functionality
 * - Duplicate checking
 */
class NewsletterService {
    constructor(database) {
        this.db = database;
    }

    /**
     * Subscribe a user to the newsletter
     */
    async subscribe(subscriptionData) {
        try {
            const { email, name, company, role } = subscriptionData;

            // Validate subscription data
            const validation = emailService.validateSubscriptionData(subscriptionData);
            if (!validation.isValid) {
                throw new Error(validation.errors[0]);
            }

            // Check for existing subscription
            const existingLead = await this.db.prepare('SELECT created_at FROM leads WHERE email = $1').get(email);

            if (existingLead) {
                throw new Error('Email already subscribed');
            }

            // Insert new lead
            const stmt = this.db.prepare('INSERT INTO leads (email, name, company, role) VALUES ($1, $2, $3, $4) RETURNING id');
            const result = await stmt.run(email, name || null, company || null, role || null);

            // Send confirmation email
            await emailService.sendSubscriptionConfirmation(email, name);

            return {
                success: true,
                message: 'Successfully subscribed to MarineStream updates!',
                leadId: result.lastInsertRowid
            };

        } catch (error) {
            console.error('Subscription error:', error);
            throw error;
        }
    }

    /**
     * Export all leads for CRM integration
     */
    async exportLeads(format = 'json') {
        try {
            const leads = await this.db.prepare('SELECT * FROM leads ORDER BY created_at DESC').all();
            
            if (format === 'csv') {
                return this.convertToCSV(leads);
            }
            
            return {
                success: true,
                data: leads,
                count: leads.length,
                exported_at: new Date().toISOString()
            };

        } catch (error) {
            console.error('Export leads error:', error);
            throw error;
        }
    }

    /**
     * Convert leads data to CSV format
     */
    convertToCSV(leads) {
        const csvHeader = 'ID,Email,Name,Company,Role,Created At\n';
        const csvData = leads.map(lead => {
            return `${lead.id},"${lead.email}","${lead.name || ''}","${lead.company || ''}","${lead.role || ''}","${lead.created_at}"`;
        }).join('\n');

        return {
            success: true,
            data: csvHeader + csvData,
            count: leads.length,
            format: 'csv',
            exported_at: new Date().toISOString()
        };
    }

    /**
     * Get subscription statistics
     */
    async getSubscriptionStats() {
        try {
            const totalLeads = await this.db.prepare('SELECT COUNT(*) as count FROM leads').get();
            const recentLeads = await this.db.prepare('SELECT COUNT(*) as count FROM leads WHERE created_at > NOW() - INTERVAL \'30 days\'').get();
            const leadsByRole = await this.db.prepare('SELECT role, COUNT(*) as count FROM leads WHERE role IS NOT NULL GROUP BY role ORDER BY count DESC').all();
            const leadsByCompany = await this.db.prepare('SELECT company, COUNT(*) as count FROM leads WHERE company IS NOT NULL GROUP BY company ORDER BY count DESC LIMIT 10').all();

            return {
                success: true,
                stats: {
                    total_leads: totalLeads.count,
                    recent_leads_30_days: recentLeads.count,
                    leads_by_role: leadsByRole,
                    top_companies: leadsByCompany
                }
            };

        } catch (error) {
            console.error('Subscription stats error:', error);
            throw error;
        }
    }

    /**
     * Check if email is already subscribed
     */
    async isEmailSubscribed(email) {
        try {
            const existingLead = await this.db.prepare('SELECT id FROM leads WHERE email = $1').get(email);
            return !!existingLead;
        } catch (error) {
            console.error('Email check error:', error);
            throw error;
        }
    }

    /**
     * Update subscriber information
     */
    async updateSubscriber(email, updateData) {
        try {
            const { name, company, role } = updateData;
            
            const stmt = this.db.prepare(`
                UPDATE leads 
                SET name = COALESCE($1, name), 
                    company = COALESCE($2, company), 
                    role = COALESCE($3, role),
                    updated_at = CURRENT_TIMESTAMP
                WHERE email = $4
            `);
            
            const result = await stmt.run(name, company, role, email);
            
            if (result.changes === 0) {
                throw new Error('Subscriber not found');
            }

            return {
                success: true,
                message: 'Subscriber updated successfully'
            };

        } catch (error) {
            console.error('Update subscriber error:', error);
            throw error;
        }
    }

    /**
     * Unsubscribe a user
     */
    async unsubscribe(email) {
        try {
            const stmt = this.db.prepare('DELETE FROM leads WHERE email = $1');
            const result = await stmt.run(email);
            
            if (result.changes === 0) {
                throw new Error('Email not found in subscription list');
            }

            return {
                success: true,
                message: 'Successfully unsubscribed'
            };

        } catch (error) {
            console.error('Unsubscribe error:', error);
            throw error;
        }
    }
}

module.exports = NewsletterService;
