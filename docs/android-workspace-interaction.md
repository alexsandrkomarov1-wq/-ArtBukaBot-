# Android and shared workspace interaction contract

Project: KOMAROVA_CORE  
Project UID: `KCORE-7F3A6B2E-2026-0001`  
Canonical source: GitHub `main`

## Purpose

Provide one reusable, opt-in pointer/gesture controller for workspaces that need movable surfaces or cards. The controller is shared infrastructure, not a global instruction to make every interface element draggable.

Implementation: `assets/js/kc-workspace-interaction.js`. It exposes `window.KCWorkspaceInteraction.bindSurface(options)` and uses Pointer Events, so the same interaction path can accept touch and mouse input in the Android WebView and desktop browser.

## Safety rules

- A workspace opts in by explicitly binding a surface. No automatic binding to the whole application.
- Interactive descendants (buttons, links, inputs, forms, labels, editable content, media controls and ARIA controls) never initiate dragging.
- A movement threshold prevents a tap from becoming a drag.
- Each workspace owns its state, persistence key, scale limits, reset behavior and item identity.
- Pointer cancellation is handled; saved layout is committed after a completed pan, pinch or item move.
- Normal page scrolling, map gestures, playback controls and form submission remain owned by their respective components.
- Do not persist sensitive content in layout state. Store only coordinates, scale and stable UI item identifiers.
- A workspace must provide a visible reset/recovery action before enabling free positioning.

## Workspace policy

| Workspace | Policy |
|---|---|
| Main navigation and home | Tap and scroll only; no drag binding |
| Family announcement board | Opt-in free canvas, movable cards, zoom, local layout persistence and reset |
| Maps | Map provider owns map gestures; never bind the shared controller over the map |
| Photo/video and player | Native media controls and scrolling; no global drag |
| Notes, calendar and tasks | Editing and ordinary card actions; no drag unless a later explicit layout mode is designed |
| Archive and folders | File navigation and selection; no global drag |
| Settings and forms | Standard controls only |
| Future spatial workspaces | May opt in individually after interaction, persistence and recovery tests |

## Current integration

The family announcement board is the first consumer. Its existing zoom buttons and wheel zoom remain in place; pan, pinch and card movement use the shared controller. The controller is loaded before `family-board-map.js` on the board page.

The Android application packages the shared site into its native Android APK and displays it in its WebView shell. This integration therefore covers the board in the Android app and desktop/browser builds. It does not silently change native Compose screens or unrelated pages. Those spaces require an explicit adapter and separate verification before adopting free positioning.

## Verification boundary

CI can validate JavaScript syntax, site packaging, APK build, application ID, versionCode and signing certificate. It cannot prove Samsung touch behavior. Physical verification must confirm taps on card buttons and comment fields, one-finger pan, two-finger zoom, card movement, reset, scroll behavior and persistence after reopening the board.
