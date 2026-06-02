const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1. IN-MEMORY DATA STORAGE (Zero-DB Setup)
let posts = [
    { 
        id: 1, 
        title: "Welcome to my Thiranex Blog!", 
        author: "Admin", 
        content: "This is my first full-stack blog post built entirely with Node.js and Express!", 
        comments: ["Awesome project!", "Looks very neat and clean."] 
    }
];

// Mock User Session (Simulating role authentication simply)
let currentUser = { username: "Guest", isLoggedIn: false };

// 2. BACKEND APIs
// Get all blog posts
app.get('/api/posts', (req, res) => {
    res.json(posts);
});

// Create a new blog post
app.post('/api/posts', (req, res) => {
    const { title, content, author } = req.body;
    const newPost = {
        id: posts.length + 1,
        title,
        content,
        author: author || "Anonymous",
        comments: []
    };
    posts.push(newPost);
    res.json({ message: "Post created successfully!", post: newPost });
});

// Delete a blog post
app.delete('/api/posts/:id', (req, res) => {
    const postId = parseInt(req.params.id);
    posts = posts.filter(p => p.id !== postId);
    res.json({ message: "Post deleted successfully!" });
});

// Add a comment to a post
app.post('/api/posts/:id/comments', (req, res) => {
    const postId = parseInt(req.params.id);
    const { commentText } = req.body;
    const post = posts.find(p => p.id === postId);
    
    if (post) {
        post.comments.push(commentText);
        res.json({ message: "Comment added!", comments: post.comments });
    } else {
        res.status(404).json({ message: "Post not found" });
    }
});

// 3. EMBEDDED FRONTEND UI
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Thiranex Blog Platform</title>
        <style>
            body { font-family: 'Segoe UI', sans-serif; margin: 0; padding: 20px; background: #f0f2f5; color: #333; }
            header { display: flex; justify-content: space-between; background: #007bff; color: white; padding: 15px 20px; border-radius: 8px; align-items: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            .main-layout { display: flex; gap: 25px; margin-top: 20px; }
            .feed { flex: 2; display: flex; flex-direction: column; gap: 20px; }
            .sidebar { flex: 1; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); height: fit-content; }
            .post-card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); position: relative; }
            .delete-btn { position: absolute; top: 20px; right: 20px; background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 12px; }
            .comment-section { margin-top: 15px; background: #f8f9fa; padding: 12px; border-radius: 6px; }
            .comment-item { padding: 6px 0; border-bottom: 1px solid #e9ecef; font-size: 14px; }
            .comment-item:last-child { border: none; }
            input, textarea { width: 95%; padding: 10px; margin: 8px 0; border: 1px solid #ced4da; border-radius: 4px; font-family: inherit; }
            .btn { background: #28a745; color: white; border: none; padding: 10px 15px; border-radius: 4px; cursor: pointer; font-weight: bold; width: 100%; }
            .btn-blue { background: #007bff; }
            .auth-box { text-align: center; margin-bottom: 15px; padding: 10px; background: #e9ecef; border-radius: 4px; font-size: 14px; }
            a { color: #007bff; cursor: pointer; text-decoration: underline; }
        </style>
    </head>
    <body>

        <header>
            <h2>Thiranex Blog Space 📝</h2>
            <div id="auth-status">Logged in as: <strong>Guest</strong></div>
        </header>

        <div class="main-layout">
            <div class="feed" id="blog-feed"></div>

            <div class="sidebar">
                <div class="auth-box" id="auth-panel">
                    <p>🔒 Access Control Panel</p>
                    <input type="text" id="username-input" placeholder="Enter custom username...">
                    <button class="btn btn-blue" style="padding: 5px 10px; font-size:12px;" onclick="loginUser()">Set Account Session</button>
                </div>

                <h3>✍️ Create New Post</h3>
                <input type="text" id="post-title" placeholder="Post Title">
                <textarea id="post-content" rows="4" placeholder="Write something inspiring..."></textarea>
                <button class="btn" onclick="createPost()">Publish Post</button>
            </div>
        </div>

        <script>
            let currentAuthor = "Guest";

            function loginUser() {
                const name = document.getElementById('username-input').value.trim();
                if(!name) return alert("Please enter a valid name");
                currentAuthor = name;
                document.getElementById('auth-status').innerHTML = \`Logged in as: <strong>\${name}</strong>\`;
                alert(\`Logged in securely as \${name}!\`);
            }

            async function loadPosts() {
                const res = await fetch('/api/posts');
                const posts = await res.json();
                const feed = document.getElementById('blog-feed');
                
                if(posts.length === 0) {
                    feed.innerHTML = "<h3>No posts available yet. Write the very first one on the right!</h3>";
                    return;
                }

                feed.innerHTML = posts.map(p => \`
                    <div class="post-card">
                        <button class="delete-btn" onclick="deletePost(\${p.id})">Delete</button>
                        <h2 style="margin-top:0; color:#007bff;">\${p.title}</h2>
                        <p style="font-size:13px; color:#6c757d;">By <b>\${p.author}</b></p>
                        <p style="line-height:1.6; font-size:16px;">\${p.content}</p>
                        
                        <div class="comment-section">
                            <h4>💬 Comments (\${p.comments.length})</h4>
                            <div id="comments-list-\${p.id}">
                                \${p.comments.map(c => \`<div class="comment-item">🔹 \${c}</div>\`).join('')}
                                \${p.comments.length === 0 ? '<p style="color:#888; font-size:13px; margin:5px 0;">No comments yet. Be the first!</p>' : ''}
                            </div>
                            <div style="display:flex; gap:10px; margin-top:10px;">
                                <input type="text" id="input-\${p.id}" placeholder="Write a comment..." style="margin:0; padding:6px;">
                                <button class="btn btn-blue" style="width:auto; padding:0 15px;" onclick="addComment(\${p.id})">Post</button>
                            </div>
                        </div>
                    </div>
                \`).join('');
            }

            async function createPost() {
                const title = document.getElementById('post-title').value.trim();
                const content = document.getElementById('post-content').value.trim();

                if(!title || !content) return alert("Both Title and Content fields are required!");

                await fetch('/api/posts', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ title, content, author: currentAuthor })
                });

                document.getElementById('post-title').value = '';
                document.getElementById('post-content').value = '';
                loadPosts();
            }

            async function deletePost(id) {
                if(!confirm("Are you sure you want to delete this blog post?")) return;
                await fetch(\`/api/posts/\${id}\`, { method: 'DELETE' });
                loadPosts();
            }

            async function addComment(id) {
                const commentInput = document.getElementById(\`input-\${id}\`);
                const text = commentInput.value.trim();
                if(!text) return alert("Comment body cannot be empty!");

                const structuredComment = \`\${currentAuthor}: \${text}\`;

                await fetch(\`/api/posts/\${id}/comments\`, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ commentText: structuredComment })
                });

                commentInput.value = '';
                loadPosts();
            }

            // Initialization execution
            loadPosts();
        </script>
    </body>
    </html>
    `);
});

app.listen(3000, () => console.log('Blog system server active at http://localhost:3000'));