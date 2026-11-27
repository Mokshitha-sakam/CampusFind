
const API_URL = "https://campusfind-kvau.onrender.com";
const token = localStorage.getItem("token");

const claimsContainer = document.getElementById("claimsContainer");
const refreshButton = document.getElementById("refreshRequests");

if (!token) {
    window.location.href = "login.html";
}

async function loadClaims() {
    claimsContainer.textContent = "Loading requests...";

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

        displayClaims(result.requests || []);

    } catch (error) {
        claimsContainer.textContent = error.message;
    }
}

function displayClaims(requests) {
    claimsContainer.innerHTML = "";

    if (requests.length === 0) {
        claimsContainer.textContent = "No contact requests received.";
        return;
    }

    requests.forEach(request => {
        const card = document.createElement("article");
        card.className = "my-item-card";

        const title = document.createElement("h3");
        title.textContent = request.item?.title || "Item unavailable";

        const sender = document.createElement("p");
        sender.textContent = `From: ${request.sender?.name || "Student"}`;

        const message = document.createElement("p");
        message.textContent = `Message: ${request.message}`;

        const status = document.createElement("p");
        status.textContent = `Status: ${request.status}`;

        card.append(title, sender, message, status);

        if (request.status === "Pending") {
            const approveButton = document.createElement("button");
            approveButton.textContent = "Approve";
            approveButton.addEventListener("click", () => {
                updateClaim(request._id, "Approved");
            });

            const rejectButton = document.createElement("button");
            rejectButton.textContent = "Reject";
            rejectButton.addEventListener("click", () => {
                updateClaim(request._id, "Rejected");
            });

            card.append(approveButton, rejectButton);
        }

        claimsContainer.appendChild(card);
    });
}

async function updateClaim(requestId, status) {
    try {
        const response = await fetch(
            `${API_URL}/api/items/contact/${requestId}/status`,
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
            throw new Error(result.message || "Unable to update claim");
        }

        alert(result.message);
        loadClaims();

    } catch (error) {
        alert(error.message);
    }
}

refreshButton.addEventListener("click", loadClaims);

loadClaims();

