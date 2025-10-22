import { TimeEntry } from '../types/employee';

// The URL for your deployed Google Apps Script.
// Make sure this is the correct, most recently deployed URL.
const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || 'https://script.google.com/macros/s/AKfycbx_m57q7I1pHcSLuMT9MeEHIkiEPLDf0zwzQttPFri9VFFCAKLuzLqsqKqCedxIb7pF6Q/exec';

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
        const errorData = await response.json().catch(() => ({ error: `HTTP error! status: ${response.status}` }));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error: any) {
      console.error('Error recording login:', error);
      return { success: false, error: error.message || 'Failed to record login' };
    }
  }

  async recordLogout(employeeId: string): Promise<{ success: boolean; error?: string; workingHours?: string; }> {
    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'logout',
          data: { employeeId }
        })
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: `HTTP error! status: ${response.status}` }));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error: any) {
      console.error('Error recording logout:', error);
      return { success: false, error: error.message || 'Failed to record logout' };
    }
  }

  async checkLoginStatus(employeeId: string): Promise<{ isLoggedIn: boolean; error?: string }> {
    try {
      const response = await fetch(`${GOOGLE_SCRIPT_URL}?action=status&employeeId=${employeeId}`, {
        method: 'GET',
        mode: 'cors',
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: `HTTP error! status: ${response.status}` }));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error: any) {
      console.error('Error checking login status:', error);
      return { isLoggedIn: false, error: error.message || 'Failed to check status' };
    }
  }
}