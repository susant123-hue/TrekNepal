from django.shortcuts import render, get_object_or_404, redirect
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from .models import Post, Category, Comment
from .forms import CommentForm
from django.core.paginator import Paginator
from django.db.models import Q


def blog_list(request):
    posts = Post.objects.filter(
        status='published'
    ).select_related(
        'category', 'author'
    ).order_by('-published_at')

    categories = Category.objects.all()

    # Category filtering
    selected_category = request.GET.get('category')

    if selected_category:
        posts = posts.filter(
            category__slug=selected_category
        )

    # Search functionality
    search_query = request.GET.get('q', '').strip()

    if search_query:
        posts = posts.filter(
            Q(title__icontains=search_query) |
            Q(excerpt__icontains=search_query) |
            Q(body__icontains=search_query)
        )

    # Pagination
    paginator = Paginator(posts, 6)

    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    context = {
        'posts': page_obj,
        'categories': categories,
        'selected_category': selected_category,
        'page_obj': page_obj,
        'search_query': search_query,
    }

    return render(request, 'blog/blog_list.html', context)




def blog_detail(request, slug):
    post = get_object_or_404(
        Post,
        slug=slug,
        status='published'
    )

    comments = post.comments.filter(
        is_approved=True
    ).select_related('user')

    form = CommentForm()

    if request.method == 'POST':

        if not request.user.is_authenticated:
            messages.error(request, 'Please log in to comment.')
            return redirect('login')

        form = CommentForm(request.POST)

        if form.is_valid():
            comment = form.save(commit=False)
            comment.post = post
            comment.user = request.user
            comment.save()

            messages.success(
                request,
                'Your comment has been submitted for approval!'
            )

            return redirect('blog_detail', slug=post.slug)

    context = {
        'post': post,
        'comments': comments,
        'form': form,
    }

    return render(request, 'blog/blog_detail.html', context)