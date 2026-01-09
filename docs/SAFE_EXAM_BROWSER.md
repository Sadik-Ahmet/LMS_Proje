# Safe Exam Browser (SEB) Integration

LMS platform supports Safe Exam Browser for secure online examinations.

## 🎯 Overview

Safe Exam Browser (SEB) is a secure browser environment that turns any computer into a secure workstation. It controls access to utilities and prevents students from using unauthorized resources.

## 🔧 Features

### 1. SEB Configuration Generation
- Auto-generate .seb config files
- Customizable security settings
- Password-protected quit
- URL whitelisting/blacklisting

### 2. Browser Lockdown
- Fullscreen mode (forced)
- Disable task switching
- Block system shortcuts
- Prevent copy/paste
- Disable print screen

### 3. Monitoring & Logging
- Track SEB sessions
- Violation detection
- Activity logging
- Real-time monitoring dashboard

### 4. Proctoring Integration
- Webcam access
- Screen recording
- Activity timeline
- Automated alerts

## 📋 Usage

### For Instructors

#### 1. Enable SEB for Quiz
```typescript
PUT /api/v1/quizzes/:quizId/seb-settings
{
  "requireSEB": true,
  "allowedURLs": ["http://localhost:3000/*"],
  "enableProctoring": true
}
```

#### 2. Generate SEB Config File
```typescript
GET /api/v1/quizzes/:quizId/seb-config
```
Downloads: `exam_QuizName.seb`

#### 3. Distribute to Students
Students must:
1. Download Safe Exam Browser
2. Open the .seb config file
3. Take exam in SEB browser

### For Students

#### 1. Download SEB
- Windows: https://safeexambrowser.org/download_en.html
- macOS: Available on App Store
- Install and verify

#### 2. Open Config File
- Double-click `.seb` file
- SEB launches with locked settings
- Only exam URL accessible

#### 3. Take Exam
- Fullscreen mode active
- No external apps allowed
- Timer visible
- Submit when complete

## 🔐 Security Features

### URL Filtering
```javascript
allowedURLs: [
  'http://localhost:3000/quiz/*', // Exam pages
  'http://localhost:5000/api/*',  // Backend API
]

blockedURLs: [
  '*google.com*',     // Search engines
  '*chatgpt.com*',    // AI assistants
  '*youtube.com*',    // Video sites
]
```

### Application Blocking
```javascript
prohibitedProcesses: [
  'chrome.exe',       // Other browsers
  'teamviewer.exe',   // Remote access
  'discord.exe',      // Communication
]
```

### Keyboard Shortcuts
- Disabled: Alt+Tab, Ctrl+Alt+Del, Windows key
- Enabled: Only exam-specific shortcuts

## 📊 Monitoring Dashboard

### Real-Time View
```
Active Exams: 45
SEB Sessions: 42 (93%)
Violations: 3 warnings
```

### Per-Student Tracking
- Login time
- Browser version
- Activity timeline
- Violation log
- Screen recordings (if enabled)

### Violation Types
- App switch attempt
- Browser navigation attempt
- Copy attempt
- Screenshot attempt
- Network issues

## 🔍 API Endpoints

### Generate Config
```
GET /api/v1/quizzes/:quizId/seb-config
Auth: Required (Instructor)
Response: .seb file download
```

### Update Settings
```
PUT /api/v1/quizzes/:quizId/seb-settings
Body: {
  requireSEB: boolean,
  allowedURLs: string[],
  blockedURLs: string[],
  enableProctoring: boolean
}
```

### Check Requirement
```
GET /api/v1/quizzes/:quizId/seb-required
Response: { sebRequired: boolean }
```

### Monitoring
```
GET /api/v1/quizzes/:quizId/seb-monitoring
Response: {
  activeSessions: [],
  violations: []
}
```

## 🛠️ Configuration Options

### Basic Settings
```javascript
{
  enableReload: true,          // Allow page refresh
  enableZoom: false,            // Disable zoom
  allowQuit: false,             // Prevent exit
  showTaskBar: false,           // Hide taskbar
}
```

### Advanced Settings
```javascript
{
  hashedQuitPassword: 'hash',   // Password to exit
  hashedAdminPassword: 'hash',  // Admin override
  enableLogging: true,          // Activity logs
  logLevel: 'info',             // Log verbosity
}
```

### Proctoring
```javascript
{
  enableWebcam: true,           // Webcam monitoring
  enableScreenRecording: true,  // Screen capture
  audioControlEnabled: true,    // Audio monitoring
}
```

## ⚠️ Important Notes

### For Windows
- Requires administrator rights for some features
- Windows Defender may need exclusion
- Firewall rules for network access

### For macOS
- System Preferences > Security
- Grant screen recording permission
- Grant camera/microphone access

### Browser Detection
SEB sends special headers:
```
User-Agent: SEB/3.7.0
X-SafeExamBrowser-RequestHash: [hash]
```

Backend validates:
```typescript
if (!isRequestFromSEB(headers)) {
  return 403; // Access denied
}
```

## 🧪 Testing

### Local Testing
1. Install SEB on dev machine
2. Generate test config
3. Open in SEB
4. Verify lockdown features

### Production Checklist
- [ ] SEB config generated
- [ ] URL whitelist correct
- [ ] Password set (if needed)
- [ ] Monitoring enabled
- [ ] Proctor dashboard ready
- [ ] Student instructions clear

## 📚 Resources

- SEB Official: https://safeexambrowser.org
- Documentation: https://safeexambrowser.org/developer_en.html
- Config Tool: SEB Config Tool (separate download)

## 🔄 Workflow

```
Instructor:
1. Create quiz
2. Enable SEB
3. Configure settings
4. Generate .seb file
5. Distribute to students

Student:
1. Receive .seb file
2. Download SEB browser
3. Open .seb file
4. Take exam (locked)
5. Submit & exit

System:
1. Validate SEB headers
2. Monitor activity
3. Log violations
4. Generate reports
```

## 💡 Best Practices

1. **Test Before Deployment**
   - Always test .seb config
   - Verify all URLs work
   - Check on target platforms

2. **Clear Instructions**
   - Provide installation guide
   - Troubleshooting FAQ
   - Tech support contact

3. **Fallback Plan**
   - Alternative exam method
   - Manual proctoring option
   - Rescheduling policy

4. **Privacy Compliance**
   - Inform about monitoring
   - Data retention policy
   - GDPR/KVKK compliance
