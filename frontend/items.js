const API_URL = "https://campusfind-kvau.onrender.com";

const itemsList = document.getElementById("itemsList");
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const sortFilter = document.getElementById("sortFilter");
const resultsCount = document.getElementById("resultsCount");

async function loadItems() {
    itemsList.innerHTML = "<p>Loading items...</p>";
    resultsCount.textContent = "Loading...";

    const params = new URLSearchParams();

    if (searchInput.value.trim()) {
        params.append("search", searchInput.value.trim());
    }

    if (typeFilter.value) {
        params.append("reportType", typeFilter.value);
    }

    if (categoryFilter.value) {
        params.append("category", categoryFilter.value);
    }

    if (statusFilter.value) {
        params.append("status", statusFilter.value);
    }

    try {
        const response = await fetch(
            `${API_URL}/api/items?${params.toString()}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load items");
        }

        const items = Array.isArray(result) ? result : result.items || [];

        const sortOrder = sortFilter ? sortFilter.value : "newest";

        items.sort((a, b) => {
            const dateA = new Date(a.date).getTime() || 0;
            const dateB = new Date(b.date).getTime() || 0;

            return sortOrder === "oldest"
                ? dateA - dateB
                : dateB - dateA;
        });

        displayItems(items);

    } catch (error) {
        itemsList.innerHTML = "";
        resultsCount.textContent = "Unable to load";

        const errorMessage = document.createElement("p");
        errorMessage.className = "empty-results";
        errorMessage.textContent = error.message;
        itemsList.appendChild(errorMessage);
    }
}

function displayItems(items) {
    itemsList.innerHTML = "";

    resultsCount.textContent =
        `${items.length} ${items.length === 1 ? "item" : "items"} found`;

    if (items.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-results";

        empty.innerHTML = `
            <div class="empty-icon">??</div>
            <h3>No items found</h3>
            <p>Try changing your search or filters.</p>
        `;

        itemsList.appendChild(empty);
        return;
    }

    items.forEach(item => {
        const card = document.createElement("article");
        card.className = "browse-item-card";

        const imageWrapper = document.createElement("div");
        imageWrapper.className = "browse-image-wrapper";

        if (item.image) {
            const image = document.createElement("img");
            image.src = `${API_URL}${item.image}`;
            image.alt = item.title || "Reported item";
            image.loading = "lazy";

            image.onerror = () => {
                image.remove();
                imageWrapper.classList.add("no-image");
                imageWrapper.textContent = "??";
            };

            imageWrapper.appendChild(image);
        } else {
            imageWrapper.classList.add("no-image");
            imageWrapper.textContent = "??";
        }

        const details = document.createElement("div");
        details.className = "browse-item-details";

        const badges = document.createElement("div");
        badges.className = "item-badges";

        const typeBadge = document.createElement("span");
        typeBadge.className =
            `item-type-badge ${item.reportType === "Lost" ? "lost-badge" : "found-badge"}`;
        typeBadge.textContent = item.reportType || "Report";

        const statusBadge = document.createElement("span");
        statusBadge.className =
            `item-status-badge ${item.status === "Resolved" ? "resolved-badge" : "active-badge"}`;
        statusBadge.textContent = item.status || "Active";

        badges.append(typeBadge, statusBadge);

        const title = document.createElement("h3");
        title.textContent = item.title || "Untitled item";

        const description = document.createElement("p");
        description.className = "browse-description";
        description.textContent = item.description || "No description provided.";

        const category = document.createElement("p");
        category.className = "browse-meta";
        category.textContent = `Category: ${item.category || "Other"}`;

        const location = document.createElement("p");
        location.className = "browse-meta";
        location.textContent = `?? ${item.location || "Location not specified"}`;

        const date = document.createElement("p");
        date.className = "browse-meta";

        const formattedDate = item.date
            ? new Date(item.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
            })
            : "Not specified";

        date.textContent = `?? ${formattedDate}`;

        const reporter = document.createElement("p");
        reporter.className = "browse-reporter";
        reporter.textContent =
            `Reported by: ${item.postedBy?.name || "Student"}`;

        const viewButton = document.createElement("button");
        viewButton.className = "view-details-btn";
        viewButton.textContent = "View Details";
        viewButton.addEventListener("click", () => {
            window.location.href = `item-details.html?id=${encodeURIComponent(item._id)}`;
        });

        details.append(
            badges,
            title,
            description,
            category,
            location,
            date,
            reporter,
            viewButton
        );

        card.append(imageWrapper, details);
        itemsList.appendChild(card);
    });
}

if (sortFilter) {
    sortFilter.addEventListener("change", loadItems);
}

document.getElementById("filterBtn")
    .addEventListener("click", loadItems);

document.getElementById("clearFiltersBtn")
    .addEventListener("click", () => {
        searchInput.value = "";
        typeFilter.value = "";
        categoryFilter.value = "";
        statusFilter.value = "";
        loadItems();
    });

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        loadItems();
    }
});

loadItems();



