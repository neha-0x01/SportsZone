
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


// MATCH UPDATES API
const MATCH_API_URL = "https://sportszone-eiai.onrender.com/api/matches";

const matchForm = document.getElementById("matchForm");
const matchList = document.getElementById("adminMatchList");
const matchMessage = document.getElementById("matchMessage");

const matchId = document.getElementById("matchId");
const sport = document.getElementById("sport");
const team1Name = document.getElementById("team1Name");
const team2Name = document.getElementById("team2Name");
const team1Score = document.getElementById("team1Score");
const team2Score = document.getElementById("team2Score");
const matchTime = document.getElementById("matchTime");
const matchStatus = document.getElementById("matchStatus");

const matchSubmitBtn = document.getElementById("matchSubmitBtn");
const matchCancelBtn = document.getElementById("matchCancelBtn");

// Load Matches
async function loadAdminMatches() {
    matchList.innerHTML = "<p>Loading matches...</p>";

    try {
        const result = await apiRequest(MATCH_API_URL);

        if (!result.data || result.data.length === 0) {
            matchList.innerHTML = "<p>No matches available.</p>";
            return;
        }

        matchList.innerHTML = result.data.map(match => `
            <div class="admin-news-card">
                <h3>${escapeHTML(match.sport)}: ${escapeHTML(match.team1Name)} vs ${escapeHTML(match.team2Name)}</h3>
                <p>${escapeHTML(match.team1Score)} - ${escapeHTML(match.team2Score)}</p>
                <p>${escapeHTML(match.matchTime)}</p>
                <p>Status: ${escapeHTML(match.status)}</p>
                <button class="match-edit-btn" data-id="${match._id}">Edit</button>
                <button class="match-delete-btn" data-id="${match._id}">Delete</button>
            </div>
        `).join("");

    } catch (error) {
        matchList.textContent = error.message;
    }
}

// Add or Update Match
matchForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const id = matchId.value;

    const matchData = {
        sport: sport.value,
        team1Name: team1Name.value.trim(),
        team2Name: team2Name.value.trim(),
        team1Score: team1Score.value.trim(),
        team2Score: team2Score.value.trim(),
        matchTime: matchTime.value.trim(),
        status: matchStatus.value
    };

    try {
        const url = id ? `${MATCH_API_URL}/${id}` : MATCH_API_URL;
        const method = id ? "PUT" : "POST";

        await apiRequest(url, {
            method,
            body: JSON.stringify(matchData)
        });

        matchMessage.style.color = "green";
        matchMessage.textContent = id
            ? "Match updated successfully!"
            : "Match added successfully!";

        resetMatchForm();
        loadAdminMatches();

    } catch (error) {
        matchMessage.style.color = "red";
        matchMessage.textContent = error.message;
    }
});

// Edit or Delete Match
matchList.addEventListener("click", async function (event) {
    const id = event.target.dataset.id;

    if (!id) return;

    if (event.target.classList.contains("match-edit-btn")) {
        const result = await apiRequest(MATCH_API_URL);
        const match = result.data.find(item => item._id === id);

        if (!match) return;

        matchId.value = match._id;
        sport.value = match.sport;
        team1Name.value = match.team1Name;
        team2Name.value = match.team2Name;
        team1Score.value = match.team1Score;
        team2Score.value = match.team2Score;
        matchTime.value = match.matchTime;
        matchStatus.value = match.status;

        document.getElementById("matchFormTitle").textContent = "Edit Match";
        matchSubmitBtn.textContent = "Update Match";
        matchCancelBtn.hidden = false;

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (event.target.classList.contains("match-delete-btn")) {
        if (!confirm("Are you sure you want to delete this match?")) return;

        try {
            await apiRequest(`${MATCH_API_URL}/${id}`, {
                method: "DELETE"
            });

            matchMessage.style.color = "green";
            matchMessage.textContent = "Match deleted successfully!";
            loadAdminMatches();

        } catch (error) {
            matchMessage.style.color = "red";
            matchMessage.textContent = error.message;
        }
    }
});

// Reset Match Form
function resetMatchForm() {
    matchForm.reset();
    matchId.value = "";
    document.getElementById("matchFormTitle").textContent = "Add New Match";
    matchSubmitBtn.textContent = "Add Match";
    matchCancelBtn.hidden = true;
}

matchCancelBtn.addEventListener("click", resetMatchForm);

// Initial Match Load
loadAdminMatches();
