# Employee Login/Logout Tracking System

A modern, responsive employee time tracking application built with React, TypeScript, and Tailwind CSS, integrated with Google Sheets for data storage.

## Features

- **Clean, intuitive interface** for employee login/logout
- **Real-time time tracking** with automatic working hours calculation
- **Google Sheets integration** for persistent data storage
- **Form validation** and error handling
- **State management** to prevent invalid login/logout sequences
- **Responsive design** optimized for all devices
- **Professional UI** with smooth animations and transitions

## Setup Instructions

### 1. Google Sheets Setup

1. **Create a new Google Sheet**
   - Go to [sheets.google.com](https://sheets.google.com)
   - Create a new blank spreadsheet
   - Rename it to "Employee Time Tracker"

2. **Set up Google Apps Script**
   - Go to [script.google.com](https://script.google.com)
   - Create a new project
   - Delete the default code and paste the contents from `public/google-apps-script.js`
   - Save the project with a meaningful name (e.g., "Employee Tracker API")

3. **Deploy the Web App**
   - Click "Deploy" > "New deployment"
   - Choose "Web app" as the type
   - Set "Execute as" to "Me"
   - Set "Who has access" to "Anyone"
   - Click "Deploy"
   - Copy the Web App URL

4. **Update the Frontend Configuration**
   - Open `src/services/googleSheets.ts`
   - Replace `YOUR_SCRIPT_ID` in the `GOOGLE_SCRIPT_URL` with your actual Web App URL

### 2. Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### 3. Environment Variables

Create a `.env` file in the root directory:

```env
VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
```

## Deployment Options

### Vercel
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add the environment variable in Vercel dashboard
4. Deploy

### Netlify
1. Build the project: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Set environment variables in Netlify dashboard

## Usage

1. **Login Process**
   - Enter employee name and ID
   - Click "Login" button
   - System records login time and date in Google Sheets

2. **Logout Process**
   - Click "Logout" button while logged in
   - System calculates working hours automatically
   - Updates the same row in Google Sheets with logout data

3. **Data Storage**
   - All data is stored in Google Sheets with columns:
     - Employee Name
     - Employee ID
     - Login Date
     - Login Time
     - Logout Time
     - Working Hours

## Security Features

- **Prevents multiple logins** for the same employee
- **Prevents logout without login**
- **Server-side validation** via Google Apps Script
- **Input sanitization** and validation
- **Error handling** for network issues

## Technical Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Build Tool**: Vite
- **Backend**: Google Apps Script
- **Database**: Google Sheets
- **Icons**: Lucide React
- **Styling**: Tailwind CSS with custom design system

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.