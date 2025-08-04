from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from users.models import Application
from users.serializers import ApplicationSerializer, ApplicationCreateSerializer

class ApplicationListView(generics.ListAPIView):
    """List all applications"""
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.user_type == 'admin':
            return Application.objects.all().select_related('applicant')
        return Application.objects.filter(applicant=self.request.user).select_related('applicant')

class ApplicationDetailView(generics.RetrieveAPIView):
    """Retrieve application details"""
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.user_type == 'admin':
            return Application.objects.all().select_related('applicant')
        return Application.objects.filter(applicant=self.request.user).select_related('applicant')

class ApplicationCreateView(generics.CreateAPIView):
    """Create new application"""
    serializer_class = ApplicationCreateSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user) 