const API_URL = "https://campusfind-kvau.onrender.com";
const itemDetails = document.getElementById("itemDetails");

async function loadItemDetails() {
    const params = new URLSearchParams(window.location.search);
    const itemId = params.get("id");

    if (!itemId) {
        itemDetails.textContent = "No item was selected.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/api/items`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load item");
        }

        const items = Array.isArray(result) ? result : result.items || [];
        const item = items.find(entry => entry._id === itemId);

        if (!item) {
            itemDetails.textContent = "Item not found. It may have been deleted.";
            return;
        }

        displayItem(item);

    } catch (error) {
        itemDetails.textContent = error.message;
    }
}

function displayItem(item) {
    itemDetails.innerHTML = "";

    const layout = document.createElement("section");
    layout.className = "details-card";

    const image = document.createElement("img");
    image.className = "details-image";
    image.alt = item.title;

    if (item.image) {
        image.src = `${API_URL}${item.image}`;
    } else {
        image.src = "https://placehold.co/800x500?text=No+Image";
    }

    const content = document.createElement("div");
    content.className = "details-content";

    const type = document.createElement("span");
    type.className = "details-type";
    type.textContent = item.reportType;

    const status = document.createElement("span");
    status.className = "details-status";
    status.textContent = item.status;

    const title = document.createElement("h1");
    title.textContent = item.title;

    const descriptionHeading = document.createElement("h3");
    descriptionHeading.textContent = "Description";

    const description = document.createElement("p");
    description.textContent = item.description;

    const category = document.createElement("p");
    category.textContent = `Category: ${item.category}`;

    const location = document.createElement("p");
    location.textContent = `Location: ${item.location}`;

    const date = document.createElement("p");
    date.textContent = `Date: ${new Date(item.date).toLocaleDateString("en-IN")}`;

    const reporter = document.createElement("p");
    reporter.textContent = `Reported by: ${item.postedBy?.name || "Student"}`;

    const badges = document.createElement("div");
    badges.className = "details-badges";
    badges.append(type, status);

    content.append(
        badges,
        title,
        descriptionHeading,
        description,
        category,
        location,
        date,
        reporter
    );

    layout.append(image, content);
    itemDetails.appendChild(layout);
}

loadItemDetails();

