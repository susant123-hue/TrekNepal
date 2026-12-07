
from django.db.models import Avg, Count

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.generics import RetrieveUpdateDestroyAPIView
from rest_framework.permissions import (
    BasePermission,
    SAFE_METHODS,
    IsAuthenticatedOrReadOnly,
)
from rest_framework.response import Response

from config.permissions import IsOwnerOrReadOnly

from .models import Trek, Review
from .serializers import TrekSerializer, ReviewSerializer


class IsAdminUserOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )


class TrekViewSet(viewsets.ModelViewSet):
    serializer_class = TrekSerializer
    permission_classes = [IsAdminUserOrReadOnly]

    lookup_field = 'slug'

    filterset_fields = ['region', 'difficulty']
    search_fields = ['name', 'description', 'region']
    ordering_fields = [
        'name',
        'duration_days',
        'max_altitude_m',
        'average_rating',
    ]
    ordering = ['name']

    def get_queryset(self):
        return Trek.objects.annotate(
            average_rating=Avg('reviews__rating'),
            review_count=Count('reviews', distinct=True),
        )

    @action(
        detail=True,
        methods=['get', 'post'],
        permission_classes=[IsAuthenticatedOrReadOnly],
        url_path='reviews'
    )
    def reviews(self, request, slug=None):
        trek = self.get_object()

        if request.method == 'GET':
            reviews = Review.objects.filter(
                trek=trek
            ).select_related('user').order_by('-created_at')

            serializer = ReviewSerializer(reviews, many=True)
            return Response(serializer.data)

        if Review.objects.filter(
            trek=trek,
            user=request.user
        ).exists():
            return Response(
                {'detail': 'You have already reviewed this trek.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = ReviewSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(
                trek=trek,
                user=request.user
            )
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class ReviewDetailView(RetrieveUpdateDestroyAPIView):
    queryset = Review.objects.select_related('user', 'trek')
    serializer_class = ReviewSerializer
    permission_classes = [IsOwnerOrReadOnly]
