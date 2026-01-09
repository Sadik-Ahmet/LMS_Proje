# LMS Desktop App

Electron-based desktop application for offline quiz taking with exam lockdown mode.

## Features

- ✅ Offline quiz support
- ✅ Exam mode (fullscreen + lockdown)
- ✅ Timer with auto-submit
- ✅ Local data storage
- ✅ Online/offline sync
- ✅ Windows & macOS support

## Installation

```bash
cd desktop
npm install
```

## Development

```bash
npm run dev
```

This starts:
- Electron app (TypeScript watch mode)
- React dev server (Vite)

## Build

### Windows
```bash
npm run build:win
```
Output: `release/LMS Desktop Setup.exe`

### macOS
```bash
npm run build:mac
```
Output: `release/LMS Desktop.dmg`

## Exam Mode Features

### Lockdown
- Fullscreen (kiosk mode)
- No menu bar
- Prevent window close
- Disable shortcuts
- Block navigation

### Security
- Single instance
- Certificate validation
- Context isolation
- No node integration in renderer

### Offline Support
- Local storage (electron-store)
- Quiz caching
- Auto-sync when online
- Conflict resolution

## Architecture

```
desktop/
├── src/
│   ├── main.ts           # Main process
│   ├── preload.ts        # Preload script
│   └── renderer/         # React app
│       └── App.tsx
├── dist/                 # Compiled TypeScript
└── release/             # Built installers
```

## IPC Communication

**Main → Renderer:**
```typescript
window.electronAPI.enterExamMode()
window.electronAPI.exitExamMode()
window.electronAPI.storeGet(key)
window.electronAPI.storeSet(key, value)
```

## Configuration

**Exam Settings:**
- Time limit
- Question shuffling
- Instant feedback
- Lockdown level

## Known Issues

- macOS: Requires signed certificate for distribution
- Windows: SmartScreen may warn on first run

## Future Enhancements

- [ ] Screen recording prevention
- [ ] Virtual machine detection
- [ ] Webcam proctoring
- [ ] Activity logging
- [ ] Biometric authentication

## License

MIT
