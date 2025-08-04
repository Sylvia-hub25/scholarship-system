from django.urls import path
from . import views

urlpatterns = [
    # Test endpoint
    path('test/', views.TestView.as_view(), name='test'),
    
    # Authentication
    path('register/', views.UserRegistrationView.as_view(), name='user_register'),
    path('login/', views.UserLoginView.as_view(), name='user_login'),
    path('admin/login/', views.AdminLoginView.as_view(), name='admin_login'),
    path('logout/', views.UserLogoutView.as_view(), name='user_logout'),
    
    # User profile
    path('profile/', views.UserProfileView.as_view(), name='user_profile'),
    path('profile/update/', views.UserProfileView.as_view(), name='user_profile_update'),
    
    # Applicant profile
    path('applicant-profile/', views.ApplicantProfileView.as_view(), name='applicant_profile'),
    path('applicant-profile/create/', views.ApplicantProfileCreateView.as_view(), name='applicant_profile_create'),
    
    # Applications
    path('applications/', views.ApplicationListView.as_view(), name='application_list'),
    path('applications/create/', views.ApplicationCreateView.as_view(), name='application_create'),
    path('applications/<int:pk>/', views.ApplicationDetailView.as_view(), name='application_detail'),
    
    # Admin endpoints
    path('admin/dashboard/', views.AdminDashboardView.as_view(), name='admin_dashboard'),
    path('admin/applications/', views.AdminApplicationListView.as_view(), name='admin_applications'),
    path('admin/applications/<int:pk>/', views.AdminApplicationDetailView.as_view(), name='admin_application_detail'),
    path('admin/applications/<int:pk>/status/', views.AdminApplicationStatusUpdateView.as_view(), name='admin_application_status'),
    path('admin/users/', views.AdminUserListView.as_view(), name='admin_users'),
    
    # Contact form
    path('contact/', views.ContactMessageView.as_view(), name='contact_message'),
] 