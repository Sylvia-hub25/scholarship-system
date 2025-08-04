# Django Sponsorship System Backend

A Django REST Framework backend for the sponsorship application system.

## Features

- **User Authentication**: JWT-based authentication for users and admins
- **User Management**: Registration, login, profile management
- **Application System**: Create, view, and manage sponsorship applications
- **Admin Panel**: Complete admin interface for managing applications
- **RESTful API**: Full REST API for frontend integration
- **MySQL Database**: Robust database storage

## Technology Stack

- **Django 4.2.7**: Web framework
- **Django REST Framework 3.14.0**: API framework
- **MySQL**: Database
- **JWT Authentication**: Secure token-based authentication
- **CORS Support**: Cross-origin resource sharing for frontend

## Project Structure

```
backend/
├── sponsorship_system/     # Django project settings
├── users/                  # User management app
│   ├── models.py          # User, ApplicantProfile, Application models
│   ├── views.py           # API views
│   ├── serializers.py     # Data serialization
│   ├── urls.py            # URL routing
│   └── admin.py           # Admin interface
├── applications/           # Applications app
│   ├── views.py           # Application views
│   └── urls.py            # Application URLs
├── manage.py              # Django management script
├── requirements.txt       # Python dependencies
└── setup.py              # Setup script
```

## Installation

### Prerequisites

1. **Python 3.8+**
2. **MySQL Server**
3. **Virtual Environment** (recommended)

### Setup Instructions

1. **Clone and navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Setup MySQL Database**
   ```sql
   CREATE DATABASE sponsorship_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

5. **Configure database settings** (if needed)
   Edit `sponsorship_system/settings.py` to match your MySQL configuration

6. **Run setup script**
   ```bash
   python setup.py
   ```

7. **Start the server**
   ```bash
   python manage.py runserver
   ```

## API Endpoints

### Authentication
- `POST /api/register/` - User registration
- `POST /api/login/` - User login

### User Management
- `GET /api/profile/` - Get user profile
- `PUT /api/profile/update/` - Update user profile
- `GET /api/applicant-profile/` - Get applicant profile
- `POST /api/applicant-profile/` - Create applicant profile
- `PUT /api/applicant-profile/` - Update applicant profile

### Applications
- `GET /api/applications/` - List applications
- `POST /api/applications/` - Create application
- `GET /api/applications/<id>/` - Get application details
- `PUT /api/applications/<id>/` - Update application

### Admin
- `GET /api/admin/dashboard/` - Admin dashboard stats
- `GET /api/admin/applications/` - All applications
- `PUT /api/admin/applications/<id>/status/` - Update application status

## Database Models

### User
- Custom user model with user types (applicant, admin, sponsor)
- Personal information (name, email, phone, address)
- Organization details for sponsors

### ApplicantProfile
- Academic information (institution, program, GPA)
- Financial need description
- Career goals and achievements

### Application
- Application status tracking
- Amount requested
- Review notes and dates

## Admin Interface

Access the Django admin panel at `http://localhost:8000/admin/`

Features:
- User management
- Application review
- Status updates
- Data export

## Frontend Integration

Update your React frontend API calls to point to the Django backend:

```javascript
// Example API call
const response = await fetch('http://localhost:8000/api/login/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(credentials)
});
```

## Environment Variables

Create a `.env` file for production settings:

```env
SECRET_KEY=your-secret-key
DEBUG=False
DATABASE_URL=mysql://user:password@localhost/sponsorship_system
ALLOWED_HOSTS=yourdomain.com
```

## Development

### Running Tests
```bash
python manage.py test
```

### Creating Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### Creating Superuser
```bash
python manage.py createsuperuser
```

## Production Deployment

1. Set `DEBUG = False` in settings
2. Configure production database
3. Set up static file serving
4. Configure CORS for production domain
5. Use environment variables for sensitive data

## Support

For issues and questions, please refer to the main project documentation or create an issue in the repository. 