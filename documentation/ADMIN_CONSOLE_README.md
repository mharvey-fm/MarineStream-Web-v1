# MarineStream Admin Console

## Overview

The MarineStream Admin Console has been enhanced to capture and manage both **subscriptions** and **quote requests**. This comprehensive dashboard provides administrators with tools to view, filter, sort, and manage all customer interactions.

## Features

### 📊 Dashboard Statistics
- **Total Subscriptions**: Number of newsletter subscribers
- **Total Quote Requests**: Number of quote requests received
- **Pending Quotes**: Number of quotes awaiting review
- **Recent Activity**: Combined subscriptions and quotes from last 30 days

### 📋 Subscriptions Management
- View all newsletter subscriptions
- Search by name, email, company, or role
- Sort by any column (name, email, company, role, date)
- Export to CSV for CRM integration
- Real-time data updates

### 💰 Quote Requests Management
- View all quote requests with detailed information
- Filter by status: All, Pending, Approved, Rejected
- Search across quote number, customer details, and company
- Sort by any column
- View detailed quote information in modal
- Approve or reject quotes directly from the interface
- Export to CSV for record keeping
- Bulk status updates

## Accessing the Admin Console

1. Start the server:
   ```bash
   cd server
   npm start
   ```

2. Navigate to the admin console:
   ```
   http://localhost:3000/adminConsole/
   ```

## Testing Quote Requests

To test the quote request functionality:

1. Visit the quote request form:
   ```
   http://localhost:3000/quote-request.html
   ```

2. Fill out the form with test data
3. Submit the quote request
4. Check the admin console to see the new quote request

## API Endpoints

### Subscriptions
- `GET /api/export` - Get all subscriptions (JSON)
- `GET /api/export?format=csv` - Export subscriptions as CSV
- `POST /api/subscribe` - Add new subscription

### Quote Requests
- `GET /api/quotes` - Get all quotes (JSON)
- `GET /api/quotes?format=csv` - Export quotes as CSV
- `POST /api/quote` - Submit new quote request
- `PUT /api/quotes/:id/status` - Update quote status

## Database Schema

### Subscriptions Table (`leads`)
```sql
CREATE TABLE leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  company TEXT,
  role TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Quote Requests Table (`quotes`)
```sql
CREATE TABLE quotes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quote_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_company TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  customer_role TEXT,
  customer_message TEXT,
  quote_items TEXT NOT NULL,
  estimated_total TEXT,
  status TEXT DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Quote Request Workflow

1. **Customer submits quote request** via the quote request form
2. **System generates unique quote number** (format: MS-YYYYMMDD-XXX)
3. **Email notification sent** to mharvey@marinestream.com.au
4. **Quote appears in admin console** with "pending" status
5. **Admin reviews quote details** in modal view
6. **Admin approves or rejects** the quote
7. **Status updated** in database and UI

## Quote Status Management

- **Pending**: New quote requests awaiting review
- **Approved**: Quotes that have been approved
- **Rejected**: Quotes that have been rejected

## Search and Filtering

### Subscriptions
- Search across: Name, Email, Company, Role
- Sort by: Any column (ascending/descending)

### Quote Requests
- Search across: Quote Number, Customer Name, Company, Email, Estimated Total
- Filter by: Status (All, Pending, Approved, Rejected)
- Sort by: Any column (ascending/descending)

## Export Functionality

### Subscriptions CSV
- Columns: ID, Email, Name, Company, Role, Created At

### Quotes CSV
- Columns: ID, Quote Number, Customer Name, Company, Email, Phone, Role, Message, Items, Estimated Total, Status, Created At, Updated At

## Email Notifications

When a quote request is submitted, the system logs a detailed notification to the console (in production, this would send an actual email):

```
=== QUOTE NOTIFICATION ===
Quote Number: MS-20241201-001
Customer: John Doe (john@company.com)
Company: ABC Shipping
Phone: +61 123 456 789
Role: Fleet Manager
Message: Need urgent quote for hull cleaning services
Estimated Range: $5,000 - $10,000
Items:
  1. Hull Cleaning Service - $3,500 (Services)
  2. Propeller Inspection - $1,200 (Services)
========================
```

## Security Considerations

- Input validation on all forms
- SQL injection protection via parameterized queries
- XSS protection via HTML escaping
- Email validation
- Rate limiting for quote submissions

## Future Enhancements

- Email integration for quote notifications
- PDF quote generation
- Customer portal for quote status tracking
- Advanced analytics and reporting
- Integration with CRM systems
- Automated quote approval workflows

## Troubleshooting

### Common Issues

1. **Server not starting**: Check if port 3000 is available
2. **Database errors**: Ensure SQLite is properly installed
3. **CORS errors**: Verify the server is running on localhost:3000
4. **Quote not appearing**: Check browser console for JavaScript errors

### Debug Mode

To enable debug logging, add this to the server:
```javascript
console.log('Debug mode enabled');
```

## Support

For technical support or feature requests, contact the development team. 