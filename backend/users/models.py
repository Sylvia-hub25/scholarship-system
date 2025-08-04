from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone

class User(AbstractUser):
    USER_TYPE_CHOICES = [
        ('applicant', 'Applicant'),
        ('admin', 'Admin'),
        ('sponsor', 'Sponsor'),
    ]
    
    user_type = models.CharField(max_length=20, choices=USER_TYPE_CHOICES, default='applicant')
    phone = models.CharField(max_length=20, blank=True, null=True)
    date_of_birth = models.DateField(blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    state = models.CharField(max_length=100, blank=True, null=True)
    country = models.CharField(max_length=100, blank=True, null=True)
    
    # Sponsor-specific fields
    organization_name = models.CharField(max_length=200, blank=True, null=True)
    contact_person = models.CharField(max_length=100, blank=True, null=True)
    
    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"

class ApplicantProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='applicant_profile')
    institution_name = models.CharField(max_length=200)
    degree_program = models.CharField(max_length=200)
    current_year = models.CharField(max_length=50)
    gpa = models.DecimalField(max_digits=3, decimal_places=2, blank=True, null=True)
    expected_graduation = models.DateField()
    academic_achievements = models.TextField(blank=True, null=True)
    extracurricular_activities = models.TextField(blank=True, null=True)
    financial_need_description = models.TextField()
    amount_requested = models.DecimalField(max_digits=15, decimal_places=0)  # UGX is whole number currency
    sponsor_preference = models.CharField(max_length=100, blank=True, null=True)
    career_goals = models.TextField()
    why_sponsorship = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.first_name} {self.user.last_name} - {self.institution_name}"

class Application(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('under_review', 'Under Review'),
    ]
    
    applicant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='applications')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    amount_requested = models.DecimalField(max_digits=15, decimal_places=0)  # UGX is whole number currency
    notes = models.TextField(blank=True, null=True)
    application_date = models.DateTimeField(auto_now_add=True)
    review_date = models.DateTimeField(blank=True, null=True)
    reviewed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='reviewed_applications')
    
    # Additional application details
    institution_name = models.CharField(max_length=200, blank=True, null=True)
    degree_program = models.CharField(max_length=200, blank=True, null=True)
    current_year = models.CharField(max_length=50, blank=True, null=True)
    gpa = models.DecimalField(max_digits=3, decimal_places=2, blank=True, null=True)
    expected_graduation = models.DateField(blank=True, null=True)
    academic_achievements = models.TextField(blank=True, null=True)
    extracurricular_activities = models.TextField(blank=True, null=True)
    financial_need_description = models.TextField(blank=True, null=True)
    sponsor_preference = models.CharField(max_length=100, blank=True, null=True)
    career_goals = models.TextField(blank=True, null=True)
    why_sponsorship = models.TextField(blank=True, null=True)
    
    def __str__(self):
        return f"{self.applicant.first_name} {self.applicant.last_name} - {self.institution_name} - {self.status}"
    
    class Meta:
        ordering = ['-application_date']


class ContactMessage(models.Model):
    """Model for storing contact form messages"""
    CONTACT_TYPES = [
        ('general', 'General Inquiry'),
        ('application', 'Application Support'),
        ('technical', 'Technical Support'),
        ('sponsorship', 'Sponsorship Information'),
        ('feedback', 'Feedback'),
        ('other', 'Other'),
    ]
    
    name = models.CharField(max_length=100)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    contact_type = models.CharField(max_length=20, choices=CONTACT_TYPES, default='general')
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Contact Message'
        verbose_name_plural = 'Contact Messages'
    
    def __str__(self):
        return f"{self.name} - {self.subject} ({self.created_at.strftime('%Y-%m-%d')})" 