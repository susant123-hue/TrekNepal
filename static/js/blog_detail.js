
document.addEventListener("DOMContentLoaded", async function () {

    const article = document.getElementById("blog-api-article");
    const commentsContainer = document.getElementById("blog-api-comments");

    if (!article || !commentsContainer) return;

    const slug = article.dataset.slug;

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    async function fetchAPI(url) {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("API request failed.");
        }

        return response.json();
    }

    try {

        const post = await fetchAPI(
            `/api/v1/posts/${encodeURIComponent(slug)}/`
        );

        const image = post.cover_image
            ? `<img src="${escapeHTML(post.cover_image)}"
                   class="card-img-top"
                   alt="${escapeHTML(post.title)}"
                   style="height:400px;object-fit:cover;">`
            : "";

        const date = post.published_at
            ? new Date(post.published_at).toLocaleDateString()
            : "";

        article.innerHTML = `
            ${image}

            <div class="card-body p-4 p-md-5">

                <span class="badge bg-success mb-3">
                    ${escapeHTML(post.category_name || "Travel")}
                </span>

                <h1 class="fw-bold mb-3">
                    ${escapeHTML(post.title)}
                </h1>

                <p class="text-muted">
                    Written by ${escapeHTML(post.author_username)}
                    | ${escapeHTML(date)}
                </p>

                <hr>

                <p class="lead">
                    ${escapeHTML(post.excerpt)}
                </p>

                <div class="mt-4" style="line-height:1.9; white-space:pre-wrap;">
                    ${escapeHTML(post.body)}
                </div>
${post.related_trek && post.related_trek_slug
    ? `<hr>
       <h5>Related Trek</h5>
       <a href="/treks/${encodeURIComponent(post.related_trek_slug)}/"
          class="btn btn-outline-success">
          Explore ${escapeHTML(post.related_trek_name)}
       </a>`
    : ""
}

                ${post.tags && post.tags.length
                    ? `<hr><h5>Tags</h5>
                       ${post.tags.map(tag =>
                           `<span class="badge bg-secondary me-1">
                               ${escapeHTML(tag)}
                            </span>`
                       ).join("")}`
                    : ""
                }

            </div>
        `;

        const comments = await fetchAPI(
            `/api/v1/posts/${encodeURIComponent(slug)}/comments/`
        );

        if (!comments.length) {

            commentsContainer.innerHTML =
                '<p class="text-muted">No comments yet. Be the first to share your thoughts!</p>';

        } else {

            commentsContainer.innerHTML = comments.map(comment => `
                <div class="card mb-3">
                    <div class="card-body">

                        <h6 class="fw-bold">
                            ${escapeHTML(comment.username)}
                        </h6>

                        <p>${escapeHTML(comment.body)}</p>

                        <small class="text-muted">
                            ${new Date(comment.created_at).toLocaleDateString()}
                        </small>

                    </div>
                </div>
            `).join("");
        }

    } catch (error) {

        article.innerHTML =
            '<div class="alert alert-danger">Unable to load this blog post.</div>';

        commentsContainer.innerHTML =
            '<p class="text-danger">Unable to load comments.</p>';

        console.error(error);
    }

});
