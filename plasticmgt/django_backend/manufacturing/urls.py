from django.urls import path
from . import views

urlpatterns = [
    path('dashboard/', views.DashboardView.as_view()),
    path('products/', views.ProductListCreateView.as_view()),
    path('products/<uuid:pk>/', views.ProductDetailView.as_view()),
    path('materials/', views.MaterialListCreateView.as_view()),
    path('materials/<uuid:pk>/', views.MaterialDetailView.as_view()),
    path('calculate/allocation/', views.CalculateAllocationView.as_view()),
    path('calculate/accounting/', views.CalculateAccountingView.as_view()),
]
