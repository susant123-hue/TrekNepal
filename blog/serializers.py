
from rest_framework import serializers

from .models import Category, Post, Comment


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug']


class CommentSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = Comment
        fields = [
            'id',
            'username',
            'body',
            'created_at',
            'is_approved',
        ]
        read_only_fields = [
            'id',
            'username',
            'created_at',
            'is_approved',
        ]


class PostSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(
        source='author.username',
        read_only=True
    )

    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    related_trek_slug = serializers.CharField(
        source='related_trek.slug',
        read_only=True,
        allow_null=True
    )

    related_trek_name = serializers.CharField(
        source='related_trek.name',
        read_only=True,
        allow_null=True
    )

    comment_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Post
        fields = [
            'id',
            'title',
            'slug',
            'excerpt',
            'body',
            'cover_image',
            'status',
            'published_at',
            'category',
            'category_name',
            'tags',
            'author',
            'author_username',
            'related_trek',
            'related_trek_slug',
            'related_trek_name',
            'created_at',
            'comment_count',
        ]

        read_only_fields = [
            'id',
            'slug',
            'published_at',
            'author',
            'author_username',
            'category_name',
            'related_trek_slug',
            'related_trek_name',
            'created_at',
            'comment_count',
        ]
