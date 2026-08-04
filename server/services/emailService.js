/**
 * Email Service
 * Handles all email-related operations including:
 * - Quote notifications
 * - Newsletter notifications
 * - Email validation
 * - Email formatting
 */
class EmailService {
    constructor() {
        // Email configuration would go here
        // For now, we'll use console logging as placeholder
    }

    /**
     * Validate email address format
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Send quote notification email
     */
    async sendQuoteNotification(quoteNumber, customerDetails, items, estimatedRange) {
        try {
            console.log('\n📧 Quote Notification Email');
            console.log('==========================');
            console.log(`To: mharvey@marinestream.com.au`);
            console.log(`Subject: New Quote Request - ${quoteNumber}`);
            console.log('\nQuote Details:');
            console.log(`Quote Number: ${quoteNumber}`);
            console.log(`Estimated Range: ${estimatedRange || 'Custom Quote'}`);
            
            console.log('\nCustomer Information:');
            console.log(`Name: ${customerDetails.name}`);
            console.log(`Company: ${customerDetails.company}`);
            console.log(`Email: ${customerDetails.email}`);
            console.log(`Phone: ${customerDetails.phone || 'Not provided'}`);
            console.log(`Role: ${customerDetails.role || 'Not provided'}`);
            
            if (customerDetails.message) {
                console.log(`Message: ${customerDetails.message}`);
            }
            
            console.log('\nRequested Items:');
            items.forEach((item, index) => {
                console.log(`${index + 1}. ${item.name} - ${item.price}`);
                if (item.description) {
                    console.log(`   Description: ${item.description}`);
                }
            });
            
            console.log('\n==========================');
            console.log('📧 Email notification logged (would be sent in production)');
            
            // In production, this would integrate with an actual email service
            // like SendGrid, AWS SES, or similar
            return { success: true, message: 'Email logged successfully' };
            
        } catch (error) {
            console.error('Email notification error:', error);
            throw error;
        }
    }

    /**
     * Send newsletter subscription confirmation
     */
    async sendSubscriptionConfirmation(email, name) {
        try {
            console.log('\n📧 Subscription Confirmation Email');
            console.log('===================================');
            console.log(`To: ${email}`);
            console.log(`Subject: Welcome to MarineStream Updates!`);
            console.log(`\nHi ${name || 'there'},`);
            console.log('\nThank you for subscribing to MarineStream updates!');
            console.log('You\'ll receive the latest maritime insights, industry updates, and technical expertise.');
            console.log('\nBest regards,');
            console.log('The MarineStream Team');
            console.log('===================================');
            console.log('📧 Subscription confirmation logged (would be sent in production)');
            
            return { success: true, message: 'Subscription confirmation logged' };
            
        } catch (error) {
            console.error('Subscription confirmation error:', error);
            throw error;
        }
    }

    /**
     * Format quote items for email display
     */
    formatQuoteItems(items) {
        return items.map((item, index) => {
            let formatted = `${index + 1}. ${item.name}`;
            if (item.price) {
                formatted += ` - ${item.price}`;
            }
            if (item.description) {
                formatted += `\n   ${item.description}`;
            }
            return formatted;
        }).join('\n');
    }

    /**
     * Calculate estimated total from items
     */
    calculateEstimatedTotal(items) {
        // This would implement actual price calculation logic
        // For now, we'll return a placeholder
        return 'Contact for pricing';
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
            if (!customerDetails.email || !this.isValidEmail(customerDetails.email)) {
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

    /**
     * Validate subscription data
     */
    validateSubscriptionData(subscriptionData) {
        const { email } = subscriptionData;
        
        const errors = [];

        if (!email || !this.isValidEmail(email)) {
            errors.push('Valid email address is required');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }
}

module.exports = new EmailService();
