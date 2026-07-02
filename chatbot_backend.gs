// =====================================================================
// Chatbot Knowledge Base Backend — Google Apps Script
// ADD this code to the SAME Apps Script project as performance_tracker_backend.gs
// Then redeploy the Web App with a new version.
//
// IMPORTANT: Enable the "Drive API" Advanced Service in your Apps Script project:
//   1. In the Apps Script editor, click "+" next to "Services" in the left sidebar
//   2. Find "Drive API" and click "Add"
//   This is required for PDF/DOCX/PPTX text extraction via OCR conversion.
// =====================================================================

// Google Drive folder IDs that contain training/knowledge documents
const KB_FOLDER_IDS = [
  '1ILoisvaSOunTvmvKZL4ISGr99bkSDoJk',
  '1gOCpaBG0q1p8zj75oK79k2BbkWiCdfnk'
];

// Maximum characters to extract per document (to keep response size manageable)
const MAX_CHARS_PER_DOC = 3000;

/**
 * Main entry point — returns all extractable knowledge from the configured Drive folders.
 * Call via GET: ?action=getKnowledgeBase
 */
function getKnowledgeBase() {
  var documents = [];

  KB_FOLDER_IDS.forEach(function(folderId) {
    try {
      var folder = DriveApp.getFolderById(folderId);
      processKBFolder(folder, folder.getName(), documents);
    } catch (e) {
      documents.push({
        name: 'Folder Access Error',
        type: 'error',
        folder: folderId,
        content: 'Could not access folder: ' + e.message,
        lastUpdated: new Date().toISOString()
      });
    }
  });

  return {
    documents: documents,
    totalFiles: documents.length,
    lastUpdated: new Date().toISOString()
  };
}

/**
 * Recursively process a folder and all subfolders.
 */
function processKBFolder(folder, path, results) {
  // Process files in this folder
  var files = folder.getFiles();
  while (files.hasNext()) {
    var file = files.next();
    try {
      var content = extractKBFileContent(file);
      results.push({
        name: file.getName(),
        type: file.getMimeType(),
        folder: path,
        content: content,
        lastUpdated: file.getLastUpdated().toISOString()
      });
    } catch (e) {
      results.push({
        name: file.getName(),
        type: file.getMimeType(),
        folder: path,
        content: '[Content extraction failed: ' + e.message + ']',
        lastUpdated: new Date().toISOString()
      });
    }
  }

  // Process subfolders
  var subfolders = folder.getFolders();
  while (subfolders.hasNext()) {
    var subfolder = subfolders.next();
    processKBFolder(subfolder, path + '/' + subfolder.getName(), results);
  }
}

/**
 * Extract text content from a file based on its MIME type.
 */
function extractKBFileContent(file) {
  var mimeType = file.getMimeType();

  // ── Google Docs ──
  if (mimeType === 'application/vnd.google-apps.document') {
    var doc = DocumentApp.openById(file.getId());
    return doc.getBody().getText().substring(0, MAX_CHARS_PER_DOC);
  }

  // ── Google Sheets ──
  if (mimeType === 'application/vnd.google-apps.spreadsheet') {
    var ss = SpreadsheetApp.openById(file.getId());
    var text = '';
    ss.getSheets().forEach(function(sheet) {
      var data = sheet.getDataRange().getValues();
      text += '--- Sheet: ' + sheet.getName() + ' ---\n';
      data.forEach(function(row) {
        var rowText = row.map(function(cell) { return String(cell); }).join(' | ');
        text += rowText + '\n';
      });
    });
    return text.substring(0, MAX_CHARS_PER_DOC);
  }

  // ── Google Slides ──
  if (mimeType === 'application/vnd.google-apps.presentation') {
    var pres = SlidesApp.openById(file.getId());
    var text = '';
    pres.getSlides().forEach(function(slide, i) {
      text += '--- Slide ' + (i + 1) + ' ---\n';
      slide.getShapes().forEach(function(shape) {
        try {
          if (shape.getText) {
            text += shape.getText().asString() + '\n';
          }
        } catch (e) { /* skip shapes without text */ }
      });
    });
    return text.substring(0, MAX_CHARS_PER_DOC);
  }

  // ── PDF → OCR conversion ──
  if (mimeType === 'application/pdf') {
    return convertAndExtract(file, 'application/vnd.google-apps.document', true);
  }

  // ── Word (.docx) → conversion ──
  if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return convertAndExtract(file, 'application/vnd.google-apps.document', false);
  }

  // ── PowerPoint (.pptx) → conversion ──
  if (mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
    return convertPptxAndExtract(file);
  }

  // ── Audio files (WAV, MP3, etc.) ──
  if (mimeType.indexOf('audio/') === 0) {
    return '[AUDIO RECORDING] File: "' + file.getName() + '". ' +
      'This is a recorded conversation or audio training material. ' +
      'Agents can listen to it directly in the Google Drive training folder. ' +
      'Size: ' + Math.round(file.getSize() / 1024) + 'KB.';
  }

  // ── Video files (MP4, etc.) ──
  if (mimeType.indexOf('video/') === 0) {
    return '[TRAINING VIDEO] File: "' + file.getName() + '". ' +
      'This is a training video available in the Google Drive training folder. ' +
      'Size: ' + Math.round(file.getSize() / (1024 * 1024)) + 'MB.';
  }

  // ── Plain text / CSV ──
  if (mimeType === 'text/plain' || mimeType === 'text/csv') {
    return file.getBlob().getDataAsString().substring(0, MAX_CHARS_PER_DOC);
  }

  // ── Fallback ──
  return '[File: "' + file.getName() + '", Type: ' + mimeType + '] Content extraction not supported for this file type.';
}

/**
 * Convert a file to Google Docs and extract text.
 * Requires Drive API advanced service to be enabled.
 */
function convertAndExtract(file, targetMimeType, useOcr) {
  try {
    var blob = file.getBlob();
    var resource = {
      title: file.getName() + '_chatbot_temp_' + Date.now(),
      mimeType: targetMimeType
    };
    var options = { convert: true };
    if (useOcr) options.ocr = true;

    var convertedFile = Drive.Files.insert(resource, blob, options);
    var doc = DocumentApp.openById(convertedFile.id);
    var text = doc.getBody().getText().substring(0, MAX_CHARS_PER_DOC);

    // Clean up temporary file
    DriveApp.getFileById(convertedFile.id).setTrashed(true);
    return text;
  } catch (e) {
    return '[' + file.getName() + '] Text extraction requires the Drive API advanced service. Error: ' + e.message;
  }
}

/**
 * Convert a PPTX to Google Slides and extract text.
 * Requires Drive API advanced service to be enabled.
 */
function convertPptxAndExtract(file) {
  try {
    var blob = file.getBlob();
    var resource = {
      title: file.getName() + '_chatbot_temp_' + Date.now(),
      mimeType: 'application/vnd.google-apps.presentation'
    };

    var convertedFile = Drive.Files.insert(resource, blob, { convert: true });
    var pres = SlidesApp.openById(convertedFile.id);
    var text = '';
    pres.getSlides().forEach(function(slide, i) {
      text += '--- Slide ' + (i + 1) + ' ---\n';
      slide.getShapes().forEach(function(shape) {
        try {
          if (shape.getText) {
            text += shape.getText().asString() + '\n';
          }
        } catch (e) { /* skip */ }
      });
    });

    // Clean up
    DriveApp.getFileById(convertedFile.id).setTrashed(true);
    return text.substring(0, MAX_CHARS_PER_DOC);
  } catch (e) {
    return '[' + file.getName() + '] Presentation extraction requires Drive API advanced service. Error: ' + e.message;
  }
}
