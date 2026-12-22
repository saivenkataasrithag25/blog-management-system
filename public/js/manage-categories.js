const API_URL = "/api/categories";

const token = localStorage.getItem("blogifyToken");

const categoryForm = document.getElementById("categoryForm");
const categoryList = document.getElementById("categoryList");
const editorSection = document.getElementById("editorSection");
const editorTitle = document.getElementById("editorTitle");
const formMessage = document.getElementById("formMessage");
const saveCategoryBtn = document.getElementById("saveCategoryBtn");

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

// Load categories
async function loadCategories() {
    categoryList.innerHTML =
        '<p class="loading-message">Loading categories...</p>';

    try {
        const data = await apiRequest(API_URL);

        displayCategories(data.categories || []);

    } catch (error) {
        console.error(error);

        categoryList.innerHTML = "";

        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = error.message;

        categoryList.appendChild(message);
    }
}

// Display categories
function displayCategories(categories) {
    categoryList.innerHTML = "";

    if (categories.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No categories found.";

        categoryList.appendChild(message);
        return;
    }

    categories.forEach(category => {
        const item = document.createElement("div");
        item.className = "category-item";

        const info = document.createElement("div");
        info.className = "category-info";

        const name = document.createElement("h3");
        name.textContent = category.category_name;

        const description = document.createElement("p");
        description.textContent =
            category.description || "No description available.";

        info.append(name, description);

        const actions = document.createElement("div");
        actions.className = "category-actions";

        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.type = "button";
        editButton.title = "Edit category";
        editButton.innerHTML = '<i class="fas fa-pen"></i>';

        editButton.addEventListener("click", () => {
            editCategory(category);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.type = "button";
        deleteButton.title = "Delete category";
        deleteButton.innerHTML = '<i class="fas fa-trash"></i>';

        deleteButton.addEventListener("click", () => {
            deleteCategory(category.category_id);
        });

        actions.append(editButton, deleteButton);
        item.append(info, actions);

        categoryList.appendChild(item);
    });
}

// Open new category editor
document.getElementById("newCategoryBtn")
    .addEventListener("click", () => {

        resetForm();

        editorTitle.textContent = "Add New Category";
        editorSection.hidden = false;

        editorSection.scrollIntoView({
            behavior: "smooth"
        });
    });

// Reset form
function resetForm() {
    categoryForm.reset();

    document.getElementById("categoryId").value = "";

    formMessage.textContent = "";
    formMessage.className = "form-message";

    saveCategoryBtn.innerHTML =
        '<i class="fas fa-save"></i> Save Category';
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

// Display form message
function showFormMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
}

// Create or update category
categoryForm.addEventListener("submit", async event => {
    event.preventDefault();

    const categoryId =
        document.getElementById("categoryId").value;

    const categoryData = {
        category_name: document.getElementById("categoryName")
            .value.trim(),

        description: document.getElementById("description")
            .value.trim()
    };

    if (!categoryData.category_name) {
        showFormMessage("Category name is required.", "error");
        return;
    }

    saveCategoryBtn.disabled = true;
    saveCategoryBtn.textContent = "Saving...";

    try {
        const url = categoryId
            ? `${API_URL}/${categoryId}`
            : API_URL;

        const method = categoryId ? "PUT" : "POST";

        const data = await apiRequest(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(categoryData)
        });

        showFormMessage(data.message, "success");

        await loadCategories();

        setTimeout(() => {
            closeEditor();
        }, 800);

    } catch (error) {
        console.error(error);
        showFormMessage(error.message, "error");

    } finally {
        saveCategoryBtn.disabled = false;

        saveCategoryBtn.innerHTML =
            '<i class="fas fa-save"></i> Save Category';
    }
});

// Edit category
function editCategory(category) {
    document.getElementById("categoryId").value =
        category.category_id;

    document.getElementById("categoryName").value =
        category.category_name;

    document.getElementById("description").value =
        category.description || "";

    editorTitle.textContent = "Edit Category";

    formMessage.textContent = "";
    formMessage.className = "form-message";

    editorSection.hidden = false;

    editorSection.scrollIntoView({
        behavior: "smooth"
    });
}

// Delete category
async function deleteCategory(categoryId) {
    const confirmed = confirm(
        "Are you sure you want to delete this category? " +
        "Categories used by blogs cannot be deleted."
    );

    if (!confirmed) return;

    try {
        const data = await apiRequest(`${API_URL}/${categoryId}`, {
            method: "DELETE"
        });

        alert(data.message || "Category deleted successfully.");

        await loadCategories();

    } catch (error) {
        alert(error.message);
    }
}

// Refresh categories
document.getElementById("refreshCategoriesBtn")
    .addEventListener("click", loadCategories);

// Initialize
loadCategories();
