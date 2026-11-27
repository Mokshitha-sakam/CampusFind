const API_URL = "https://campusfind-kvau.onrender.com";

const itemForm = document.getElementById("itemForm");
const message = document.getElementById("message");
const imageInput = document.getElementById("image");
const imagePreview = document.getElementById("imagePreview");
const submitButton = itemForm.querySelector('button[type="submit"]');

if (!localStorage.getItem("token")) {
    window.location.href = "login.html";
}

imageInput.addEventListener("change", () => {
    imagePreview.innerHTML = "";

    const file = imageInput.files[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
        message.textContent = "Please select a JPG, PNG or WEBP image.";
        imageInput.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        message.textContent = "Image must be smaller than 5 MB.";
        imageInput.value = "";
        return;
    }

    message.textContent = "";

    const preview = document.createElement("img");
    preview.src = URL.createObjectURL(file);
    preview.alt = "Selected item image preview";
    imagePreview.appendChild(preview);
});

itemForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    message.textContent = "";

    const formData = new FormData(itemForm);

    try {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        const response = await fetch(`${API_URL}/api/items`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`
            },
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Submission failed");
        }

        message.textContent = "Item reported successfully!";
        itemForm.reset();
        imagePreview.innerHTML = "";

    } catch (error) {
        message.textContent = error.message;
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Item Report";
    }
});

