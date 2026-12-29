# 🎓 Certificate Automation Studio (Google Apps Script)

A standalone **Google Apps Script** web application that automates bulk certificate generation and email delivery using **Google Slides** templates, **Google Drive**, **CSV / Google Sheets** data inputs, and **Gmail**. Designed to handle **100+ certificates** safely without hitting Apps Script's 6-minute execution limit.

---

## ✨ Features

- **Batch-Safe Processing (100+ Certificates):** Processes rows sequentially one by one from the frontend (`processSingleCertificate`) with a **live progress bar** and real-time status counter (`Processing 12 of 120...`), avoiding Google Apps Script's 6-minute timeout.
- **Dynamic Template Merging:** Reads participant data from a **Google Sheet link** or **CSV upload** and replaces placeholder tags (e.g., `{{Full Name}}`, `{{Course}}`, `{{Date}}`) inside a Google Slides template—automatically skipping empty values and the email column to reduce API calls.
- **Explicit Column Mapping:** Auto-detects headers and provides dropdown selectors for both the **Recipient's Name** and **Recipient's Email** columns so names are never misread as emails.
- **Direct PDF Email Dispatch:** Exports each merged slide as a PDF, saves a backup copy to Google Drive, and attaches the PDF directly to the Gmail message—no public Drive sharing (`setSharing`) required, making it compatible with strict Google Workspace domain policies.
- **Guaranteed Cleanup:** Uses a `finally` block so temporary Google Slides copies are always moved to Trash even if a row fails.
- **Modular 3-File Architecture & Tailwind CSS:** Cleanly separated into `Code.gs`, `Index.html` (styled with Tailwind CSS via CDN), and `Script.html` with built-in interactive help guides.

---

## 📂 Project Structure

```text
├── Code.gs          # Backend logic, include() helper, and Workspace API calls
├── Index.html       # UI markup styled with Tailwind CSS (Play CDN)
├── Script.html      # Frontend logic, CSV parsing, sequential batch loop, & progress UI
├── appsscript.json  # Runtime config & Web App deployment manifest
└── README.md
```

---

## 🛠️ Tech Stack

- **Backend:** Google Apps Script (JavaScript)
- **Frontend:** HTML5, Tailwind CSS (CDN), Vanilla JavaScript
- **Google Workspace APIs:** Google Slides (`SlidesApp`), Google Drive (`DriveApp`), Google Sheets (`SpreadsheetApp`), Gmail (`GmailApp`)

---

## ⚙️ How It Works

1. Open the deployed Web App and paste your **Google Slides template** link/ID and **destination Google Drive folder** link/ID.
2. Load participant data via a **Google Sheets link** (set to *"Anyone with the link can view"*) or upload a **CSV file**.
3. Map the **Name** and **Email** columns using the auto-populated dropdowns, and set your **Email Subject** and **Sender Name**.
4. Click **Generate & Send Certificates**. The frontend loops through each row sequentially, calling `processSingleCertificate()`:
   - Copies the Slides template into the target Drive folder.
   - Replaces matching `{{Header}}` placeholders with row values.
   - Exports the slide as a PDF and saves it in Drive.
   - Sends the email via Gmail with the PDF attached directly.
   - Moves the temporary Slides copy to Trash.
5. Watch the live progress bar update until all rows finish, followed by a summary of sent vs. failed rows (if any).

---

## 🚀 Setup Instructions

### 1. Create the Apps Script Project
1. Go to [script.google.com](https://script.google.com) and click **New project**.
2. Add the three files from this repository:
   - `Code.gs` (script file)
   - `Index.html` (HTML file)
   - `Script.html` (HTML file)
3. *(Optional / Recommended)* Enable the manifest file: Go to **Project Settings** (gear icon) → check **Show "appsscript.json" manifest file in editor**, then copy the contents of [`appsscript.json`](./appsscript.json) into it.

### 2. Authorize Scopes (Optional for First Run)
1. In the Apps Script editor, select `authorizeScopes` from the function dropdown and click **Run** once.
2. Approve the requested permissions for Gmail, Drive, Slides, and Sheets.
*(With `USER_ACCESSING` enabled, each user who opens the Web App will be prompted to authorize these scopes with their own Google account.)*

### 3. Deploy as a Web App
1. Click **Deploy** (top right) → **New deployment**.
2. Select type: **Web app**.
3. Set **Execute as:** `User accessing the web app` (`USER_ACCESSING`).
4. Set **Who has access:** `Anyone with a Google account` (`ANYONE`).
5. Click **Deploy** and share the Web App URL.

> **Note:** Because the app runs as the user accessing it, each user must have access to their own Google Slides template, destination Drive folder, and Google Sheet (or upload a local CSV). Emails are sent directly from their own Gmail account.

> **Developer Tip:** When testing code or UI updates, use the **`/dev` test deployment URL** (`Deploy → Test deployments`) to see changes immediately without hitting cached production deployments.

---

## 📝 Template Setup Tips

- **Page Setup:** In Google Slides, go to *File → Page setup → Custom* (e.g., `11 × 8.5 inches` for landscape certificates).
- **Placeholders:** Use double curly braces matching your exact Sheet/CSV column headers: `{{Full Name}}`, `{{Course}}`, `{{Date}}`.
- **Performance:** Keep the template to **1 slide** with a compressed background image (JPEG ~150–300 KB). Average processing time is typically **~5–6 seconds per certificate**.

---

## 🔒 Security & Privacy Note

- Never commit real Google Drive/Slides/Sheet IDs, participant CSV files, or screenshots containing personal email addresses or names to a public repository.
- Use dummy names and test email addresses in sample data and previews.

---

## 📜 License

This project is open-source and available under the [MIT License](LICENSE).