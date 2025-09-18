import React, { useState, useCallback } from 'react';
import { User, Clock, LogIn, LogOut, AlertCircle, CheckCircle } from 'lucide-react';
import { Employee, LoginState, FormErrors, TimeEntry } from '../types/employee';
import { formatTime, formatDate, calculateWorkingHours, getCurrentDateTime } from '../utils/timeUtils';
import { GoogleSheetsService } from '../services/googleSheets';

const EmployeeForm: React.FC = () => {
  const [employee, setEmployee] = useState<Employee>({ name: '', id: '' });
  const [loginState, setLoginState] = useState<LoginState>({
    isLoggedIn: false,
    currentEmployee: null,
    loginTime: null
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const googleSheetsService = GoogleSheetsService.getInstance();

  const clearMessages = useCallback(() => {
    setErrors({});
    setSuccessMessage('');
  }, []);

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {};

    if (!employee.name.trim()) {
      newErrors.name = 'Employee name is required';
    } else if (employee.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters long';
    }

    if (!employee.id.trim()) {
      newErrors.id = 'Employee ID is required';
    } else if (!/^[A-Za-z0-9]+$/.test(employee.id.trim())) {
      newErrors.id = 'Employee ID must contain only letters and numbers';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [employee]);

  const handleInputChange = useCallback((field: keyof Employee, value: string) => {
    setEmployee(prev => ({ ...prev, [field]: value }));
    clearMessages();
  }, [clearMessages]);

  const handleLogin = async () => {
    clearMessages();

    if (!validateForm()) {
      return;
    }

    if (loginState.isLoggedIn) {
      setErrors({ general: 'Employee is already logged in. Please logout first.' });
      return;
    }

    setIsLoading(true);

    try {
      // Check if employee is already logged in (server-side check)
      const statusCheck = await googleSheetsService.checkLoginStatus(employee.id);
      
      if (statusCheck.error) {
        setErrors({ general: `Status check failed: ${statusCheck.error}` });
        setIsLoading(false);
        return;
      }

      if (statusCheck.isLoggedIn) {
        setErrors({ general: 'Employee is already logged in from another session. Please logout first.' });
        setIsLoading(false);
        return;
      }

      const now = getCurrentDateTime();
      const timeEntry: TimeEntry = {
        employeeName: employee.name.trim(),
        employeeId: employee.id.trim(),
        loginTime: formatTime(now),
        loginDate: formatDate(now)
      };

      const result = await googleSheetsService.recordLogin(timeEntry);

      if (result.success) {
        setLoginState({
          isLoggedIn: true,
          currentEmployee: { ...employee },
          loginTime: now
        });
        setSuccessMessage(`Welcome ${employee.name}! Login recorded at ${formatTime(now)}`);
        setEmployee({ name: '', id: '' });
      } else {
        setErrors({ general: result.error || 'Failed to record login. Please try again.' });
      }
    } catch (error) {
      setErrors({ general: 'Network error. Please check your connection and try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    clearMessages();

    if (!loginState.isLoggedIn || !loginState.currentEmployee || !loginState.loginTime) {
      setErrors({ general: 'No active login session found. Please login first.' });
      return;
    }

    setIsLoading(true);

    try {
      const logoutTime = getCurrentDateTime();
      const workingHours = calculateWorkingHours(loginState.loginTime, logoutTime);

      const result = await googleSheetsService.recordLogout(
        loginState.currentEmployee.id,
        formatTime(logoutTime),
        workingHours
      );

      if (result.success) {
        setSuccessMessage(
          `Goodbye ${loginState.currentEmployee.name}! You worked for ${workingHours} hours today.`
        );
        setLoginState({
          isLoggedIn: false,
          currentEmployee: null,
          loginTime: null
        });
      } else {
        setErrors({ general: result.error || 'Failed to record logout. Please try again.' });
      }
    } catch (error) {
      setErrors({ general: 'Network error. Please check your connection and try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Employee Time Tracker
            </h1>
            <p className="text-gray-600">
              {loginState.isLoggedIn ? 'Currently logged in' : 'Track your working hours'}
            </p>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <p className="text-green-700 text-sm">{successMessage}</p>
            </div>
          )}

          {/* General Error */}
          {errors.general && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 text-sm">{errors.general}</p>
            </div>
          )}

          {/* Login Status */}
          {loginState.isLoggedIn && loginState.currentEmployee && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-blue-900 font-medium">
                    {loginState.currentEmployee.name}
                  </p>
                  <p className="text-blue-700 text-sm">
                    ID: {loginState.currentEmployee.id}
                  </p>
                  {loginState.loginTime && (
                    <p className="text-blue-600 text-sm">
                      Logged in at {formatTime(loginState.loginTime)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Form Fields - Only show when not logged in */}
          {!loginState.isLoggedIn && (
            <div className="space-y-6 mb-8">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Employee Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    id="name"
                    value={employee.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="Enter your full name"
                    disabled={isLoading}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="id" className="block text-sm font-medium text-gray-700 mb-2">
                  Employee ID
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    id="id"
                    value={employee.id}
                    onChange={(e) => handleInputChange('id', e.target.value.toUpperCase())}
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.id ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="Enter your employee ID"
                    disabled={isLoading}
                  />
                </div>
                {errors.id && (
                  <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errors.id}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-4">
            {!loginState.isLoggedIn ? (
              <button
                onClick={handleLogin}
                disabled={isLoading}
                className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    <span>Login</span>
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleLogout}
                disabled={isLoading}
                className="w-full bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-500">
              All login/logout times are automatically recorded
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeForm;