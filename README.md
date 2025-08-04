# Sponsorship Application System

A modern React-based sponsorship application system that connects students with sponsors and donors. Built with React JS, Vite, and designed to work with MySQL database.

## Features

### For Applicants
- **User Registration & Login**: Secure authentication system
- **Personal Profile Management**: Complete personal and contact information
- **Academic Details Submission**: Institution, program, GPA, achievements
- **Application Dashboard**: Track application status and history
- **Multi-step Application Form**: Easy-to-follow application process
- **Document Upload**: Support for academic documents and certificates

### For Administrators
- **Admin Dashboard**: Comprehensive overview of all applications
- **Applicant Management**: View detailed personal and academic information
- **Application Review**: Approve, reject, or modify application status
- **Filtering & Search**: Find specific applicants or applications
- **Statistics Overview**: Real-time metrics and insights

### System Features
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern UI/UX**: Clean, professional interface with smooth animations
- **Form Validation**: Comprehensive input validation and error handling
- **Status Tracking**: Real-time application status updates
- **Secure Authentication**: Protected routes and user sessions

## Technology Stack

- **Frontend**: React 18 with Vite 6.3
- **Routing**: React Router DOM
- **Styling**: Custom CSS with modern design principles
- **State Management**: React Hooks (useState, useEffect)
- **Database**: MySQL (backend integration ready)
- **Build Tool**: Vite for fast development and optimized builds

## Project Structure

```
sponsorship-system/
├── src/
│   ├── components/
│   │   └── Navbar.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ApplicationForm.jsx
│   │   ├── AdminLogin.jsx
│   │   └── AdminDashboard.jsx
│   ├── App.jsx
│   ├── main.jsx
│   ├── index.css
│   └── App.css
├── public/
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sponsorship-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Usage

### For Applicants

1. **Register**: Create a new account with personal details
2. **Login**: Access your dashboard
3. **Complete Profile**: Fill in all required personal information
4. **Submit Application**: Use the multi-step form to submit academic details
5. **Track Progress**: Monitor application status in your dashboard

### For Administrators

1. **Admin Login**: Use admin credentials to access the admin panel
2. **Review Applications**: View all submitted applications
3. **Filter & Search**: Use filters to find specific applications
4. **Update Status**: Approve, reject, or modify application status
5. **View Details**: Access complete applicant information

### Demo Credentials

**Admin Login:**
- Email: `admin@sponsorship.com`
- Password: `admin123`

## Database Schema

The system is designed to work with the following MySQL tables:

### Applicants Table
- Personal information (name, email, phone, address)
- Registration details
- Account credentials

### Academic Details Table
- Institution information
- Academic achievements
- Financial need description
- Application details

### Applications Table
- Application status tracking
- Sponsor assignments
- Review notes and decisions

### Admins Table
- Administrator accounts
- Access control

## Customization

### Styling
- Modify `src/index.css` for global styles
- Update `src/App.css` for component-specific styles
- Customize color scheme in CSS variables

### Components
- Add new pages in `src/pages/`
- Create reusable components in `src/components/`
- Update routing in `src/App.jsx`

### Features
- Extend application forms with additional fields
- Add new admin features in `AdminDashboard.jsx`
- Implement additional user dashboard features

## API Integration

The frontend is prepared for backend integration. Replace the mock API calls with actual endpoints:

```javascript
// Example API call
const response = await fetch('/api/applicants/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(formData)
})
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.

---

**Note**: This is a frontend-only implementation. Backend integration with MySQL database is required for full functionality. "# scholarship-system" 
