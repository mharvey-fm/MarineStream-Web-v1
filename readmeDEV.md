
<div align="center">

![MarineStream Logo](./assets/marinestream_logo_colour.png)

# 👨‍💻 MarineStream™ Developer Documentation
### *Complete Technical Guide & API Reference*

[![Node.js](https://img.shields.io/badge/Node.js-22.5.0+-026e00.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-4.18.2-lightgrey.svg)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-Built--in-003b57.svg)](https://sqlite.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-f7df1e.svg)](https://developer.mozilla.org/)
[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

---

*🔙 [← Back to User Guide](./readme.md)*

**For Developers, By Developers** - Everything you need to contribute, deploy, and extend the MarineStream platform.

</div>

---

## 🏗️ Technical Architecture

### 🎯 **System Overview**

```mermaid
graph TB
    subgraph "🖥️ Frontend Layer"
        A1[📄 HTML5 Pages] --> A2[🎨 CSS3 Styling]
        A2 --> A3[⚡ JavaScript ES6+]
        A3 --> A4[📱 Responsive Design]
    end
    
    subgraph "🌐 API Layer" 
        B1[🚀 Express.js Router] --> B2[🔐 Authentication]
        B2 --> B3[📊 RESTful Endpoints]
        B3 --> B4[📧 Email Services]
    end
    
    subgraph "💾 Data Layer"
        C1[🗄️ SQLite Database] --> C2[📋 Quotes Table]
        C1 --> C3[📧 Newsletters Table] 
        C1 --> C4[📚 Blog Content]
    end
    
    subgraph "🛠️ Tools & Scripts"
        D1[📊 Hull Calculator] --> D2[📋 BFMP Generator]
        D2 --> D3[📝 Blog Generator]
        D3 --> D4[🔧 Admin Console]
    end
    
    A1 --> B1
    B1 --> C1
    D1 --> A1
    
    style A1 fill:#e3f2fd
    style B1 fill:#f3e5f5
    style C1 fill:#fff3e0
    style D1 fill:#e8f5e8
```

### 📊 **Tech Stack Deep Dive**

<table>
<tr>
<td width="50%">

#### 🎨 **Frontend Technologies**
- **HTML5**: Semantic markup with accessibility
- **CSS3**: Custom properties + Grid/Flexbox
- **JavaScript ES6+**: Modern async/await patterns
- **Bootstrap 5**: Mobile-first responsive framework
- **Chart.js**: Data visualization library
- **GSAP**: High-performance animations

</td>
<td width="50%">

#### ⚙️ **Backend Technologies**  
- **Node.js 22.5.0+**: JavaScript runtime with built-in SQLite
- **Express.js 4.18.2**: Fast, minimalist web framework
- **SQLite**: Embedded database (no external dependencies)
- **Nodemailer**: Email sending capabilities
- **CORS**: Cross-origin resource sharing
- **Body-parser**: Request parsing middleware

</td>
</tr>
</table>

---

## 🚀 Quick Start for Developers

### 📋 **Prerequisites**

```bash
# Check Node.js version (must be 22.5.0+)
node --version

# Check npm version  
npm --version

# Git for version control
git --version
```

### ⚡ **Lightning-Fast Setup**

<details>
<summary><strong>🔧 Method 1: Standard Setup</strong></summary>

```bash
# 1. Clone the repository
git clone <repository-url>
cd temp-msdt-for-review

# 2. Navigate to server directory  
cd server

# 3. Install dependencies
npm install

# 4. Create environment file
cp .env.example .env
# Edit .env with your configuration

# 5. Start development server
npm start

# 6. Visit the application
open http://localhost:3000
```

</details>

<details>
<summary><strong>⚡ Method 2: One-Line Setup</strong></summary>

```bash
# Clone, install, and start in one command
git clone <repository-url> && cd temp-msdt-for-review/server && npm install && npm start
```

</details>

### 🌐 **Environment Configuration**

Create `.env` file in `/server` directory:

```env
# 📧 Email Configuration (Gmail recommended)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# 🔐 Admin Authentication  
ADMIN_PASSWORD=your-secure-admin-password

# 🌐 Server Configuration
PORT=3000
NODE_ENV=development

# 📊 Database Configuration (Optional)
DB_PATH=./data.db

# 🔗 CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

---

## 🔄 API Flow & Data Management

### 📊 **Request Flow Diagram**

```mermaid
sequenceDiagram
    participant U as 👤 User
    participant F as 🌐 Frontend  
    participant API as 🚀 API Server
    participant DB as 🗄️ Database
    participant EMAIL as 📧 Email Service
    
    Note over U,EMAIL: Quote Request Flow
    
    U->>F: Fill quote form
    F->>API: POST /api/quotes
    API->>DB: Store quote data
    DB-->>API: Quote ID generated
    API->>EMAIL: Send confirmation
    EMAIL-->>U: Quote confirmation email
    API-->>F: Success response
    F-->>U: Thank you message
    
    Note over U,EMAIL: Newsletter Subscription
    
    U->>F: Subscribe to newsletter
    F->>API: POST /api/newsletter
    API->>DB: Store email
    DB-->>API: Subscription confirmed
    API-->>F: Success response
    F-->>U: Subscription confirmation
```

### 🛣️ **API Endpoints Reference**

<details>
<summary><strong>📧 Email & Communication</strong></summary>

```javascript
// Newsletter Subscription
POST /api/newsletter
Content-Type: application/json
{
  "email": "user@example.com"
}

// Quote Request  
POST /api/quotes
Content-Type: application/json
{
  "name": "John Doe",
  "email": "john@example.com", 
  "company": "Marine Corp",
  "message": "Need ROV system quote",
  "products": ["rov-system", "hull-cleaner"]
}
```

</details>

<details>
<summary><strong>🔐 Admin Endpoints</strong></summary>

```javascript
// Get All Quotes (Admin only)
GET /api/admin/quotes
Authorization: Bearer <admin-token>

// Export Newsletter Subscribers  
GET /api/admin/export/newsletters
Authorization: Bearer <admin-token>

// System Analytics
GET /api/admin/analytics
Authorization: Bearer <admin-token>
```

</details>

---

## 🎨 Frontend Development

### 🖌️ **CSS Architecture**

<details>
<summary><strong>🎨 CSS Custom Properties (Variables)</strong></summary>

```css
:root {
  /* 🎨 Brand Colors */
  --primary-blue: #1e3a8a;
  --secondary-teal: #0d9488;  
  --accent-orange: #f97316;
  --neutral-gray: #6b7280;
  
  /* 📐 Spacing Scale */
  --space-xs: 0.25rem;   /* 4px */
  --space-sm: 0.5rem;    /* 8px */  
  --space-md: 1rem;      /* 16px */
  --space-lg: 1.5rem;    /* 24px */
  --space-xl: 2rem;      /* 32px */
  --space-2xl: 3rem;     /* 48px */
  
  /* 📝 Typography Scale */
  --text-xs: 0.75rem;    /* 12px */
  --text-sm: 0.875rem;   /* 14px */
  --text-base: 1rem;     /* 16px */
  --text-lg: 1.125rem;   /* 18px */
  --text-xl: 1.25rem;    /* 20px */
  --text-2xl: 1.5rem;    /* 24px */
  
  /* 🌊 Animations */
  --transition-fast: 0.15s ease-out;
  --transition-normal: 0.25s ease-out;
  --transition-slow: 0.4s ease-out;
}
```

</details>

---

## 🧪 Testing & Quality Assurance

### ✅ **Manual Testing Checklist**

<details>
<summary><strong>🔍 Frontend Testing</strong></summary>

- [ ] **📱 Responsive Design**: Test on mobile, tablet, desktop
- [ ] **🌐 Cross-Browser**: Chrome, Firefox, Safari, Edge
- [ ] **⚡ Performance**: Page load times < 3 seconds
- [ ] **♿ Accessibility**: Screen reader compatibility
- [ ] **📧 Forms**: Quote form, newsletter subscription
- [ ] **🧮 Calculators**: Hull calc, BFMP generator functionality
- [ ] **🎬 Videos**: Hero video autoplay and fallbacks
- [ ] **🔗 Navigation**: All internal links working

</details>

---

## 🤝 Contributing Guidelines

### 🔄 **Git Workflow** 

```bash
# 1. Create feature branch
git checkout -b feature/amazing-new-feature

# 2. Make your changes
git add .
git commit -m "feat: add amazing new feature"

# 3. Push and create PR
git push origin feature/amazing-new-feature

# 4. Merge after review
git checkout main
git merge feature/amazing-new-feature
```

---

<div align="center">

## 💬 Developer Support

### 🤝 **Get Help**

[![Discord](https://img.shields.io/badge/Discord-Developer%20Chat-7289da.svg)](https://discord.gg/marinestream-dev)
[![GitHub Issues](https://img.shields.io/badge/GitHub-Issues-red.svg)](https://github.com/your-repo/issues)
[![Stack Overflow](https://img.shields.io/badge/Stack%20Overflow-marinestream-orange.svg)](https://stackoverflow.com/questions/tagged/marinestream)

---

### 📧 **Contact Development Team**

**🏗️ Lead Developer**: dev-lead@marinestream.com  
**🔧 DevOps**: devops@marinestream.com  
**🐛 Bug Reports**: bugs@marinestream.com

---

**⭐ Star this repo** • **🐛 Report bugs** • **💡 Request features** • **🤝 Contribute**

*Built with ❤️ and ☕ by the MarineStream Development Team*

---

📖 **User Guide**: [readme.md](./readme.md)

</div>