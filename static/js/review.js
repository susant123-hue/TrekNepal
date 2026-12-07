
document.addEventListener("DOMContentLoaded", function () {
    const container = document.getElementById("jwt-review-form-container");

    if (!container) return;

    const accessToken = localStorage.getItem("access_token");
    const trekContainer = document.getElementById("trek-api-content");
    const trekSlug = trekContainer?.dataset.slug;

    if (!accessToken) {
        container.innerHTML = `
            <p>Please log in to submit a review.</p>
            <a href="/login/" class="btn btn-success">Login</a>
        `;
        return;
    }

    if (!trekSlug) {
        container.textContent = "Unable to identify this trek.";
        return;
    }

    container.innerHTML = `
        <form id="jwt-review-form">
            <div class="mb-3">
                <label for="review-rating" class="form-label">Rating</label>
                <select id="review-rating" class="form-select" required>
                    <option value="">Choose rating</option>
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Very Good</option>
                    <option value="3">3 - Good</option>
                    <option value="2">2 - Fair</option>
                    <option value="1">1 - Poor</option>
                </select>
            </div>

            <div class="mb-3">
                <label for="review-comment" class="form-label">Your Review</label>
                <textarea id="review-comment" class="form-control"
                    rows="4" placeholder="Write your trekking experience..."
                    required></textarea>
            </div>

            <button type="submit" class="btn btn-success" id="review-submit">
                Submit Review
            </button>
        </form>

        <div id="review-message" class="mt-3"></div>
    `;

    const form = document.getElementById("jwt-review-form");
    const message = document.getElementById("review-message");
    const button = document.getElementById("review-submit");

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        button.disabled = true;
        button.textContent = "Submitting...";

        try {
            const response = await fetch(
                `/api/v1/treks/${encodeURIComponent(trekSlug)}/reviews/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${accessToken}`
                    },
                    body: JSON.stringify({
                        rating: document.getElementById("review-rating").value,
                        comment: document.getElementById("review-comment").value
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || JSON.stringify(data)
                );
            }

            message.innerHTML =
                '<div class="alert alert-success">Review submitted successfully!</div>';

            form.reset();
            window.location.reload();

        } catch (error) {
            message.innerHTML =
                `<div class="alert alert-danger">${error.message}</div>`;
        } finally {
            button.disabled = false;
            button.textContent = "Submit Review";
        }
    });
});
