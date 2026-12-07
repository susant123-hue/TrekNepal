
document.addEventListener("DOMContentLoaded", function () {

    const results = document.getElementById("blog-results");
    const loading = document.getElementById("blog-loading");
    const errorBox = document.getElementById("blog-error");
    const categoriesContainer = document.getElementById("blog-categories");
    const pagination = document.getElementById("blog-pagination");
    const searchInput = document.getElementById("blog-search");

    let selectedCategory = "";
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

    async function loadCategories() {

        const data = await fetchAPI("/api/v1/categories/");
        const categories = data.results || data;

        categoriesContainer.innerHTML = `
            <button class="btn ${selectedCategory === "" ? "btn-success" : "btn-outline-success"} me-2 mb-2"
                    data-category="">
                All Posts
            </button>
        `;

        categories.forEach(category => {

            const button = document.createElement("button");

            button.className =
                `btn ${selectedCategory === category.slug ? "btn-success" : "btn-outline-success"} me-2 mb-2`;

            button.dataset.category = category.slug;
            button.textContent = category.name;

            categoriesContainer.appendChild(button);
        });
    }

    function displayPosts(posts) {

        if (!posts.length) {
            results.innerHTML = `
                <div class="col-12 text-center py-5">
                    <h4>No blog posts found.</h4>
                    <p class="text-muted">
                        Try another search or category.
                    </p>
                </div>
            `;
            return;
        }

        results.innerHTML = posts.map(post => {

            const image = post.cover_image
                ? `<img src="${escapeHTML(post.cover_image)}"
                     class="card-img-top"
                     alt="${escapeHTML(post.title)}"
                     style="height:220px;object-fit:cover;">`
                : `<div class="bg-success text-white d-flex align-items-center justify-content-center"
                     style="height:220px;">
                     <h3>TrekNepal</h3>
                   </div>`;

            const date = post.published_at
                ? new Date(post.published_at).toLocaleDateString()
                : "";

            return `
                <div class="col-md-6 col-lg-4">
                    <div class="card h-100 shadow-sm border-0">

                        ${image}

                        <div class="card-body d-flex flex-column">

                            <span class="badge bg-success mb-2 align-self-start">
                                ${escapeHTML(post.category_name || "Travel")}
                            </span>

                            <h5 class="card-title fw-bold">
                                ${escapeHTML(post.title)}
                            </h5>

                            <p class="card-text text-muted">
                                ${escapeHTML(post.excerpt)}
                            </p>

                            <p class="small text-muted">
                                By ${escapeHTML(post.author_username || "TrekNepal")}
                            </p>

                            <p class="small text-muted">
                                ${escapeHTML(date)}
                            </p>

                            <a href="/blog/${encodeURIComponent(post.slug)}/"
                               class="btn btn-success mt-auto">
                                Read More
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

    async function loadPosts(page = 1) {

        currentPage = page;

        loading.classList.remove("d-none");
        errorBox.classList.add("d-none");
        results.innerHTML = "";
        pagination.innerHTML = "";

        const params = new URLSearchParams();

        if (searchInput.value.trim()) {
            params.append("search", searchInput.value.trim());
        }

        if (selectedCategory) {
            params.append("category__slug", selectedCategory);
        }

        params.append("page", page);

        try {

            const data = await fetchAPI(
                "/api/v1/posts/?" + params.toString()
            );

            displayPosts(data.results || data);
            displayPagination(data);

        } catch (error) {

            errorBox.textContent =
                "Unable to load blog posts. Please try again.";

            errorBox.classList.remove("d-none");

            console.error(error);

        } finally {
            loading.classList.add("d-none");
        }
    }

    categoriesContainer.addEventListener("click", async function (event) {

        const button = event.target.closest("[data-category]");

        if (!button) return;

        selectedCategory = button.dataset.category;

        try {
            await loadCategories();
            await loadPosts(1);
        } catch (error) {
            console.error(error);
        }
    });

    document.getElementById("blog-filter-form")
        .addEventListener("submit", function (event) {
            event.preventDefault();
            loadPosts(1);
        });

    pagination.addEventListener("click", function (event) {

        const button = event.target.closest("[data-page]");

        if (button) {
            loadPosts(Number(button.dataset.page));
        }
    });

    async function initialize() {

        try {
            await loadCategories();
            await loadPosts(1);

        } catch (error) {

            loading.classList.add("d-none");

            errorBox.textContent =
                "Unable to initialize the Blog page.";

            errorBox.classList.remove("d-none");

            console.error(error);
        }
    }

    initialize();

});
