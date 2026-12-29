/**
 * Serves the HTML frontend when the Web App URL is loaded.
 */
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Certificate Automation Portal')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Helper to include separate HTML/JS files inside Index.html.
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Processes a SINGLE certificate row (called sequentially from the frontend
 * so batches of 100+ certificates never hit the 6-minute execution limit).
 * @param {Object} config - slideId, folderId, emailSubject, emailColumn, nameColumn, senderName
 * @param {Object} row - Single row object parsed from CSV/Sheet headers
 */
function processSingleCertificate(config, row) {
  const emailField = config.emailColumn.trim();
  const nameField = config.nameColumn.trim();

  const recipientEmail = (row[emailField] || '').toString().trim();
  const primaryName = (row[nameField] || 'Recipient').toString().trim();

  if (!recipientEmail) {
    return {
      success: false,
      error: `Skipped row (${primaryName}): No email found in column "${emailField}"`
    };
  }

  let tempCopy = null;
  try {
    const targetFolder = DriveApp.getFolderById(config.folderId.trim());
    const templateFile = DriveApp.getFileById(config.slideId.trim());

    // 1. Create a temporary presentation copy
    tempCopy = templateFile.makeCopy(`${primaryName} - Temp Cert`, targetFolder);
    const tempDeck = SlidesApp.openById(tempCopy.getId());

    // 2. Replace only non-empty, non-email columns to save Slides API calls
    for (const key in row) {
      if (!row.hasOwnProperty(key) || key === emailField) continue;
      const value = (row[key] !== null && row[key] !== undefined) ? row[key].toString().trim() : '';
      if (value) {
        tempDeck.replaceAllText(`{{${key}}}`, value);
      }
    }
    tempDeck.saveAndClose();

    // 3. Export as PDF and save to Drive
    const pdfBlob = tempCopy.getAs(MimeType.PDF);
    pdfBlob.setName(`Certificate_${primaryName.replace(/\s+/g, '_')}.pdf`);
    targetFolder.createFile(pdfBlob);

    // 4. Send Email (PDF attached directly, no DriveApp.setSharing needed)
    const bodyText = `Dear ${primaryName},\n\nPlease find your personalized certificate attached.`;
    GmailApp.sendEmail(recipientEmail, config.emailSubject || 'Your Certificate', bodyText, {
      name: config.senderName || 'Certificates Team',
      attachments: [pdfBlob]
    });

    return { success: true };

  } catch (err) {
    return {
      success: false,
      error: `${primaryName} (${recipientEmail}): ${err.message}`
    };
  } finally {
    // 5. Always clean up the temporary presentation
    if (tempCopy) tempCopy.setTrashed(true);
  }
}

/**
 * Reads headers and rows directly from a provided Google Sheet link or ID.
 */
function fetchSheetData(sheetUrlOrId) {
  let sheetId = sheetUrlOrId.trim();
  const match = sheetId.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match) sheetId = match[1];

  try {
    const ss = SpreadsheetApp.openById(sheetId);
    const sheet = ss.getActiveSheet();
    const data = sheet.getDataRange().getValues();

    if (data.length < 2) {
      throw new Error("Sheet is empty or missing data rows.");
    }

    const headers = data[0].map(h => h.toString().trim());
    const rows = [];

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row.every(cell => cell === '')) continue;

      const obj = {};
      headers.forEach((h, index) => {
        obj[h] = row[index] !== undefined ? row[index] : '';
      });
      rows.push(obj);
    }

    return { headers: headers, rows: rows };
  } catch (err) {
    throw new Error("Could not access Google Sheet. Please check the ID or verify that link sharing is set to 'Anyone with the link can view'.");
  }
}

/**
 * Run once manually from the editor to trigger OAuth consent prompts.
 */
function authorizeGmailScope() {
  GmailApp.getDrafts();
  DriveApp.getRootFolder();
  SlidesApp.getActivePresentation();
  SpreadsheetApp.getActiveSpreadsheet();
  Logger.log("All scopes authorized!");
}