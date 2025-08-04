from django.urls import path
from . import views

urlpatterns = [
    path('applications/', views.ApplicationListView.as_view(), name='application_list'),
    path('applications/<int:pk>/', views.ApplicationDetailView.as_view(), name='application_detail'),
    path('applications/create/', views.ApplicationCreateView.as_view(), name='application_create'),
] 