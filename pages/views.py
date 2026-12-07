
from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth import login, logout
from django.contrib.auth.forms import AuthenticationForm
from django.contrib.auth.decorators import login_required
from django.db.models import Avg

from treks.models import Trek, Review
from .forms import RegisterForm, ProfileUpdateForm
from django.db.models import Avg, Count



def home(request):
    return render(request, 'home.html')


def register_view(request):
    if request.method == 'POST':
        form = RegisterForm(request.POST)

        if form.is_valid():
            user = form.save()
            login(request, user)

            messages.success(
                request,
                'Your account has been created successfully!'
            )

            return redirect('home')
    else:
        form = RegisterForm()

    return render(request, 'register.html', {
        'form': form
    })


def login_view(request):
    if request.method == 'POST':
        form = AuthenticationForm(
            request,
            data=request.POST
        )

        if form.is_valid():
            user = form.get_user()
            login(request, user)

            messages.success(request, 'Welcome back!')
            return redirect('home')
    else:
        form = AuthenticationForm()

    return render(request, 'login.html', {
        'form': form
    })


def logout_view(request):
    logout(request)
    messages.success(request, 'You have logged out successfully!')
    return redirect('home')


@login_required(login_url='login')
def profile_view(request):
    reviews = Review.objects.filter(
        user=request.user
    ).select_related('trek').order_by('-created_at')

    return render(request, 'profile.html', {
        'reviews': reviews,
    })


@login_required(login_url='login')
def dashboard_view(request):

    reviews = Review.objects.filter(
        user=request.user
    ).select_related(
        'trek'
    ).order_by('-created_at')

    total_reviews = reviews.count()

    context = {
        'reviews': reviews,
        'total_reviews': total_reviews,
    }

    return render(
        request,
        'dashboard.html',
        context
    )



@login_required(login_url='login')
def edit_profile(request):
    if request.method == 'POST':
        form = ProfileUpdateForm(
            request.POST,
            instance=request.user
        )

        if form.is_valid():
            form.save()

            messages.success(
                request,
                'Your profile has been updated!'
            )

            return redirect('profile')
    else:
        form = ProfileUpdateForm(instance=request.user)

    return render(request, 'edit_profile.html', {
        'form': form
    })
