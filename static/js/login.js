
document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("jwt-login-form");
    const errorBox = document.getElementById("login-error");
    const loginButton = document.getElementById("login-button");

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        errorBox.classList.add("d-none");
        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        try {

            const response = await fetch("/api/v1/auth/token/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error("Invalid username or password.");
            }

            localStorage.setItem("access_token", data.access);
            localStorage.setItem("refresh_token", data.refresh);

            const redirectUrl =
                new URLSearchParams(window.location.search).get("next");

            window.location.href =
                redirectUrl && redirectUrl.startsWith("/")
                    ? redirectUrl
                    : "/";

        } catch (error) {

            errorBox.textContent = error.message;
            errorBox.classList.remove("d-none");

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = "Login";

        }

    });

});
