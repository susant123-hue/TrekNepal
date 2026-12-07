
from django.contrib.auth.models import User
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from .models import Category, Post, Comment


class BlogAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="blogtestuser",
            password="TestPassword123!"
        )

        self.category = Category.objects.create(
            name="Trekking",
            slug="trekking-test"
        )

        self.post = Post.objects.create(
            title="Test Trekking Experience",
            slug="test-trekking-experience",
            excerpt="A test trekking article.",
            body="This is a test blog post about trekking in Nepal.",
            status="published",
            published_at=timezone.now(),
            category=self.category,
            author=self.user
        )

    def test_anyone_can_view_published_posts(self):
        response = self.client.get("/api/v1/posts/")

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_anyone_can_view_single_published_post(self):
        response = self.client.get(
            f"/api/v1/posts/{self.post.slug}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_anyone_can_view_categories(self):
        response = self.client.get("/api/v1/categories/")

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_unauthenticated_user_cannot_submit_comment(self):
        response = self.client.post(
            f"/api/v1/posts/{self.post.slug}/comments/",
            {
                "body": "This is my test comment."
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_authenticated_user_can_submit_comment(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            f"/api/v1/posts/{self.post.slug}/comments/",
            {
                "body": "This is my test comment."
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(Comment.objects.count(), 1)

        comment = Comment.objects.first()

        self.assertFalse(comment.is_approved)
