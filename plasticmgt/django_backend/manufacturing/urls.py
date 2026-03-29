from django.urls import path
from . import views, template_views

urlpatterns = [
    # API endpoints (still available)
    path('api/dashboard/', views.DashboardView.as_view()),
    path('api/products/', views.ProductListCreateView.as_view()),
    path('api/products/<uuid:pk>/', views.ProductDetailView.as_view()),
    path('api/materials/', views.MaterialListCreateView.as_view()),
    path('api/materials/<uuid:pk>/', views.MaterialDetailView.as_view()),
    path('api/calculate/allocation/', views.CalculateAllocationView.as_view()),
    path('api/calculate/accounting/', views.CalculateAccountingView.as_view()),

    # Server-rendered pages
    path('', template_views.dashboard_view, name='page_dashboard'),
    path('products/', template_views.products_view, name='page_products'),
    path('allocator/', template_views.allocator_view, name='page_allocator'),
    path('accounting/', template_views.accounting_view, name='page_accounting'),
    path('production-log/', template_views.production_log_view, name='page_production_log'),
]