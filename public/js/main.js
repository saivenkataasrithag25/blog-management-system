// ========================================
// BLOGIFY - MAIN JAVASCRIPT
// ========================================

// DOM Elements
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

const blogSearch = document.getElementById("blogSearch");
const latestBlogs = document.getElementById("latestBlogs");

const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const pagination = document.getElementById("pagination");
const noBlogsMessage = document.getElementById("noBlogsMessage");

// Blog variables
let currentPage = 1;
const blogsPerPage = 6;
let searchTimeout;


// ========================================
// UPDATE NAVBAR BASED ON LOGIN STATUS
// ========================================

function updateNavbar() {

    const token = localStorage.getItem("blogifyToken");
    const storedUser = localStorage.getItem("blogifyUser");

    const loginBtn = document.getElementById("navLoginBtn");
    const registerBtn = document.getElementById("navRegisterBtn");
    const userName = document.getElementById("navUserName");
    const logoutBtn = document.getElementById("logoutBtn");
    const profileBtn = document.getElementById("navProfileBtn");

    let user = null;

    try {
        user = storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
        console.error("Invalid user information:", error);
    }

    const isLoggedIn = Boolean(token && user);

    if (loginBtn) loginBtn.hidden = isLoggedIn;
    if (registerBtn) registerBtn.hidden = isLoggedIn;

    if (userName) {
        userName.hidden = !isLoggedIn;
        userName.textContent = isLoggedIn
            ? `Welcome, ${user.username || "User"}`
            : "";
    }

    // Show Profile only when logged in
    if (profileBtn) {
        profileBtn.hidden = !isLoggedIn;
    }

    // Logout functionality
    if (logoutBtn) {

        logoutBtn.hidden = !isLoggedIn;

        logoutBtn.onclick = event => {

            event.preventDefault();

            localStorage.removeItem("blogifyToken");
            localStorage.removeItem("blogifyUser");

            window.location.href = "index.html";

        };

    }

}


// ========================================
// SAFELY DISPLAY TEXT
// ========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


// ========================================
// MOBILE NAVIGATION
// ========================================

if (menuBtn && navLinks) {

    menuBtn.addEventListener("click", () => {

        const isOpen = navLinks.classList.toggle("show");

        menuBtn.setAttribute("aria-expanded", isOpen);

        menuBtn.innerHTML = isOpen
            ? '<i class="fas fa-times"></i>'
            : '<i class="fas fa-bars"></i>';

    });

    navLinks.addEventListener("click", event => {

        if (event.target.closest("a")) {

            navLinks.classList.remove("show");

            menuBtn.setAttribute("aria-expanded", "false");

            menuBtn.innerHTML = '<i class="fas fa-bars"></i>';

        }

    });

}


// ========================================
// FETCH CATEGORIES
// ========================================

async function fetchCategories() {

    if (!categoryFilter) return;

    try {

        const response = await fetch("/api/categories");

        if (!response.ok) {
            throw new Error("Unable to fetch categories.");
        }

        const data = await response.json();

        const categories = data.categories || [];

        categoryFilter.innerHTML =
            '<option value="">All Categories</option>';

        categories.forEach(category => {

            const option = document.createElement("option");

            option.value = category.category_id;
            option.textContent = category.category_name;

            categoryFilter.appendChild(option);

        });

    } catch (error) {

        console.error("Category Loading Error:", error);

    }

}


// ========================================
// FETCH SEARCHED AND FILTERED BLOGS
// ========================================

async function fetchBlogs() {

    if (!latestBlogs) return;

    latestBlogs.innerHTML = `
        <div class="empty-message">
            <i class="fas fa-spinner fa-spin"></i>
            <h3>Loading articles...</h3>
        </div>
    `;

    if (noBlogsMessage) {
        noBlogsMessage.hidden = true;
    }

    const search = blogSearch
        ? blogSearch.value.trim()
        : "";

    const category = categoryFilter
        ? categoryFilter.value
        : "";

    const sort = sortFilter
        ? sortFilter.value
        : "latest";

    const params = new URLSearchParams({
        search,
        category,
        sort,
        page: currentPage,
        limit: blogsPerPage
    });

    try {

        const response = await fetch(
            `/api/blogs/search?${params.toString()}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch articles.");
        }

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || "Unable to load articles.");
        }

        displayBlogs(data.blogs || []);

        displayPagination(data.pagination);

    } catch (error) {

        console.error("Blog Loading Error:", error);

        latestBlogs.innerHTML = `
            <div class="empty-message">
                <i class="fas fa-circle-exclamation"></i>
                <h3>Unable to load articles</h3>
                <p>Please try again later.</p>
            </div>
        `;

        if (pagination) {
            pagination.innerHTML = "";
        }

    }

}


// ========================================
// DISPLAY BLOGS
// ========================================

function displayBlogs(blogs) {

    if (!latestBlogs) return;

    latestBlogs.innerHTML = "";

    if (!blogs || blogs.length === 0) {

        if (noBlogsMessage) {
            noBlogsMessage.hidden = false;
        }

        latestBlogs.innerHTML = `
            <div class="empty-message">
                <i class="fas fa-book-open"></i>
                <h3>No articles found</h3>
                <p>Try another search or filter.</p>
            </div>
        `;

        return;

    }

    if (noBlogsMessage) {
        noBlogsMessage.hidden = true;
    }

    blogs.forEach(blog => {

        const image = blog.featured_image
            ? blog.featured_image
            : "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800";

        const article = document.createElement("article");

        article.className = "featured-card latest-card";

        const imageWrapper = document.createElement("div");
        imageWrapper.className = "featured-image";

        const img = document.createElement("img");

        img.src = image;
        img.alt = blog.title || "Blog article";
        img.loading = "lazy";

        imageWrapper.appendChild(img);

        const info = document.createElement("div");
        info.className = "featured-info";

        const category = document.createElement("span");

        category.className = "blog-category";
        category.textContent = blog.category_name || "GENERAL";

        const title = document.createElement("h3");
        title.textContent = blog.title;

        const description = document.createElement("p");

        description.textContent = blog.content
            ? blog.content
                .replace(/<[^>]*>/g, " ")
                .replace(/\s+/g, " ")
                .trim()
                .slice(0, 130) + "..."
            : "Discover this interesting article.";

        const readTime = document.createElement("span");

        readTime.className = "read-time";
        readTime.textContent = `${blog.views || 0} views`;

        const readLink = document.createElement("a");

        readLink.href =
            `/blog.html?slug=${encodeURIComponent(blog.slug)}`;

        readLink.className = "read-more";
        readLink.textContent = "Read Article →";

        info.append(
            category,
            title,
            description,
            readTime,
            readLink
        );

        article.append(imageWrapper, info);

        latestBlogs.appendChild(article);

    });

}


// ========================================
// DISPLAY PAGINATION
// ========================================

function displayPagination(pageData) {

    if (!pagination) return;

    pagination.innerHTML = "";

    if (!pageData || pageData.totalPages <= 1) {
        return;
    }

    const current = pageData.currentPage;
    const total = pageData.totalPages;

    // Previous button
    const previousButton = document.createElement("button");

    previousButton.textContent = "← Previous";
    previousButton.disabled = current <= 1;

    previousButton.addEventListener("click", () => {

        if (current > 1) {

            currentPage = current - 1;

            fetchBlogs();

        }

    });

    pagination.appendChild(previousButton);

    // Page number buttons
    for (let page = 1; page <= total; page++) {

        const pageButton = document.createElement("button");

        pageButton.textContent = page;

        if (page === current) {
            pageButton.classList.add("active");
            pageButton.disabled = true;
        }

        pageButton.addEventListener("click", () => {

            currentPage = page;

            fetchBlogs();

        });

        pagination.appendChild(pageButton);

    }

    // Next button
    const nextButton = document.createElement("button");

    nextButton.textContent = "Next →";
    nextButton.disabled = current >= total;

    nextButton.addEventListener("click", () => {

        if (current < total) {

            currentPage = current + 1;

            fetchBlogs();

        }

    });

    pagination.appendChild(nextButton);

}


// ========================================
// SEARCH BLOGS
// ========================================

if (blogSearch) {

    blogSearch.addEventListener("input", () => {

        clearTimeout(searchTimeout);

        searchTimeout = setTimeout(() => {

            currentPage = 1;

            fetchBlogs();

        }, 400);

    });

}


// ========================================
// CATEGORY FILTER
// ========================================

if (categoryFilter) {

    categoryFilter.addEventListener("change", () => {

        currentPage = 1;

        fetchBlogs();

    });

}


// ========================================
// SORT BLOGS
// ========================================

if (sortFilter) {

    sortFilter.addEventListener("change", () => {

        currentPage = 1;

        fetchBlogs();

    });

}


// ========================================
// NEWSLETTER FORM
// ========================================

const newsletterForm = document.getElementById("newsletterForm");

if (newsletterForm) {

    newsletterForm.addEventListener("submit", event => {

        event.preventDefault();

        const email = newsletterForm
            .querySelector("input")
            .value.trim();

        if (!email) {
            alert("Please enter your email address.");
            return;
        }

        alert("Thank you for subscribing to Blogify!");

        newsletterForm.reset();

    });

}


// ========================================
// INITIALIZE HOMEPAGE
// ========================================

document.addEventListener("DOMContentLoaded", async () => {

    updateNavbar();

    await fetchCategories();

    fetchBlogs();

});
