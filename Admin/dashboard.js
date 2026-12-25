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
      Authorization: `Bearer ${TOKEN}`,
      ...options.headers,
    },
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

    newsList.innerHTML = result.data
      .map(
        (news) => `
            <div class="admin-news-card">
                <h3>${escapeHTML(news.title)}</h3>
                <p>Category: ${escapeHTML(news.category)}</p>
                <p>${escapeHTML(news.description)}</p>
                <button class="edit-btn" data-id="${news._id}">Edit</button>
                <button class="delete-btn" data-id="${news._id}">Delete</button>
            </div>
        `,
      )
      .join("");
  } catch (error) {
    newsList.textContent = error.message;
  }
}

// Protect against HTML injection in displayed text
function escapeHTML(value) {
  return String(value ?? "").replace(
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

// Add or Update News
newsForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const id = newsId.value;

  const newsData = {
    title: title.value.trim(),
    category: category.value,
    image: image.value.trim(),
    description: description.value.trim(),
  };

  try {
    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? "PUT" : "POST";

    await apiRequest(url, {
      method: method,
      body: JSON.stringify(newsData),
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

      setTimeout(() => {
        const titlePosition =
          title.getBoundingClientRect().top + window.scrollY;

        window.scrollTo({
          top: titlePosition - 100,
          behavior: "smooth",
        });

        title.focus({ preventScroll: true });
      }, 100);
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
        method: "DELETE",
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

const cricketFields = document.getElementById("cricketFields");
const footballFields = document.getElementById("footballFields");

const team1Overs = document.getElementById("team1Overs");
const team2Overs = document.getElementById("team2Overs");
const matchMinute = document.getElementById("matchMinute");
const matchPeriod = document.getElementById("matchPeriod");
const matchDateTime = document.getElementById("matchDateTime");

const matchStatus = document.getElementById("matchStatus");
const matchSubmitBtn = document.getElementById("matchSubmitBtn");
const matchCancelBtn = document.getElementById("matchCancelBtn");

// Show fields according to selected sport
function updateSportFields() {
  cricketFields.hidden = sport.value !== "Cricket";
  footballFields.hidden = sport.value !== "Football";
}

sport.addEventListener("change", updateSportFields);

// Convert date to local datetime input format
function toLocalDateTimeValue(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60000);

  return localDate.toISOString().slice(0, 16);
}

// Load Matches
async function loadAdminMatches() {
  matchList.innerHTML = "<p>Loading matches...</p>";

  try {
    const result = await apiRequest(MATCH_API_URL);

    if (!result.data || result.data.length === 0) {
      matchList.innerHTML = "<p>No matches available.</p>";
      return;
    }

    matchList.innerHTML = result.data
      .map(
        (match) => `
          <div class="admin-news-card">
            <h3>${escapeHTML(match.sport)}: ${escapeHTML(match.team1Name)} vs ${escapeHTML(match.team2Name)}</h3>

            <p>${escapeHTML(match.team1Score)} - ${escapeHTML(match.team2Score)}</p>

            ${
              match.sport === "Cricket"
                ? `<p>Team 1 Overs: ${escapeHTML(match.team1Overs || "-")}</p>
                   <p>Team 2 Overs: ${escapeHTML(match.team2Overs || "-")}</p>`
                : `<p>Match Minute: ${escapeHTML(match.matchMinute || "-")}</p>
                   <p>Match Period: ${escapeHTML(match.matchPeriod || "-")}</p>`
            }

            <p>Match Date & Time: ${match.matchDateTime ? new Date(match.matchDateTime).toLocaleString("en-IN") : "Not set"}</p>
            <p>Status: ${escapeHTML(match.status)}</p>

          <button type="button" class="match-edit-btn" data-id="${match._id}">Edit</button>
<button type="button" class="match-delete-btn" data-id="${match._id}">Delete</button>
          </div>
        `,
      )
      .join("");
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
    team1Overs: sport.value === "Cricket" ? team1Overs.value.trim() : "",
    team2Overs: sport.value === "Cricket" ? team2Overs.value.trim() : "",
    matchMinute: sport.value === "Football" ? matchMinute.value.trim() : "",
    matchPeriod: sport.value === "Football" ? matchPeriod.value : "",
    matchDateTime: matchDateTime.value
      ? new Date(matchDateTime.value).toISOString()
      : "",
    status: matchStatus.value,
  };

  try {
    const url = id ? `${MATCH_API_URL}/${id}` : MATCH_API_URL;
    const method = id ? "PUT" : "POST";

    await apiRequest(url, {
      method,
      body: JSON.stringify(matchData),
    });

    matchMessage.style.color = "green";
    matchMessage.textContent = id
      ? "Match updated successfully!"
      : "Match added successfully!";

    resetMatchForm();
    await loadAdminMatches();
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
    try {
      const result = await apiRequest(MATCH_API_URL);
      const match = result.data.find((item) => item._id === id);

      if (!match) return;

      matchId.value = match._id;
      sport.value = match.sport;
      updateSportFields();

      team1Name.value = match.team1Name;
      team2Name.value = match.team2Name;
      team1Score.value = match.team1Score;
      team2Score.value = match.team2Score;

      team1Overs.value = match.team1Overs || "";
      team2Overs.value = match.team2Overs || "";
      matchMinute.value = match.matchMinute || "";
      matchPeriod.value = match.matchPeriod || "";

      matchDateTime.value = toLocalDateTimeValue(match.matchDateTime);
      matchStatus.value = match.status;

      document.getElementById("matchFormTitle").textContent = "Edit Match";
      matchSubmitBtn.textContent = "Update Match";
      matchCancelBtn.hidden = false;

      matchForm.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      matchMessage.style.color = "red";
      matchMessage.textContent = error.message;
    }
  }

  if (event.target.classList.contains("match-delete-btn")) {
    if (!confirm("Are you sure you want to delete this match?")) return;

    try {
      await apiRequest(`${MATCH_API_URL}/${id}`, {
        method: "DELETE",
      });

      matchMessage.style.color = "green";
      matchMessage.textContent = "Match deleted successfully!";
      await loadAdminMatches();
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

  updateSportFields();

  document.getElementById("matchFormTitle").textContent = "Add New Match";
  matchSubmitBtn.textContent = "Add Match";
  matchCancelBtn.hidden = true;
}

matchCancelBtn.addEventListener("click", resetMatchForm);

// Initial Match Load
updateSportFields();
loadAdminMatches();

// DISCUSSION MANAGEMENT

const DISCUSSION_API_URL =
  "https://sportszone-eiai.onrender.com/api/discussions";

const adminComments = document.getElementById("adminComments");
const adminQuestions = document.getElementById("adminQuestions");

// Load all comments and questions
async function loadAdminDiscussions() {
  adminComments.innerHTML = "<p>Loading comments...</p>";
  adminQuestions.innerHTML = "<p>Loading questions...</p>";

  try {
    const result = await apiRequest(`${DISCUSSION_API_URL}/admin/all`);

    // Display Comments
    if (!result.comments || result.comments.length === 0) {
      adminComments.innerHTML = "<p>No comments available.</p>";
    } else {
      adminComments.innerHTML = result.comments
        .map(
          (comment) => `
                <div class="admin-news-card">
                    <h3>${escapeHTML(comment.name)}</h3>
                   <p><strong>Sport:</strong> ${escapeHTML(comment.matchId?.sport || "Unknown")}</p>
<p><strong>Match:</strong> ${escapeHTML(comment.matchId?.team1Name || "")} vs ${escapeHTML(comment.matchId?.team2Name || "")}</p>
                    <p><strong>Comment:</strong> ${escapeHTML(comment.comment)}</p>
                    <p><strong>Admin Reply:</strong> ${escapeHTML(comment.adminReply || "Not replied yet")}</p>

                    <form class="admin-reply-form" data-id="${comment._id}">
                        <textarea name="reply" placeholder="Write your reply..." required></textarea>
                        <button type="submit">Send Reply</button>
                    </form>

                    <button class="discussion-delete-btn" data-id="${comment._id}">
                        Delete Comment
                    </button>
                </div>
            `,
        )
        .join("");
    }

    // Display Questions
    if (!result.questions || result.questions.length === 0) {
      adminQuestions.innerHTML = "<p>No questions available.</p>";
    } else {
      adminQuestions.innerHTML = result.questions
        .map(
          (question) => `
                <div class="admin-news-card">
                    <h3>${escapeHTML(question.name)}</h3>
                   <p><strong>Sport:</strong> ${escapeHTML(question.matchId?.sport || "Unknown")}</p>
              <p><strong>Match:</strong> ${escapeHTML(question.matchId?.team1Name || "")} vs ${escapeHTML(question.matchId?.team2Name || "")}</p>
                  <p><strong>Question:</strong> ${escapeHTML(question.question)}</p>
                    <div>
                        ${(question.answers || [])
                          .map(
                            (answer) => `
                            <p><strong>Admin Answer:</strong> ${escapeHTML(answer.answer)}</p>
                        `,
                          )
                          .join("")}
                    </div>
                    <form class="admin-answer-form" data-id="${question._id}">
                        <textarea name="answer" placeholder="Write your answer..." required></textarea>
                        <button type="submit">Send Answer</button>
                        <button type="button" class="question-delete-btn" data-id="${question._id}">
                       Delete Question</button>
                    </form>
                </div> `,
        )
        .join("");
    }
  } catch (error) {
    adminComments.textContent = error.message;
    adminQuestions.textContent = error.message;
  }
}
// Reply to comment / Answer question / Delete comment
document.addEventListener("submit", async function (event) {
  if (
    !event.target.classList.contains("admin-reply-form") &&
    !event.target.classList.contains("admin-answer-form")
  )
    return;

  event.preventDefault();

  const form = event.target;
  const id = form.dataset.id;
  const isReply = form.classList.contains("admin-reply-form");

  const value = new FormData(form).get(isReply ? "reply" : "answer");

  try {
    const url = isReply
      ? `${DISCUSSION_API_URL}/admin/comments/${id}/reply`
      : `${DISCUSSION_API_URL}/admin/questions/${id}/answer`;

    await apiRequest(url, {
      method: "POST",
      body: JSON.stringify({
        [isReply ? "reply" : "answer"]: value,
      }),
    });

    alert(isReply ? "Reply sent successfully!" : "Answer sent successfully!");
    loadAdminDiscussions();
  } catch (error) {
    alert(error.message);
  }
});

document.addEventListener("click", async function (event) {
  if (!event.target.classList.contains("discussion-delete-btn")) return;

  const id = event.target.dataset.id;

  if (!confirm("Are you sure you want to delete this comment?")) return;

  try {
    await apiRequest(`${DISCUSSION_API_URL}/admin/comments/${id}`, {
      method: "DELETE",
    });

    alert("Comment deleted successfully!");
    loadAdminDiscussions();
  } catch (error) {
    alert(error.message);
  }
});

// Delete Question
document.addEventListener("click", async function (event) {
  if (!event.target.classList.contains("question-delete-btn")) return;

  const id = event.target.dataset.id;

  if (!confirm("Are you sure you want to delete this question?")) return;

  try {
    await apiRequest(`${DISCUSSION_API_URL}/admin/questions/${id}`, {
      method: "DELETE",
    });

    alert("Question deleted successfully!");
    loadAdminDiscussions();
  } catch (error) {
    alert(error.message);
  }
});

// Load discussions
loadAdminDiscussions();

// =====================================
// SPORTS CATEGORIES MANAGEMENT
// =====================================

const CATEGORY_API_URL = "https://sportszone-eiai.onrender.com/api/categories";

const categoryForm = document.getElementById("categoryForm");
const categoryId = document.getElementById("categoryId");
const categoryName = document.getElementById("categoryName");
const categorySubmitBtn = document.getElementById("categorySubmitBtn");
const categoryCancelBtn = document.getElementById("categoryCancelBtn");
const categoryMessage = document.getElementById("categoryMessage");
const adminCategoryList = document.getElementById("adminCategoryList");

// Load categories and update News dropdown
async function loadAdminCategories() {
  adminCategoryList.innerHTML = "<p>Loading categories...</p>";

  try {
    const result = await apiRequest(CATEGORY_API_URL);
    const categories = result.data || [];

    if (categories.length === 0) {
      adminCategoryList.innerHTML = "<p>No categories available.</p>";
    } else {
      adminCategoryList.innerHTML = categories
        .map(
          (item) => `
                <div class="admin-news-card">
                    <h3>${escapeHTML(item.name)}</h3>
                    <button type="button" class="category-edit-btn" data-id="${item._id}">
                        Edit  </button>
                    <button type="button" class="category-delete-btn" data-id="${item._id}">
                        Delete </button>
                </div>
            `,
        )
        .join("");
    }
    const selectedCategory = category.value;
    category.innerHTML = '<option value="">Select Category</option>';
    categories.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.name;
      option.textContent = item.name;
      category.appendChild(option);
    });

    if (categories.some((item) => item.name === selectedCategory)) {
      category.value = selectedCategory;
    }
  } catch (error) {
    adminCategoryList.textContent = error.message;
    categoryMessage.style.color = "red";
    categoryMessage.textContent = error.message;
  }
}

// Add or Update Category
categoryForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const id = categoryId.value;
  const name = categoryName.value.trim();

  try {
    await apiRequest(id ? `${CATEGORY_API_URL}/${id}` : CATEGORY_API_URL, {
      method: id ? "PUT" : "POST",
      body: JSON.stringify({ name }),
    });
    categoryMessage.style.color = "green";
    categoryMessage.textContent = id
      ? "Category updated successfully!"
      : "Category added successfully!";
    resetCategoryForm();
    await loadAdminCategories();
    await loadAdminNews();
  } catch (error) {
    categoryMessage.style.color = "red";
    categoryMessage.textContent = error.message;
  }
});

// Edit or Delete Category
adminCategoryList.addEventListener("click", async function (event) {
  const id = event.target.dataset.id;

  if (!id) return;

  if (event.target.classList.contains("category-edit-btn")) {
    try {
      const result = await apiRequest(CATEGORY_API_URL);
      const item = result.data.find((category) => category._id === id);

      if (!item) return;

      categoryId.value = item._id;
      categoryName.value = item.name;
      categorySubmitBtn.textContent = "Update Category";
      categoryCancelBtn.hidden = false;

      categoryName.focus();
    } catch (error) {
      categoryMessage.style.color = "red";
      categoryMessage.textContent = error.message;
    }
  }

  if (event.target.classList.contains("category-delete-btn")) {
    if (!confirm("Are you sure you want to delete this category?")) {
      return;
    }

    try {
      await apiRequest(`${CATEGORY_API_URL}/${id}`, {
        method: "DELETE",
      });

      categoryMessage.style.color = "green";
      categoryMessage.textContent = "Category deleted successfully!";

      resetCategoryForm();
      await loadAdminCategories();
      await loadAdminNews();
    } catch (error) {
      categoryMessage.style.color = "red";
      categoryMessage.textContent = error.message;
    }
  }
});

// Reset Category Form
function resetCategoryForm() {
  categoryForm.reset();
  categoryId.value = "";
  categorySubmitBtn.textContent = "Add Category";
  categoryCancelBtn.hidden = true;
}

// Cancel Category Edit
categoryCancelBtn.addEventListener("click", resetCategoryForm);

// Initial Category Load
loadAdminCategories();

// POLL MANAGEMENT

const POLL_API_URL = "https://sportszone-eiai.onrender.com/api/polls";

const pollForm = document.getElementById("pollForm");
const pollId = document.getElementById("pollId");
const pollQuestion = document.getElementById("pollQuestion");
const pollDate = document.getElementById("pollDate");
const pollMessage = document.getElementById("pollMessage");
const adminPollList = document.getElementById("adminPollList");
const pollSubmitBtn = document.getElementById("pollSubmitBtn");
const addPollOptionBtn = document.getElementById("addPollOptionBtn");
const extraPollOptions = document.getElementById("extraPollOptions");

// Add More Voting Options
addPollOptionBtn.addEventListener("click", function () {
  const input = document.createElement("input");
  input.type = "text";
  input.className = "poll-option";
  input.placeholder = "Enter another option";
  input.required = true;

  extraPollOptions.appendChild(input);
});
// Load Polls and Results
async function loadAdminPolls() {
  adminPollList.innerHTML = "<p>Loading polls...</p>";

  try {
    const result = await apiRequest(POLL_API_URL);
    const polls = result.data || [];

    if (polls.length === 0) {
      adminPollList.innerHTML = "<p>No polls available.</p>";
      return;
    }

    adminPollList.innerHTML = polls
      .map((poll) => {
        const totalVotes = poll.options.reduce(
          (total, option) => total + option.votes,
          0,
        );

        return `
                <div class="admin-news-card">
                    <h3>${escapeHTML(poll.question)}</h3>
                    <p>Poll Date: ${new Date(poll.pollDate).toLocaleString("en-IN")}</p>
                    <p>Total Votes: ${totalVotes}</p>

                    ${poll.options
                      .map((option) => {
                        const percentage =
                          totalVotes > 0
                            ? Math.round((option.votes / totalVotes) * 100)
                            : 0;

                        return `
                            <p>${escapeHTML(option.text)} - ${option.votes} votes (${percentage}%)</p>
                            <progress value="${percentage}" max="100"></progress>
                        `;
                      })
                      .join("")}

                    <button type="button" class="poll-delete-btn" data-id="${poll._id}">
                        Delete Poll
                    </button>
                </div>
            `;
      })
      .join("");
  } catch (error) {
    adminPollList.textContent = error.message;
  }
}

// Create Poll
pollForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const options = Array.from(pollForm.querySelectorAll(".poll-option"))
    .map((input) => input.value.trim())
    .filter(Boolean);

  const question = pollQuestion.value.trim();
  const selectedPollDate = pollDate.value;

  if (options.length < 2) {
    pollMessage.textContent = "At least 2 options are required.";
    return;
  }

  try {
    await apiRequest(POLL_API_URL, {
      method: "POST",
      body: JSON.stringify({
        question,
        options,
        pollDate: selectedPollDate,
      }),
    });

    pollMessage.textContent = "Poll created successfully!";
    pollForm.reset();
    extraPollOptions.innerHTML = "";
    pollId.value = "";

    await loadAdminPolls();
  } catch (error) {
    pollMessage.textContent = error.message;
  }
});

// Delete Poll
adminPollList.addEventListener("click", async function (event) {
  if (!event.target.classList.contains("poll-delete-btn")) return;

  const id = event.target.dataset.id;

  if (!confirm("Are you sure you want to delete this poll?")) return;

  try {
    await apiRequest(`${POLL_API_URL}/${id}`, {
      method: "DELETE",
    });

    pollMessage.textContent = "Poll deleted successfully!";
    await loadAdminPolls();
  } catch (error) {
    pollMessage.textContent = error.message;
  }
});

// Initial Poll Load
loadAdminPolls();

// =====================================
// HERO TEXT MANAGEMENT
// =====================================

const HERO_TEXT_API_URL = "https://sportszone-eiai.onrender.com/api/hero-text";

const heroTextForm = document.getElementById("heroTextForm");
const heroAdminLine1 = document.getElementById("heroAdminLine1");
const heroAdminLine2 = document.getElementById("heroAdminLine2");
const heroAdminLine3 = document.getElementById("heroAdminLine3");
const heroTextMessage = document.getElementById("heroTextMessage");

// Load existing Hero Text
async function loadHeroText() {
  try {
    const result = await apiRequest(HERO_TEXT_API_URL);

    heroAdminLine1.value = result.data.line1;
    heroAdminLine2.value = result.data.line2;
    heroAdminLine3.value = result.data.line3;
  } catch (error) {
    heroTextMessage.style.color = "red";
    heroTextMessage.textContent = error.message;
  }
}

// Save Hero Text
heroTextForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const heroData = {
    line1: heroAdminLine1.value.trim(),
    line2: heroAdminLine2.value.trim(),
    line3: heroAdminLine3.value.trim(),
  };

  try {
    const result = await apiRequest(HERO_TEXT_API_URL, {
      method: "PUT",
      body: JSON.stringify(heroData),
    });

    heroTextMessage.style.color = "green";
    heroTextMessage.textContent =
      result.message || "Hero text updated successfully!";
  } catch (error) {
    heroTextMessage.style.color = "red";
    heroTextMessage.textContent = error.message;
  }
});

// Initial Hero Text Load
loadHeroText();

