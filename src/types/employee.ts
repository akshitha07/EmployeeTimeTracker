export interface Employee {
  name: string;
  id: string;
}

export interface TimeEntry {
  employeeName: string;
  employeeId: string;
  loginTime: string;
  loginDate: string;
  logoutTime?: string;
  workingHours?: string;
}

export interface LoginState {
  isLoggedIn: boolean;
  currentEmployee: Employee | null;
  loginTime: Date | null;
}

export interface FormErrors {
  name?: string;
  id?: string;
  general?: string;
}