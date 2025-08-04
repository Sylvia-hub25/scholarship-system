from django.core.management.base import BaseCommand
from django.db.models import Count
from users.models import Application, User

class Command(BaseCommand):
    help = 'Clean up old applications and keep only the most recent ones per user'

    def add_arguments(self, parser):
        parser.add_argument(
            '--keep-count',
            type=int,
            default=2,
            help='Number of recent applications to keep per user (default: 2)'
        )
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Show what would be deleted without actually deleting'
        )
        parser.add_argument(
            '--user-id',
            type=int,
            help='Clean up applications for a specific user ID only'
        )

    def handle(self, *args, **options):
        keep_count = options['keep_count']
        dry_run = options['dry_run']
        user_id = options['user_id']

        self.stdout.write(
            self.style.SUCCESS(
                f'Starting application cleanup...\n'
                f'Keeping {keep_count} most recent applications per user'
            )
        )

        if dry_run:
            self.stdout.write(
                self.style.WARNING('DRY RUN MODE - No applications will be deleted')
            )

        # Get users with applications
        if user_id:
            users = User.objects.filter(id=user_id, applications__isnull=False).distinct()
            if not users.exists():
                self.stdout.write(
                    self.style.ERROR(f'No user found with ID {user_id} or user has no applications')
                )
                return
        else:
            users = User.objects.annotate(
                app_count=Count('applications')
            ).filter(app_count__gt=keep_count)

        total_deleted = 0
        total_users_processed = 0

        for user in users:
            # Get all applications for this user, ordered by application date (newest first)
            applications = Application.objects.filter(
                applicant=user
            ).order_by('-application_date')

            app_count = applications.count()
            
            if app_count <= keep_count:
                continue

            # Keep the most recent applications
            applications_to_keep = applications[:keep_count]
            applications_to_delete = applications[keep_count:]

            delete_count = applications_to_delete.count()
            
            self.stdout.write(
                f'User: {user.first_name} {user.last_name} ({user.email})\n'
                f'  Total applications: {app_count}\n'
                f'  Keeping: {keep_count} (most recent)\n'
                f'  Deleting: {delete_count} (oldest)\n'
            )

            if not dry_run:
                # Delete the older applications by getting their IDs first
                applications_to_delete_ids = list(applications_to_delete.values_list('id', flat=True))
                deleted_count = Application.objects.filter(id__in=applications_to_delete_ids).delete()[0]
                total_deleted += deleted_count
                self.stdout.write(
                    self.style.SUCCESS(f'  ✓ Deleted {deleted_count} applications')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'  Would delete {delete_count} applications')
                )
                total_deleted += delete_count

            total_users_processed += 1
            self.stdout.write('')

        # Summary
        if dry_run:
            self.stdout.write(
                self.style.WARNING(
                    f'DRY RUN SUMMARY:\n'
                    f'Users processed: {total_users_processed}\n'
                    f'Applications that would be deleted: {total_deleted}'
                )
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(
                    f'CLEANUP COMPLETE:\n'
                    f'Users processed: {total_users_processed}\n'
                    f'Applications deleted: {total_deleted}'
                )
            ) 