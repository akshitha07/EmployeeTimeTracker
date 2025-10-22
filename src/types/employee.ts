export interface Employee {
  name: string;
  id: string;
}

export interface TimeEntry {
  employeeName: string;
  employeeId: string;
  logoutTime?: string;
  workingHours?: string;
}

export interface FormErrors {
  name?: string;
  id?: string;
  general?: string;
}