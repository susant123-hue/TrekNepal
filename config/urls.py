
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from treks.api_views import ReviewDetailView
from blog.api_views import CommentDetailView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/reviews/<int:pk>/', ReviewDetailView.as_view(), name='review-detail'),
    path('api/v1/comments/<int:pk>/', CommentDetailView.as_view(), name='comment-detail'),

    # Website pages
    path('', include('pages.urls')),
    path('treks/', include('treks.urls')),
    path('blog/', include('blog.urls')),

    # REST API
    path('api/v1/', include('treks.api_urls')),
    path('api/v1/', include('blog.api_urls')),

    # JWT authentication
    path('api/v1/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/v1/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
handler404 = 'django.views.defaults.page_not_found'
