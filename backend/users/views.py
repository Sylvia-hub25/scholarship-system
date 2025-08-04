from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import authenticate, login, logout
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.db import models
from .models import User, ApplicantProfile, Application, ContactMessage
from .serializers import (
    UserSerializer, UserRegistrationSerializer, UserLoginSerializer,
    ApplicantProfileSerializer, ApplicationSerializer, ApplicationCreateSerializer,
    ContactMessageSerializer
)

class TestView(APIView):
    """Test endpoint to verify API is working"""
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        # Get some basic stats
        total_users = User.objects.count()
        total_applications = Application.objects.count()
        total_profiles = ApplicantProfile.objects.count()
        
        # Check admin user
        admin_users = User.objects.filter(user_type='admin')
        admin_info = []
        for admin in admin_users:
            admin_info.append({
                'id': admin.id,
                'username': admin.username,
                'email': admin.email,
                'user_type': admin.user_type,
                'is_active': admin.is_active
            })
        
        # Get recent applications
        recent_applications = Application.objects.all().order_by('-application_date')[:5]
        applications_data = []
        for app in recent_applications:
            # Get proper applicant name
            if app.applicant:
                first_name = app.applicant.first_name.strip() if app.applicant.first_name else ''
                last_name = app.applicant.last_name.strip() if app.applicant.last_name else ''
                
                if first_name and last_name:
                    applicant_name = f"{first_name} {last_name}"
                elif first_name:
                    applicant_name = first_name
                elif last_name:
                    applicant_name = last_name
                else:
                    applicant_name = f"{app.applicant.username} (No Name)"
            else:
                applicant_name = "No Applicant"
            
            applications_data.append({
                'id': app.id,
                'applicant': applicant_name,
                'institution': app.institution_name,
                'status': app.status,
                'date': app.application_date.strftime('%Y-%m-%d %H:%M:%S') if app.application_date else None
            })
        
        return Response({
            'message': 'API is working!', 
            'user_authenticated': request.user.is_authenticated,
            'stats': {
                'total_users': total_users,
                'total_applications': total_applications,
                'total_profiles': total_profiles
            },
            'admin_users': admin_info,
            'current_user': {
                'authenticated': request.user.is_authenticated,
                'username': request.user.username if request.user.is_authenticated else None,
                'user_type': getattr(request.user, 'user_type', None) if request.user.is_authenticated else None
            },
            'recent_applications': applications_data
        })
    
    def post(self, request):
        return Response({'message': 'POST request received!', 'data': request.data})

@method_decorator(csrf_exempt, name='dispatch')
class UserRegistrationView(generics.CreateAPIView):
    """User registration endpoint"""
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        try:
            print("=== Registration Debug ===")
            print(f"Request data: {request.data}")
            
            serializer = self.get_serializer(data=request.data)
            if serializer.is_valid():
                user = serializer.save()
                print(f"User created successfully: {user.username} (ID: {user.id})")
                
                # Log the user in after registration
                login(request, user)
                
                return Response({
                    'user': UserSerializer(user).data,
                    'message': 'Registration successful'
                }, status=status.HTTP_201_CREATED)
            else:
                print(f"Validation errors: {serializer.errors}")
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            print(f"Registration error: {e}")
            return Response({
                'error': 'Registration failed. Please try again.'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class UserLoginView(APIView):
    """User login endpoint"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        print("=== Login Debug ===")
        print(f"Login attempt with data: {request.data}")
        
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            login(request, user)
            
            print(f"Login successful for user: {user.username} (ID: {user.id})")
            print(f"User type: {user.user_type}")
            print(f"Session ID: {request.session.session_key}")
            
            return Response({
                'user': UserSerializer(user).data,
                'message': 'Login successful'
            })
        else:
            print(f"Login failed with errors: {serializer.errors}")
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserLogoutView(APIView):
    """User logout endpoint"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        logout(request)
        return Response({'message': 'Logout successful'})

class UserProfileView(generics.RetrieveUpdateAPIView):
    """Get and update user profile"""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user

class ApplicantProfileView(generics.RetrieveUpdateAPIView):
    """Get and update applicant profile"""
    serializer_class = ApplicantProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        try:
            return self.request.user.applicant_profile
        except ApplicantProfile.DoesNotExist:
            return None
    
    def perform_update(self, serializer):
        serializer.save(user=self.request.user)

class ApplicantProfileCreateView(generics.CreateAPIView):
    """Create applicant profile"""
    serializer_class = ApplicantProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class ApplicationListView(generics.ListAPIView):
    """List applications for the current user"""
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.AllowAny]  # Temporarily allow any for testing
    
    def get_queryset(self):
        print("=== APPLICATION LIST VIEW DEBUG ===")
        print(f"Request user: {self.request.user}")
        print(f"User authenticated: {self.request.user.is_authenticated}")
        print(f"User type: {getattr(self.request.user, 'user_type', 'No user_type')}")
        
        if self.request.user.is_authenticated:
            print(f"Fetching applications for authenticated user: {self.request.user.username} (ID: {self.request.user.id})")
            user_apps = Application.objects.filter(applicant=self.request.user)
            print(f"Found {user_apps.count()} applications for user {self.request.user.username}")
            return user_apps
        else:
            # For testing, return all applications
            print("Fetching all applications for unauthenticated request")
            all_apps = Application.objects.all()
            print(f"Found {all_apps.count()} total applications")
            return all_apps

@method_decorator(csrf_exempt, name='dispatch')
class ApplicationCreateView(generics.CreateAPIView):
    """Create new application with complete form data"""
    serializer_class = ApplicationCreateSerializer
    permission_classes = [permissions.AllowAny]  # Temporarily allow any for testing
    
    def perform_create(self, serializer):
        print("=== Application Creation Debug ===")
        print(f"Request user: {self.request.user}")
        print(f"User authenticated: {self.request.user.is_authenticated}")
        
        # Always ensure we have a valid user
        if not self.request.user.is_authenticated:
            # For unauthenticated requests (like from test page), use the most recent applicant user
            try:
                user = User.objects.filter(user_type='applicant').order_by('-id').first()
                if not user:
                    # Create a test user if no applicants exist
                    user = User.objects.create_user(
                        username='testuser',
                        email='test@example.com',
                        password='testpass123',
                        first_name='Test',
                        last_name='User',
                        user_type='applicant'
                    )
                    print(f"Created new test user: {user.username} (ID: {user.id})")
                else:
                    print(f"Using most recent applicant user: {user.username} (ID: {user.id})")
            except Exception as e:
                print(f"Error with user creation/retrieval: {e}")
                # Create a fallback user
                user = User.objects.create_user(
                    username=f'fallback_user_{User.objects.count() + 1}',
                    email=f'fallback{User.objects.count() + 1}@example.com',
                    password='fallback123',
                    first_name='Fallback',
                    last_name='User',
                    user_type='applicant'
                )
                print(f"Created fallback user: {user.username} (ID: {user.id})")
        else:
            user = self.request.user
            print(f"Using authenticated user: {user.username} (ID: {user.id})")
        
        # Ensure user is valid
        if user and hasattr(user, 'id'):
            # Set the applicant to the user
            application = serializer.save(applicant=user)
            print(f"Application created successfully with ID: {application.id}")
            print(f"Application applicant: {application.applicant.first_name} {application.applicant.last_name} (ID: {application.applicant.id})")
            
            # Also create/update applicant profile with the same data
            profile_data = {
                'institution_name': application.institution_name,
                'degree_program': application.degree_program,
                'current_year': application.current_year,
                'gpa': application.gpa,
                'expected_graduation': application.expected_graduation,
                'academic_achievements': application.academic_achievements,
                'extracurricular_activities': application.extracurricular_activities,
                'financial_need_description': application.financial_need_description,
                'amount_requested': application.amount_requested,
                'sponsor_preference': application.sponsor_preference,
                'career_goals': application.career_goals,
                'why_sponsorship': application.why_sponsorship,
            }
            
            # Create or update applicant profile
            profile, created = ApplicantProfile.objects.update_or_create(
                user=user,
                defaults=profile_data
            )
            print(f"Applicant profile {'created' if created else 'updated'} for user: {user.username}")
            
            # Print total applications count
            total_apps = Application.objects.count()
            print(f"Total applications in database: {total_apps}")
            
            # Allow multiple applications per user - no automatic deletion
            # self._cleanup_old_applications(user, keep_count=1)  # Commented out to allow multiple applications
            
        else:
            print("ERROR: No valid user available for application creation")
            raise Exception("No valid user available for application creation")

    def _cleanup_old_applications(self, user, keep_count=1):
        """Automatically delete old applications, keeping only the most recent ones"""
        try:
            # Get all applications for this user, ordered by application date (newest first)
            applications = Application.objects.filter(
                applicant=user
            ).order_by('-application_date')
            
            app_count = applications.count()
            
            if app_count <= keep_count:
                print(f"User has {app_count} applications, no cleanup needed")
                return
            
            # Keep the most recent applications
            applications_to_keep = applications[:keep_count]
            applications_to_delete = applications[keep_count:]
            
            delete_count = applications_to_delete.count()
            
            print(f"Auto-cleanup for user {user.username}:")
            print(f"  Total applications: {app_count}")
            print(f"  Keeping: {keep_count} (most recent)")
            print(f"  Deleting: {delete_count} (oldest)")
            
            # Delete the older applications by getting their IDs first
            applications_to_delete_ids = list(applications_to_delete.values_list('id', flat=True))
            deleted_count = Application.objects.filter(id__in=applications_to_delete_ids).delete()[0]
            print(f"  ✓ Deleted {deleted_count} old applications")
            
        except Exception as e:
            print(f"Error during auto-cleanup: {e}")
            # Don't raise the exception - cleanup failure shouldn't prevent application creation

class ApplicationDetailView(generics.RetrieveAPIView):
    """Get application details"""
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Application.objects.filter(applicant=self.request.user)

# Admin views
class AdminDashboardView(APIView):
    """Admin dashboard statistics"""
    permission_classes = [permissions.AllowAny]  # Temporarily allow any for testing
    
    def get(self, request):
        print("=== Admin Dashboard Debug ===")
        print(f"User authenticated: {request.user.is_authenticated}")
        print(f"User: {request.user}")
        print(f"User type: {getattr(request.user, 'user_type', 'No user_type')}")
        
        # Temporarily allow access for testing
        # if not request.user.is_authenticated:
        #     return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)
        
        # if request.user.user_type != 'admin':
        #     return Response({'error': 'Admin access required'}, status=status.HTTP_403_FORBIDDEN)
        
        # Application statistics
        total_applications = Application.objects.count()
        pending_applications = Application.objects.filter(status='pending').count()
        approved_applications = Application.objects.filter(status='approved').count()
        rejected_applications = Application.objects.filter(status='rejected').count()
        
        # User statistics
        total_users = User.objects.filter(user_type='applicant').count()
        new_users_this_month = User.objects.filter(
            user_type='applicant',
            date_joined__month=timezone.now().month
        ).count()
        
        # Financial statistics
        total_amount_requested = Application.objects.aggregate(
            total=models.Sum('amount_requested')
        )['total'] or 0
        
        approved_amount = Application.objects.filter(status='approved').aggregate(
            total=models.Sum('amount_requested')
        )['total'] or 0
        
        # Recent activity
        recent_applications = Application.objects.select_related('applicant').order_by('-application_date')[:5]
        recent_users = User.objects.filter(user_type='applicant').order_by('-date_joined')[:5]
        
        return Response({
            'total_applications': total_applications,
            'pending_applications': pending_applications,
            'approved_applications': approved_applications,
            'rejected_applications': rejected_applications,
            'total_users': total_users,
            'new_users_this_month': new_users_this_month,
            'total_amount_requested': total_amount_requested,
            'approved_amount': approved_amount,
            'recent_applications': ApplicationSerializer(recent_applications, many=True).data,
            'recent_users': UserSerializer(recent_users, many=True).data,
        })

class AdminApplicationListView(generics.ListAPIView):
    """List all applications for admin with filtering and search"""
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.AllowAny]  # Temporarily allow any for testing
    
    def get_queryset(self):
        # Temporarily allow access for testing
        # if self.request.user.user_type != 'admin':
        #     return Application.objects.none()
        
        queryset = Application.objects.all().select_related('applicant')
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Search by applicant name or email
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                models.Q(applicant__first_name__icontains=search) |
                models.Q(applicant__last_name__icontains=search) |
                models.Q(applicant__email__icontains=search) |
                models.Q(institution_name__icontains=search) |
                models.Q(degree_program__icontains=search)
            )
        
        # Filter by date range
        date_from = self.request.query_params.get('date_from', None)
        date_to = self.request.query_params.get('date_to', None)
        
        if date_from:
            queryset = queryset.filter(application_date__gte=date_from)
        if date_to:
            queryset = queryset.filter(application_date__lte=date_to)
        
        # Sort by different fields
        sort_by = self.request.query_params.get('sort_by', '-application_date')
        if sort_by in ['application_date', '-application_date', 'amount_requested', '-amount_requested', 'status']:
            queryset = queryset.order_by(sort_by)
        
        return queryset

class AdminApplicationStatusUpdateView(generics.UpdateAPIView):
    """Update application status by admin"""
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.AllowAny]  # Temporarily allow any for testing
    
    def get_queryset(self):
        # Temporarily allow access for testing
        # if self.request.user.user_type != 'admin':
        #     return Application.objects.none()
        return Application.objects.all()
    
    def perform_update(self, serializer):
        serializer.save(reviewed_by=self.request.user, review_date=timezone.now())

class AdminUserListView(generics.ListAPIView):
    """List all users for admin management"""
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]  # Temporarily allow any for testing
    
    def get_queryset(self):
        # Temporarily allow access for testing
        # if self.request.user.user_type != 'admin':
        #     return User.objects.none()
        
        queryset = User.objects.all()
        
        # Filter by user type
        user_type = self.request.query_params.get('user_type', None)
        if user_type:
            queryset = queryset.filter(user_type=user_type)
        
        # Search by name or email
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                models.Q(first_name__icontains=search) |
                models.Q(last_name__icontains=search) |
                models.Q(email__icontains=search) |
                models.Q(username__icontains=search)
            )
        
        # Filter by registration date
        date_from = self.request.query_params.get('date_from', None)
        date_to = self.request.query_params.get('date_to', None)
        
        if date_from:
            queryset = queryset.filter(date_joined__gte=date_from)
        if date_to:
            queryset = queryset.filter(date_joined__lte=date_to)
        
        # Sort by different fields
        sort_by = self.request.query_params.get('sort_by', '-date_joined')
        if sort_by in ['date_joined', '-date_joined', 'first_name', 'last_name', 'email']:
            queryset = queryset.order_by(sort_by)
        
        return queryset

class AdminApplicationDetailView(generics.RetrieveAPIView):
    """Get detailed application information for admin"""
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.AllowAny]  # Temporarily allow any for testing
    
    def get_queryset(self):
        # Temporarily allow access for testing
        # if self.request.user.user_type != 'admin':
        #     return Application.objects.none()
        return Application.objects.all().select_related('applicant') 

@method_decorator(csrf_exempt, name='dispatch')
class AdminLoginView(APIView):
    """Admin-specific login endpoint with enhanced validation"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        print("=== Admin Login Debug ===")
        print(f"Admin login attempt with data: {request.data}")
        
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            
            # Check if user is admin
            if user.user_type != 'admin':
                print(f"Login failed: User {user.username} is not an admin (user_type: {user.user_type})")
                return Response({
                    'error': 'Access denied. Admin privileges required.',
                    'detail': 'Only users with admin privileges can access this endpoint.'
                }, status=status.HTTP_403_FORBIDDEN)
            
            # Check if user is active
            if not user.is_active:
                print(f"Login failed: Admin user {user.username} is inactive")
                return Response({
                    'error': 'Account disabled.',
                    'detail': 'Your admin account has been disabled. Please contact the system administrator.'
                }, status=status.HTTP_403_FORBIDDEN)
            
            # Login the user
            login(request, user)
            
            print(f"Admin login successful for user: {user.username} (ID: {user.id})")
            print(f"User type: {user.user_type}")
            print(f"Session ID: {request.session.session_key}")
            
            return Response({
                'user': UserSerializer(user).data,
                'message': 'Admin login successful',
                'is_admin': True
            })
        else:
            print(f"Admin login failed with errors: {serializer.errors}")
            return Response({
                'error': 'Invalid credentials',
                'detail': 'Please check your email and password.',
                'errors': serializer.errors
                         }, status=status.HTTP_400_BAD_REQUEST)


@method_decorator(csrf_exempt, name='dispatch')
class ContactMessageView(generics.CreateAPIView):
    """Handle contact form submissions"""
    serializer_class = ContactMessageSerializer
    permission_classes = [permissions.AllowAny]
    
    def perform_create(self, serializer):
        # Get client IP address
        x_forwarded_for = self.request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = self.request.META.get('REMOTE_ADDR')
        
        # Save the contact message with IP address
        contact_message = serializer.save(ip_address=ip)
        
        print(f"=== CONTACT MESSAGE RECEIVED ===")
        print(f"From: {contact_message.name} ({contact_message.email})")
        print(f"Subject: {contact_message.subject}")
        print(f"Type: {contact_message.contact_type}")
        print(f"IP Address: {contact_message.ip_address}")
        print(f"Message: {contact_message.message[:100]}...")
        
        # In a real implementation, you would send an email notification here
        # For now, we'll just log it
        
        return contact_message 