# 🪴 My Garden

**Version 3.1.1 [Latest]**

A beautiful, feature-rich Progressive Web Application (PWA) and Android app designed to help farmers, hobbyists and gardening enthusiasts manage their gardens effortlessly. Built with a modern, iOS-inspired interface, it brings all your gardening needs into one place.

## ✨ Features

- **🏡 Garden Management:** Track garden plots, plant varieties, plant counts and land area.
- **🌱 Activity Records:** Log fertilizing, spraying, harvests, maintenance, pruning and castration, with a fertilizer dose calculator.
- **🔔 Fertilizing Reminders:** Date and time reminders with optional repeats, calendar export and scheduled alarms in the Android app.
- **🗺️ Interactive Garden Map:** Plot plants with multi-select, two-finger zoom, lockable text labels and image export. Draw layouts and land boundaries with marker, line, rectangle, boundary, eraser and undo tools.
- **💰 Financial Tracker:** Monitor income and expenses with multiple ledgers and Weekly, Monthly, Yearly or Custom filters.
- **📦 Inventory Control:** Manage fertilizer (Pupuk) and pesticide (Racun) stock, purchase dates, weights and costs.
- **📝 Free Notes:** Rich text, highlighter, checklists, photos, automatic drafts and sharing.
- **🖼️ Photo Gallery:** Monthly grouping, full-screen viewer with swipe and pinch zoom, and a built-in editor to crop, rotate and add text.
- **🤖 AI Gardening Assistant:** A built-in offline, rule-based chat that summarizes your own garden data.
- **📊 Smart Dashboard:** Statistics, weather widget, date and time, and quick actions.
- **🎨 Appearance:** Light and dark mode, seven accent colors including Burgundy, seven backgrounds, text size, card corners, glass effect and motion settings.
- **👤 Profile and Account:** Profile photo, create account, change username or password, sign out and delete account.
- **💾 Backup:** Export and import your data as `.zip` (older `.json` backups can still be imported), with a progress bar.

## 📥 Download

- **Android (8.0+):** download the APK from the [Releases](../../releases) page. Older versions are available there too.
- **iPhone:** host the web version (for example with GitHub Pages) https://kedaor7.github.io/My-Garden , open it in Safari, then choose **Add to Home Screen**.

## 🚀 Run the web version

```bash
git clone https://github.com/<kedaor7>/My-Garden.git
cd My-Garden
python3 -m http.server 8000
```

Open http://localhost:8000. Demo account: `user` / `123`.
or Open https://kedaor7.github.io/My-Garden

## ⚠️ Important: back up your data

- Your data is stored only on your device. Uninstalling the app or PWA can erase it.
- Before uninstalling or switching phones, go to **Settings → Cadangkan Data** and keep the `.zip` file somewhere safe.
- To restore, go to **Settings → Pulihkan Data** and choose your backup file.
- On iPhone, reminders are not reliable while the app is closed, so add them to your calendar.

## 🛠️ Technologies Used

- **HTML5 & CSS3:** CSS variables, Flexbox, Grid and glassmorphism effects.
- **JavaScript (Vanilla):** application logic, state management and UI interactions, with IndexedDB and local storage.
- **[html2canvas](https://html2canvas.hertzen.com/):** exports the garden map as an image.
- **[JSZip](https://stuk.github.io/jszip/):** creates and reads backups.
- **[Lottie](https://github.com/airbnb/lottie-web):** plays the opening animation.

## 📂 Version
My-Garden Version:
- **V2.0.4**
https://github.com/kedaor7/MyGarden/releases/tag/V2.0.4
- **V3.1.0**
https://github.com/kedaor7/MyGarden/releases/tag/V3.1.0

## 💖 Credits
Developed by **Randa**.

🤖 Special thanks to my AI assistants for coding help, logic structuring and UI/UX support:

- **Google Gemini**
- **Claude** by Anthropic
- **ChatGPT** by OpenAI
