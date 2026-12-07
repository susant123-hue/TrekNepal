
document.addEventListener("DOMContentLoaded", function () {
    const accessToken = localStorage.getItem("access_token");

    const loginLink = document.getElementById("jwt-login-link");
    const userStatus = document.getElementById("jwt-user-status");
    const logoutItem = document.getElementById("jwt-logout-item");
    const logoutButton = document.getElementById("jwt-logout-button");

    if (accessToken) {
        if (loginLink) loginLink.classList.add("d-none");
        if (userStatus) userStatus.classList.remove("d-none");
        if (logoutItem) logoutItem.classList.remove("d-none");
    }

    if (logoutButton) {
        logoutButton.addEventListener("click", function (event) {
            event.preventDefault();

            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");

            window.location.href = "/";
        });
    }
});
