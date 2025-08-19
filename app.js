// Import required packages
const express = require('express');
const cors = require('cors');

// Create an Express application
const app = express();
const PORT = 3000;


// using CORS so our front-end can talk to server
app.use(cors());
// Express app to parse JSON 
app.use(express.json());


// --- IN-MEMORY DATABASE ---
// This is a simple way to store data without a real database.
// The data will reset every time the server restarts.
let users = [];
let posts = [
    { id: 1, title: 'Featured Post: The Future of Web Development', date: 'August 17, 2025', author: 'Alex Doe', authorEmail: 'alex@example.com', imageUrl: 'https://placehold.co/850x350/0d6efd/ffffff?text=Featured+Post', content: `Web development is an ever-evolving field... <br><br> Lorem ipsum dolor sit amet, consectetur adipiscing elit.`, isFeatured: true, category: 'Technology' },
    { id: 2, title: 'A Deep Dive into CSS Grid', date: 'August 15, 2025', author: 'Jane Smith', authorEmail: 'jane@example.com', imageUrl: 'https://placehold.co/700x350/adb5bd/ffffff?text=Blog+Post', content: `Unlock the power of modern CSS layouts... <br><br> By the end of this article, you'll be able to create complex, responsive layouts with ease.`, isFeatured: false, category: 'Design' },
    { id: 3, title: '10 JavaScript Tips & Tricks', date: 'August 10, 2025', author: 'Alex Doe', authorEmail: 'alex@example.com', imageUrl: 'https://placehold.co/700x350/343a40/ffffff?text=Blog+Post', content: `Enhance your coding efficiency with these useful JavaScript tips... <br><br> We will also explore some common pitfalls and how to avoid them.`, isFeatured: false, category: 'Technology' },
    { id: 4, title: 'The Lost City', date: 'August 5, 2025', author: 'Sam Ray', authorEmail: 'sam@example.com', imageUrl: 'https://placehold.co/700x350/6c757d/ffffff?text=Creative+Writing', content: `The jungle canopy was a dense, suffocating green. Every step was a battle against unseen roots and clinging vines...`, isFeatured: false, category: 'Creative Writing' }
];
let nextPostId = 5;


// --- API ROUTES ---

// == USER ROUTES ==

// SIGN UP a new user
app.post('/api/users/signup', (req, res) => {
    const { name, email, password } = req.body;

    // Check if user already exists
    if (users.some(user => user.email === email)) {
        return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    const newUser = { name, email, password };
    users.push(newUser);
    
    console.log('Users:', users); // Log current users for debugging
    res.status(201).json({ message: 'User created successfully!', user: newUser });
});

// LOGIN an existing user
app.post('/api/users/login', (req, res) => {
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email);
    if (!user) {
        return res.status(404).json({ message: 'User not found. Please sign up.' });
    }

    if (user.password !== password) {
        return res.status(401).json({ message: 'Incorrect password.' });
    }

    res.status(200).json({ message: 'Login successful!', user });
});


// == POST ROUTES ==

// GET all posts
app.get('/api/posts', (req, res) => {
    res.status(200).json(posts);
});

// CREATE a new post
app.post('/api/posts', (req, res) => {
    const { title, content, imageUrl, author, authorEmail, category } = req.body;

    const newPost = {
        id: nextPostId++,
        title:String,
        content:String,
        imageUrl:String,
        author:String,
        authorEmai,
        category,
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        isFeatured: false
    };

    posts.unshift(newPost);
    console.log('New post added:', newPost);
    res.status(201).json(newPost);
});

// DELETE a post
app.delete('/api/posts/:id', (req, res) => {
    const postId = parseInt(req.params.id);
    const { email } = req.body; // User's email for verification

    const postIndex = posts.findIndex(p => p.id === postId);

    if (postIndex === -1) {
        return res.status(404).json({ message: 'Post not found.' });
    }

    // Security check: only the author can delete their post
    if (posts[postIndex].authorEmail !== email) {
        return res.status(403).json({ message: 'You are not authorized to delete this post.' });
    }

    posts.splice(postIndex, 1);
    console.log(`Post with ID ${postId} deleted.`);
    res.status(200).json({ message: 'Post deleted successfully.' });
});


// --- START THE SERVER ---
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
