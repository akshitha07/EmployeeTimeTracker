/**
 * Google Apps Script for Employee Time Tracking
 * 
 * Instructions:
 * 1. Create a new Google Sheet
 * 2. Add headers: Employee Name, Employee ID, Login Date, Login Time, Logout Time, Working Hours
 * 3. Open Google Apps Script (script.google.com)
 * 4. Create a new project and paste this code
 * 5. Deploy as Web App with execute permissions for "Anyone"
 * 6. Copy the Web App URL and update GOOGLE_SCRIPT_URL in googleSheets.ts
 */

const SHEET_NAME = 'Employee_Tracking';

function doGet(e) {
  const action = e.parameter.action;
  const employeeId = e.parameter.employeeId;
  
  if (action === 'status' && employeeId) {
    return checkEmployeeStatus(employeeId);
  }
  
  return ContentService.createTextOutput(JSON.stringify({
    success: false,
    error: 'Invalid request'
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    if (action === 'login') {
      return handleLogin(data.data);
    } else if (action === 'logout') {
      return handleLogout(data.data);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: 'Invalid action'
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function handleLogin(loginData) {
  try {
    const sheet = getOrCreateSheet();
    
    // Check if employee is already logged in
    const existingLogin = findActiveLogin(loginData.employeeId);
    if (existingLogin) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: 'Employee is already logged in'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Add new login record
    const rowData = [
      loginData.employeeName,
      loginData.employeeId,
      loginData.loginDate,
      loginData.loginTime,
      '', // Logout time (empty)
      ''  // Working hours (empty)
    ];
    
    const lastRow = sheet.getLastRow();
    const newRowIndex = lastRow + 1;
    
    sheet.getRange(newRowIndex, 1, 1, rowData.length).setValues([rowData]);
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      rowId: newRowIndex
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function handleLogout(logoutData) {
  try {
    const sheet = getOrCreateSheet();
    const activeLoginRow = findActiveLogin(logoutData.employeeId);
    
    if (!activeLoginRow) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        error: 'No active login found for this employee'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Update the row with logout time and working hours
    sheet.getRange(activeLoginRow, 5).setValue(logoutData.logoutTime);
    sheet.getRange(activeLoginRow, 6).setValue(logoutData.workingHours);
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function checkEmployeeStatus(employeeId) {
  try {
    const activeLogin = findActiveLogin(employeeId);
    
    return ContentService.createTextOutput(JSON.stringify({
      isLoggedIn: !!activeLogin
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      isLoggedIn: false,
      error: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function findActiveLogin(employeeId) {
  const sheet = getOrCreateSheet();
  const data = sheet.getDataRange().getValues();
  
  // Skip header row, search from bottom to top for most recent entry
  for (let i = data.length - 1; i >= 1; i--) {
    if (data[i][1] === employeeId && data[i][4] === '') { // Employee ID matches and no logout time
      return i + 1; // Return 1-based row number
    }
  }
  
  return null;
}

function getOrCreateSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    // Add headers
    const headers = ['Employee Name', 'Employee ID', 'Login Date', 'Login Time', 'Logout Time', 'Working Hours'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // Format headers
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4285F4');
    headerRange.setFontColor('#FFFFFF');
  }
  
  return sheet;
}