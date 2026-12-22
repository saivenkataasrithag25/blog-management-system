
# Blogify – Blog & Content Management System

Blogify is a full-stack blog and content management platform that allows users to create, manage, publish, and interact with blog posts. It provides authentication, blog management, category management, comments, likes, profile customization, and an admin dashboard.

## Features

### 1. User Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Login validation and rate limiting.
- Role-based access control.

### 2. Blog Management
- Create, edit, and delete blog posts.
- Publish blogs or save them as drafts.
- Upload featured images.
- View individual blog details.
- Track blog views.
- Manage personal blog posts.

### 3. Category Management
- View available blog categories.
- Admin can create categories.
- Admin can edit category details.
- Admin can delete categories.

### 4. Comments and Likes
- Add comments to blog posts.
- Delete your own comments.
- Like and unlike blog posts.
- Display total like counts.
- Preserve engagement information.

### 5. User Profile
- View personal account information.
- Update username and bio.
- Upload and preview profile pictures.
- View published blogs.
- Reset unsaved profile changes.

### 6. Search, Filtering and Pagination
- Search blogs by title and content.
- Filter blogs by category.
- Sort blogs by latest, oldest, and popular.
- Navigate through paginated results.

### 7. Admin Dashboard
- View total users.
- View total blogs.
- View published and draft blogs.
- Manage blog posts.
- Manage categories.
- Access admin-only operations.

### 8. Security and Validation
- Password hashing using bcrypt.
- JWT authentication.
- Login rate limiting.
- Helmet security headers.
- Input validation.
- SQL injection protection using parameterized queries.
- XSS protection using sanitize-html.
- Secure image uploads.
- File type and file size validation.

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- Font Awesome

### Backend
- Node.js
- Express.js
- REST API

### Database
- MySQL
- MySQL2

### Security and Utilities
- JSON Web Token (JWT)
- bcryptjs
- Helmet
- Multer
- sanitize-html
- express-rate-limit
- dotenv
- cors

## Project Structure

```text
blog-management-system/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── blogController.js
│   │   ├── categoryController.js
│   │   ├── commentController.js
│   │   ├── likeController.js
│   │   └── profileController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── models/
│   │   ├── Blog.js
│   │   ├── Category.js
│   │   ├── Comment.js
│   │   ├── Like.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── blogRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── commentRoutes.js
│   │   ├── likeRoutes.js
│   │   └── profileRoutes.js
│   │
│   └── server.js
│
├── database/
│   └── schema.sql
│
├── public/
│   ├── css/
│   ├── js/
│   ├── images/
│   ├── uploads/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── blog.html
│   ├── profile.html
│   ├── manage-blogs.html
│   ├── manage-categories.html
│   └── admin.html
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Folder

```bash
cd blog-management-system
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory.

Use `.env.example` as a template and copy its contents into `.env`.

Configure the following variables:

```env
PORT=3000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=blogify_db

JWT_SECRET=your_secret_key
```

Replace the database password and JWT secret with your own values.

Never upload your actual `.env` file or expose your database credentials or JWT secret on GitHub.

### 5. Create the Database

Open MySQL Workbench or your MySQL command line.

Execute the SQL commands in:

```text
database/schema.sql
```

This script creates the `blogify_db` database, required tables, and default categories.

The database contains:

- users
- categories
- blogs
- comments
- likes

### 6. Start the Development Server

```bash
npm run dev
```

### 7. Open the Application

Visit:

```text
http://localhost:3000
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get logged-in user |

### Blogs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/blogs` | Get published blogs |
| GET | `/api/blogs/slug/:slug` | Get blog details |
| GET | `/api/blogs/search` | Search and filter blogs |
| GET | `/api/blogs/my-blogs` | Get user's blogs |
| POST | `/api/blogs` | Create a blog |
| PUT | `/api/blogs/:id` | Update a blog |
| DELETE | `/api/blogs/:id` | Delete a blog |

### Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Get all categories |
| POST | `/api/categories` | Create a category |
| PUT | `/api/categories/:id` | Update a category |
| DELETE | `/api/categories/:id` | Delete a category |

### Comments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/comments/:blogId` | Get blog comments |
| POST | `/api/comments/:blogId` | Add a comment |
| DELETE | `/api/comments/:id` | Delete a comment |

### Likes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/likes/:blogId` | Get like information |
| POST | `/api/likes/:blogId` | Like a blog |
| DELETE | `/api/likes/:blogId` | Unlike a blog |

### Profile

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/profile/me` | Get user profile |
| PUT | `/api/profile/me` | Update user profile |

### Admin

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Get dashboard statistics |

## Database Tables

The project uses the following MySQL tables:

- **users:** Stores user accounts, credentials, roles, and profile information.
- **categories:** Stores blog categories.
- **blogs:** Stores blog posts, content, images, and publication status.
- **comments:** Stores comments associated with blog posts.
- **likes:** Stores user likes associated with blog posts.

### Admin Account

Newly registered users receive the default `user` role.

To grant administrator access, update the user's role directly in MySQL:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'your_email@example.com';
```

After updating the role, log out and log in again to receive a new JWT containing the updated role.

## Security

Blogify implements several security measures:

- Password hashing with bcrypt.
- JWT-based authentication.
- Role-based authorization.
- Login rate limiting.
- Helmet security headers.
- Parameterized SQL queries.
- HTML sanitization against malicious content.
- Image upload validation.
- Request input validation.

## Future Enhancements

- Rich text editor for blog creation.
- Email verification and password reset.
- Social media sharing.
- Blog bookmarking.
- Notifications.
- Analytics and reporting.
- Deployment to a cloud hosting platform.

## Author

**Galla Sai Venkata Asritha**

B.Tech – Computer Science and Engineering

IIIT Sri City, Andhra Pradesh

## License

This project is developed for educational and learning purposes.
