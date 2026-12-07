
from rest_framework.routers import DefaultRouter
from .api_views import TrekViewSet

router = DefaultRouter()
router.register('treks', TrekViewSet, basename='trek')

urlpatterns = router.urls
