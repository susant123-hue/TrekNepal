
document.addEventListener("DOMContentLoaded", function () {

    const trekContainer = document.getElementById("home-treks");
    const postContainer = document.getElementById("home-posts");

    const API_BASE = "/api/v1/";

    async function fetchAPI(endpoint) {
        const response = await fetch(API_BASE + endpoint);

        if (!response.ok) {
            throw new Error("Unable to load " + endpoint);
        }

        return await response.json();
    }

    function getImage(image) {
        return image || "";
    }

    function displayTreks(treks) {

        if (!treks.length) {
            trekContainer.innerHTML =
                '<p class="text-center text-muted">No treks available yet.</p>';
            return;
        }

        trekContainer.innerHTML = treks.map(trek => {

            const image = getImage(trek.cover_image);

            return `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 shadow-sm border-0">

                        ${image
                            ? `<img src="${image}" class="card-img-top"
                                alt="${escapeHTML(trek.name)}"
                                style="height:230px;object-fit:cover;">`
                            : `<div class="bg-success text-white d-flex
                                align-items-center justify-content-center"
                                style="height:230px;">
                                <h3>TrekNepal</h3>
                               </div>`
                        }

                        <div class="card-body d-flex flex-column">

                            <h4 class="fw-bold">
                                ${escapeHTML(trek.name)}
                            </h4>

                            <p class="text-muted">
                                Region: ${escapeHTML(trek.region)}
                            </p>

                            <p>
                                <strong>Difficulty:</strong>
                                ${escapeHTML(trek.difficulty)}
                            </p>

                            <p>
                                <strong>Duration:</strong>
                                ${trek.duration_days} days
                            </p>

                            <p>
                                <strong>Maximum Altitude:</strong>
                                ${trek.max_altitude_m} metres
                            </p>

                            <p>
                                <strong>Rating:</strong>
                                ${trek.average_rating
                                    ? "⭐ " + Number(trek.average_rating).toFixed(1) + "/5"
                                    : "No ratings yet"
                                }
                            </p>

                            <p>
                                <strong>Reviews:</strong>
                                ${trek.review_count ?? 0}
                            </p>

                            <a href="/treks/${encodeURIComponent(trek.slug)}/"
                               class="btn btn-success mt-auto">
                                View Details
                            </a>

                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function displayPosts(posts) {

        if (!posts.length) {
            postContainer.innerHTML =
                '<p class="text-center text-muted">No published posts available yet.</p>';
            return;
        }

        postContainer.innerHTML = posts.map(post => {

            const image = getImage(post.cover_image);

            return `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 shadow-sm border-0">

                        ${image
                            ? `<img src="${image}" class="card-img-top"
                                alt="${escapeHTML(post.title)}"
                                style="height:220px;object-fit:cover;">`
                            : `<div class="bg-secondary text-white d-flex
                                align-items-center justify-content-center"
                                style="height:220px;">
                                <h3>TrekNepal Blog</h3>
                               </div>`
                        }

                        <div class="card-body d-flex flex-column">

                            <h5 class="fw-bold">
                                ${escapeHTML(post.title)}
                            </h5>

                            <p class="text-muted">
                                ${escapeHTML(post.excerpt || "")}
                            </p>

                            <p class="small text-muted">
                                By ${escapeHTML(post.author_username || "TrekNepal")}
                            </p>

                            <a href="/blog/${encodeURIComponent(post.slug)}/"
                               class="btn btn-outline-success mt-auto">
                                Read More
                            </a>

                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    async function loadHomePage() {

        try {
            const [trekData, postData] = await Promise.all([
                fetchAPI("treks/?ordering=-average_rating&page_size=3"),
                fetchAPI("posts/?page_size=3")
            ]);

            const treks = Array.isArray(trekData)
                ? trekData
                : trekData.results || [];

            const posts = Array.isArray(postData)
                ? postData
                : postData.results || [];

            displayTreks(treks.slice(0, 3));
            displayPosts(posts.slice(0, 3));

        } catch (error) {

            trekContainer.innerHTML =
                '<p class="text-danger text-center">Unable to load treks. Please try again later.</p>';

            postContainer.innerHTML =
                '<p class="text-danger text-center">Unable to load blog posts. Please try again later.</p>';

            console.error(error);
        }
    }

    loadHomePage();

});
