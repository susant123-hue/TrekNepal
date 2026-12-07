
from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils.text import slugify


class Trek(models.Model):

    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('moderate', 'Moderate'),
        ('hard', 'Hard'),
    ]

    name = models.CharField(max_length=200)
    slug = models.SlugField(unique=True,)
    region = models.CharField(max_length=100)

    difficulty = models.CharField(
        max_length=20,
        choices=DIFFICULTY_CHOICES
    )

    duration_days = models.PositiveIntegerField()
    max_altitude_m = models.PositiveIntegerField()

    best_season = models.CharField(max_length=100)

    description = models.TextField()

    cover_image = models.ImageField(
        upload_to='treks/',
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']
def save(self, *args, **kwargs):
    if not self.slug:
        base_slug = slugify(self.name)
        new_slug = base_slug
        counter = 1

        while Trek.objects.filter(slug=new_slug).exclude(pk=self.pk).exists():
            new_slug = f"{base_slug}-{counter}"
            counter += 1

        self.slug = new_slug

    super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Review(models.Model):

    trek = models.ForeignKey(
        Trek,
        on_delete=models.CASCADE,
        related_name='reviews'
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='trek_reviews'
    )

    rating = models.PositiveSmallIntegerField(
        validators=[
            MinValueValidator(1),
            MaxValueValidator(5)
        ]
    )

    comment = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        unique_together = ['trek', 'user']

    def __str__(self):
        return f'{self.user} - {self.trek} ({self.rating}/5)'
