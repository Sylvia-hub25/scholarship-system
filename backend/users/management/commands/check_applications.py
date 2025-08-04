from django.core.management.base import BaseCommand
from django.db.models import Count
from users.models import Application, User

class Command(BaseCommand):
    help = 'Check current application status and show application counts per user'

    def handle(self, *args, **options):
        total_applications = Application.objects.count()
        total_users = User.objects.count()
        users_with_apps = User.objects.annotate(
            app_count=Count('applications')
        ).filter(app_count__gt=0).order_by('-app_count')

        self.stdout.write(
            self.style.SUCCESS(
                f'=== APPLICATION STATUS REPORT ===\n'
                f'Total Applications: {total_applications}\n'
                f'Total Users: {total_users}\n'
                f'Users with Applications: {users_with_apps.count()}\n'
            )
        )

        if users_with_apps.exists():
            self.stdout.write('\nUsers with Applications:')
            for user in users_with_apps:
                self.stdout.write(
                    f'  • {user.first_name} {user.last_name} ({user.email}): {user.app_count} applications'
                )
        else:
            self.stdout.write('\nNo users have applications yet.')

        # Show recent applications
        recent_apps = Application.objects.select_related('applicant').order_by('-application_date')[:5]
        if recent_apps.exists():
            self.stdout.write('\nRecent Applications:')
            for app in recent_apps:
                self.stdout.write(
                    f'  • {app.applicant.first_name} {app.applicant.last_name} - '
                    f'{app.institution_name} - {app.status} - {app.application_date.strftime("%Y-%m-%d")}'
                ) 