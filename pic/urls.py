
from django.urls import path

from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('about/', views.about, name='about'),
    path('contact/', views.contact, name='contact'),

    # Dashboard
    path('dashboard/', views.dashboard, name='dashboard'),

    # Authentication
    path('login/', views.login, name='login'),
    path('logout/', views.logout, name='logout'),

    # Image scanning
    path('scan/', views.scans, name='scan'),

    # Scan results
    path(
        'result/<int:scan_id>/',
        views.scan_result,
        name='scan_result'
    ),
]
