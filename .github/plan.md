# Plan: Pomodoro Timer Web App

## TL;DR
Build a vanilla JS Pomodoro timer with 25-min work / 5-min break cycles using HTML/CSS/JS. Use a circular SVG progress indicator, localStorage for session counts, and Web Audio API for notifications. The app manages timer state (running/paused/stopped) and persists session history across page reloads.

---

## File Responsibilities

### index.html
- Single HTML document with semantic structure
- DOM container for the timer display (work/break label, time remaining)
- Circular SVG progress indicator (canvas or inline SVG)
- Control buttons: Start, Pause, Resume, Reset
- Session counter display (completed sessions today)
- No styling or logic—pure structure only

### style.css
- Layout: Flexbox/grid for centering timer and controls
- Circular progress ring styling (stroke, rotation, animation for smoothness)
- Button states: default, hover, active, disabled
- Time display typography (large readable numbers)
- Color scheme: Work sessions (one color), break sessions (different color)
- Responsive design (mobile-friendly)
- No JavaScript—purely presentational

### app.js
- **State management**: sessionType ('work'|'break'), timeRemaining (seconds), isRunning (boolean), sessionCount (localStorage)
- **Core functions**: Start/pause/resume/reset timer logic with interval management
- **Progress calculation**: currentTime / totalTime for circular indicator updates
- **DOM updates**: Render time display, update SVG progress ring, update session type label, update session counter
- **localStorage**: Persist sessionCount, optionally log completed sessions with timestamps
- **Sound notification**: Generate beep using Web Audio API on session transitions
- **Event listeners**: Attach to buttons, handle keyboard shortcuts (spacebar to play/pause)

---

## Function Signatures for app.js

```javascript
// State object
const state = {
  sessionType: 'work',      // 'work' | 'break'
  timeRemaining: 1500,      // seconds (25 min default)
  totalTime: 1500,          // reference for progress calc
  isRunning: false,
  sessionCount: 0,          // loaded from localStorage
  intervalId: null
}

// Core timer functions
function startTimer()           // Begin countdown, set isRunning=true, start interval
function pauseTimer()           // Pause countdown, set isRunning=false, clear interval
function resumeTimer()          // Resume from paused state, restart interval
function resetTimer()           // Stop timer, reset to session start time, reset UI
function transitionSession()    // Switch between work/break, update state, play sound, update display

// UI update functions
function updateDisplay()        // Render time (MM:SS), session type label
function updateProgress()       // Calculate progress percent, update SVG circle stroke-dashoffset
function updateSessionCount()   // Increment sessionCount, persist to localStorage, update DOM
function playNotification()     // Generate beep using Web Audio API (frequency 800Hz, 300ms)

// Utility functions
function formatTime(seconds)    // Convert seconds to MM:SS string
function getSoundContext()      // Return (or create) Web Audio context for reuse
function loadSessionCount()     // Retrieve from localStorage, return 0 if not set
function saveSessionCount()     // Persist sessionCount to localStorage

// Event listeners (called on init)
function initEventListeners()   // Attach click handlers to buttons, spacebar key listener
function init()                 // Load state from localStorage, render initial UI, set up listeners
```

---

## Step-by-Step Build Order

### Phase 1: Core Structure & Display (Steps 1–3)
**Minimal app running—displays time, no functionality yet.**

1. **HTML skeleton + basic styling**
   - Create index.html with timer display (MM:SS), session label, buttons (Start, Pause, Reset)
   - Create style.css with flexbox layout, readable typography, button styling
   - No JavaScript yet—focus on semantics and responsive design
   - **Prompt:** "Build the static HTML layout for a Pomodoro timer with a large time display, session type label (Work/Break), and three buttons. Style it with centered flexbox layout, readable fonts (at least 48px for timer), and responsive design."

2. **Initialize app.js with state & formatTime utility**
   - Set up state object with defaults (work session, 25 min, not running)
   - Write formatTime() to convert seconds → "MM:SS"
   - Export functions (or stub them) to confirm structure
   - **Prompt:** "Create an app.js module that exports a state object for the Pomodoro timer (sessionType, timeRemaining, totalTime, isRunning, sessionCount) and a formatTime(seconds) utility function that converts seconds to MM:SS format."

3. **Wire initial display & DOM updates**
   - Implement updateDisplay() to render MM:SS and session type from state
   - Call updateDisplay() on page load
   - Verify time displays correctly (should show "25:00" for work, "05:00" for break)
   - **Prompt:** "Implement updateDisplay() to render the current time (using formatTime()) and session type (Work/Break) from the app state to the DOM. Call it on initialization to show 25:00 for a work session."

---

### Phase 2: Timer Logic (Steps 4–6)
**Timer counts down; pause, resume, reset work.**

4. **Implement startTimer & pauseTimer logic**
   - Write startTimer() to decrement timeRemaining each second using setInterval
   - Write pauseTimer() to clear interval and stop countdown
   - Bind buttons to these functions
   - Update display after each tick
   - **Prompt:** "Implement startTimer() to decrement timeRemaining by 1 each second using setInterval, and pauseTimer() to clear the interval. Update the display after each decrement. Bind the Start and Pause buttons to these functions."

5. **Implement resumeTimer & resetTimer**
   - Write resumeTimer() to restart interval from paused state (no time reset)
   - Write resetTimer() to clear interval, reset timeRemaining to session default, and update display
   - Bind buttons; disable/enable buttons based on isRunning state
   - **Prompt:** "Implement resumeTimer() to restart the countdown from a paused state, and resetTimer() to stop the timer, reset the time to the session default (25:00 for work), and update the display. Manage button enable/disable states."

6. **Implement transitionSession logic**
   - When timeRemaining reaches 0, call transitionSession()
   - transitionSession() toggles sessionType ('work' ↔ 'break'), resets timeRemaining, calls updateDisplay()
   - Stop the timer, require user to click Start again for next session
   - **Prompt:** "When the timer reaches 00:00, implement transitionSession() to switch between work (25:00) and break (05:00) sessions, reset the timer display, and stop automatic countdown so the user must click Start again."

---

### Phase 3: Circular Progress Indicator (Steps 7–8)
**Visual progress ring fills as time counts down.**

7. **Add SVG circle to HTML & style as progress ring**
   - Add inline SVG with a circle element (viewBox, cx, cy, r)
   - Style with stroke for the ring, stroke-dasharray/stroke-dashoffset for progress
   - Rotate SVG 90° so 0% starts at top, fills clockwise
   - **Prompt:** "Add an inline SVG circle element to index.html as a progress ring (viewBox='0 0 100 100'). Style it with a stroke-dasharray, set initial stroke-dashoffset to show 0% progress, and rotate it -90° so 0% starts at the top."

8. **Implement updateProgress function**
   - Calculate progress percentage: (totalTime - timeRemaining) / totalTime * 100
   - Convert to stroke-dashoffset value
   - Call updateProgress() whenever timeRemaining changes (every timer tick)
   - **Prompt:** "Implement updateProgress() to calculate the progress percentage based on timeRemaining and totalTime, then update the SVG circle's stroke-dashoffset to visually fill the ring. Call this function every time the display updates."

---

### Phase 4: Notifications & Audio (Steps 9–10)
**Sound plays on session transitions; visual feedback on milestone.**

9. **Implement playNotification with Web Audio API**
   - Create getSoundContext() to initialize AudioContext (reuse if already created)
   - Implement playNotification() to generate a beep: oscillator (800 Hz), 300 ms duration
   - Call on every transitionSession()
   - Test: sound plays when timer reaches 00:00
   - **Prompt:** "Implement playNotification() using the Web Audio API to generate a 800 Hz sine wave beep that plays for 300 milliseconds. Store the AudioContext for reuse. Call this function whenever a Pomodoro session ends."

10. **Add color/visual indicator for session type**
    - Style work sessions with one color (blue), breaks with another (green)
    - Update CSS class on sessionType change (optional: add `.work` / `.break` class to body or container)
    - Provides visual + audio feedback for transitions
    - **Prompt:** "Add CSS classes or inline styles to change the timer display color based on session type: blue for work sessions, green for break sessions. Update the styling whenever transitionSession() is called."

---

### Phase 5: Persistence & Session Tracking (Steps 11–12)
**Count sessions completed; survive page reloads.**

11. **Implement localStorage session counter**
    - Write loadSessionCount() to retrieve sessionCount from localStorage (default 0)
    - Write saveSessionCount() to persist sessionCount
    - Initialize sessionCount on app start from localStorage
    - Display session count in DOM
    - **Prompt:** "Implement loadSessionCount() and saveSessionCount() to persist the session counter in localStorage. On app initialization, load the saved count (or default to 0). Display the session count in the DOM."

12. **Increment counter on work session completion**
    - When transitioning from work → break, increment sessionCount and call saveSessionCount()
    - Update session counter display
    - (Optional: log session with timestamp for future analytics)
    - **Prompt:** "When a work session ends and we transition to a break, increment the sessionCount, save it to localStorage, and update the display. This tracks completed work sessions across page reloads."

---

### Phase 6: Polish & Edge Cases (Steps 13–15)
**Keyboard shortcuts, button state management, animations.**

13. **Add keyboard shortcuts**
    - Spacebar to toggle play/pause
    - R to reset
    - Write initEventListeners() to attach keydown handlers
    - **Prompt:** "Add keyboard event listeners: spacebar toggles between startTimer/pauseTimer/resumeTimer based on current state, and 'R' key calls resetTimer(). Prevent default spacebar behavior (scrolling)."

14. **Manage button disable states**
    - Disable Pause button if timer not running
    - Disable Resume button if timer not paused
    - Disable Start button if timer already running
    - Improve UX by showing which actions are available
    - **Prompt:** "Manage button enable/disable states: disable Pause when isRunning=false, disable Resume when not paused, disable Start when isRunning=true. Update button states whenever the timer state changes."

15. **Test and verify edge cases**
    - Test: Click Start/Pause/Resume/Reset repeatedly
    - Test: Page reload—session count persists
    - Test: Sound plays when session ends
    - Test: Progress ring fills smoothly
    - Test: Responsive on mobile
    - **Prompt:** "Manually test the Pomodoro timer: verify timer counts down, buttons control playback correctly, sound plays on transitions, session count persists after reload, progress ring fills as expected, and the layout is responsive on mobile devices."

---

## Relevant Files
- `index.html` — Create with semantic HTML, SVG circle for progress
- `style.css` — Flexbox layout, button states, progress ring styling, color for work/break sessions
- `app.js` — All timer logic, state management, DOM updates, localStorage, Web Audio

---

## Verification Checklist

1. **Timer countdown**: Start button begins 25:00 countdown, ticks down properly, stops at 00:00
2. **Session transitions**: When work session ends, switches to 05:00 break; when break ends, resets to 25:00 work
3. **Pause/Resume**: Pause freezes countdown; Resume continues from paused time (not from start)
4. **Reset**: Resets timer to current session default time regardless of progress
5. **Progress ring**: Visually fills as timer counts down; completes when timer reaches 00:00
6. **Sound notification**: Beep plays (audible) when session transitions
7. **Session counter**: Increments by 1 each time a work session completes; persists after page reload
8. **Button states**: Start/Pause/Resume/Reset buttons enable/disable appropriately
9. **Display format**: Time always shows MM:SS format (e.g., 25:00, 00:05); session type label shows "Work" or "Break"
10. **Keyboard shortcuts**: Spacebar toggles play/pause; R resets timer
11. **Responsive design**: Layout centers properly on mobile (tested on 375px, 768px, 1024px widths)

---

## Decisions
- **Audio format**: Web Audio API oscillator (no audio files needed—aligns with house rules of vanilla JS, browser-only)
- **Progress indicator**: SVG circle with stroke-dashoffset (lightweight, scalable, no canvas complexity)
- **Session label color**: CSS classes/inline styles—no additional markup required
- **Keyboard shortcuts**: Spacebar for play/pause (standard), R for reset (quick access)
- **localStorage key**: Single key `"pomodoroSessionCount"` (simple, flat structure)
- **Scope excluded**: No settings UI (fixed 25/5 timing), no time-of-day display, no multi-day history

---

## Further Considerations

1. **Session count reset strategy** — Should the counter reset daily, weekly, or persist indefinitely? Current plan: persists indefinitely. Recommend adding a manual reset button if daily/weekly resets desired in future.
2. **Audio context browser restrictions** — Some browsers require user interaction before first AudioContext beep. Current plan handles this in playNotification() first call. May need graceful fallback if unsupported.
3. **Progress ring animation smoothness** — SVG stroke-dashoffset updates every tick (1 sec resolution). For fluid animation, consider optional CSS transition on stroke-dashoffset (0.5s) to smooth visual appearance. Recommend adding if polish is priority.
