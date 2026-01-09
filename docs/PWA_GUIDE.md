# PWA Implementation Guide

## Overview

The LMS platform now supports Progressive Web App (PWA) features for enhanced user experience and offline capabilities.

## Features

### 1. Installable App
- **Add to Home Screen** on mobile/desktop
- Standalone window (no browser UI)
- Custom splash screen
- App shortcuts

### 2. Offline Support
- Service Worker caching
- Static assets cached
- API responses cached
- Background sync for quiz answers

### 3. App Manifest
- Custom icons (72px - 512px)
- Theme color
- Display mode
- Shortcuts to key pages

## Installation

### Users
1. Visit the website
2. Click "Install" prompt (appears automatically)
3. Or use browser menu: "Install LMS Platform"

### Desktop (Chrome/Edge)
- Install icon in address bar
- Menu → "Install LMS Platform"

### Mobile (iOS)
- Safari → Share → "Add to Home Screen"

### Mobile (Android)
- Chrome → Menu → "Add to Home Screen"

## Offline Functionality

### What Works Offline
- ✅ View cached pages
- ✅ Read previously loaded courses
- ✅ Take quizzes (syncs when online)
- ✅ View profile

### What Requires Online
- ❌ Login/Register
- ❌ Fetch new content
- ❌ Real-time updates
- ❌ File uploads

## Service Worker Strategy

### Cache First
- Static assets (HTML, CSS, JS)
- Images, icons
- Fonts

### Network First
- API requests
- Dynamic content
- User data

### Background Sync
- Quiz answers submitted when back online
- Enrollment requests queued
- Progress updates synced

## Testing

### Test Offline Mode
1. Open DevTools → Application → Service Workers
2. Check "Offline" checkbox
3. Reload page
4. App should still work

### Test Install
1. Open DevTools → Application → Manifest
2. Click "Add to home screen"
3. Verify app installs correctly

## Browser Support

| Browser | Install | Offline | Sync |
|---------|---------|---------|------|
| Chrome (Desktop) | ✅ | ✅ | ✅ |
| Edge | ✅ | ✅ | ✅ |
| Firefox | ⚠️ | ✅ | ✅ |
| Safari (iOS) | ⚠️ | ✅ | ❌ |
| Chrome (Android) | ✅ | ✅ | ✅ |

## Troubleshooting

### Service Worker Not Registering
- Check HTTPS (required in production)
- Verify `/service-worker.js` path
- Check browser console for errors

### Install Prompt Not Showing
- Must be HTTPS
- User hasn't installed before
- User hasn't dismissed recently

### Offline Mode Not Working
- Clear service worker cache
- Unregister and re-register SW
- Check cache names match

## Production Checklist

- [x] Manifest.json configured
- [x] Service worker implemented
- [x] Icons generated (all sizes)
- [ ] HTTPS enabled
- [ ] Tested on multiple devices
- [ ] Performance optimized
- [ ] Cache versioning strategy

## Cache Management

### Update Cache Version
```javascript
const CACHE_NAME = 'lms-v2'; // Increment version
```

### Clear Old Caches
Automatically done on service worker activation.

### Force Update
```javascript
navigator.serviceWorker.getRegistration().then(reg => {
  reg.update();
});
```

## Performance

### Lighthouse PWA Score
Target: 90+

**Checklist:**
- ✅ Registers a service worker
- ✅ Responds with 200 when offline
- ✅ Contains manifest
- ✅ Themed status bar
- ✅ Viewport meta tag
- ✅ Content sized correctly

## Next Steps

1. Generate all icon sizes
2. Test install on iOS/Android
3. Implement push notifications
4. Add more offline features
5. Monitor service worker errors
