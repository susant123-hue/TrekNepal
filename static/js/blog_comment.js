
document.addEventListener("DOMContentLoaded", function () {
    const container = document.getElementById("jwt-comment-form-container");

    if (!container) return;

    const accessToken = localStorage.getItem("access_token");
    const article = document.getElementById("blog-api-article");
    const postSlug = article?.dataset.slug;

    if (!accessToken) {
        container.innerHTML = `
            <p>Please log in to leave a comment.</p>
            <a href="/login/" class="btn btn-success">Login</a>
        `;
        return;
    }

    if (!postSlug) {
        container.textContent = "Unable to identify this blog post.";
        return;
    }

    container.innerHTML = `
        <form id="jwt-comment-form">
            <div class="mb-3">
                <label for="comment-body" class="form-label">Your Comment</label>
                <textarea
                    id="comment-body"
                    class="form-control"
                    rows="4"
                    placeholder="Write your comment..."
                    required
                ></textarea>
            </div>

            <button type="submit" id="comment-submit"
                    class="btn btn-success">
                Submit Comment
            </button>
        </form>

        <div id="comment-message" class="mt-3"></div>
    `;

    const form = document.getElementById("jwt-comment-form");
    const message = document.getElementById("comment-message");
    const button = document.getElementById("comment-submit");

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        button.disabled = true;
        button.textContent = "Submitting...";

        try {
            const response = await fetch(
                `/api/v1/posts/${encodeURIComponent(postSlug)}/comments/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${accessToken}`
                    },
                    body: JSON.stringify({
                        body: document.getElementById("comment-body").value
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || JSON.stringify(data)
                );
            }

            message.textContent =
                "Comment submitted successfully. It will appear after admin approval.";

            message.className = "alert alert-success mt-3";
            form.reset();

        } catch (error) {
            message.textContent = error.message;
            message.className = "alert alert-danger mt-3";
        } finally {
            button.disabled = false;
            button.textContent = "Submit Comment";
        }
    });
});
