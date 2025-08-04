from django.core.management.base import BaseCommand
from users.models import User

class Command(BaseCommand):
    help = 'Fix users with empty first or last names'

    def handle(self, *args, **options):
        users_fixed = 0
        
        for user in User.objects.all():
            fixed = False
            
            # Fix empty first name
            if not user.first_name or user.first_name.strip() == '':
                if user.user_type == 'admin':
                    user.first_name = 'Admin'
                else:
                    user.first_name = 'User'
                fixed = True
                self.stdout.write(f"Fixed first name for user: {user.username}")
            
            # Fix empty last name
            if not user.last_name or user.last_name.strip() == '':
                user.last_name = 'User'
                fixed = True
                self.stdout.write(f"Fixed last name for user: {user.username}")
            
            if fixed:
                user.save()
                users_fixed += 1
        
        self.stdout.write(
            self.style.SUCCESS(f'Successfully fixed {users_fixed} users')
        ) 