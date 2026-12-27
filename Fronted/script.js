// SPORTSZONE - FRONTEND JAVASCRIPT

// 1. SEARCH AND CATEGORY FUNCTIONALITY

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

let selectedCategory = "all";
let allNewsData = [];

function filterNews() {
  const newsCards = document.querySelectorAll(".news-card");
  const searchValue = searchInput.value.toLowerCase().trim();

  newsCards.forEach(function (card) {
    const matchesSearch = card.innerText
      .toLowerCase()
      .includes(searchValue);

    const matchesCategory =
      selectedCategory === "all" ||
      card.dataset.category === selectedCategory;

    card.style.display =
      matchesSearch && matchesCategory ? "block" : "none";
  });
}


// 2. SEARCH NEWS

function runSearch() {
  if (searchInput.value.trim() === "") {
    searchInput.focus();
    return;
  }

  const category = searchInput.value.trim().toLowerCase();

  const filterButton = Array.from(
    document.querySelectorAll(".filter-btn")
  ).find(
    (button) => button.dataset.category === category
  );

  if (filterButton) {
    filterButton.click();
  } else {
    filterNews();
  }

  document.querySelector("#news").scrollIntoView({
    behavior: "smooth"
  });
}

if (searchInput && searchBtn) {
  searchInput.addEventListener("input", filterNews);

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      runSearch();
    }
  });

  searchBtn.addEventListener("click", runSearch);
}


// if (searchInput && searchBtn) {
//   searchInput.addEventListener("input", filterNews);

//   searchInput.addEventListener("keydown", function (event) {
//     if (event.key === "Enter") {
//       runSearch();
//     }
//   });

//   searchBtn.addEventListener("click", runSearch);
// }

// 3. CATEGORY FILTER

document.addEventListener("click", function (event) {

  const filterButton = event.target.closest(".filter-btn");

  if (filterButton) {
    selectedCategory = filterButton.dataset.category;

    document.querySelectorAll(".filter-btn").forEach((button) => {
      button.classList.toggle(
        "active",
        button === filterButton
      );
    });

    filterNews();
    return;
  }

  const sportCard = event.target.closest(".sport-category");

  if (sportCard) {
    event.preventDefault();

    const category = sportCard.dataset.category;

    const matchingNews = allNewsData.filter(
      (news) =>
        news.category.trim().toLowerCase() === category
    );

    if (matchingNews.length === 0) {
      return;
    }

    selectedCategory = category;

    document.querySelectorAll(".filter-btn").forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.category === category
      );
    });

    filterNews();

    document.querySelector("#news").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
});


// 4. EXPLORE NEWS BUTTON

const exploreButton = document.querySelector(".hero-btn");

if (exploreButton) {
  exploreButton.addEventListener("click", function () {
    document.querySelector("#news").scrollIntoView({
      behavior: "smooth"
    });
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

    if (!response.ok || !result.success || !Array.isArray(result.data)) {
      throw new Error("Unable to load news");
    }

    allNewsData = result.data;

    if (allNewsData.length > 0) {
      newsGrid.innerHTML = allNewsData
        .map((news) => {
          const category = String(news.category || "").trim().toLowerCase();

          return `
            <article class="news-card" data-category="${escapeHTML(category)}">
              <div class="news-image ${escapeHTML(category)}-image"
                   style="background-image: url('${escapeHTML(news.image || "")}')"></div>

              <div class="news-content">
                <span>${escapeHTML(news.category.toUpperCase())}</span>
                <h3>${escapeHTML(news.title)}</h3>
                <p>${escapeHTML(news.description)}</p>
                <a href="news-details.html?id=${encodeURIComponent(news._id)}">Read More →</a>
              </div>
            </article>
          `;
        })
        .join("");
    } else {
      newsGrid.innerHTML = "<p>No news available yet.</p>";
    }

  } catch (error) {
    console.log("Error loading news:", error);
    newsGrid.innerHTML = "<p>Unable to load news. Please try again.</p>";
  }
}


// Load categories added from Admin Panel
async function loadCategories() {
  const CATEGORY_API_URL =
    "https://sportszone-eiai.onrender.com/api/categories";

  const sportsGrid = document.querySelector(".sports-grid");
  const newsFilters = document.querySelector(".news-filters");

  if (!sportsGrid || !newsFilters) return;

  try {
    const response = await fetch(CATEGORY_API_URL);
    const result = await response.json();

    if (!response.ok || !result.success || !Array.isArray(result.data)) {
      throw new Error("Unable to load categories");
    }

    const categories = result.data;

    const categoryIcons = {
      cricket: "🏏",
      football: "⚽",
      basketball: "🏀",
      tennis: "🎾",
      badminton: "🏸",
      hockey: "🏑",
      volleyball: "🏐"
    };

    // Show categories in Sports Categories section
    sportsGrid.innerHTML = categories.map((item) => {
      const name = String(item.name || "").trim();
      const category = name.toLowerCase();
      const icon = categoryIcons[category] || "🏆";

      return `
        <a href="#news" class="sport-category"
           data-category="${escapeHTML(category)}">
          <span class="sport-icon">${icon}</span>
          <h3>${escapeHTML(name)}</h3>
          <p>Scores, news & updates</p>
        </a>
      `;
    }).join("");

    // Show dynamic category filter buttons
    newsFilters.innerHTML = `
      <button class="filter-btn active" data-category="all">All</button>
      ${categories.map((item) => {
        const name = String(item.name || "").trim();
        const category = name.toLowerCase();

        return `
          <button class="filter-btn"
                  data-category="${escapeHTML(category)}">
            ${escapeHTML(name)}
          </button>
        `;
      }).join("")}
    `;

  } catch (error) {
    console.log("Error loading categories:", error);
  }
}


// Load news first, then categories
async function initializeNewsAndCategories() {
  await loadNews();
  await loadCategories();
}

initializeNewsAndCategories();
;

// MATCH CENTRE - LOAD MATCHES FROM MONGODB

const MATCH_API_URL = "https://sportszone-eiai.onrender.com/api/matches";
const DISCUSSION_API_URL =
  "https://sportszone-eiai.onrender.com/api/discussions";



async function loadMatches() {
  const upcomingGrid = document.getElementById("upcomingMatchGrid");
  const liveGrid = document.getElementById("liveMatchGrid");
  const finishedGrid = document.getElementById("finishedMatchGrid");

  if (!upcomingGrid || !liveGrid || !finishedGrid) return;

  try {
    const response = await fetch(MATCH_API_URL);
    const result = await response.json();

    if (!response.ok || !result.success || !Array.isArray(result.data)) {
      throw new Error("Unable to load matches");
    }

    const matches = result.data;

    const upcomingMatches = [];
    const liveMatches = [];
    const finishedMatches = [];

    matches.forEach((match) => {
      const status = (match.status || "UPCOMING").toUpperCase();

      if (status === "LIVE") {
        liveMatches.push(match);
      } else if (status === "FINISHED") {
        finishedMatches.push(match);
      } else {
        upcomingMatches.push(match);
      }
    });


function createMatchCard(match) {
  const sport = (match.sport || "").toUpperCase();
  const status = (match.status || "UPCOMING").toUpperCase();

  const statusLabel =
    status === "LIVE"
      ? "LIVE"
      : status === "FINISHED"
        ? "MATCH FINISHED"
        : "UPCOMING";

  const matchDate = match.matchDateTime
    ? new Date(match.matchDateTime).toLocaleString("en-IN")
    : "";

  const team1Details =
    sport === "CRICKET" ? match.team1Overs : "";

  const team2Details =
    sport === "CRICKET" ? match.team2Overs : "";

  const matchExtra =
    sport === "CRICKET"
      ? ""
      : [match.matchMinute, match.matchPeriod]
          .filter(Boolean)
          .join(" • ");

  return `
    <div class="score-card">

      <span class="sport-name">
        ${escapeHTML(sport)}
      </span>

      <span class="match-status ${status.toLowerCase()}">
        ${statusLabel}
      </span>

      <h3>
        ${escapeHTML(match.team1Name)} vs ${escapeHTML(match.team2Name)}
      </h3>

      <div class="team-score-row">
        <div class="team-score-details">
          <strong>${escapeHTML(match.team1Name)}</strong>
          ${
            team1Details
              ? `<small class="team-overs">${escapeHTML(team1Details)} overs</small>`
              : ""
          }
        </div>
        <span class="score">${escapeHTML(match.team1Score)}</span>
      </div>

      <div class="team-score-row">
        <div class="team-score-details">
          <strong>${escapeHTML(match.team2Name)}</strong>
          ${
            team2Details
              ? `<small class="team-overs">${escapeHTML(team2Details)} overs</small>`
              : ""
          }
        </div>
        <span class="score">${escapeHTML(match.team2Score)}</span>
      </div>

      ${
        matchExtra
          ? `<p class="match-time">${escapeHTML(matchExtra)}</p>`
          : ""
      }

      ${
        matchDate
          ? `<p class="match-time">${escapeHTML(matchDate)}</p>`
          : ""
      }

      <div class="discussion-section" id="discussion-${match._id}">
        <h3>Comments & Questions</h3>
        <p>Loading comments...</p>
      </div>

    </div>
  `;
}


    // Set each section's HTML only once
    upcomingGrid.innerHTML = upcomingMatches.length
      ? upcomingMatches.map(createMatchCard).join("")
      : "<p>No upcoming matches available.</p>";

    liveGrid.innerHTML = liveMatches.length
      ? liveMatches.map(createMatchCard).join("")
      : "<p>No live matches right now.</p>";

    finishedGrid.innerHTML = finishedMatches.length
      ? finishedMatches.map(createMatchCard).join("")
      : "<p>No finished matches available.</p>";

    // Load discussions only after all cards are inserted
    await Promise.all(
      matches.map((match) => loadDiscussions(match._id))
    );

  } catch (error) {
    console.log("Error loading matches:", error);

    upcomingGrid.innerHTML = "<p>Unable to load matches.</p>";
    liveGrid.innerHTML = "";
    finishedGrid.innerHTML = "";
  }
}


// SECURITY: PREVENT HTML INJECTION
function escapeHTML(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

// LOAD COMMENTS AND QUESTIONS FOR EACH MATCH

async function loadDiscussions(matchId) {
  const discussionBox = document.getElementById(`discussion-${matchId}`);

  if (!discussionBox) return;

  try {
    const response = await fetch(`${DISCUSSION_API_URL}/${matchId}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Unable to load discussions");
    }

    discussionBox.innerHTML = `
            <h3>Comments (${result.comments.length})</h3>

           <div class="comment-list">
    ${
      result.comments.length
        ? result.comments
            .map(
              (item) => `
            <div class="comment-card">
                <div class="comment-user">
                    <span class="user-avatar">${escapeHTML(item.name.charAt(0).toUpperCase())}</span>
                    <strong>${escapeHTML(item.name)}</strong>
                </div>

                <p>${escapeHTML(item.comment)}</p>

                ${
                  item.adminReply
                    ? `
                    <div class="admin-reply">
                        <strong>⚡ SportsZone Admin</strong>
                        <p>${escapeHTML(item.adminReply)}</p>
                    </div>
                `
                    : ""
                }
            </div>
        `,
            )
            .join("")
        : "<p class='no-comments-message'>No comments yet.</p>"
    }
</div>

            <button type="button" class="toggle-comment-form">
    + Write a Comment
</button>

<form class="comment-form" style="display: none;">
    <input name="name" placeholder="Your name" required maxlength="50">
    <textarea name="comment" placeholder="Write a comment..." required maxlength="1000"></textarea>
    <button type="submit">Post Comment</button>
</form>

            <h3>Questions & Answers (${result.questions.length})</h3>

          <div class="question-list">
    ${
      result.questions.length
        ? result.questions
            .map(
              (item) => `
            <div class="question-card">
                <div class="question-user">
                    <span class="user-avatar">${escapeHTML(item.name.charAt(0).toUpperCase())}</span>
                    <strong>${escapeHTML(item.name)}</strong>
                    <span class="question-tag">QUESTION</span>
                </div>

                <p class="question-text">${escapeHTML(item.question)}</p>

                ${(item.answers || [])
                  .map(
                    (answer) => `
                    <div class="admin-reply answer-card">
                        <strong>⚡ SportsZone Admin</strong>
                        <p>${escapeHTML(answer.answer)}</p>
                    </div>
                `,
                  )
                  .join("")}
            </div>
        `,
            )
            .join("")
        : "<p>No questions yet.</p>"
    }
</div>

           <button type="button" class="toggle-question-form">
    + Ask a Question
</button>

<form class="question-form" style="display: none;">
    <input name="name" placeholder="Your name" required maxlength="50">
    <textarea name="question" placeholder="Ask a question..." required maxlength="1000"></textarea>
    <button type="submit">Submit Question</button>
</form>
        `;

    // SHOW / HIDE COMMENT FORM
    const commentToggle = discussionBox.querySelector(".toggle-comment-form");
    const commentForm = discussionBox.querySelector(".comment-form");

    commentToggle.addEventListener("click", function () {
      if (commentForm.style.display === "none") {
        commentForm.style.display = "block";
        commentToggle.textContent = "− Close Comment Form";
      } else {
        commentForm.style.display = "none";
        commentToggle.textContent = "+ Write a Comment";
      }
    });

    // SHOW / HIDE QUESTION FORM
    const questionToggle = discussionBox.querySelector(".toggle-question-form");
    const questionForm = discussionBox.querySelector(".question-form");

    questionToggle.addEventListener("click", function () {
      if (questionForm.style.display === "none") {
        questionForm.style.display = "block";
        questionToggle.textContent = "− Close Question Form";
      } else {
        questionForm.style.display = "none";
        questionToggle.textContent = "+ Ask a Question";
      }
    });

    // POST COMMENT
    discussionBox
      .querySelector(".comment-form")
      .addEventListener("submit", async function (e) {
        e.preventDefault();

        const name = this.elements.name.value.trim();
        const comment = this.elements.comment.value.trim();

        try {
          const res = await fetch(`${DISCUSSION_API_URL}/${matchId}/comments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, comment }),
          });

          const data = await res.json();

          if (!res.ok || !data.success) {
            throw new Error(data.message || "Comment failed");
          }

          await loadDiscussions(matchId);
        } catch (error) {
          alert(error.message || "Unable to post comment.");
        }
      });

    // POST QUESTION
    discussionBox
      .querySelector(".question-form")
      .addEventListener("submit", async function (e) {
        e.preventDefault();

        const name = this.elements.name.value.trim();
        const question = this.elements.question.value.trim();

        try {
          const res = await fetch(
            `${DISCUSSION_API_URL}/${matchId}/questions`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name, question }),
            },
          );

          const data = await res.json();

          if (!res.ok || !data.success) {
            throw new Error(data.message || "Question failed");
          }

          await loadDiscussions(matchId);
        } catch (error) {
          alert(error.message || "Unable to post question.");
        }
      });

    // POST ANSWER
  } catch (error) {
    console.log("Error loading discussions:", error);
    discussionBox.innerHTML = "<p>Unable to load comments and questions.</p>";
  }
}

loadMatches();

// =====================================
// PUBLIC POLL MANAGEMENT
// =====================================

const POLL_API_URL = "https://sportszone-eiai.onrender.com/api/polls";

async function loadPublicPolls() {
  const pollList = document.getElementById("publicPollList");

  if (!pollList) return;

  try {
    const response = await fetch(POLL_API_URL);
    const result = await response.json();

    if (
      !response.ok ||
      !result.success ||
      !result.data ||
      result.data.length === 0
    ) {
      pollList.innerHTML = "<p>No polls available yet.</p>";
      return;
    }

    pollList.innerHTML = result.data
      .map((poll) => {
        const totalVotes = poll.options.reduce(
          (total, option) => total + Number(option.votes || 0),
          0,
        );

        const selectedOptionId = localStorage.getItem(
          `sportsZoneVotedPoll_${poll._id}`,
        );
        return `
                <div class="public-poll-card">

                    <h3>${escapeHTML(poll.question)}</h3>

                    <p class="poll-date-time">
                        ${new Date(poll.pollDate).toLocaleString("en-IN")}
                    </p>

                    <div class="poll-options">

                        ${poll.options
                          .map((option) => {
                            const votes = Number(option.votes || 0);

                            const percentage =
                              totalVotes > 0
                                ? Math.round((votes / totalVotes) * 100)
                                : 0;

                            const resultColor =
                              percentage > 50 ? "#22c55e" : "#ef4444";

                            return `
                                <div class="poll-option-row">

                                    <div class="poll-option-info poll-select-option ${selectedOptionId === option._id ? "selected" : ""}"
                                   data-poll="${poll._id}"
                                  data-option="${option._id}">

                                        <span class="poll-option-name">
                                            ${escapeHTML(option.text)}
                                        </span>

                                    </div>
                                  </div>
                            `;
                          })
                          .join("")}
                    </div>

                    <div class="poll-results">
    <strong>Total Score</strong>
    ${poll.options
      .map(
        (option) => `
        <p>
            ${escapeHTML(option.text)} : ${Number(option.votes || 0)}
        </p>
    `,
      )
      .join("")}
</div>
 </div>
            `;
      })
      .join("");
  } catch (error) {
    pollList.innerHTML = "<p>Unable to load polls.</p>";
    console.log(error);
  }
}

loadPublicPolls();

// =====================================
// PUBLIC POLL VOTING
// =====================================

document.addEventListener("click", async function (event) {
  const voteButton = event.target.closest(".poll-select-option");

  if (!voteButton) return;

  const pollId = voteButton.dataset.poll;
  const optionId = voteButton.dataset.option;

  let voterId = localStorage.getItem("sportsZoneVoterId");

  if (!voterId) {
    voterId = crypto.randomUUID();
    localStorage.setItem("sportsZoneVoterId", voterId);
  }

  try {
    const response = await fetch(`${POLL_API_URL}/${pollId}/vote`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ optionId, voterId }),
    });

    const result = await response.json();

    if (!response.ok) {
      alert(result.message);
      return;
    }

    localStorage.setItem(`sportsZoneVotedPoll_${pollId}`, optionId);
    alert("Your vote submitted successfully!");

    await loadPublicPolls();
  } catch (error) {
    alert("Unable to submit vote.");
    console.log(error);
  }
});




// =====================================
// HOMEPAGE HERO TEXT
// =====================================

const HERO_TEXT_API_URL =
  "https://sportszone-eiai.onrender.com/api/hero-text";

async function loadHeroText() {
  const line1 = document.getElementById("heroLine1");
  const line2 = document.getElementById("heroLine2");
  const line3 = document.getElementById("heroLine3");

  if (!line1 || !line2 || !line3) return;

  try {
    const response = await fetch(HERO_TEXT_API_URL);
    const result = await response.json();

    if (!response.ok || !result.success || !result.data) return;

    line1.textContent = result.data.line1;
    line2.textContent = result.data.line2;
    line3.textContent = result.data.line3;

  } catch (error) {
    console.log("Hero text loading error:", error);
  }
}

loadHeroText();