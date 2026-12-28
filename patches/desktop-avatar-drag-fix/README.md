# Desktop avatar drag regression fix

This patch restores left-button dragging of the transparent Electron avatar window while suppressing pointer-follow/magnet motion when the mouse is over the avatar.

## Apply to HumanALE Avatar-Only V1.1

Copy `public/desktop-widget.js` from this branch into the same path in the complete HumanALE Desktop source tree. The avatar renderer files are intentionally not modified.

## Regression tests

Run from the repository root with Node.js 18 or newer:

```powershell
node --test tests/desktop-widget.test.cjs
```

The tests cover:
- Pointer-follow is neutralized after the avatar canvas receives pointer movement.
- Left-button drag start, movement, and stop.
- Non-primary pointer rejection and pointer-cancel cleanup.
- Ctrl + plus/minus resize shortcuts.

## Validation boundary

These are deterministic event-level regression tests. They do not replace an Electron GUI run on Windows. The current GitHub default branch contains only the repository README, not the complete HumanALE application source or its image assets. Therefore this PR contributes the corrected desktop widget and its tests; it does not claim that a full Electron build or visual hardware test was performed.
