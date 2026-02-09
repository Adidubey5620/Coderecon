# Quick Start Guide - CodeRecon

Get up and running with CodeRecon in 10 minutes! 🚀

## ⚡ Prerequisites Checklist

- [ ] Python 3.8+ installed
- [ ] Node.js 16+ installed
- [ ] Supabase account created (free at [supabase.com](https://supabase.com))
- [ ] Google Gemini API key (get from [Google AI Studio](https://makersuite.google.com/app/apikey))

## 🎯 5-Minute Setup

### Step 1: Supabase Setup (2 minutes)

1. **Create Project**
   - Go to [supabase.com](https://supabase.com) → New Project
   - Name: "CodeRecon"
   - Choose region closest to you
   - Wait ~2 minutes for setup

2. **Get Credentials**
   - Settings → API
   - Copy **Project URL** and **anon key**

3. **Create Database**
   - SQL Editor → New Query
   - Paste contents from `backend/database_schema.sql`
   - Click Run ✅

### Step 2: Backend Setup (3 minutes)

```bash
# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt

# Create .env file
# Add these lines (replace with your actual values):
GOOGLE_API_KEY=your_google_api_key
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_KEY=your_supabase_anon_key
JWT_SECRET=any_random_string_min_32_chars

# Start server
python main.py
```

✅ Backend running at `http://localhost:8000`

### Step 3: Frontend Setup (3 minutes)

```bash
# Open new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Create .env file
# Add these lines (replace with your actual values):
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Start dev server
npm run dev
```

✅ Frontend running at `http://localhost:5173`

### Step 4: First Login (2 minutes)

1. Open browser to `http://localhost:5173`
2. Click **"Sign up"**
3. Enter email and password
4. Click **"Create Account"**
5. Login with your credentials
6. You're in! 🎉

## 🎮 Using CodeRecon

### Create Your First Project

1. Click **"New Project"** button
2. Enter:
   - **Name**: "My Awesome App"
   - **Repository URL**: (optional) GitHub URL
   - **Description**: (optional) Brief description
3. Click **"Create Project"**

### Run Your First Analysis

1. Click on your project card
2. Upload code:
   - **Option A**: Upload ZIP file
   - **Option B**: Enter GitHub URL
3. Select analysis type:
   - **Blueprint**: Architecture mapping
   - **AI Insights**: Code recommendations
   - **Security**: Vulnerability scan
   - **Quality**: Code quality metrics
4. Click **"Analyze"**
5. View results! 📊

### View Analytics

1. Go to **Analytics** tab
2. See:
   - **Trend cards**: Issues, Security, Quality trends
   - **Progress comparison**: First vs Latest analysis
   - **Timeline**: All analyses chronologically

## 🔥 Pro Tips

### Keyboard Shortcuts
- `Ctrl/Cmd + K` - Quick search (coming soon)
- `Esc` - Close modals
- `Tab` - Navigate forms

### Best Practices

**For Best Results:**
- Run analysis after each major code change
- Compare trends weekly
- Fix high-priority security issues first
- Track quality score improvements

**Project Organization:**
- One project per repository
- Use descriptive project names
- Add repository URLs for easy access
- Write brief descriptions

**Analysis Strategy:**
1. **First Run**: Blueprint + Security (understand architecture)
2. **Regular Runs**: AI Insights + Quality (track improvements)
3. **Before Release**: Security + Documentation (ensure quality)

## 🐛 Troubleshooting

### "Cannot connect to backend"
- ✅ Check backend is running on port 8000
- ✅ Check `.env` file exists in backend folder
- ✅ Restart backend server

### "Invalid credentials" on login
- ✅ Check Supabase credentials in `.env` files
- ✅ Verify database schema was created
- ✅ Try creating a new account

### "Analysis failed"
- ✅ Check Google API key is valid
- ✅ Verify code upload completed
- ✅ Check backend logs for errors

### Frontend not loading
- ✅ Check `VITE_` prefix on environment variables
- ✅ Restart frontend dev server
- ✅ Clear browser cache

## 📚 Next Steps

### Explore Features
- [ ] Try all analysis types
- [ ] Create multiple projects
- [ ] View analytics trends
- [ ] Export analysis results

### Customize
- [ ] Toggle dark mode
- [ ] Adjust analysis settings
- [ ] Set up GitHub integration
- [ ] Configure email notifications (coming soon)

### Learn More
- Read [README.md](./README.md) for full documentation
- Check [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed setup
- Review [walkthrough.md](./walkthrough.md) for feature details

## 🎯 Common Workflows

### Daily Development Workflow
```
1. Morning: Check analytics dashboard
2. Code changes: Make improvements
3. Before commit: Run quality analysis
4. Review: Check for new issues
5. Fix: Address high-priority items
6. Commit: Push clean code
```

### Weekly Review Workflow
```
1. View analytics trends
2. Compare week-over-week improvements
3. Identify problem areas
4. Plan fixes for next week
5. Track progress over time
```

### Pre-Release Workflow
```
1. Run full security audit
2. Check code quality score
3. Generate documentation
4. Review all findings
5. Fix critical issues
6. Re-run analysis
7. Verify improvements
```

## 🚀 You're Ready!

You now have:
- ✅ Fully functional CodeRecon installation
- ✅ User account created
- ✅ First project set up
- ✅ Understanding of core features

**Start analyzing your code and watch quality improve over time!** 📈

---

**Need Help?**
- 📖 Full docs: [README.md](./README.md)
- 🔧 Setup issues: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- 💬 Questions: Create an issue on GitHub

**Happy Coding! 🎉**
