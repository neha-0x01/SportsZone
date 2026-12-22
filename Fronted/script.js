
// SPORTSZONE - FRONTEND JAVASCRIPT

// 1. Search functionality
const searchBtn = document.getElementById("searchBtn");
const header = document.querySelector(".header");

const searchInput = document.createElement("input");
searchInput.type = "text";
searchInput.placeholder = "Search sports news...";
searchInput.className = "search-input";
searchInput.style.display = "none";

if (header && searchBtn) {
    header.appendChild(searchInput);

    searchBtn.addEventListener("click", function () {
        if (searchInput.style.display === "none") {
            searchInput.style.display = "block";
            searchInput.focus();
        } else {
            searchInput.style.display = "none";
            searchInput.value = "";
            filterNews();
        }
    });
}
// 2. Search news by title or description


function filterNews() {
      const newsCards = document.querySelectorAll(".news-card");
    const searchValue = searchInput.value.toLowerCase().trim();

    newsCards.forEach(function (card) {
        const cardText = card.innerText.toLowerCase();
       const activeFilter = document.querySelector(".filter-btn.active");

const selectedCategory = activeFilter
    ? activeFilter.dataset.category
    : "all";

        const matchesSearch = cardText.includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            card.dataset.category === selectedCategory;

        card.style.display =
            matchesSearch && matchesCategory ? "block" : "none";
    });
}

searchInput.addEventListener("input", filterNews);

// 3. Category filter
const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {

        filterButtons.forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        filterNews();
    });
});

// 4. Explore news button
const exploreButton = document.querySelector(".hero-btn");

if (exploreButton) {
    exploreButton.addEventListener("click", function () {
        const newsSection = document.querySelector("#news");

        if (newsSection) {
            newsSection.scrollIntoView({
                behavior: "smooth"
            });
        }
    });
}
// 5. Website loaded message
console.log("SportsZone website loaded successfully!");




// NEWS DETAILS PAGE FUNCTIONALITY



// SPORTSZONE BACKEND API
const API_URL = "https://sportszone-eiai.onrender.com/api/news";


// NEWS DETAILS PAGE - LOAD NEWS FROM MONGODB

const newsDetail = document.getElementById("newsDetail");

if (newsDetail) {
    async function loadNewsDetails() {
        const params = new URLSearchParams(window.location.search);
        const newsId = params.get("id");

        if (!newsId) {
            newsDetail.innerHTML = "<h2>News not found!</h2>";
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${newsId}`);
            const result = await response.json();

            if (result.success && result.data) {
                const news = result.data;

                newsDetail.innerHTML = `
                    <div class="news-detail-card">
                        <img src="${news.image}" class="news-detail-image" alt="${news.title}">

                        <div class="news-detail-content">
                            <span class="news-detail-category">${news.category}</span>
                            <h1 class="news-detail-title">${news.title}</h1>
                            <p class="news-detail-date">
                                ${new Date(news.date).toLocaleDateString("en-IN")}
                            </p>
                            <p class="news-detail-description">${news.description}</p>
                        </div>
                    </div>
                `;
            } else {
                newsDetail.innerHTML = "<h2>News not found!</h2>";
            }
        } catch (error) {
            console.log("Error loading news details:", error);
            newsDetail.innerHTML = "<h2>Unable to load news.</h2>";
        }
    }

    loadNewsDetails();
}


// Load news from MongoDB
async function loadNews() {
    const newsGrid = document.getElementById("newsGrid");

    if (!newsGrid) return;

    try {
        const response = await fetch(API_URL);
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            newsGrid.innerHTML = result.data.map(news => `
                <article class="news-card" data-category="${news.category.toLowerCase()}">
                    <div class="news-image ${news.category.toLowerCase()}-image"
                         style="background-image: url('${news.image}')"></div>

                    <div class="news-content">
                        <span>${news.category.toUpperCase()}</span>
                        <h3>${news.title}</h3>
                        <p>${news.description}</p>
                        <a href="news-details.html?id=${news._id}">Read More →</a>
                    </div>
                </article>
            `).join("");
        } else {
            newsGrid.innerHTML = "<p>No news available yet.</p>";
        }

    } catch (error) {
        console.log("Error loading news:", error);
        newsGrid.innerHTML = "<p>Unable to load news. Please try again.</p>";
    }
}

// Load news when page opens
loadNews();

// MATCH CENTRE - LOAD MATCHES FROM MONGODB

const MATCH_API_URL = "https://sportszone-eiai.onrender.com/api/matches";

async function loadMatches() {
    const matchGrid = document.getElementById("matchGrid");

    if (!matchGrid) return;

    try {
        const response = await fetch(MATCH_API_URL);
        const result = await response.json();

        if (result.success && result.data.length > 0) {
            matchGrid.innerHTML = result.data.map(match => `
                <div class="score-card">
                    <span class="sport-name">${match.sport.toUpperCase()}</span>

                    <h3>${match.team1Name} <span>vs</span> ${match.team2Name}</h3>

                    <div class="score">
                        ${match.team1Score} - ${match.team2Score}
                    </div>

                    <p>
                        ${match.matchTime ? match.matchTime + " · " : ""}
                        ${match.status}
                    </p>
                </div>
            `).join("");
        } else {
            matchGrid.innerHTML = "<p>No match updates available yet.</p>";
        }

    } catch (error) {
        console.log("Error loading matches:", error);
        matchGrid.innerHTML = "<p>Unable to load match updates.</p>";
    }
}

loadMatches();