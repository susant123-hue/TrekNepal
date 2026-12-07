
from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status

from .models import Trek, Review


class TrekAPITests(APITestCase):

    def setUp(self):
        self.trek = Trek.objects.create(
            name="Annapurna Base Camp",
            slug="annapurna-base-camp-test",
            region="Annapurna",
            difficulty="moderate",
            duration_days=7,
            max_altitude_m=4130,
            best_season="Spring and Autumn",
            description="A beautiful Himalayan trekking route."
        )

        self.user = User.objects.create_user(
            username="testuser",
            password="TestPassword123!"
        )

    def test_anyone_can_view_treks(self):
        response = self.client.get("/api/v1/treks/")

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_unauthenticated_user_cannot_create_review(self):
        response = self.client.post(
            f"/api/v1/treks/{self.trek.slug}/reviews/",
            {
                "rating": 5,
                "comment": "Amazing trek!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_authenticated_user_can_create_review(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            f"/api/v1/treks/{self.trek.slug}/reviews/",
            {
                "rating": 5,
                "comment": "Amazing trek!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(Review.objects.count(), 1)

    def test_user_cannot_review_same_trek_twice(self):
        Review.objects.create(
            trek=self.trek,
            user=self.user,
            rating=5,
            comment="First review"
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            f"/api/v1/treks/{self.trek.slug}/reviews/",
            {
                "rating": 4,
                "comment": "Second review"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_review_rating_must_be_between_one_and_five(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            f"/api/v1/treks/{self.trek.slug}/reviews/",
            {
                "rating": 6,
                "comment": "Invalid rating"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )
