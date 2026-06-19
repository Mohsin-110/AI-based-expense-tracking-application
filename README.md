<<<<<<< HEAD
# 💸 ExpenseAI Pro — Full Stack AI Expense Tracker

A complete, production-ready AI-powered expense tracker with:
- 🔐 Authentication (Login/Signup)
- 🏠 Dashboard with spending overview
- 💬 AI Chat expense input
- 🎤 Voice input (Whisper)
- 📸 Receipt scanning
- 🗄️ MongoDB backend
- 🔒 JWT authentication

---

## 📁 Project Structure

```
expense-tracker-v2/
├── frontend/                    # React Native (Expo) app
│   ├── App.js                   # Root entry point
│   ├── app.json                 # Expo config
│   ├── package.json
│   └── app/
│       ├── context/
│       │   ├── AuthContext.js   # Global auth state
│       │   └── ExpenseContext.js# Global expense state
│       ├── screens/
│       │   ├── LoginScreen.js   # Login UI
│       │   ├── SignupScreen.js  # Signup UI
│       │   ├── HomeScreen.js    # Dashboard
│       │   └── AddExpenseScreen.js # Chat + voice + receipt
│       ├── components/
│       │   ├── ChatBubble.js
│       │   ├── TypingIndicator.js
│       │   ├── InputBar.js
│       │   └── ExpenseBadge.js
│       ├── services/
│       │   ├── aiService.js     # Claude + Whisper API
│       │   └── apiService.js    # Backend API calls
│       ├── navigation/
│       │   └── AppNavigator.js  # Navigation setup
│       └── utils/
│           ├── theme.js         # Design tokens
│           └── helpers.js       # Utility functions
│
└── backend/                     # Node.js + Express
    ├── server.js                # Entry point
    ├── .env.example             # Environment variables
    ├── models/
    │   ├── User.js              # User schema
    │   └── Expense.js           # Expense schema
    ├── controllers/
    │   ├── authController.js    # Signup/Login logic
    │   ├── expenseController.js # CRUD operations
    │   └── aiController.js      # AI extraction
    ├── routes/
    │   ├── auth.js
    │   ├── expenses.js
    │   └── ai.js
    └── middleware/
        └── auth.js              # JWT verification
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18+ installed
- MongoDB installed locally
- Expo Go app on your phone
- Anthropic API key
- OpenAI API key (for voice)

---

### 🗄️ Step 1 — Install MongoDB

**Windows:**
1. Go to: https://www.mongodb.com/try/download/community
2. Download MongoDB Community Server
3. Run installer with default settings
4. MongoDB will run as a Windows service automatically

Verify it's running:
```powershell
mongosh
```
You should see a MongoDB shell. Type `exit` to quit.

---

### 🖥️ Step 2 — Setup Backend

```powershell
cd expense-tracker-v2/backend
```

Install dependencies:
```powershell
npm install
```

Create .env file:
```powershell
copy .env.example .env
```

Open `.env` and fill in your values:
```
MONGO_URI=mongodb://127.0.0.1:27017/expense_tracker
JWT_SECRET=make_this_a_long_random_string_123456
PORT=5000
ANTHROPIC_KEY=sk-ant-your-key-here
```

Start the backend:
```powershell
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on http://0.0.0.0:5000
```

---

### 📱 Step 3 — Setup Frontend

Open a NEW PowerShell window:

```powershell
cd expense-tracker-v2/frontend
```

Install dependencies:
```powershell
npm install --legacy-peer-deps
```

Find your PC's IP address:
```powershell
ipconfig
```
Look for IPv4 Address under WiFi (e.g., `192.168.1.19`)

Open `app/services/apiService.js` and update:
```js
const BASE_URL = 'http://192.168.1.19:5000/api';
```

Open `app/services/aiService.js` and update:
```js
const ANTHROPIC_KEY = 'sk-ant-your-key-here';
const OPENAI_KEY = 'sk-your-openai-key-here';
```

Start the frontend:
```powershell
npx expo start --lan
```

---

### 📲 Step 4 — Open on Phone

1. Install **Expo Go** from Play Store
2. Make sure phone and PC are on same WiFi
3. Scan the QR code shown in terminal

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Create account |
| POST | /api/auth/login | Login |

### Expenses (requires JWT token)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/expenses | Get all expenses |
| POST | /api/expenses | Add expense |
| DELETE | /api/expenses/:id | Delete expense |

### AI (requires JWT token)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/ai/extract-expense | Extract from text |

---

## 💬 Usage Examples

```
"I spent 500 on groceries today"       → Saves ₹500 food expense
"Paid 12000 rent yesterday"            → Saves ₹12,000 rent expense
"Show today's expenses"                → AI summary of today
"What's my monthly total?"             → Monthly spending breakdown
```

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| MongoDB not connecting | Make sure MongoDB service is running |
| Backend not reachable from phone | Check IP in apiService.js matches your PC's IP |
| npm install fails | Run with `--legacy-peer-deps` flag |
| Expo "offline" error | Make sure phone and PC on same WiFi |
| API key error | Check .env file and aiService.js |

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React Native + Expo |
| State | Context API |
| Navigation | React Navigation v6 |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| AI Chat | Claude (Anthropic) |
| Voice | OpenAI Whisper |

---

Built with ❤️ — ExpenseAI Pro v2.0
=======
# AI-based-expense-tracking-application
>>>>>>> 9b669300cabb0f0c38f96d4c2417e51b52e091e1
