# backend/gradients/serializers.py
from rest_framework import serializers
from .models import Gradient

class GradientSerializer(serializers.ModelSerializer):
    # 🔥 ADD THIS LINE to define the choices for the 'direction' field
    direction = serializers.ChoiceField(
        choices=[
            ('linear', 'Linear'),
            ('radial', 'Radial'),
            ('conic', 'Conic'),
            ('repeating-linear', 'Repeating Linear'),
            ('repeating-radial', 'Repeating Radial'),
            ('repeating-conic', 'Repeating Conic'),
        ],
        default='linear'
    )

    class Meta:
        model = Gradient
        fields = [
            'id', 'name', 'colors', 'direction', 'angle',
            'css_code', 'description', 'created_at',
            'updated_at', 'is_public'
        ]
        # Keep updated_at here if your model has it and it should be read-only
        read_only_fields = ['id', 'created_at', 'updated_at']

    def create(self, validated_data):
        # Remove 'user' from validated_data if present (prevents duplicate arg error)
        validated_data.pop('user', None)
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if not user or not hasattr(user, 'id'):
            raise serializers.ValidationError("Authentication required: user not found.")
        return Gradient.objects.create(user=user, **validated_data)