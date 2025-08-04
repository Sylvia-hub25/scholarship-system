#!/usr/bin/env python
"""
Setup script for Django Sponsorship System Backend
"""
import os
import sys
import subprocess

def run_command(command):
    """Run a command and return the result"""
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {command}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {command}")
        print(f"Error: {e.stderr}")
        return False

def main():
    print("🚀 Setting up Django Sponsorship System Backend...")
    
    # Check if we're in the backend directory
    if not os.path.exists('manage.py'):
        print("❌ Please run this script from the backend directory")
        sys.exit(1)
    
    # Install dependencies
    print("\n📦 Installing dependencies...")
    if not run_command("pip install -r requirements.txt"):
        print("❌ Failed to install dependencies")
        sys.exit(1)
    
    # Create database migrations
    print("\n🗄️ Creating database migrations...")
    if not run_command("python manage.py makemigrations"):
        print("❌ Failed to create migrations")
        sys.exit(1)
    
    # Apply migrations
    print("\n🔄 Applying migrations...")
    if not run_command("python manage.py migrate"):
        print("❌ Failed to apply migrations")
        sys.exit(1)
    
    # Create superuser
    print("\n👤 Creating superuser...")
    print("Please create a superuser account:")
    if not run_command("python manage.py createsuperuser"):
        print("❌ Failed to create superuser")
        sys.exit(1)
    
    # Collect static files
    print("\n📁 Collecting static files...")
    if not run_command("python manage.py collectstatic --noinput"):
        print("❌ Failed to collect static files")
        sys.exit(1)
    
    print("\n🎉 Backend setup completed successfully!")
    print("\n📋 Next steps:")
    print("1. Start the Django server: python manage.py runserver")
    print("2. Access admin panel: http://localhost:8000/admin")
    print("3. API endpoints: http://localhost:8000/api/")
    print("4. Update frontend API calls to point to Django backend")

if __name__ == "__main__":
    main() 