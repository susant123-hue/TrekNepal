
document.addEventListener("DOMContentLoaded", function () {

    const results = document.getElementById("trek-results");
    const loading = document.getElementById("trek-loading");
    const errorBox = document.getElementById("trek-error");
    const pagination = document.getElementById("trek-pagination");

    const searchInput = document.getElementById("search");
    const regionSelect = document.getElementById("region");
    const difficultySelect = document.getElementById("difficulty");

    let currentPage = 1;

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

        return await response.json();
    }

    async function loadRegions() {
        const data = await fetchAPI("/api/v1/treks/");
        const treks = data.results || data;

        const regions = [...new Set(
            treks.map(trek => trek.region).filter(Boolean)
        )].sort();

        regionSelect.innerHTML =
            '<option value="">All Regions</option>';

        regions.forEach(region => {
            const option = document.createElement("option");
            option.value = region;
            option.textContent = region;
            regionSelect.appendChild(option);
        });
    }

    function displayTreks(treks) {

        if (!treks.length) {
            results.innerHTML = `
                <div class="col-12 text-center py-5">
                    <h4>No treks found</h4>
                    <p class="text-muted">
                        Try changing your search or filters.
                    </p>
                </div>
            `;
            return;
        }

        results.innerHTML = treks.map(trek => {

            const image = trek.cover_image
                ? `<img src="${escapeHTML(trek.cover_image)}"
                     class="card-img-top" alt="${escapeHTML(trek.name)}"
                     style="height:220px;object-fit:cover;">`
                : `<div class="bg-success text-white d-flex
                     justify-content-center align-items-center"
                     style="height:220px;">
                     <h3>TrekNepal</h3>
                   </div>`;

            return `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 shadow-sm border-0">

                        ${image}

                        <div class="card-body d-flex flex-column">

                            <h5 class="fw-bold">
                                ${escapeHTML(trek.name)}
                            </h5>

                            <p class="text-muted">
                                ${escapeHTML(trek.region)}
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
                                <strong>Best Season:</strong>
                                ${escapeHTML(trek.best_season)}
                            </p>

                            <p>
                                <strong>Rating:</strong>
                                ${trek.average_rating
                                    ? "⭐ " + Number(trek.average_rating).toFixed(1) + "/5"
                                    : "No ratings yet"}
                            </p>

                            <p>
                                <strong>Reviews:</strong>
                                ${trek.review_count ?? 0}
                            </p>

                            <a href="/treks/${encodeURIComponent(trek.slug)}/"
                               class="btn btn-outline-success mt-auto">
                                View Details
                            </a>

                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function displayPagination(data) {

        pagination.innerHTML = "";

        if (!data.results || !data.count) {
            return;
        }

        const pageCount = Math.ceil(data.count / 9);

        if (pageCount <= 1) {
            return;
        }

        if (data.previous) {
            pagination.innerHTML += `
                <li class="page-item">
                    <button class="page-link" data-page="${currentPage - 1}">
                        Previous
                    </button>
                </li>
            `;
        }

        pagination.innerHTML += `
            <li class="page-item active">
                <span class="page-link">
                    Page ${currentPage} of ${pageCount}
                </span>
            </li>
        `;

        if (data.next) {
            pagination.innerHTML += `
                <li class="page-item">
                    <button class="page-link" data-page="${currentPage + 1}">
                        Next
                    </button>
                </li>
            `;
        }
    }

    async function loadTreks(page = 1) {

        currentPage = page;

        loading.classList.remove("d-none");
        errorBox.classList.add("d-none");
        results.innerHTML = "";
        pagination.innerHTML = "";

        const params = new URLSearchParams();

        if (searchInput.value.trim()) {
            params.append("search", searchInput.value.trim());
        }

        if (regionSelect.value) {
            params.append("region", regionSelect.value);
        }

        if (difficultySelect.value) {
            params.append("difficulty", difficultySelect.value);
        }

        params.append("page", page);

        try {

            const data = await fetchAPI(
                "/api/v1/treks/?" + params.toString()
            );

            displayTreks(data.results || data);
            displayPagination(data);

        } catch (error) {

            errorBox.textContent =
                "Unable to load trekking destinations. Please try again.";

            errorBox.classList.remove("d-none");

        } finally {
            loading.classList.add("d-none");
        }
    }

    document.getElementById("trek-filter-form")
        .addEventListener("submit", function (event) {
            event.preventDefault();
            loadTreks(1);
        });

    document.getElementById("clear-filters")
        .addEventListener("click", function () {
            searchInput.value = "";
            regionSelect.value = "";
            difficultySelect.value = "";
            loadTreks(1);
        });

    pagination.addEventListener("click", function (event) {
        const button = event.target.closest("[data-page]");

        if (button) {
            loadTreks(Number(button.dataset.page));
        }
    });

    async function initialize() {
        try {
            await loadRegions();
            await loadTreks();
        } catch (error) {
            loading.classList.add("d-none");
            errorBox.textContent =
                "Unable to initialize the Trek listing page.";
            errorBox.classList.remove("d-none");
        }
    }

    initialize();

});
