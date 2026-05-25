# backend/gradients/views.py
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.views import APIView
from django.db import models
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.conf import settings
from rest_framework_simplejwt.tokens import RefreshToken  # ✅ For JWT tokens
import secrets
from datetime import datetime, timedelta

from .models import Gradient
from .serializers import GradientSerializer

# 🔐 Temporary token storage for password reset (use DB/Redis in production)
password_reset_tokens = {}


# ✅ GRADIENT VIEWSET (Your existing code)
class GradientViewSet(viewsets.ModelViewSet):
    serializer_class = GradientSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Gradient.objects.filter(
            models.Q(user=user) | models.Q(is_public=True)
        ).order_by('-created_at')

    def create(self, request, *args, **kwargs):
        print("Raw request data received:", request.data)
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            print("Serializer Validation Errors:", serializer.errors)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def my_gradients(self, request):
        gradients = self.get_queryset().filter(user=request.user)
        serializer = self.get_serializer(gradients, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def public_gallery(self, request):
        gradients = Gradient.objects.filter(is_public=True).order_by('-created_at')
        serializer = self.get_serializer(gradients, many=True)
        return Response(serializer.data)


# ✅ REGISTER USER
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


# ✅ LOGIN USER (FIXED - Returns 'access' and 'refresh' to match frontend)
@api_view(['POST'])
@permission_classes([AllowAny])
def login_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    # Authenticate user
    user = authenticate(username=username, password=password)
    
    if user is not None:
        # Generate JWT tokens using SimpleJWT
        refresh = RefreshToken.for_user(user)
        
        # ✅ Return tokens with names frontend expects: "access" and "refresh"
        return Response({
            'message': 'Login successful',
            'access': str(refresh.access_token),   # ✅ Matches frontend api.js
            'refresh': str(refresh),               # ✅ Matches frontend api.js
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            }
        })
    
    # ✅ Return 401 for invalid credentials
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


# 🔐 PASSWORD RESET: Request Reset Link
class RequestPasswordResetView(APIView):
    """User requests password reset - prints link to terminal for dev"""
    permission_classes = [AllowAny]
    
    def post(self, request):
        email = request.data.get('email')
        
        if not email:
            return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        user = User.objects.filter(email=email).first()
        
        # Security: Always return success (don't reveal if email exists)
        if user:
            # Generate secure token
            token = secrets.token_urlsafe(32)
            expires_at = datetime.now() + timedelta(hours=1)
            
            # Store token temporarily
            password_reset_tokens[token] = {
                'user_id': user.id,
                'expires_at': expires_at
            }
            
            # 🔧 DEV MODE: Print reset link to terminal instead of sending email
            reset_link = f"http://localhost:3000/reset-password/{token}"
            print(f"\n🔑 PASSWORD RESET LINK: {reset_link}\n")
            
            # 📧 For production: Uncomment below to send real email
            # send_mail(
            #     subject='Reset Your Emodesign Password',
            #     message=f'Click to reset: {reset_link}\n\nExpires in 1 hour.',
            #     from_email=settings.DEFAULT_FROM_EMAIL,
            #     recipient_list=[email],
            #     fail_silently=False,
            # )
        
        return Response(
            {'message': 'If an account exists, a reset link has been sent'},
            status=status.HTTP_200_OK
        )


# 🔐 PASSWORD RESET: Submit New Password
class ResetPasswordView(APIView):
    """User submits new password with token"""
    permission_classes = [AllowAny]
    
    def post(self, request, token):
        new_password = request.data.get('password')
        confirm_password = request.data.get('confirm_password')
        
        # Validate passwords match
        if new_password != confirm_password:
            return Response({'error': 'Passwords do not match'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate password strength
        try:
            validate_password(new_password)
        except ValidationError as e:
            return Response({'error': e.messages[0]}, status=status.HTTP_400_BAD_REQUEST)
        
        # Verify token
        token_data = password_reset_tokens.get(token)
        if not token_data:
            return Response({'error': 'Invalid or expired token'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check expiration
        if datetime.now() > token_data['expires_at']:
            del password_reset_tokens[token]
            return Response({'error': 'Token has expired'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Update password
        user = User.objects.get(id=token_data['user_id'])
        user.set_password(new_password)  # Hashes the password
        user.save()
        
        # Clean up used token
        del password_reset_tokens[token]
        
        return Response({'message': 'Password reset successful'}, status=status.HTTP_200_OK)