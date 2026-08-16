# DocuMind — Premium SaaS Government Services & AI Platform

![DocuMind](assets/img/logo.jpg)

**DocuMind** is a production-ready, handcrafted SaaS platform designed to streamline Egyptian government services, AI document analysis, ATS resume building, calendar reminders, and automated Telegram notifications.

---

## 🚀 Quick Start & Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Locally in Development Mode
```bash
npm run dev
```
Runs a local development web server on `http://localhost:5500`.

### 3. Build for Production
```bash
npm run build
```

### 4. Preview Production Build
```bash
npm run preview
```

---

## ⚙️ Central Configuration (`assets/js/config.js`)

All important platform settings are located in `assets/js/config.js` for single-point editing:

### 1. Custom Background Image
Change `backgroundImage` in `assets/js/config.js`:
```javascript
const DOCUMIND_CONFIG = {
  backgroundImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1920&auto=format&fit=crop',
  // ...
};
```

### 2. Statistics Object
Edit `DOCUMIND_STATS` to adjust platform counter numbers globally:
```javascript
const DOCUMIND_STATS = {
  servicesCount: 150,
  officesCount: 85,
  satisfiedUsersPercent: 99.4,
  processedDocsCount: 12500,
  activeRemindersCount: 3420
};
```

### 3. Telegram Bot Token & Settings
Configure your Telegram Bot token and channel in `DOCUMIND_CONFIG.telegram`:
```javascript
telegram: {
  enabled: true,
  botToken: 'YOUR_BOT_TOKEN_FROM_BOTFATHER',
  newsChannel: '@DocuMindNews'
}
```

### 4. API Keys & AI Providers
Set your Google Gemini API key or OpenAI key in `AI_CONFIG`:
```javascript
const AI_CONFIG = {
  provider: 'auto', // 'auto' | 'gemini' | 'openai' | 'puter'
  geminiKey: 'YOUR_GEMINI_API_KEY',
  geminiModel: 'gemini-2.0-flash'
};
```

### 5. Website Icon (Favicon)
To change the browser tab icon, replace the file located at:
```
/public/favicon.ico
```
This file is referenced in `index.html` via:
```html
<link rel="icon" type="image/x-icon" href="public/favicon.ico"/>
```

### 6. Subscriptions & Pricing
Tiers and features (FREE, PRO $10/mo with 1st Month Free Bonus, BUSINESS Contact Sales) are configured in `DOCUMIND_PRICING`.

---

## 🌟 Key Features

1. **Multi-Language System**: Instant runtime translation between **Arabic (RTL)** and **English (LTR)** across all navbar, cards, forms, tools, calendar, and validation messages.
2. **Voice Assistant**: Integrated Web Speech API matching current language (`ar-EG` and `en-US`).
3. **ATS CV Builder**: Multiple professional templates, live preview, ATS score calculator, and PDF export.
4. **Interactive Calendar**: Reminders CRUD with priorities, categories, color coding, repeat cycles, and Telegram notifications.
5. **Redesigned Dashboard**: Modern SaaS dashboard with storage progress bar, plan status badges, recent documents, and quick actions.
6. **Telegram Integration**: Individual user Chat ID connection and community updates channel.

---

## 📄 License
MIT © DocuMind Team.
