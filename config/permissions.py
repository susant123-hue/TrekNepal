
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsOwnerOrReadOnly(BasePermission):
    """
    Everyone can read an object.
    Only its owner or a staff user can edit or delete it.
    """

    def has_object_permission(self, request, view, obj):

        # Allow read-only requests.
        if request.method in SAFE_METHODS:
            return True

        # Allow staff users to manage all objects.
        if request.user.is_authenticated and request.user.is_staff:
            return True

        # Allow owners to edit their own objects.
        return (
            request.user.is_authenticated
            and obj.user == request.user
        )
