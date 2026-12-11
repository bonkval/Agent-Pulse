# Agent Pulse

Agent Pulse is a Windows tray companion for Codex and Google Antigravity. It shows Codex quota and token usage alongside Antigravity quota and local conversation activity.

**Current version: 1.6.0**

> **[Download the latest released installer](https://github.com/bonkval/Agent-Pulse/releases/latest/download/Codex-Pulse-Setup.exe)**
>
> If the direct download is unavailable, use the [latest GitHub release](https://github.com/bonkval/Agent-Pulse/releases/latest).

## 1.6.0 changes

- Renames the dashboard and GitHub project to Agent Pulse.
- Adds Antigravity conversation activity and live quota by model group, including reset times.
- Shows the lowest remaining Antigravity quota alongside Codex usage in taskbar mode.
- Keeps Codex refresh responsive during Antigravity requests and fixes localized taskbar token formatting.

## 1.5.9 changes

- Removes the taskbar background and outline, centers text and separators, and uses Bahnschrift numerals.

## 1.5.8 changes

- Centers the strip vertically within the taskbar and replaces gradient/acrylic backgrounds with a flat black surface.

## 1.5.7 changes

- Redesigns the taskbar strip with neutral black glass, aligned numbers, subtle dividers, and no status dot.

## 1.5.6 changes

- Restores persistent taskbar stacking when switching applications, without stealing focus.
- Adds a black dashboard with consistent type, rounded edges, and essential numbers first.
- Keeps existing controls, exports, notifications, themes, activity companion, and statistics available.
- Fixes live usage bars, low-limit thresholds, missing-value formatting, reconnect chart recovery, popup resizing, and leaving taskbar mode.
- Moves cached session analytics to a worker so scans do not block the window.

Validation: `npm test` and `npm run verify:ui` (Windows desktop required). UI snapshots are written to `verification/`.

## Screenshots
<img width="656" height="47" alt="image" src="https://github.com/user-attachments/assets/a088c4f5-d4ed-48e3-ae2d-450637710258" />
<img width="480" height="700" alt="image" src="https://github.com/user-attachments/assets/2f3f2070-331b-4e09-9209-b290619b5711" />
<img width="480" height="697" alt="image" src="https://github.com/user-attachments/assets/6cfffe59-432b-482e-bc00-d9fde1337b4d" />
<img width="477" height="696" alt="image" src="https://github.com/user-attachments/assets/9f55ac41-b2a1-425a-bfb2-efd7c044ab68" />
<img width="484" height="699" alt="image" src="https://github.com/user-attachments/assets/8b207e04-0077-4419-a142-313dd7baca7a" />
<img width="479" height="700" alt="image" src="https://github.com/user-attachments/assets/f971b1dd-64e8-487a-a521-534f443096b6" />
<img width="464" height="279" alt="image" src="https://github.com/user-attachments/assets/a4d19ce4-1372-43bb-b2f5-9119cd110946" />

## Install and run

1. Download the **[Agent Pulse installer](https://github.com/bonkval/Agent-Pulse/releases/latest/download/Codex-Pulse-Setup.exe)**.
2. Double-click `Codex-Pulse-Setup.exe` and follow the installer steps.
3. Leave **Create a desktop shortcut** checked if you want a shortcut on your desktop.
4. Open Agent Pulse from the desktop shortcut or the Start Menu.

Agent Pulse runs as a normal Windows app. No PowerShell, terminal, Node.js, or VS Code setup is required for installed users. Make sure Codex is signed in and active in VS Code so live session data is available.

## Antigravity activity

The dashboard shows Antigravity subscription quotas by model group and window, with the remaining allowance and reset time. It uses the signed-in [Antigravity CLI](https://antigravity.google/docs/cli/commands/usage/) (v1.5.22 or later). Manual refresh requests a new quota snapshot. Automatic refreshes reuse a snapshot for up to one minute. In taskbar mode, Antigravity shows the lowest reported remaining percentage alongside Codex usage. Hover over the strip to see which Antigravity limit it represents.

The dashboard also shows unique Antigravity conversations updated today and over the last seven calendar days, plus the most recent activity timestamp. It checks the local Antigravity desktop, IDE, and CLI data directories under `%USERPROFILE%\.gemini`, using conversation summary timestamps when available and file modification times for legacy stores.

To try Antigravity tracking from this checkout, run `npm ci` and `npm start`.

## What the app does

- Shows remaining usage for the rolling 5-hour limit.
- Shows remaining usage for the rolling 7-day limit.
- Refreshes account usage on the configured interval.
- Reads local VS Code Codex session events and updates live activity, token counts, and today's history within about a second.
- Shows today's tokens, the last 7 days, lifetime tokens, peak daily usage, and usage streaks when available.
- Includes 7-day and 30-day token history charts with readable dates, highest-use days, averages, and hover details.
- Shows the current session's input, output, reasoning, and total tokens when Codex provides them.
- Scans local VS Code session metadata to show recent sessions, project totals, and model totals without storing prompt or response text.
- Includes a 90-day activity calendar and actionable pacing guidance with recent usage rate, safe pace, and reset comparison.
- Estimates how long your remaining usage may last based on your recent pace.
- Shows a Codex Pet companion above the minimized logo while Codex is working and a green completion badge when it finishes.
- Sends configurable notifications for separate 5-hour and weekly thresholds, daily token targets, and rate-limit resets.
- Provides connection diagnostics, a clipboard-ready report, and local history clear/backup/restore controls.
- Shows plan, connection health, last sync time, and reset credits when provided.
- Supports light, dark, and system themes.
- Supports taskbar-only mode with essential usage and activity information inside the Windows taskbar.
- Supports compact mode, adjustable popup size and opacity, always-on-top, start minimized, pause monitoring, and per-monitor positions.
- Can be moved anywhere and remembers its position across restarts and monitors.
- Minimizes to a compact floating logo and restores when clicked.
- Includes a Windows tray menu for showing, hiding, refreshing, opening Codex, and quitting.
- Supports a customizable global keyboard shortcut for showing or hiding the popup, with a default of `Ctrl+Shift+Alt+P`.
- Can launch with Windows or start quietly in the tray.
- Exports locally collected token history as JSON or CSV.
- Checks GitHub Releases for updates.

## Privacy

Agent Pulse does not ask for or store API keys. It uses the existing local Codex login and reads local session records from `%USERPROFILE%\.codex\sessions`. Agent Pulse reads only conversation IDs and timestamps for Antigravity tracking. Session data is processed locally.

## Latest release files

The installer is the only file users need for a normal installation. The other files support automatic updates and are optional for first-time users.

- `Codex-Pulse-Setup.exe` — the only required download; use this to install Agent Pulse.
- `Codex-Pulse-Setup.exe.blockmap` — optional; helps the automatic updater download updates efficiently.
- `latest.yml` — optional for installation; lets the app find and install updates automatically.
