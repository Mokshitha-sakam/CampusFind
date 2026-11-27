const API_URL = "http://127.0.0.1:5000";

document.getElementById("registerForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const form = event.target;
    const message = document.getElementById("message");

    const body = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        password: form.password.value
    };

    try {
        const response = await fetch(`${API_URL}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Registration failed");
        }

        message.textContent = "Registration successful! Please login.";
        form.reset();

    } catch (error) {
        message.textContent = error.message;
    }
});
