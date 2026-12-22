const API_URL = "/api/blogs";

const urlParams = new URLSearchParams(window.location.search);
const blogSlug = urlParams.get("slug");

const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");
const articleContent = document.getElementById("articleContent");

let isLoading = false;

async function loadBlogDetails() {

    if (!blogSlug || isLoading) {
        if (!blogSlug) {
            showError("No article was specified.");
        }
        return;
    }

    isLoading = true;

    try {
        const response = await fetch(
            `${API_URL}/slug/${encodeURIComponent(blogSlug)}`
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.blog) {
            throw new Error(data.message || "Article not found.");
        }

        displayBlog(data.blog);

    } catch (error) {
        console.error("Error loading article:", error);
        showError(error.message || "Unable to load this article.");
    }
}

function displayBlog(blog) {

    document.title = `${blog.title} | Blogify`;

    document.getElementById("articleCategory").textContent =
        blog.category_name || "Uncategorized";

    document.getElementById("articleTitle").textContent =
        blog.title;

    document.getElementById("articleAuthor").textContent =
        blog.username || "Unknown Author";

    document.getElementById("articleDate").textContent =
        new Date(blog.created_at).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("articleViews").textContent =
        blog.views ?? 0;

    const articleImage = document.getElementById("articleImage");

    if (
    typeof blog.featured_image === "string" &&
    /^\/uploads\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(blog.featured_image)
    ) {
        articleImage.src = blog.featured_image;
        articleImage.hidden = false;

        articleImage.onerror = function () {
            articleImage.hidden = true;
        };
    } else {
        articleImage.removeAttribute("src");
        articleImage.hidden = true;
    }

    document.getElementById("articleBody").textContent =
        blog.content;

    loadingMessage.hidden = true;
    articleContent.hidden = false;
    // Notify engagement.js that the blog has loaded
    window.dispatchEvent(new CustomEvent("blogLoaded", {
        detail: {
            blogId: blog.blog_id
        }
    }));
}

function showError(message) {
    loadingMessage.hidden = true;
    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

loadBlogDetails();
