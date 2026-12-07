
from django.shortcuts import render, get_object_or_404, redirect
from django.contrib import messages
from django.db.models import Avg

from .models import Trek, Review
from .forms import ReviewForm
from django.core.paginator import Paginator
from django.db.models import Avg, Count


def trek_list(request):
    return render(request, 'treks/trek_list.html')




def trek_detail(request, slug):

    trek = get_object_or_404(Trek, slug=slug)

    reviews = Review.objects.filter(
        trek=trek
    ).select_related(
        'user'
    ).order_by('-created_at')

    existing_review = None

    if request.user.is_authenticated:
        existing_review = Review.objects.filter(
            trek=trek,
            user=request.user
        ).first()

    if request.method == 'POST':

        if not request.user.is_authenticated:
            messages.warning(
                request,
                'Please log in to submit a review.'
            )
            return redirect('login')

        if existing_review:
            messages.warning(
                request,
                'You have already reviewed this trek.'
            )
            return redirect('trek_detail', slug=trek.slug)

        form = ReviewForm(request.POST)

        if form.is_valid():
            review = form.save(commit=False)
            review.trek = trek
            review.user = request.user
            review.save()

            messages.success(
                request,
                'Your review was submitted successfully!'
            )

            return redirect('trek_detail', slug=trek.slug)

    else:
        form = ReviewForm()

    average_rating = reviews.aggregate(
        average=Avg('rating')
    )['average']

    total_reviews = reviews.count()

    context = {
        'trek': trek,
        'reviews': reviews,
        'form': form,
        'existing_review': existing_review,
        'average_rating': average_rating,
        'total_reviews': total_reviews,
    }

    return render(
        request,
        'treks/trek_detail.html',
        context
    )
