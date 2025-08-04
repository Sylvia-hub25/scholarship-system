from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, ApplicantProfile, Application, ContactMessage

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'user_type', 
                 'phone', 'date_of_birth', 'address', 'city', 'state', 'country',
                 'organization_name', 'contact_person']
        read_only_fields = ['id']

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'confirm_password', 'first_name', 
                 'last_name', 'user_type', 'phone', 'date_of_birth', 'address', 
                 'city', 'state', 'country', 'organization_name', 'contact_person']
    
    def validate(self, attrs):
        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError("Passwords don't match")
        
        # Check if username already exists
        if User.objects.filter(username=attrs['username']).exists():
            raise serializers.ValidationError("Username already exists")
        
        # Check if email already exists
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError("Email already exists")
        
        # Validate date_of_birth if provided
        if 'date_of_birth' in attrs and attrs['date_of_birth']:
            try:
                # Ensure it's a valid date string
                from datetime import datetime
                datetime.strptime(str(attrs['date_of_birth']), '%Y-%m-%d')
            except ValueError:
                raise serializers.ValidationError("Invalid date format for date of birth")
        
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('confirm_password')
        
        # Set default user_type if not provided
        if 'user_type' not in validated_data:
            validated_data['user_type'] = 'applicant'
        
        # Handle empty string fields
        for field in ['phone', 'address', 'city', 'state', 'country', 'organization_name', 'contact_person']:
            if field in validated_data and validated_data[field] == '':
                validated_data[field] = None
        
        # Handle date_of_birth
        if 'date_of_birth' in validated_data and validated_data['date_of_birth']:
            from datetime import datetime
            if isinstance(validated_data['date_of_birth'], str):
                validated_data['date_of_birth'] = datetime.strptime(validated_data['date_of_birth'], '%Y-%m-%d').date()
        
        user = User.objects.create_user(**validated_data)
        return user

class UserLoginSerializer(serializers.Serializer):
    email = serializers.CharField()
    password = serializers.CharField()
    
    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            # Try to find user by email first
            try:
                user = User.objects.get(email=email)
                # Authenticate with username (since Django's authenticate uses username)
                user = authenticate(username=user.username, password=password)
                if not user:
                    raise serializers.ValidationError('Invalid credentials')
                if not user.is_active:
                    raise serializers.ValidationError('User account is disabled')
                attrs['user'] = user
            except User.DoesNotExist:
                raise serializers.ValidationError('Invalid credentials')
        else:
            raise serializers.ValidationError('Must include email and password')
        
        return attrs

class ApplicantProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = ApplicantProfile
        fields = '__all__'


class ContactMessageSerializer(serializers.ModelSerializer):
    """Serializer for contact form messages"""
    
    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'subject', 'message', 'contact_type', 'created_at']
        read_only_fields = ['created_at']

class ApplicationSerializer(serializers.ModelSerializer):
    applicant = UserSerializer(read_only=True)
    reviewed_by = UserSerializer(read_only=True)
    
    class Meta:
        model = Application
        fields = '__all__'
        read_only_fields = ['applicant', 'application_date', 'reviewed_by']

class ApplicationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = [
            'amount_requested', 'notes', 'institution_name', 'degree_program', 
            'current_year', 'gpa', 'expected_graduation', 'academic_achievements',
            'extracurricular_activities', 'financial_need_description', 
            'sponsor_preference', 'career_goals', 'why_sponsorship'
        ]
    
    def create(self, validated_data):
        # Don't set applicant here - let the view handle it
        return super().create(validated_data) 