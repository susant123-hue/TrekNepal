
from django.db.models import Count, Q

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import (
    BasePermission,
    SAFE_METHODS,
    IsAuthenticatedOrReadOnly,
)
from rest_framework.response import Response
from rest_framework.generics import RetrieveUpdateDestroyAPIView
from config.permissions import IsOwnerOrReadOnly
from .models import Category, Post, Comment
from .serializers import (
    CategorySerializer,
    PostSerializer,
    CommentSerializer,
)


class IsAdminUserOrReadOnly(BasePermission):
    """
    Everyone can read.
    Only staff users can create, update or delete.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True

        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all().order_by('name')
    serializer_class = CategorySerializer

class PostViewSet(viewsets.ModelViewSet):
    serializer_class = PostSerializer
    permission_classes = [IsAdminUserOrReadOnly]
    lookup_field = 'slug'

    filterset_fields = ['category', 'category__slug']
    search_fields = ['title', 'excerpt', 'body']
    ordering_fields = ['published_at', 'created_at', 'title']
    ordering = ['-published_at']

    def get_queryset(self):
        queryset = (
            Post.objects
            .select_related(
                'category',
                'author',
                'related_trek'
            )
            .prefetch_related('tags')
            .annotate(
                comment_count=Count(
                    'comments',
                    filter=Q(comments__is_approved=True),
                    distinct=True
                )
            )
        )

        # Public users can only see published posts.
        if not (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        ):
            queryset = queryset.filter(status='published')

        return queryset

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(
        detail=True,
        methods=['get', 'post'],
        url_path='comments',
        permission_classes=[IsAuthenticatedOrReadOnly]
    )
    def comments(self, request, slug=None):
        post = self.get_object()

        if request.method == 'GET':
            comments = Comment.objects.filter(
                post=post,
                is_approved=True
            ).select_related('user').order_by('-created_at')

            serializer = CommentSerializer(
                comments,
                many=True
            )

            return Response(serializer.data)

        serializer = CommentSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(
                post=post,
                user=request.user,
                is_approved=False
            )

            return Response(
                {
                    'message': (
                        'Comment submitted successfully. '
                        'Awaiting approval.'
                    ),
                    'comment': serializer.data
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
class CommentDetailView(RetrieveUpdateDestroyAPIView):
    queryset = Comment.objects.select_related('user', 'post')
    serializer_class = CommentSerializer
    permission_classes = [IsOwnerOrReadOnly]