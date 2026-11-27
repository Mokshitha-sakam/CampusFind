const API_URL = "https://campusfind-kvau.onrender.com";

const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

// Admin authentication
if (!token || !user) {
    window.location.href = "login.html";
} else if (user.role !== "admin") {
    alert("Access denied. Admin only.");
    window.location.href = "dashboard.html";
}

// Reusable admin API function
async function adminFetch(endpoint, options = {}) {
    const response = await fetch(`${API_URL}/api/admin/${endpoint}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers
        }
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Unable to complete request");
    }

    return result;
}

// Load dashboard statistics
async function loadStatistics() {
    try {
        const result = await adminFetch("stats");
        const stats = result.stats;

        document.getElementById("totalUsers").textContent = stats.totalUsers;
        document.getElementById("totalItems").textContent = stats.totalItems;
        document.getElementById("activeItems").textContent = stats.activeItems;
        document.getElementById("resolvedItems").textContent = stats.resolvedItems;
        document.getElementById("totalRequests").textContent = stats.totalRequests;

    } catch (error) {
        console.error("Statistics error:", error.message);
    }
}

// Update item status
async function updateItemStatus(itemId, status) {
    try {
        const result = await adminFetch(`items/${itemId}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status })
        });

        alert(result.message);

        await loadAdminItems();
        await loadStatistics();

    } catch (error) {
        alert(error.message);
    }
}

// Load all reported items
async function loadAdminItems() {
    const container = document.getElementById("adminItemsContainer");
    container.textContent = "Loading items...";

    try {
        const result = await adminFetch("items");
        container.innerHTML = "";

        if (!result.items || result.items.length === 0) {
            container.textContent = "No reported items found.";
            return;
        }

        result.items.forEach(item => {
            const card = document.createElement("article");
            card.className = "my-item-card";

            const title = document.createElement("h3");
            title.textContent = item.title;

            const details = document.createElement("p");
            details.textContent =
                `Type: ${item.reportType} | Category: ${item.category}`;

            const location = document.createElement("p");
            location.textContent = `Location: ${item.location}`;

            const owner = document.createElement("p");
            owner.textContent =
                `Posted by: ${item.postedBy?.name || "Unknown"}`;

            const date = document.createElement("p");
            date.textContent =
                `Date: ${item.date ? new Date(item.date).toLocaleDateString() : "Not available"}`;

            const status = document.createElement("p");
            status.textContent = `Current status: ${item.status}`;

            const button = document.createElement("button");

            if (item.status === "Active") {
                button.textContent = "Mark as Resolved";
                button.addEventListener("click", () => {
                    updateItemStatus(item._id, "Resolved");
                });
            } else {
                button.textContent = "Mark as Active";
                button.addEventListener("click", () => {
                    updateItemStatus(item._id, "Active");
                });
            }

            card.append(title, details, location, owner, date, status, button);
            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}

// Update contact request status
async function updateRequestStatus(requestId, status) {
    try {
        const response = await fetch(
            `${API_URL}/api/admin/requests/${requestId}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to update request");
        }

        alert(result.message || "Request updated successfully");

        await loadAdminRequests();
        await loadStatistics();

    } catch (error) {
        alert(error.message);
    }
}

// Load all contact requests
async function loadAdminRequests() {
    const container = document.getElementById("adminRequestsContainer");
    container.textContent = "Loading requests...";

    try {
        const result = await adminFetch("requests");
        container.innerHTML = "";

        if (!result.requests || result.requests.length === 0) {
            container.textContent = "No contact requests found.";
            return;
        }

        result.requests.forEach(request => {
            const card = document.createElement("article");
            card.className = "my-item-card";

            const title = document.createElement("h3");
            title.textContent = request.item?.title || "Item unavailable";

            const sender = document.createElement("p");
            sender.textContent =
                `From: ${request.sender?.name || "Unknown"}`;

            const recipient = document.createElement("p");
            recipient.textContent =
                `To: ${request.recipient?.name || "Unknown"}`;

            const message = document.createElement("p");
            message.textContent = `Message: ${request.message}`;

            const status = document.createElement("p");
            status.textContent = `Status: ${request.status}`;

            card.append(title, sender, recipient, message, status);

            // Show action buttons only for pending requests
            if (request.status === "Pending") {
                const approveButton = document.createElement("button");
                approveButton.textContent = "Approve";

                approveButton.addEventListener("click", () => {
                    updateRequestStatus(request._id, "Approved");
                });

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Reject";
                rejectButton.style.background = "#dc4545";
                rejectButton.style.marginLeft = "8px";

                rejectButton.addEventListener("click", () => {
                    updateRequestStatus(request._id, "Rejected");
                });

                card.append(approveButton, rejectButton);
            }

            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}

// Refresh buttons
document.getElementById("refreshItems")
    .addEventListener("click", loadAdminItems);

document.getElementById("refreshRequests")
    .addEventListener("click", loadAdminRequests);

// Logout
document.getElementById("logoutButton")
    .addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });

// Initial dashboard loading
if (token && user?.role === "admin") {
    loadStatistics();
    loadAdminItems();
    loadAdminRequests();
}

