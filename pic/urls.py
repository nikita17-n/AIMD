from django.urls import path
from .views import *

urlpatterns = [
    path('',home,name='home'),
    path('about/',about,name='about'),
    path('contact/',contact,name='contact'),
    path('dashboard/',dashboard,name='dashboard'),
    path('login/',login,name='login'),
    path('logout/',logout,name='logout'),
    path('scan/',scans,name='scan')
]