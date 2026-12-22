
const API_URL = "https://sportszone-eiai.onrender.com/api/news";
const TOKEN = localStorage.getItem("adminToken");

// Check Admin Login
if (!TOKEN) {
    window.location.href = "index.html";
}

const newsForm = document.getElementById("newsForm");
const newsList = document.getElementById("adminNewsList");
const message = document.getElementById("message");

const newsId = document.getElementById("newsId");
const title = document.getElementById("title");
const category = document.getElementById("category");
const image = document.getElementById("image");
const description = document.getElementById("description");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

// API Request Helper
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${TOKEN}`,
            ...options.headers
        }
    });

    const result = await response.json();

    if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("adminToken");
        window.location.href = "index.html";
        throw new Error("Session expired. Please login again.");
    }

    if (!response.ok || result.success === false) {
        throw new Error(result.message || "Something went wrong");
    }

    return result;
}

// Load All News
async function loadAdminNews() {
    newsList.innerHTML = "<p>Loading news...</p>";

    try {
        const result = await apiRequest(API_URL);

        if (!result.data || result.data.length === 0) {
            newsList.innerHTML = "<p>No news available.</p>";
            return;
        }

        newsList.innerHTML = result.data.map(news => `
            <div class="admin-news-card">
                <h3>${escapeHTML(news.title)}</h3>
                <p>Category: ${escapeHTML(news.category)}</p>
                <p>${escapeHTML(news.description)}</p>
                <button class="edit-btn" data-id="${news._id}">Edit</button>
                <button class="delete-btn" data-id="${news._id}">Delete</button>
            </div>
        `).join("");

    } catch (error) {
        newsList.textContent = error.message;
    }
}

// Protect against HTML injection in displayed text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Add or Update News
newsForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const id = newsId.value;

    const newsData = {
        title: title.value.trim(),
        category: category.value,
        image: image.value.trim(),
        description: description.value.trim()
    };

    try {
        const url = id ? `${API_URL}/${id}` : API_URL;
        const method = id ? "PUT" : "POST";

        await apiRequest(url, {
            method: method,
            body: JSON.stringify(newsData)
        });

        message.style.color = "green";
        message.textContent = id
            ? "News updated successfully!"
            : "News added successfully!";

        resetForm();
        loadAdminNews();

    } catch (error) {
        message.style.color = "red";
        message.textContent = error.message;
    }
});

// Edit or Delete News
newsList.addEventListener("click", async function (event) {
    const id = event.target.dataset.id;

    if (!id) return;

    if (event.target.classList.contains("edit-btn")) {
        try {
            const result = await apiRequest(`${API_URL}/${id}`);
            const news = result.data;

            newsId.value = news._id;
            title.value = news.title;
            category.value = news.category;
            image.value = news.image;
            description.value = news.description;

            document.getElementById("formTitle").textContent = "Edit News";
            submitBtn.textContent = "Update News";
            cancelBtn.hidden = false;

            window.scrollTo({ top: 0, behavior: "smooth" });

        } catch (error) {
            message.style.color = "red";
            message.textContent = error.message;
        }
    }

    if (event.target.classList.contains("delete-btn")) {
        if (!confirm("Are you sure you want to delete this news?")) {
            return;
        }

        try {
            await apiRequest(`${API_URL}/${id}`, {
                method: "DELETE"
            });

            message.style.color = "green";
            message.textContent = "News deleted successfully!";
            loadAdminNews();

        } catch (error) {
            message.style.color = "red";
            message.textContent = error.message;
        }
    }
});

// Reset Form
function resetForm() {
    newsForm.reset();
    newsId.value = "";
    document.getElementById("formTitle").textContent = "Add New News";
    submitBtn.textContent = "Add News";
    cancelBtn.hidden = true;
}

// Cancel Edit
cancelBtn.addEventListener("click", resetForm);

// Logout
document.getElementById("logoutBtn").addEventListener("click", function () {
    localStorage.removeItem("adminToken");
    window.location.href = "index.html";
});

// Initial Load
loadAdminNews();
