from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import GradientViewSet, register_user, RequestPasswordResetView, ResetPasswordView

router = DefaultRouter()
router.register(r'gradients', GradientViewSet, basename='gradient')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/register/', register_user, name='register'),
    
    # ✅ Remove 'api/' from the start here:
    path('auth/request-reset/', RequestPasswordResetView.as_view(), name='request-reset'),
    path('auth/reset-password/<str:token>/', ResetPasswordView.as_view(), name='reset-password'),
]