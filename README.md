# YapVerse – Real-Time Community Forum

## Overview

YapVerse is a full-stack web application that provides a platform for users to connect, share ideas, and participate in discussions in real time. The application allows users to create accounts, post content, interact with others through comments and replies, follow users, and stay updated through notifications.

The platform includes features such as user authentication, post creation, likes, comments, replies, follow/follower management, trending discussions, spaces, and personalized user profiles. MongoDB is used to store user data, posts, interactions, and notifications, while the backend handles secure data management and communication between the frontend and database.


## Tech Stack

#### Frontend
- HTML5
- CSS3
- JavaScript

#### Backend
- Node.js
- Express.js

#### Database
- MongoDB

#### Tools
- MongoDB Compass
- REST APIs
- Git & GitHub

---

## Flowchart
<img width="431" height="376" alt="image" src="https://github.com/user-attachments/assets/d73232bb-660a-4e0f-97a5-762011caab93" />



---

## Project Structure

```bash
YapVerse/
│
├── models/
│   ├── post.js
│   └── user.js
│
├── public/
│   ├── imgs/
│   ├── uploads/
│   ├── answer.html
│   ├── create_post.html
│   ├── following.html
│   ├── home_page.html
│   ├── login.html
│   ├── my_profile.html
│   ├── notifications.html
│   ├── signup.html
│   ├── space.html
│   ├── trending.html
│   ├── welcome.html
│   └── yapverse-interactions.js
│
├── routes/
│   ├── auth.js
│   ├── fetchPosts.js
│   ├── followRoutes.js
│   ├── notificationRoutes.js
│   ├── postRoutes.js
│   ├── profileRoutes.js
│   └── trending.js
│
├── utils/
│   ├── email.js
│   └── notifyUser.js
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

---




