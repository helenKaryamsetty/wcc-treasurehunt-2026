const SHEET_NAME = 'Registrations';
const MAX_SCREENSHOT_SIZE = 2 * 1024 * 1024;
const SCREENSHOT_DISPLAY_WIDTH = 240;

function doGet() {
  return jsonOutput({ protocol: 2 });
}

function jsonOutput(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function safeCell(value) {
  return /^[\s]*[=+\-@]/.test(value) ? "'" + value : value;
}

function screenshotBlob(screenshot) {
  if (!screenshot || !['image/png', 'image/jpeg'].includes(screenshot.type) ||
      typeof screenshot.data !== 'string' || !screenshot.data ||
      screenshot.data.length > Math.ceil(MAX_SCREENSHOT_SIZE / 3) * 4 ||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(screenshot.data)) {
    throw new Error('A valid PNG or JPEG payment screenshot is required.');
  }
  const bytes = Utilities.base64Decode(screenshot.data);
  const signature = bytes.slice(0, 8).map(function (byte) { return byte & 255; });
  const png = signature.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10]
    .every(function (byte, index) { return signature[index] === byte; });
  const jpeg = signature.length >= 3 && signature[0] === 255 && signature[1] === 216 && signature[2] === 255;
  if (bytes.length > MAX_SCREENSHOT_SIZE ||
      (screenshot.type === 'image/png' && !png) ||
      (screenshot.type === 'image/jpeg' && !jpeg)) {
    throw new Error('A valid PNG or JPEG payment screenshot is required.');
  }
  return Utilities.newBlob(bytes, screenshot.type,
    'payment-' + Utilities.getUuid() + (png ? '.png' : '.jpg'));
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  let sheet;
  let row = 0;
  try {
    lock.waitLock(10000);
    const data = JSON.parse(e.postData.contents);
    if (typeof data.name !== 'string' || data.name.trim().length < 2 ||
        typeof data.phone !== 'string' || !/^[0-9]{10}$/.test(data.phone) ||
        typeof data.location !== 'string' || !data.location.trim()) {
      throw new Error('Valid registration details are required.');
    }
    const blob = screenshotBlob(data.screenshot);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Name', 'Phone', 'Location', 'Payment Screenshot']);
    } else {
      const header = sheet.getRange(1, 5);
      if (!header.getValue()) header.setValue('Payment Screenshot');
      else if (header.getValue() !== 'Payment Screenshot') throw new Error('Unexpected spreadsheet column E.');
    }
    sheet.appendRow([new Date(), safeCell(data.name.trim()), "'" + data.phone,
      safeCell(data.location.trim()), '']);
    row = sheet.getLastRow();
    const image = sheet.insertImage(blob, 5, row);
    const height = Math.round(SCREENSHOT_DISPLAY_WIDTH * image.getHeight() / image.getWidth());
    image.setWidth(SCREENSHOT_DISPLAY_WIDTH).setHeight(height);
    sheet.setRowHeight(row, height + 8);
    return jsonOutput({ result: 'success', paymentProofSaved: true });
  } catch (err) {
    console.error('Registration failed:', err);
    if (row) {
      try {
        sheet.deleteRow(row);
      } catch (cleanupError) {
        console.error('Could not remove incomplete registration row:', cleanupError);
      }
    }
    return jsonOutput({ result: 'error', message: 'Registration could not be saved.', detail: String(err && err.message || err) });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
