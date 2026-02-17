# Local Testing Setup

## Updated Files for Local Backend Testing

✅ `.env` - Changed to `http://localhost:8000`
✅ `src/components/HumanModel.jsx` - Changed to `http://localhost:8000/proxy/anatomy_model.glb`

## Start Development

### Terminal 1: Backend (Already Running)
```powershell
cd C:\Users\Daksh\Downloads\my_project\1\backend
python -m http.server 8000
```
✅ Already running on http://localhost:8000

### Terminal 2: Frontend
```powershell
cd C:\Users\Daksh\Downloads\my_project\1\frontend-clean-main
npm run dev
```

## Access the App

Open: http://localhost:5173

## API Endpoints (Local)

- 🌐 Base: `http://localhost:8000`
- 📦 GLB Model: `http://localhost:8000/proxy/anatomy_model.glb`
- 🧬 Digital Twin: `http://localhost:8000/digital-twin/current`
- 🔐 Auth: `http://localhost:8000/auth/login`

## Before Deploying to Production

**Change back to production URLs:**

### 1. `.env`
```env
VITE_API_BASE_URL="https://backend-3-o3qi.onrender.com"
```

### 2. `src/components/HumanModel.jsx`
```javascript
const MODEL_URL = "https://backend-3-o3qi.onrender.com/proxy/anatomy_model.glb";
```

## Current Status

✅ Dependencies installed
✅ Backend configured for localhost:8000
✅ Frontend configured for localhost API
⚠️ Ready to test locally

## Next Steps

1. Run `npm run dev` in a new terminal
2. Open http://localhost:5173
3. Test the 3D model loading
4. Test authentication and digital twin features

## Troubleshooting

### CORS Errors?
Make sure backend is running with proper CORS settings for localhost:5173

### Model not loading?
Check that backend `/proxy/anatomy_model.glb` endpoint is working:
```bash
curl -I http://localhost:8000/proxy/anatomy_model.glb
```

### Port 5173 already in use?
```bash
# Kill existing Vite process
taskkill /F /IM node.exe
# Or change port in vite.config.ts
```
