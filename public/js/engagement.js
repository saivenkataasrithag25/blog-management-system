const token = localStorage.getItem("blogifyToken");

const likeBtn = document.getElementById("likeBtn");
const likeCount = document.getElementById("likeCount");

const commentForm = document.getElementById("commentForm");
const commentInput = document.getElementById("commentInput");
const commentsList = document.getElementById("commentsList");
const commentMessage = document.getElementById("commentMessage");
const commentSubmitBtn = document.getElementById("commentSubmitBtn");

let currentBlogId = null;
let totalLikes = 0;
let isLiked = false;
let currentUser = null;

// Get logged-in user
try {
    currentUser = JSON.parse(localStorage.getItem("blogifyUser"));
} catch {
    currentUser = null;
}


// API helper
async function engagementRequest(url, options = {}) {
    const headers = {
        ...(options.headers || {})
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

// Initialize engagement when blog details are loaded
async function initializeEngagement(event) {

    currentBlogId = event.detail.blogId;

    if (!currentBlogId) {
        commentsList.textContent = "Blog not found.";
        return;
    }

    try {
        await loadLikes();
        await loadComments();

    } catch (error) {
        console.error("Engagement initialization error:", error);
        commentsList.textContent = "Unable to load blog engagement.";
    }
}

// Load likes
async function loadLikes() {
    try {
        const data = await engagementRequest(
            `/api/likes/${currentBlogId}`
        );

        totalLikes = Number(data.totalLikes) || 0;
        isLiked = Boolean(data.isLiked);

        likeCount.textContent = `${totalLikes} Likes`;

        updateLikeButton();

    } catch (error) {
        console.error("Error loading likes:", error);
    }
}

// Update button
function updateLikeButton() {
    if (isLiked) {
        likeBtn.classList.add("liked");
        likeBtn.innerHTML =
            '<i class="fas fa-heart"></i><span>Liked</span>';
    } else {
        likeBtn.classList.remove("liked");
        likeBtn.innerHTML =
            '<i class="far fa-heart"></i><span>Like</span>';
    }
}

// Like or unlike
likeBtn.addEventListener("click", async () => {
    if (!token) {
        alert("Please login to like this blog.");
        window.location.href = "login.html";
        return;
    }

    if (!currentBlogId) return;

    likeBtn.disabled = true;

    try {
        const method = isLiked ? "DELETE" : "POST";

        const data = await engagementRequest(
            `/api/likes/${currentBlogId}`,
            { method }
        );

        totalLikes = Number(data.totalLikes) || 0;
        isLiked = Boolean(data.isLiked);

        likeCount.textContent = `${totalLikes} Likes`;
        updateLikeButton();

    } catch (error) {
        alert(error.message);
        await loadLikes();

    } finally {
        likeBtn.disabled = false;
    }
});

// Load comments
async function loadComments() {
    try {
        const data = await engagementRequest(
            `/api/comments/${currentBlogId}`
        );

        displayComments(data.comments || []);

    } catch (error) {
        console.error("Load comments error:", error);
        commentsList.textContent = "Unable to load comments.";
    }
}

// Display comments
function displayComments(comments) {
    commentsList.innerHTML = "";

    if (comments.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent =
            "No comments yet. Be the first to comment!";

        commentsList.appendChild(message);
        return;
    }

    comments.forEach(comment => {
        const card = document.createElement("div");
        card.className = "comment-card";

        const header = document.createElement("div");
        header.className = "comment-header";

        const author = document.createElement("span");
        author.className = "comment-author";
        author.textContent = comment.username;

        const date = document.createElement("span");
        date.className = "comment-date";
        date.textContent = new Date(
            comment.created_at
        ).toLocaleString();

        header.append(author, date);

        const text = document.createElement("p");
        text.className = "comment-text";
        text.textContent = comment.comment_text;

        card.append(header, text);

        const isOwner = currentUser &&
            Number(currentUser.user_id) === Number(comment.user_id);

        const isAdmin = currentUser &&
            currentUser.role === "admin";

        if (isOwner || isAdmin) {
            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-comment-btn";
            deleteButton.textContent = "Delete Comment";

            deleteButton.addEventListener("click", () => {
                deleteComment(comment.comment_id);
            });

            card.appendChild(deleteButton);
        }

        commentsList.appendChild(card);
    });
}

// Post comment
commentForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!token) {
        alert("Please login to post a comment.");
        window.location.href = "login.html";
        return;
    }

    const commentText = commentInput.value.trim();

    if (!commentText) {
        showCommentMessage("Please enter a comment.", "error");
        return;
    }

    commentSubmitBtn.disabled = true;
    commentSubmitBtn.textContent = "Posting...";

    try {
        const data = await engagementRequest(
            `/api/comments/${currentBlogId}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    comment_text: commentText
                })
            }
        );

        showCommentMessage(data.message, "success");
        commentInput.value = "";

        await loadComments();

    } catch (error) {
        showCommentMessage(error.message, "error");

    } finally {
        commentSubmitBtn.disabled = false;
        commentSubmitBtn.textContent = "Post Comment";
    }
});

// Delete comment
async function deleteComment(commentId) {
    if (!confirm("Are you sure you want to delete this comment?")) {
        return;
    }

    try {
        const data = await engagementRequest(
            `/api/comments/${commentId}`,
            { method: "DELETE" }
        );

        alert(data.message);
        await loadComments();

    } catch (error) {
        alert(error.message);
    }
}

// Show comment message
function showCommentMessage(message, type) {
    commentMessage.textContent = message;
    commentMessage.className = type;
}

// Listen for the blog details loaded event
window.addEventListener("blogLoaded", initializeEngagement);