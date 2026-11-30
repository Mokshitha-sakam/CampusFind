
const API_URL = "https://campusfind-kvau.onrender.com";

document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const form = event.target;
    const message = document.getElementById("message");

    const body = {
        email: form.email.value.trim(),
        password: form.password.value
    };

    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Login failed");
        }

        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));

        // Redirect according to the user's role
        if (result.user.role === "admin") {
            window.location.href = "admin-dashboard.html";
        } else {
            window.location.href = "dashboard.html";
        }

    } catch (error) {
        message.textContent = error.message;
    }
});
