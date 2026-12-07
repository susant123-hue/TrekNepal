
from rest_framework import serializers
from .models import Trek, Review


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = Review
        fields = [
            'id',
            'username',
            'rating',
            'comment',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'username',
            'created_at',
        ]


class TrekSerializer(serializers.ModelSerializer):
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Trek
        fields = [
            'id',
            'name',
            'slug',
            'region',
            'difficulty',
            'duration_days',
            'max_altitude_m',
            'best_season',
            'description',
            'cover_image',
            'created_at',
            'average_rating',
            'review_count',
        ]
        read_only_fields = [
            'id',
            'slug',
            'created_at',
            'average_rating',
            'review_count',
        ]
