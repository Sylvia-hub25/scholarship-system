# Admin System Setup and Usage Guide

## Overview
The sponsorship application system includes a comprehensive admin dashboard that allows administrators to view, manage, and process all submitted applications. This guide explains how to set up and use the admin system.

## Features

### Admin Dashboard Features
- **Overview Dashboard**: Real-time statistics and recent activity
- **Application Management**: View, filter, search, and update application statuses
- **User Management**: View and manage all registered users
- **Advanced Filtering**: Filter by status, date range, search terms
- **Status Updates**: Approve, reject, or mark applications for review
- **Detailed Views**: Comprehensive application and user detail modals

### Admin Capabilities
- View all submitted applications
- Update application status (Pending → Under Review → Approved/Rejected)
- View detailed applicant information
- Search and filter applications
- View user registration data
- Access comprehensive statistics

## Setup Instructions

### 1. Create Admin User

First, create an admin user in the database using the Django management command:

```bash
# Navigate to the backend directory
cd backend

# Create admin user with default credentials
python manage.py create_admin

# Or create with custom credentials
python manage.py create_admin --username admin --email admin@example.com --password admin123 --first-name "System" --last-name "Administrator"
```

**Default Admin Credentials:**
- Username: `admin`
- Email: `admin@sponsorship.com`
- Password: `admin123`
- Name: System Administrator

### 2. Start the Backend Server

```bash
# In the backend directory
python manage.py runserver
```

### 3. Start the Frontend Server

```bash
# In the root directory
yarn dev
```

### 4. Access Admin Dashboard

1. Go to `http://localhost:3001/admin/login`
2. Login with admin credentials
3. You'll be redirected to the admin dashboard

## Admin Dashboard Usage

### Overview Tab
The overview tab provides:
- **Statistics Cards**: Total applications, pending, approved, rejected, users, and total amount requested
- **Recent Applications**: Latest 5 applications with key details
- **Recent Users**: Latest 5 registered users

### Applications Tab
Manage all sponsorship applications:

#### Filtering Options
- **Status Filter**: All, Pending, Approved, Rejected, Under Review
- **Search**: Search by applicant name, email, institution, or program
- **Date Range**: Filter by application date
- **Sorting**: Sort by date, amount, or status

#### Application Actions
1. **View Details**: Click "View Details" to see full application information
2. **Update Status**: Change application status in the detail modal
3. **Review Information**: Access all application data including:
   - Personal information
   - Academic details
   - Financial need description
   - Career goals
   - Extracurricular activities

### Users Tab
View and manage all registered users:
- **User List**: All registered users with key information
- **Search**: Search by name, email, or username
- **Date Filtering**: Filter by registration date
- **User Details**: View complete user profile information

## Application Status Workflow

### Status Types
1. **Pending**: Newly submitted applications awaiting review
2. **Under Review**: Applications currently being evaluated
3. **Approved**: Applications that have been approved for sponsorship
4. **Rejected**: Applications that have been denied

### Status Update Process
1. Navigate to Applications tab
2. Click "View Details" on any application
3. Select new status from dropdown
4. Click "Update Status" to save changes
5. System automatically records review date and reviewer

## Database Tables

### Key Tables for Admin Operations

#### `users_user`
- Contains all user registration and login information
- Fields: username, email, password, first_name, last_name, user_type, date_joined, last_login

#### `users_application`
- Contains all sponsorship application data
- Fields: applicant, institution_name, degree_program, amount_requested, status, application_date, review_date, reviewed_by

#### `users_applicantprofile`
- Extended profile information for applicants
- Fields: user, phone_number, academic_background, financial_need, goals_and_aspirations

#### `django_session`
- Tracks user login sessions
- Fields: session_key, session_data, expire_date

## API Endpoints

### Admin API Endpoints
- `GET /api/admin/dashboard/` - Dashboard statistics
- `GET /api/admin/applications/` - List all applications (with filtering)
- `GET /api/admin/applications/{id}/` - Get application details
- `PUT /api/admin/applications/{id}/status/` - Update application status
- `GET /api/admin/users/` - List all users (with filtering)

### Query Parameters for Filtering
- `status`: Filter by application status
- `search`: Search in names, emails, institutions
- `date_from`: Filter from date
- `date_to`: Filter to date
- `sort_by`: Sort by field (e.g., -application_date, amount_requested)

## Security Features

### Authentication
- Admin login required for all admin operations
- Session-based authentication
- User type validation (only users with `user_type='admin'` can access)

### Authorization
- Admin-only endpoints protected by permission classes
- User type checking in all admin views
- CSRF protection enabled

## Troubleshooting

### Common Issues

#### Admin Login Fails
- Ensure admin user exists in database
- Check user_type is set to 'admin'
- Verify credentials are correct

#### Applications Not Visible
- Check if applications exist in database
- Verify admin user has proper permissions
- Check API endpoint responses

#### Status Updates Not Working
- Ensure backend server is running
- Check network connectivity
- Verify API endpoint is accessible

### Debug Commands

```bash
# Check if admin user exists
python manage.py shell
>>> from users.models import User
>>> User.objects.filter(user_type='admin').count()

# Check application count
>>> from users.models import Application
>>> Application.objects.count()

# Check user count
>>> User.objects.filter(user_type='applicant').count()
```

## Best Practices

### Admin Workflow
1. **Regular Reviews**: Check pending applications daily
2. **Status Updates**: Update status promptly after review
3. **Documentation**: Add notes for important decisions
4. **Communication**: Notify applicants of status changes

### Data Management
1. **Backup**: Regular database backups
2. **Monitoring**: Monitor application volume and trends
3. **Reporting**: Use dashboard statistics for reporting
4. **Security**: Regular password updates for admin accounts

## Customization

### Adding New Status Types
1. Update the Application model in `backend/users/models.py`
2. Add new status choices
3. Update frontend status badges in `src/App.css`
4. Update admin dashboard filters

### Adding New Admin Features
1. Create new API endpoints in `backend/users/views.py`
2. Add URL patterns in `backend/users/urls.py`
3. Update frontend components in `src/pages/AdminDashboard.jsx`
4. Add corresponding API methods in `src/services/api.js`

## Support

For technical support or questions about the admin system:
1. Check the troubleshooting section above
2. Review the API documentation
3. Check server logs for error messages
4. Verify database connectivity and permissions

---

**Note**: This admin system is designed to reflect real-world needs for managing sponsorship applications. It provides comprehensive functionality for reviewing, approving, and managing applications while maintaining security and data integrity. 