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
      selectedCategory === "all" || card.dataset.category === selectedCategory;

    card.style.display = matchesSearch && matchesCategory ? "block" : "none";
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
        behavior: "smooth",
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
      newsGrid.innerHTML = result.data
        .map(
          (news) => `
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
            `,
        )
        .join("");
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
const DISCUSSION_API_URL =
  "https://sportszone-eiai.onrender.com/api/discussions";

async function loadMatches() {
  const matchGrid = document.getElementById("matchGrid");

  if (!matchGrid) return;

  try {
    const response = await fetch(MATCH_API_URL);
    const result = await response.json();

    if (result.success && result.data.length > 0) {
      matchGrid.innerHTML = result.data
        .map(
          (match) => `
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

            <div class="discussion-section" id="discussion-${match._id}">
                <h3>Comments</h3>
                <p>Loading comments...</p>
            </div>
        </div>
    `,
        )
        .join("");

      result.data.forEach((match) => loadDiscussions(match._id));
    } else {
      matchGrid.innerHTML = "<p>No match updates available yet.</p>";
    }
  } catch (error) {
    console.log("Error loading matches:", error);
    matchGrid.innerHTML = "<p>Unable to load match updates.</p>";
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
