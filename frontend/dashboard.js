
const user = JSON.parse(localStorage.getItem("user") || "null");
const token = localStorage.getItem("token");

if (!token || !user) {
    window.location.href = "login.html";
} else {
    document.getElementById("welcome").textContent =
        `Welcome, ${user.name || "Student"}!`;

    if (user.role === "admin") {
        document.getElementById("portalLabel").textContent = "ADMIN ACCOUNT - STUDENT PORTAL";

        document.getElementById("adminAccess").style.display = "block";

        document.getElementById("adminNavLink").style.display =
            "inline-block";
    }
}

document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});
