// =====================================================================
// Performance Tracker Backend — Google Apps Script
// 
// CRITICAL DEPLOYMENT STEPS:
// 1. Click "Deploy" -> "New Deployment"
// 2. Select type: "Web App"
// 3. Execute as: "Me" (Your email)
// 4. Who has access: "Anyone" <--- THIS IS REQUIRED FOR PERSISTENCE!
// 5. Copy the "Web App URL" and update src/lib/googleSheets.ts
// =====================================================================

const USER_DATA_SHEET_ID = '1Zm3PdwKFC1jomieMkk_IuPUUSE8C66ubCnKx1JwGLbM';
const METRICS_SHEET_ID = '1XAcMBjyXR6mvVUOE9HfuW6QHdnQ0vpswevNAxeawy0U';

// ---- CUSTOMERS SHEET HEADERS ----
const CUSTOMERS_SHEET_NAME = 'Customers';
const CUSTOMER_HEADERS = [
  'Timestamp', 'Rep ID', 'Date', 'Type',
  'id', 'repId', 'date', 'clientName', 'leadSource', 'linesOfBusiness',
  'currentStatus', 'presentedOutcomeStatus', 'autoLimits', 'otherLines',
  'referredByAgentId', 'referredByAgentName', 'objection', 'objectionHandled',
  'notes', 'premium', 'timestamp'
];

// ---- CLIENT REFERRALS SHEET HEADERS ----
const REFERRALS_SHEET_NAME = 'Client Referrals';
const REFERRAL_HEADERS = [
  'Timestamp', 'Rep ID', 'Rep Name', 'Date',
  'id', 'repId', 'repName', 'date',
  'clientName', 'referredToAgentId', 'referredToAgentName',
  'status', 'notes', 'timestamp'
];

// ---- METRIC COLUMNS: all DailyMetrics fields ----
const METRIC_HEADERS = [
  'Timestamp', 'Rep ID', 'Date', 'Type',
  'id', 'repId', 'date', 'checkpoint',
  'dials', 'contacts', 'talkTimeMinutes', 'leads', 'quotes', 'binds', 'premium',
  'endorsements', 'retention', 'crossSells', 'appointments', 'shows', 'itemsPerPolicy',
  'saves', 'transfers',
  'wentWell', 'struggled', 'objection', 'handled', 'improveTomorrow',
  'firstCallTime', 'lastCallTime',
  'ricochetCalls', 'ricochetTalkTime', 'ringCentralCalls', 'ringCentralTalkTime',
  'telemarketerTransfers', 'allstateItemsSold', 'allstatePoliciesBound',
  'quotedHouseholds', 'allstateLobQuoted', 'ivantageLinesQuoted',
  'serviceTime', 'daysHighlights', 'notesForLeadership', 'submittedAt',
  'proactiveReferrals', 'customerSaves', 'policyReviews', 'renewalReviews',
  'inboundCalls', 'outboundCalls', 'emailsResolved', 'googleReviews',
  'lifeReferrals', 'allstateQuotedHHs', 'neglectedTodos',
  'googleReviewObtained', 'clientReferralReceived', 'clientReferrals',
  'lifeRetirementReferralMade', 'workingTime', 'successDay',
  'cancelRewritePolicies', 'comments', 'commCall', 'linesPerHousehold',
  'sgOppsCreated', 'sgLifeReferralsSent', 'sgTotalQuotedHHs',
  'sgCrossSellQuotedHHs', 'sgCrossSellQuotedByOthers',
  'sgOutboundGrossSellsBySelf', 'sgInboundGrossSellsBySelf',
  'sgReferralHHs', 'sgReferralsQuotedBySelf', 'sgReferralsQuotedByOthers',
  'sgOutboundQuotedHHs', 'sgOutboundNewProspectQuotedByOthers',
  'splQuoted', 'splItems'
];

// USER SHEET HEADERS
const USER_HEADERS = ['ID', 'Name', 'Role', 'Team', 'Username', 'Password', 'Type', 'Avatar'];

function doGet(e) {
  try {
    const action = e.parameter.action;
    if (action === 'getUsers') {
      return jsonResponse(getUsers());
    }
    if (action === 'getMetrics') {
      return jsonResponse(getMetrics());
    }
    if (action === 'getKnowledgeBase') {
      return jsonResponse(getKnowledgeBase());
    }
    if (action === 'getCustomers') {
      return jsonResponse(getCustomers());
    }
    if (action === 'getClientReferrals') {
      return jsonResponse(getClientReferrals());
    }
    return jsonResponse({ error: 'Invalid action' });
  } catch (err) {
    return jsonResponse({ error: err.toString() });
  }
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    if (action === 'saveUser') {
      return jsonResponse(saveUser(data.user));
    } else if (action === 'updateUser') {
      return jsonResponse(updateUser(data.userId, data.updates));
    } else if (action === 'saveMetric') {
      return jsonResponse(saveMetric(data.metric));
    } else if (action === 'bulkSaveMetrics') {
      return jsonResponse(bulkSaveMetrics(data.metrics));
    } else if (action === 'uploadAvatar') {
      return jsonResponse(uploadAvatar(data.userId, data.dataUrl, data.fileName));
    } else if (action === 'saveCustomer') {
      return jsonResponse(saveCustomer(data.customer));
    } else if (action === 'saveClientReferral') {
      return jsonResponse(saveClientReferral(data.referral));
    } else if (action === 'bulkSaveCustomers') {
      return jsonResponse(bulkSaveCustomers(data.customers));
    }
    return jsonResponse({ error: 'Invalid action' });
  } catch (err) {
    return jsonResponse({ error: err.toString() });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---- GET all users ----
function getUsers() {
  const sheet = SpreadsheetApp.openById(USER_DATA_SHEET_ID).getSheets()[0];
  ensureHeaders(sheet, USER_HEADERS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const users = [];
  for (let i = 1; i < data.length; i++) {
    if (!data[i][0]) continue; // skip empty rows
    const user = {};
    headers.forEach((header, index) => {
      user[header.toLowerCase()] = data[i][index];
    });
    users.push(user);
  }
  return users;
}

// ---- GET all metrics (for cloud sync) ----
function getMetrics() {
  const sheet = SpreadsheetApp.openById(METRICS_SHEET_ID).getSheets()[0];
  ensureHeaders(sheet, METRIC_HEADERS);
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0];
  const metrics = [];

  for (let i = 1; i < data.length; i++) {
    if (!data[i][0]) continue; // skip empty rows
    // Only return rows that are DailyMetrics (Type = 'Daily Accountability' or 'Client Activity')
    const typeIdx = headers.indexOf('Type');
    if (typeIdx === -1) continue;
    // We return all metrics regardless of type so the app can hydrate both
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = data[i][idx];
    });
    metrics.push(row);
  }
  return metrics;
}

// ---- SAVE new user ----
function saveUser(user) {
  const sheet = SpreadsheetApp.openById(USER_DATA_SHEET_ID).getSheets()[0];
  ensureHeaders(sheet, USER_HEADERS);
  // Check if user already exists by ID and update instead
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === user.id) {
      sheet.getRange(i + 1, 1, 1, 8).setValues([[
        user.id, user.name, user.role, user.team, user.username, user.password || '', user.type, user.avatar || ''
      ]]);
      return { success: true, action: 'updated' };
    }
  }
  sheet.appendRow([user.id, user.name, user.role, user.team, user.username, user.password || '', user.type, user.avatar || '']);
  return { success: true, action: 'created' };
}

// ---- UPDATE existing user fields (e.g., password) ----
function updateUser(userId, updates) {
  const sheet = SpreadsheetApp.openById(USER_DATA_SHEET_ID).getSheets()[0];
  ensureHeaders(sheet, USER_HEADERS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0]; // ['ID','Name','Role','Team','Username','Password','Type']

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(userId)) {
      for (const key in updates) {
        // Match header case-insensitively
        const colIndex = headers.findIndex(h => h.toLowerCase() === key.toLowerCase());
        if (colIndex !== -1) {
          sheet.getRange(i + 1, colIndex + 1).setValue(updates[key]);
        }
      }
      return { success: true };
    }
  }
  return { success: false, error: 'User not found: ' + userId };
}

// ---- SAVE a metric row (all DailyMetrics fields as columns) ----
function saveMetric(metric) {
  const sheet = SpreadsheetApp.openById(METRICS_SHEET_ID).getSheets()[0];
  ensureHeaders(sheet, METRIC_HEADERS);

  const data = metric.data || {};
  const repId = metric.repId;
  const date = metric.date;
  const type = metric.type;

  // Check if a row for this repId + date + type already exists and update it
  const existingData = sheet.getDataRange().getValues();
  const repIdIdx = METRIC_HEADERS.indexOf('Rep ID');
  const dateIdx = METRIC_HEADERS.indexOf('Date');
  const typeIdx = METRIC_HEADERS.indexOf('Type');

  for (let i = 1; i < existingData.length; i++) {
    if (
      String(existingData[i][repIdIdx]) === String(repId) &&
      String(existingData[i][dateIdx]) === String(date) &&
      String(existingData[i][typeIdx]) === String(type)
    ) {
      // Update existing row
      const row = buildMetricRow(metric, data);
      sheet.getRange(i + 1, 1, 1, METRIC_HEADERS.length).setValues([row]);
      return { success: true, action: 'updated' };
    }
  }

  // Append new row
  const row = buildMetricRow(metric, data);
  sheet.appendRow(row);
  return { success: true, action: 'created' };
}

// ---- BULK SAVE multiple metrics at once (for Restore) ----
function bulkSaveMetrics(metrics) {
  if (!metrics || metrics.length === 0) return { success: true, count: 0 };
  let count = 0;
  for (const metric of metrics) {
    saveMetric(metric);
    count++;
  }
  return { success: true, count };
}

function buildMetricRow(metric, data) {
  return METRIC_HEADERS.map(header => {
    if (header === 'Timestamp') return new Date();
    if (header === 'Rep ID')    return metric.repId;
    if (header === 'Date')      return metric.date;
    if (header === 'Type')      return metric.type;
    // All other headers map directly to data fields
    const val = data[header];
    if (val === undefined || val === null) return '';
    if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
    if (Array.isArray(val)) return val.join(', ');
    return val;
  });
}

// ---- Ensure the first row has the correct headers ----
function ensureHeaders(sheet, headers) {
  const firstRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  const allMatch = headers.every((h, i) => firstRow[i] === h);
  if (!allMatch) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
}

// ---- GET or CREATE a named sheet tab ----
function getOrCreateSheet(spreadsheetId, sheetName) {
  const ss = SpreadsheetApp.openById(spreadsheetId);
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  return sheet;
}

// ---- GET all customers (clientActivityLogs) ----
function getCustomers() {
  const sheet = getOrCreateSheet(METRICS_SHEET_ID, CUSTOMERS_SHEET_NAME);
  ensureHeaders(sheet, CUSTOMER_HEADERS);
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0];
  const results = [];
  for (let i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    const row = {};
    headers.forEach((h, idx) => { row[h] = data[i][idx]; });
    results.push(row);
  }
  return results;
}

// ---- SAVE a customer entry (client activity log) ----
function saveCustomer(customer) {
  const sheet = getOrCreateSheet(METRICS_SHEET_ID, CUSTOMERS_SHEET_NAME);
  ensureHeaders(sheet, CUSTOMER_HEADERS);

  const existing = sheet.getDataRange().getValues();
  const idIdx = CUSTOMER_HEADERS.indexOf('id');

  for (let i = 1; i < existing.length; i++) {
    if (String(existing[i][idIdx]) === String(customer.id)) {
      // Update existing row
      const row = buildCustomerRow(customer);
      sheet.getRange(i + 1, 1, 1, CUSTOMER_HEADERS.length).setValues([row]);
      return { success: true, action: 'updated' };
    }
  }

  sheet.appendRow(buildCustomerRow(customer));
  return { success: true, action: 'created' };
}

function buildCustomerRow(c) {
  return CUSTOMER_HEADERS.map(header => {
    if (header === 'Timestamp') return new Date();
    if (header === 'Rep ID')    return c.repId || '';
    if (header === 'Date')      return c.date || '';
    if (header === 'Type')      return c.type || 'Client Activity';
    const val = c[header];
    if (val === undefined || val === null) return '';
    if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
    if (Array.isArray(val)) return val.join(', ');
    return val;
  });
}

// ---- BULK SAVE customers ----
function bulkSaveCustomers(customers) {
  if (!customers || customers.length === 0) return { success: true, count: 0 };
  let count = 0;
  for (const c of customers) { saveCustomer(c); count++; }
  return { success: true, count };
}

// ---- GET all client referrals ----
function getClientReferrals() {
  const sheet = getOrCreateSheet(METRICS_SHEET_ID, REFERRALS_SHEET_NAME);
  ensureHeaders(sheet, REFERRAL_HEADERS);
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0];
  const results = [];
  for (let i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    const row = {};
    headers.forEach((h, idx) => { row[h] = data[i][idx]; });
    results.push(row);
  }
  return results;
}

// ---- SAVE a client referral entry ----
function saveClientReferral(referral) {
  const sheet = getOrCreateSheet(METRICS_SHEET_ID, REFERRALS_SHEET_NAME);
  ensureHeaders(sheet, REFERRAL_HEADERS);

  const existing = sheet.getDataRange().getValues();
  const idIdx = REFERRAL_HEADERS.indexOf('id');

  for (let i = 1; i < existing.length; i++) {
    if (String(existing[i][idIdx]) === String(referral.id)) {
      const row = buildReferralRow(referral);
      sheet.getRange(i + 1, 1, 1, REFERRAL_HEADERS.length).setValues([row]);
      return { success: true, action: 'updated' };
    }
  }

  sheet.appendRow(buildReferralRow(referral));
  return { success: true, action: 'created' };
}

function buildReferralRow(r) {
  return REFERRAL_HEADERS.map(header => {
    if (header === 'Timestamp') return new Date();
    if (header === 'Rep ID')    return r.repId || '';
    if (header === 'Rep Name')  return r.repName || '';
    if (header === 'Date')      return r.date || '';
    const val = r[header];
    if (val === undefined || val === null) return '';
    if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
    if (Array.isArray(val)) return val.join(', ');
    return val;
  });
}

// ---- UPLOAD AVATAR TO DRIVE ----
function uploadAvatar(userId, dataUrl, fileName) {
  try {
    if (!dataUrl) {
      // Remove avatar
      updateUser(userId, { avatar: '' });
      return { success: true, url: '' };
    }

    // If it's a preset avatar (e.g. static path), just save the path directly
    if (!dataUrl.startsWith('data:')) {
      updateUser(userId, { avatar: dataUrl });
      return { success: true, url: dataUrl };
    }

    // It's a base64 image, upload it to "Profile Pictures" inside "Performance Tracker APP" folder
    const PARENT_FOLDER_ID = '1uFh5HUUq8fodRGpHh4Ruy-IYDzYHYQmc';
    const parentFolder = DriveApp.getFolderById(PARENT_FOLDER_ID);
    
    let folder;
    const subFolders = parentFolder.getFoldersByName('Profile Pictures');
    if (subFolders.hasNext()) {
      folder = subFolders.next();
    } else {
      folder = parentFolder.createFolder('Profile Pictures');
    }

    // Decode base64
    const parts = dataUrl.split(',');
    const contentType = parts[0].match(/:(.*?);/)[1];
    const base64Data = parts[1];
    const ext = contentType.split('/')[1] || 'png';
    const finalFileName = fileName || `avatar_${userId}_${new Date().getTime()}.${ext}`;
    
    const blob = Utilities.newBlob(Utilities.base64Decode(base64Data), contentType, finalFileName);
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    // Get viewable URL (using the ID to create a stable download URL)
    const fileUrl = `https://drive.google.com/uc?id=${file.getId()}`;
    
    updateUser(userId, { avatar: fileUrl });
    return { success: true, url: fileUrl };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}
