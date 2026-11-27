const user = JSON.parse(localStorage.getItem("user") || "null");
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
} else {
    document.getElementById("welcome").textContent =
        `Welcome, ${user?.name || "Student"}!`;
}

document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

