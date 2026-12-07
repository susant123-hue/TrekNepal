
from django.urls import path
from . import views

urlpatterns = [
    path('', views.trek_list, name='trek_list'),
    path('<slug:slug>/', views.trek_detail, name='trek_detail'),
]
