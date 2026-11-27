const API_URL = "https://campusfind-kvau.onrender.com";
const token = localStorage.getItem("token");

const itemsList = document.getElementById("myItemsList");
const refreshBtn = document.getElementById("refreshBtn");

if (!token) {
    window.location.href = "login.html";
}

async function loadMyReports() {
    itemsList.textContent = "Loading your reports...";

    try {
        const response = await fetch(`${API_URL}/api/items/my`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load reports");
        }

        const items = result.items || [];

        document.getElementById("totalCount").textContent = items.length;
        document.getElementById("activeCount").textContent =
            items.filter(item => item.status === "Active").length;
        document.getElementById("resolvedCount").textContent =
            items.filter(item => item.status === "Resolved").length;

        itemsList.innerHTML = "";

        if (items.length === 0) {
            itemsList.textContent = "You have not submitted any reports yet.";
            return;
        }

        items.forEach(item => {
            const card = document.createElement("article");
            card.className = "my-item-card";

            const image = document.createElement("img");
            image.className = "my-item-image";
            image.alt = item.title;

            if (item.image) {
                image.src = `${API_URL}${item.image}`;
            } else {
                image.src = "https://placehold.co/600x350?text=No+Image";
            }

            const content = document.createElement("div");
            content.className = "my-item-content";

            const type = document.createElement("span");
            type.className = "my-item-type";
            type.textContent = item.reportType;

            const title = document.createElement("h3");
            title.textContent = item.title;

            const description = document.createElement("p");
            description.textContent = item.description;

            const category = document.createElement("p");
            category.textContent = `Category: ${item.category}`;

            const location = document.createElement("p");
            location.textContent = `Location: ${item.location}`;

            const date = document.createElement("p");
            date.textContent = `Date: ${new Date(item.date).toLocaleDateString()}`;

            const status = document.createElement("span");
            status.className = `my-item-status ${item.status.toLowerCase()}`;
            status.textContent = item.status;

            const actions = document.createElement("div");
            actions.className = "my-item-actions";

            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";
            editBtn.className = "my-edit-btn";
            editBtn.addEventListener("click", () => editItem(item));

            const statusBtn = document.createElement("button");
            statusBtn.textContent =
                item.status === "Active" ? "Mark Resolved" : "Mark Active";
            statusBtn.className = "my-status-btn";
            statusBtn.addEventListener("click", () => toggleStatus(item));

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.className = "my-delete-btn";
            deleteBtn.addEventListener("click", () => deleteItem(item._id));

            actions.append(editBtn, statusBtn, deleteBtn);
            content.append(type, title, description, category, location, date, status, actions);
            card.append(image, content);
            itemsList.appendChild(card);
        });

    } catch (error) {
        itemsList.textContent = error.message;
    }
}

async function editItem(item) {
    const title = prompt("Enter item title:", item.title);
    if (title === null) return;

    const description = prompt("Enter description:", item.description);
    if (description === null) return;

    const location = prompt("Enter location:", item.location);
    if (location === null) return;

    if (!title.trim() || !description.trim() || !location.trim()) {
        alert("Please fill in all fields.");
        return;
    }

    await updateItem(item._id, {
        title: title.trim(),
        description: description.trim(),
        location: location.trim()
    });
}

async function toggleStatus(item) {
    const newStatus = item.status === "Active" ? "Resolved" : "Active";

    await updateItem(item._id, { status: newStatus });
}

async function updateItem(id, data) {
    try {
        const response = await fetch(`${API_URL}/api/items/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Update failed");
        }

        alert("Report updated successfully!");
        loadMyReports();

    } catch (error) {
        alert(error.message);
    }
}

async function deleteItem(id) {
    if (!confirm("Are you sure you want to delete this report?")) return;

    try {
        const response = await fetch(`${API_URL}/api/items/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Delete failed");
        }

        alert("Report deleted successfully!");
        loadMyReports();

    } catch (error) {
        alert(error.message);
    }
}

refreshBtn.addEventListener("click", loadMyReports);

loadMyReports();

