import { TimeEntry } from '../types/employee';

// Google Apps Script Web App URL from environment variables
const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || 'https://script.google.com/macros/s/AKfycbxblAGQJDJxGpOnnEt7DZ-3RuDMExLqrf-vRJb9hY_4_9xW6pwCrEUkEIDWCBPHKvtHxA/exec';

export class GoogleSheetsService {
  private static instance: GoogleSheetsService;
  
  public static getInstance(): GoogleSheetsService {
    if (!GoogleSheetsService.instance) {
      GoogleSheetsService.instance = new GoogleSheetsService();
    }
    return GoogleSheetsService.instance;
  }

  async recordLogin(entry: TimeEntry): Promise<{ success: boolean; rowId?: number; error?: string }> {
    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'login',
          data: entry
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error recording login:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to record login' 
      };
    }
  }

  async recordLogout(employeeId: string, logoutTime: string, workingHours: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'logout',
          data: {
            employeeId,
            logoutTime,
            workingHours
          }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error recording logout:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to record logout' 
      };
    }
  }

  async checkLoginStatus(employeeId: string): Promise<{ isLoggedIn: boolean; error?: string }> {
    try {
      const response = await fetch(`${GOOGLE_SCRIPT_URL}?action=status&employeeId=${employeeId}`, {
        method: 'GET',
        mode: 'cors',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Error checking login status:', error);
      return { 
        isLoggedIn: false, 
        error: error instanceof Error ? error.message : 'Failed to check status' 
      };
    }
  }
}