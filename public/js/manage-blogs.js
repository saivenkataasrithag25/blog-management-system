const API_URL = "/api/blogs";

const token = localStorage.getItem("blogifyToken");

const blogForm = document.getElementById("blogForm");
const blogList = document.getElementById("blogList");
const editorSection = document.getElementById("editorSection");
const editorTitle = document.getElementById("editorTitle");
const formMessage = document.getElementById("formMessage");
const saveBlogBtn = document.getElementById("saveBlogBtn");

const featuredImageInput = document.getElementById("featuredImage");
const imagePreviewContainer = document.getElementById("imagePreviewContainer");
const imagePreview = document.getElementById("imagePreview");
const removeImageBtn = document.getElementById("removeImageBtn");

let categories = [];
let existingImagePath = "";
let removeExistingImage = false;

// Check login
if (!token) {
    alert("Please login first.");
    window.location.href = "login.html";
}

// API request helper
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            ...(options.headers || {})
        }
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

// Display image preview
function showImagePreview(imagePath) {

    if (
        typeof imagePath !== "string" ||
        !/^\/uploads\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(imagePath)
    ) {
        imagePreview.removeAttribute("src");
        imagePreviewContainer.hidden = true;
        return;
    }

    imagePreview.src = imagePath;
    imagePreviewContainer.hidden = false;

    imagePreview.onerror = function () {
        imagePreview.removeAttribute("src");
        imagePreviewContainer.hidden = true;
    };
}

// Load categories
async function loadCategories() {
    try {
        const response = await fetch("/api/categories");
        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load categories.");
        }

        categories = data.categories || [];

        const categorySelect = document.getElementById("category");

        categorySelect.innerHTML =
            '<option value="">Select a category</option>';

        categories.forEach(category => {
            const option = document.createElement("option");

            option.value = category.category_id;
            option.textContent = category.category_name;

            categorySelect.appendChild(option);
        });

    } catch (error) {
        console.error("Category loading error:", error);
        showFormMessage("Unable to load categories.", "error");
    }
}

// Load user's blogs
async function loadBlogs() {
    blogList.innerHTML =
        '<p class="loading-message">Loading your blogs...</p>';

    try {
        const data = await apiRequest(`${API_URL}/my-blogs`);

        displayBlogs(data.blogs || []);

    } catch (error) {
        console.error(error);

        blogList.innerHTML = "";

        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = error.message;

        blogList.appendChild(message);
    }
}

// Display blogs
function displayBlogs(blogs) {
    blogList.innerHTML = "";

    if (blogs.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "You haven't created any blogs yet.";

        blogList.appendChild(message);
        return;
    }

    blogs.forEach(blog => {
        const item = document.createElement("div");
        item.className = "blog-item";

        const info = document.createElement("div");
        info.className = "blog-info";

        const title = document.createElement("h3");
        title.textContent = blog.title;

        const meta = document.createElement("div");
        meta.className = "blog-meta";

        const category = document.createElement("span");
        category.textContent =
            blog.category_name || "Uncategorized";

        const views = document.createElement("span");
        views.textContent = `${blog.views ?? 0} views`;

        const status = document.createElement("span");
        status.className = `blog-status ${blog.status}`;
        status.textContent = blog.status;

        meta.append(category, views, status);
        info.append(title, meta);

        const actions = document.createElement("div");
        actions.className = "blog-actions";

        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.type = "button";
        editButton.title = "Edit blog";
        editButton.innerHTML = '<i class="fas fa-pen"></i>';

        editButton.addEventListener("click", () => {
            editBlog(blog.blog_id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.type = "button";
        deleteButton.title = "Delete blog";
        deleteButton.innerHTML = '<i class="fas fa-trash"></i>';

        deleteButton.addEventListener("click", () => {
            deleteBlog(blog.blog_id);
        });

        actions.append(editButton, deleteButton);
        item.append(info, actions);

        blogList.appendChild(item);
    });
}

// Open new blog editor
document.getElementById("newBlogBtn").addEventListener("click", () => {
    resetForm();

    editorTitle.textContent = "Create New Blog";
    editorSection.hidden = false;

    editorSection.scrollIntoView({
        behavior: "smooth"
    });
});

// Reset form
function resetForm() {
    blogForm.reset();

    document.getElementById("blogId").value = "";

    existingImagePath = "";
    removeExistingImage = false;

    showImagePreview("");

    formMessage.textContent = "";
    formMessage.className = "form-message";

    saveBlogBtn.disabled = false;
    saveBlogBtn.innerHTML =
        '<i class="fas fa-save"></i> Save Blog';
}

// Close editor
function closeEditor() {
    editorSection.hidden = true;
    resetForm();
}

document.getElementById("closeEditorBtn")
    .addEventListener("click", closeEditor);

document.getElementById("cancelBtn")
    .addEventListener("click", closeEditor);

// Show form message
function showFormMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
}

// Image selection and preview
featuredImageInput.addEventListener("change", () => {
    const file = featuredImageInput.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        featuredImageInput.value = "";
        showFormMessage(
            "Only JPG, PNG and WEBP images are allowed.",
            "error"
        );
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        featuredImageInput.value = "";
        showFormMessage(
            "Image size must be less than 5 MB.",
            "error"
        );
        return;
    }

    removeExistingImage = false;

    const previewURL = URL.createObjectURL(file);
    showImagePreview(previewURL);

    formMessage.textContent = "";
    formMessage.className = "form-message";
});

// Remove selected or existing image
removeImageBtn.addEventListener("click", () => {
    featuredImageInput.value = "";

    if (existingImagePath) {
        removeExistingImage = true;
    }

    showImagePreview("");
});

// Create or update blog
blogForm.addEventListener("submit", async event => {
    event.preventDefault();

    const blogId = document.getElementById("blogId").value;

    const title = document.getElementById("title").value.trim();
    const categoryId = document.getElementById("category").value;
    const content = document.getElementById("content").value.trim();
    const status = document.getElementById("status").value;

    if (!title || !content || !categoryId) {
        showFormMessage(
            "Please fill in the title, category and content.",
            "error"
        );
        return;
    }

    const selectedFile = featuredImageInput.files[0];

    if (selectedFile) {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(selectedFile.type)) {
            showFormMessage(
                "Only JPG, PNG and WEBP images are allowed.",
                "error"
            );
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            showFormMessage(
                "Image size must be less than 5 MB.",
                "error"
            );
            return;
        }
    }

    const formData = new FormData();

    formData.append("title", title);
    formData.append("category_id", categoryId);
    formData.append("content", content);
    formData.append("status", status);

    if (selectedFile) {
        formData.append("featured_image", selectedFile);
    } else if (removeExistingImage && blogId) {
        formData.append("featured_image", "");
    }

    saveBlogBtn.disabled = true;
    saveBlogBtn.textContent = "Saving...";

    try {
        const url = blogId
            ? `${API_URL}/${blogId}`
            : API_URL;

        const method = blogId ? "PUT" : "POST";

        const data = await apiRequest(url, {
            method,
            body: formData
        });

        showFormMessage(
            data.message || "Blog saved successfully!",
            "success"
        );

        await loadBlogs();

        setTimeout(() => {
            closeEditor();
        }, 900);

    } catch (error) {
        console.error(error);
        showFormMessage(error.message, "error");

    } finally {
        saveBlogBtn.disabled = false;
        saveBlogBtn.innerHTML =
            '<i class="fas fa-save"></i> Save Blog';
    }
});

// Edit blog
async function editBlog(blogId) {
    try {
        const data = await apiRequest(`${API_URL}/my-blogs`);

        const blog = (data.blogs || []).find(
            item => Number(item.blog_id) === Number(blogId)
        );

        if (!blog) {
            throw new Error("Blog not found.");
        }

        resetForm();

        document.getElementById("blogId").value = blog.blog_id;
        document.getElementById("title").value = blog.title;
        document.getElementById("category").value =
            blog.category_id || "";
        document.getElementById("content").value = blog.content;
        document.getElementById("status").value = blog.status;

        existingImagePath = blog.featured_image || "";
        removeExistingImage = false;

        if (existingImagePath) {
            showImagePreview(existingImagePath);
        } else {
            showImagePreview("");
        }

        editorTitle.textContent = "Edit Blog";

        formMessage.textContent = "";
        formMessage.className = "form-message";

        editorSection.hidden = false;

        editorSection.scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        alert(error.message);
    }
}

// Delete blog
async function deleteBlog(blogId) {
    const confirmed = confirm(
        "Are you sure you want to delete this blog?"
    );

    if (!confirmed) return;

    try {
        const data = await apiRequest(`${API_URL}/${blogId}`, {
            method: "DELETE"
        });

        alert(data.message || "Blog deleted successfully.");

        await loadBlogs();

    } catch (error) {
        alert(error.message);
    }
}

// Refresh blogs
document.getElementById("refreshBlogsBtn")
    .addEventListener("click", loadBlogs);

// Initialize page
async function initializePage() {
    if (!token) return;

    await loadCategories();
    await loadBlogs();
}

initializePage();
