const API_URL = "/api";

// Get saved login token
const token = localStorage.getItem("blogifyToken");

const adminName = document.getElementById("adminName");
const totalBlogs = document.getElementById("totalBlogs");
const publishedBlogs = document.getElementById("publishedBlogs");
const draftBlogs = document.getElementById("draftBlogs");
const totalUsers = document.getElementById("totalUsers");
const blogsTableBody = document.getElementById("blogsTableBody");
const dashboardMessage = document.getElementById("dashboardMessage");

// Verify administrator
async function verifyAdmin() {
    if (!token) {
        alert("Please login first.");
        window.location.href = "login.html";
        return false;
    }

    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error("Authentication failed.");
        }

        if (data.user.role !== "admin") {
            alert("Access denied. Admin only.");
            window.location.href = "index.html";
            return false;
        }

        adminName.textContent = data.user.username;
        return true;

    } catch (error) {
        console.error(error);
        localStorage.removeItem("blogifyToken");
        alert("Session expired. Please login again.");
        window.location.href = "login.html";
        return false;
    }
}

// Load dashboard information
async function loadDashboard() {
    dashboardMessage.textContent = "";

    try {
        const response = await fetch(`${API_URL}/admin/dashboard`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load dashboard.");
        }

        totalBlogs.textContent = data.stats.totalBlogs;
        publishedBlogs.textContent = data.stats.publishedBlogs;
        draftBlogs.textContent = data.stats.draftBlogs;
        totalUsers.textContent = data.stats.totalUsers;

        displayBlogs(data.blogs);

    } catch (error) {
        console.error(error);
        dashboardMessage.textContent = error.message;

        blogsTableBody.innerHTML = "";

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.className = "loading-cell";
        cell.textContent = "Unable to load dashboard data.";

        row.appendChild(cell);
        blogsTableBody.appendChild(row);
    }
}

// Display blog posts
function displayBlogs(blogs) {
    blogsTableBody.innerHTML = "";

    if (!blogs || blogs.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.className = "loading-cell";
        cell.textContent = "No blog posts found.";

        row.appendChild(cell);
        blogsTableBody.appendChild(row);
        return;
    }

    blogs.forEach(blog => {
        const row = document.createElement("tr");

        // Blog image
        const imageCell = document.createElement("td");

        if (
            typeof blog.featured_image === "string" &&
            /^\/uploads\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(blog.featured_image)
        ) {
            const image = document.createElement("img");

            image.src = blog.featured_image;
            image.alt = blog.title || "Blog image";
            image.className = "admin-blog-image";

            image.onerror = function () {
                image.remove();
                imageCell.textContent = "No image";
            };

            imageCell.appendChild(image);

        } else {
            imageCell.textContent = "No image";
        }

        // Blog title
        const titleCell = document.createElement("td");
        titleCell.textContent = blog.title;

        // Author
        const authorCell = document.createElement("td");
        authorCell.textContent = blog.username;

        // Category
        const categoryCell = document.createElement("td");
        categoryCell.textContent = blog.category_name || "Uncategorized";

        // Status
        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = `status ${blog.status}`;
        badge.textContent = blog.status;

        statusCell.appendChild(badge);

        // Views
        const viewsCell = document.createElement("td");
        viewsCell.textContent = blog.views ?? 0;

        row.append(
            imageCell,
            titleCell,
            authorCell,
            categoryCell,
            statusCell,
            viewsCell
        );

        blogsTableBody.appendChild(row);
    });
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("blogifyToken");
    window.location.href = "login.html";
});

// Refresh dashboard
document.getElementById("refreshBtn").addEventListener("click", () => {
    loadDashboard();
});

// Initialize dashboard
async function initializeDashboard() {
    const isAdmin = await verifyAdmin();

    if (isAdmin) {
        await loadDashboard();
    }
}

initializeDashboard();
