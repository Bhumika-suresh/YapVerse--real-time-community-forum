# YapVerse – Real-Time Community Forum

## Overview

YapVerse is a full-stack web application that provides a platform for users to connect, share ideas, and participate in discussions in real time. The application allows users to create accounts, post content, interact with others through comments and replies, follow users, and stay updated through notifications.

The platform includes features such as user authentication, post creation, likes, comments, replies, follow/follower management, trending discussions, spaces, and personalized user profiles. MongoDB is used to store user data, posts, interactions, and notifications, while the backend handles secure data management and communication between the frontend and database.



## Features

- User signup and login
- OTP-based login verification through email
- Create text posts with image uploads
- Create polls with multiple options
- View posts on the home page
- Trending discussions sorted by engagement
- User profile page with:
  - Editable description
  - Profile picture upload
  - Posted questions and polls
  - Followers and following count
- Follow system with:
  - Suggested users
  - Follow requests
  - Approve or decline requests
- Notifications for follows, likes, comments, mentions, and posts
- Comment and like functionality
- Image upload support using Multer



## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose



## Implementation Output

#### Welcome Page 
The Welcome Page is the entry point of the YapVerse application. It is designed to introduce 
users to the platform and provide a seamless transition to the Login or Signup pages. 

 <img width="958" height="437" alt="20Y" src="https://github.com/user-attachments/assets/de3d380c-3884-447b-b5e5-21d33ea591f0" />


#### Login Page  
The Login Page allows existing users to securely access their YapVerse accounts. It features 
input fields for username, password, and an optional verification code for added security. A Login 
button submits the credentials, while a Signup link redirects new users to the Signup Page.

<img width="956" height="440" alt="18y" src="https://github.com/user-attachments/assets/fba54743-92cf-48dc-81c5-d8264439ef9c" />


#### Signup Page 
The Signup Page allows new users to create a YapVerse account. It includes input fields 
for name, email, and password, along with a Signup button to submit the 
details. 

<img width="956" height="443" alt="19 y" src="https://github.com/user-attachments/assets/a0f7e0de-70e8-4f21-ba76-162bcc2f3da0" />


#### Home Page 
The Home Page is the central hub of YapVerse, where users can explore and engage with 
content. It features Popular Spaces and Popular Categories. Users can view and interact with 
posts, including options to upvote, downvote, comment, and repost. It also displays Follow 
Requests, My Spaces, and a Search Bar for finding questions or topics. And it also has a 
navigation bar which has navigation to other pages like following page, create post, spaces 
page, answer page, trending discussions page, notification page, and My profile page.

<img width="947" height="440" alt="15y" src="https://github.com/user-attachments/assets/8b5f5fa3-d4ad-4627-ba08-f5e546c53aa9" />

<img width="959" height="472" alt="6y" src="https://github.com/user-attachments/assets/f0bdbcf5-9b28-42c9-82fb-56f87d339711" />



#### Following Page  
The Following Page displays a list of users and spaces that the current user is following. 
Additionally, it provides a section for Suggested Follows, recommending new users or spaces 
to follow based on the user's interests. 

<img width="959" height="441" alt="14y" src="https://github.com/user-attachments/assets/93da3114-c0f6-443d-aff9-f979e9ce16e3" />


#### Create Post Page 
Allows users to create and share posts with the community. Features a text area for writing, 
media upload options, and a Post button.

<img width="957" height="443" alt="12y" src="https://github.com/user-attachments/assets/b0695473-6e9f-47d0-a88f-961ba9a9bfd0" />

<img width="959" height="439" alt="11y" src="https://github.com/user-attachments/assets/0b3c8910-f12e-41dc-bcb8-ba1b2316078e" />

<img width="902" height="344" alt="10y" src="https://github.com/user-attachments/assets/b682045f-cd89-4cf9-a58a-4e86f32a84a1" />


#### Spaces Page 
Helps users explore and join discussion spaces based on interests. Displays Popular 
Spaces and Trending Discussions with a Join button.

<img width="959" height="437" alt="13y" src="https://github.com/user-attachments/assets/aebc2d5f-3c1d-42d7-8851-9a50713d8ecb" />


#### Answer Page 
Enables users to answer questions and engage with Q&A content. Lists Questions for 
You and Answer Requests with an input area for answers.

<img width="946" height="440" alt="9y" src="https://github.com/user-attachments/assets/2df24937-1deb-4114-9541-b24fbac4d15c" />


#### Notification Page 
Displays recent notifications like comments and mentions. 

<img width="959" height="439" alt="16y" src="https://github.com/user-attachments/assets/6c48c0c6-d7ba-4678-9312-bb23648cdcd1" />


#### Trending Page 
Highlights popular and trending topics. Trending page shows the posts with maximum likes 
in descending order. 

<img width="947" height="443" alt="8y" src="https://github.com/user-attachments/assets/d2835a2d-bf9d-49d8-939f-eb22f3926b66" />


#### My Profile Page 
Shows user profile details, activity like posted and answered questions, and settings. Includes 
options to Edit Profile and access support.

<img width="946" height="433" alt="17y" src="https://github.com/user-attachments/assets/ffa7b725-c9f0-4986-b094-b9d2bb92c630" />
<img width="944" height="443" alt="7y" src="https://github.com/user-attachments/assets/97416691-9466-4a53-ae30-6a12cc6b94cf" />

#### E-mail notification
<img width="959" height="470" alt="5y" src="https://github.com/user-attachments/assets/598fc2c5-d7c2-486e-bdd5-6eeb78a79940" />

















---

## Flowchart
<img width="431" height="376" alt="image" src="https://github.com/user-attachments/assets/d73232bb-660a-4e0f-97a5-762011caab93" />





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
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

---




