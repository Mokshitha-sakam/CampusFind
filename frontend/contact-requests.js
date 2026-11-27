const API_URL = "https://campusfind-kvau.onrender.com";
const token = localStorage.getItem("token");

const requestsList = document.getElementById("requestsList");

if (!token) {
    window.location.href = "login.html";
}

async function loadRequests() {
    requestsList.textContent = "Loading requests...";

    try {
        const response = await fetch(
            `${API_URL}/api/items/contact/received`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load requests");
        }

        displayRequests(result.requests || []);

    } catch (error) {
        requestsList.textContent = error.message;
    }
}

function displayRequests(requests) {
    requestsList.innerHTML = "";

    if (requests.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-results";
        empty.textContent = "No contact requests received yet.";
        requestsList.appendChild(empty);
        return;
    }

    requests.forEach(request => {
        const card = document.createElement("article");
        card.className = "my-item-card";

        const content = document.createElement("div");
        content.className = "my-item-content";

        const title = document.createElement("h3");
        title.textContent = request.item?.title || "Item no longer available";

        const sender = document.createElement("p");
        sender.textContent = `From: ${request.sender?.name || "Student"}`;

        const message = document.createElement("p");
        message.textContent = request.message;

        const date = document.createElement("p");
        date.textContent = `Received: ${new Date(request.createdAt).toLocaleString("en-IN")}`;

        const status = document.createElement("span");
        status.className = "my-item-status active";
        status.textContent = request.status;

        content.append(title, sender, message, date, status);
        card.appendChild(content);
        requestsList.appendChild(card);
    });
}

document.getElementById("refreshRequests")
    .addEventListener("click", loadRequests);

loadRequests();

