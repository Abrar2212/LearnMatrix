# Quick Setup Guide for Phone Access

## Your Computer IP: 192.168.0.160

## ✅ Already Configured

1. **Backend CORS** - Updated to allow `http://192.168.0.160:3000`
2. **Backend OAuth Redirect** - Added `http://192.168.0.160:3000/oauth2/redirect`
3. **Frontend .env** - Set to `http://192.168.0.160:8080/api`
4. **Frontend Vite** - Set host to `0.0.0.0` for network access
5. **OAuth URLs** - Now use dynamic configuration

## 🔥 Firewall Setup (Run as Administrator)

Open PowerShell as Administrator and run:

```powershell
# Allow backend port 8080
New-NetFirewallRule -DisplayName "LearnMatrix Backend" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow

# Allow frontend port 3000
New-NetFirewallRule -DisplayName "LearnMatrix Frontend" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
```

## 🚀 How to Start

### Terminal 1 - Backend:

```powershell
cd backend
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.9.10-hotspot"
mvn spring-boot:run
```

### Terminal 2 - Frontend:

```powershell
cd frontend
npm run dev
```

## 📱 Access from Phone

1. Make sure phone and computer are on **same WiFi**
2. Open browser on phone
3. Go to: `http://192.168.0.160:3000`
4. Sign up or sign in!

## 🔄 If Your IP Changes

If you restart your router or computer and IP changes:

1. Check new IP: `ipconfig | Select-String -Pattern "IPv4"`
2. Update these files with new IP:
   - `backend/src/main/java/com/learnmatrix/config/OAuth2SecurityConfig.java`
   - `backend/src/main/resources/application.yml`
   - `frontend/.env`
3. Restart both servers

## 💡 Tips

- Keep both terminals running
- Don't close the browser window running the frontend
- If connection fails, check firewall is allowing the ports
- Make sure Windows Defender isn't blocking connections

## ⚠️ Important Notes

- This setup is for **local network only** (not internet access)
- Both devices must be on the **same WiFi network**
- Computer must be running and not in sleep mode
- If you want to switch back to localhost only:
  - Change `.env` to `http://localhost:8080/api`
  - Access from computer browser at `http://localhost:3000`
