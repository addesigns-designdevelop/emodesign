from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes # ✅ FIXED
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView # ✅ ADDED
from django.db import models
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.conf import settings
import secrets
from datetime import datetime, timedelta

from .models import Gradient
from .serializers import GradientSerializer



# Temporary storage for reset tokens (use database/cache in production)
password_reset_tokens = {}


class GradientViewSet(viewsets.ModelViewSet):
    serializer_class = GradientSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """
        Return gradients for current user, plus public gradients
        """
        user = self.request.user
        return Gradient.objects.filter(
            models.Q(user=user) | models.Q(is_public=True)
        ).order_by('-created_at')

    # Add this method to see the error details
    def create(self, request, *args, **kwargs):
        print("Raw request data received:", request.data)  # Debug print

        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print("Serializer Validation Errors:", serializer.errors)  # Debug print
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # Call the original create logic after validation passes
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def my_gradients(self, request):
        """Get only current user's gradients"""
        gradients = self.get_queryset().filter(user=request.user)
        serializer = self.get_serializer(gradients, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def public_gallery(self, request):
        """Get public gradients only"""
        gradients = Gradient.objects.filter(is_public=True).order_by('-created_at')
        serializer = self.get_serializer(gradients, many=True)
        return Response(serializer.data)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    email = request.data.get('email')

    if not username or not password:
        return Response(
            {'error': 'Username and password required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(username=username).exists():
        return Response(
            {'error': 'Username already exists'},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = User.objects.create_user(
        username=username,
        password=password,
        email=email if email else ''
    )

    return Response(
        {'message': 'User created successfully'},
        status=status.HTTP_201_CREATED
    )


# ✅ NEW: Password Reset Views (Appended Below)

class RequestPasswordResetView(APIView):
    """User requests password reset - sends email with token"""
    permission_classes = [AllowAny]
    
    def post(self, request):
        email = request.data.get('email')
        
        if not email:
            return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        user = User.objects.filter(email=email).first()
        
        # Always return success (security best practice - don't reveal if email exists)
        if user:
            # Generate secure reset token
            token = secrets.token_urlsafe(32)
            expires_at = datetime.now() + timedelta(hours=1)
            
            # Store token temporarily (use database/Redis in production)
            password_reset_tokens[token] = {
                'user_id': user.id,
                'expires_at': expires_at
            }
            
            # Send email (configure EMAIL settings in Django settings.py)
            reset_link = f"http://localhost:3000/reset-password/{token}"
            
            send_mail(
                subject='Reset Your Emodesign Password',
                message=f'Click the link to reset your password: {reset_link}\n\nThis link expires in 1 hour.',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[email],
                fail_silently=False,
            )
        
        return Response(
            {'message': 'If an account exists, a reset link has been sent'},
            status=status.HTTP_200_OK
        )


class ResetPasswordView(APIView):
    """User submits new password with token"""
    permission_classes = [AllowAny]
    
    def post(self, request, token):
        new_password = request.data.get('password')
        confirm_password = request.data.get('confirm_password')
        
        # Validate passwords match
        if new_password != confirm_password:
            return Response({'error': 'Passwords do not match'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate password strength using Django's built-in validators
        try:
            validate_password(new_password)
        except ValidationError as e:
            return Response({'error': e.messages[0]}, status=status.HTTP_400_BAD_REQUEST)
        
        # Verify token exists
        token_data = password_reset_tokens.get(token)
        if not token_data:
            return Response({'error': 'Invalid or expired token'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if token has expired
        if datetime.now() > token_data['expires_at']:
            del password_reset_tokens[token]  # Clean up expired token
            return Response({'error': 'Token has expired'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Update user's password
        user = User.objects.get(id=token_data['user_id'])
        user.set_password(new_password)  # Hashes the password
        user.save()
        
        # Clean up used token
        del password_reset_tokens[token]
        
        return Response({'message': 'Password reset successful'}, status=status.HTTP_200_OK)