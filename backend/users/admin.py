from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils import timezone
from .models import User, ApplicantProfile, Application

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'get_full_name', 'email', 'user_type', 'is_active')
    list_filter = ('user_type', 'is_active', 'is_staff')
    search_fields = ('username', 'email', 'first_name', 'last_name')
    ordering = ('username',)
    
    def get_full_name(self, obj):
        """Get a proper display name for the user"""
        first_name = obj.first_name.strip() if obj.first_name else ''
        last_name = obj.last_name.strip() if obj.last_name else ''
        
        if first_name and last_name:
            return f"{first_name} {last_name}"
        elif first_name:
            return first_name
        elif last_name:
            return last_name
        else:
            return f"{obj.username} (No Name)"
    get_full_name.short_description = 'Full Name'
    get_full_name.admin_order_field = 'first_name'
    
    fieldsets = UserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('user_type', 'phone', 'date_of_birth', 'address', 'city', 'state', 'country', 'organization_name', 'contact_person')}),
    )
    
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Additional Info', {'fields': ('user_type', 'phone', 'date_of_birth', 'address', 'city', 'state', 'country', 'organization_name', 'contact_person')}),
    )

@admin.register(ApplicantProfile)
class ApplicantProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'institution_name', 'degree_program', 'current_year', 'gpa', 'amount_requested')
    list_filter = ('current_year', 'sponsor_preference')
    search_fields = ('user__first_name', 'user__last_name', 'user__email', 'institution_name')
    ordering = ('-created_at',)

@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ('id', 'get_applicant_name', 'institution_name', 'degree_program', 'amount_requested', 'status', 'application_date')
    list_filter = ('status', 'application_date', 'review_date', 'institution_name')
    search_fields = ('applicant__first_name', 'applicant__last_name', 'applicant__email', 'applicant__username', 'institution_name', 'degree_program')
    ordering = ('-application_date',)
    readonly_fields = ('application_date',)
    list_per_page = 50  # Show more items per page
    
    def get_applicant_name(self, obj):
        """Get a proper display name for the applicant"""
        if obj.applicant:
            first_name = obj.applicant.first_name.strip() if obj.applicant.first_name else ''
            last_name = obj.applicant.last_name.strip() if obj.applicant.last_name else ''
            
            if first_name and last_name:
                return f"{first_name} {last_name}"
            elif first_name:
                return first_name
            elif last_name:
                return last_name
            else:
                return f"{obj.applicant.username} (No Name)"
        return "No Applicant"
    get_applicant_name.short_description = 'Applicant'
    get_applicant_name.admin_order_field = 'applicant__first_name'
    
    fieldsets = (
        ('Applicant Information', {
            'fields': ('applicant', 'application_date')
        }),
        ('Academic Information', {
            'fields': ('institution_name', 'degree_program', 'current_year', 'gpa', 'expected_graduation')
        }),
        ('Achievements & Activities', {
            'fields': ('academic_achievements', 'extracurricular_activities')
        }),
        ('Financial & Career', {
            'fields': ('amount_requested', 'financial_need_description', 'career_goals', 'why_sponsorship', 'sponsor_preference')
        }),
        ('Application Status', {
            'fields': ('status', 'notes', 'review_date', 'reviewed_by')
        }),
    )
    
    def save_model(self, request, obj, form, change):
        if not obj.reviewed_by and obj.status in ['approved', 'rejected', 'under_review']:
            obj.reviewed_by = request.user
            obj.review_date = timezone.now()
        super().save_model(request, obj, form, change) 