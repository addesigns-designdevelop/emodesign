# backend/gradients/models.py
from django.db import models
from django.contrib.auth.models import User

class Gradient(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='gradients')
    name = models.CharField(max_length=100, default="Untitled Gradient")
    colors = models.JSONField(help_text="List of hex colors e.g., ['#FF6B6B', '#4ECDC4']")
    direction = models.CharField(
        max_length=20, 
        choices=[
            ('linear', 'Linear'),
            ('radial', 'Radial'),
            ('conic', 'Conic'),
        ], 
        default='linear'
    )
    angle = models.IntegerField(default=90, help_text="Angle for linear gradients (0-360)")
    css_code = models.TextField(help_text="Generated CSS code")
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_public = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} by {self.user.username}"