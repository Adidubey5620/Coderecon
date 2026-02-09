# 🚀 Backend Startup Guide

## ✅ Dependencies Installed Successfully!

All Python packages are now installed. The backend is ready to run!

## 📝 Before Starting the Backend

You need to configure your environment variables in the `.env` file.

### Step 1: Check Your `.env` File

Open `backend/.env` and make sure it has these variables:

```env
GOOGLE_API_KEY=your_google_api_key_here
GITHUB_TOKEN=your_github_token_here
PORT=8000

# Supabase Configuration (REQUIRED)
SUPABASE_URL=your_supabase_url_here
SUPABASE_KEY=your_supabase_anon_key_here
JWT_SECRET=your_jwt_secret_here_change_this_to_random_string
```

### Step 2: Get Your Supabase Credentials

If you haven't set up Supabase yet:

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to Settings → API
4. Copy your **Project URL** and **anon/public key**
5. Paste them into your `.env` file

**For JWT_SECRET**, generate a random string (minimum 32 characters):
- Use: https://randomkeygen.com/ (CodeIgniter Encryption Keys)
- Or type any random 32+ character string

### Step 3: Set Up Database Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `backend/database_schema.sql`
4. Paste and click **Run**

See `SUPABASE_SETUP.md` for detailed instructions.

## 🎯 Starting the Backend

Once your `.env` is configured:

```powershell
# Make sure you're in the backend directory
cd C:\Users\MY PC\Codereviewer\backend

# Activate virtual environment (if not already active)
venv\Scripts\activate

# Start the server
python main.py
```

### Expected Output:

```
INFO: Gemini client initialized successfully
WARNING: Git is not installed. GitHub cloning features will be disabled.
To enable GitHub integration, install Git: https://git-scm.com/downloads
INFO:     Started server process [XXXX]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

## ✅ Success Indicators

Backend is running correctly if you see:
- ✅ "Gemini client initialized successfully"
- ✅ "Uvicorn running on http://0.0.0.0:8000"
- ✅ No error messages about Supabase

## ⚠️ Common Issues

### "Invalid URL" or "SUPABASE_URL must be set"
- **Fix**: Add your Supabase credentials to `.env` file
- See Step 2 above

### "Git is not installed"
- **This is OK!** Git is optional
- Backend will work fine without it
- Only needed for GitHub URL cloning
- See `GIT_INSTALLATION.md` if you want to install it

### "ModuleNotFoundError"
- **Fix**: Make sure virtual environment is activated
- Run: `venv\Scripts\activate`
- Then: `pip install -r requirements.txt`

## 🌐 Testing the Backend

Once running, test it:

1. Open browser to: http://localhost:8000
2. You should see: `{"status":"ok","service":"RepoRecon API","version":"1.0.0"}`

## 📱 Next Steps

1. ✅ Backend running
2. Start the frontend:
   ```powershell
   cd ..\frontend
   npm run dev
   ```
3. Open browser to: http://localhost:5173
4. Sign up and start analyzing code!

---

**Need Help?**
- Supabase setup: See `SUPABASE_SETUP.md`
- Git installation: See `GIT_INSTALLATION.md`
- Quick start: See `QUICKSTART.md`
