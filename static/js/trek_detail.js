
document.addEventListener("DOMContentLoaded", async function () {

    const container = document.getElementById("trek-api-content");
    const reviewsContainer = document.getElementById("trek-api-reviews");

    if (!container || !reviewsContainer) return;

    const slug = container.dataset.slug;

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    try {

        const response = await fetch(
            `/api/v1/treks/${encodeURIComponent(slug)}/`
        );

        if (!response.ok) {
            throw new Error("Unable to load trek.");
        }

        const trek = await response.json();

        container.innerHTML = `
            ${trek.cover_image
                ? `<img src="${escapeHTML(trek.cover_image)}"
                    class="card-img-top"
                    style="height:400px;object-fit:cover;"
                    alt="${escapeHTML(trek.name)}">`
                : ""
            }

            <div class="card-body p-4">

                <h1 class="fw-bold">${escapeHTML(trek.name)}</h1>
                <h5 class="text-muted">${escapeHTML(trek.region)}</h5>

                <hr>

                <h4>About This Trek</h4>
                <p>${escapeHTML(trek.description)}</p>

                <div class="row mt-4">

                    <div class="col-md-4 mb-3">
                        <strong>Difficulty</strong>
                        <p>${escapeHTML(trek.difficulty)}</p>
                    </div>

                    <div class="col-md-4 mb-3">
                        <strong>Duration</strong>
                        <p>${trek.duration_days} days</p>
                    </div>

                    <div class="col-md-4 mb-3">
                        <strong>Maximum Altitude</strong>
                        <p>${trek.max_altitude_m} metres</p>
                    </div>

                    <div class="col-md-4 mb-3">
                        <strong>Best Season</strong>
                        <p>${escapeHTML(trek.best_season)}</p>
                    </div>

                </div>
            </div>
        `;

        const reviewResponse = await fetch(
            `/api/v1/treks/${encodeURIComponent(slug)}/reviews/`
        );

        if (!reviewResponse.ok) {
            throw new Error("Unable to load reviews.");
        }

        const reviews = await reviewResponse.json();

        const average = trek.average_rating
            ? Number(trek.average_rating).toFixed(1)
            : null;

        document.getElementById("average-rating").textContent =
            average ? `${average} / 5` : "No ratings yet";

        document.getElementById("review-count").textContent =
            `Based on ${trek.review_count} review${trek.review_count === 1 ? "" : "s"}`;

        if (!reviews.length) {
            reviewsContainer.innerHTML =
                '<p class="text-muted">No reviews yet. Be the first to review this trek!</p>';
        } else {
            reviewsContainer.innerHTML = reviews.map(review => `
                <div class="card shadow-sm mb-3 border-0">
                    <div class="card-body">

                        <h5 class="fw-bold">
                            ${escapeHTML(review.username)}
                        </h5>

                        <p class="text-warning">
                            ${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}
                            (${review.rating}/5)
                        </p>

                        <p>${escapeHTML(review.comment)}</p>

                        <small class="text-muted">
                            ${new Date(review.created_at).toLocaleDateString()}
                        </small>

                    </div>
                </div>
            `).join("");
        }

    } catch (error) {

        container.innerHTML =
            '<div class="alert alert-danger">Unable to load trek information.</div>';

        reviewsContainer.innerHTML =
            '<p class="text-danger">Unable to load reviews.</p>';

        console.error(error);
    }

});
