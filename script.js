
        document.addEventListener('DOMContentLoaded', function() {
            
            // --- CONFIG & STATE ---
            // local Strorage
            let allPosts = [];
            let isLoggedIn = false;
            let currentUser = null;
            let postIdToEdit = null;
            let postIdToDelete = null;

            // Mock users for demo
            const mockUsers = [
                { id: 1, name: 'kumar ajay', email: 'ajay@gmail.com', password: '123' },
                { id: 2, name: 'Jane Smith', email: 'jane@gmail.com', password: '456' }
            ];

            // posts for demo
            const mockPosts = [
                {
                    id: 1,
                    title: "Understanding Cognitive Biases: How Our Minds Deceive Us",
                    content: "Cognitive biases are systematic patterns of deviation from norm or rationality in judgment. In this article, we explore common biases like confirmation bias, anchoring, and the availability heuristic, providing real-world examples of how they shape our decisions without us even realizing it.",
                    imageUrl: "https://placehold.co/600x400/9b59b6/ffffff?text=Psychology",
                    author: "Dr. Evelyn Reed",
                    authorEmail: "evelyn.r@blogify.com",
                    date: "2025-08-18",
                    category: "Psychology",
                    isFeatured: true
                },
                {
                    id: 2,
                    title: "The Enigma of Quantum Entanglement",
                    content: "Albert Einstein famously called it 'spooky action at a distance.' Quantum entanglement is a phenomenon where two or more quantum particles become linked in such a way that their fates are intertwined, regardless of the distance separating them. We'll break down this mind-bending concept and its implications for the future of computing and communication.",
                    imageUrl: "https://placehold.co/600x400/3498db/ffffff?text=Physics",
                    author: "Ben Carter",
                    authorEmail: "ben.c@blogify.com",
                    date: "2025-08-15",
                    category: "Physics",
                    isFeatured: false
                },
                {
                    id: 3,
                    title: "The Critical Role of Biodiversity in Our Ecosystems",
                    content: "Biodiversity is the cornerstone of a healthy planet. From pollinating our crops to purifying our water, the variety of life on Earth provides essential services. This post examines the major threats to biodiversity, such as habitat loss and climate change, and explores conservation efforts aimed at protecting our planet's precious life forms.",
                    imageUrl: "https://placehold.co/600x400/2ecc71/ffffff?text=Environment",
                    author: "Chloe Green",
                    authorEmail: "chloe.g@blogify.com",
                    date: "2025-08-12",
                    category: "Environment",
                    isFeatured: false
                },
                {
                    id: 4,
                    title: "The Rise of Artificial Intelligence in Everyday Life",
                    content: "Artificial Intelligence is no longer a concept confined to science fiction. It's now deeply integrated into our daily lives, powering everything from streaming service recommendations and virtual assistants to advanced medical diagnostics. We'll explore the current state of AI and discuss its potential impact on society.",
                    imageUrl: "https://placehold.co/600x400/e74c3c/ffffff?text=Technology",
                    author: "Sam Krish",
                    authorEmail: "sam.k@blogify.com",
                    date: "2025-08-10",
                    category: "Technology",
                    isFeatured: false
                },
                {
                    id: 5,
                    title: "Searching for Exoplanets: Are We Alone?",
                    content: "The discovery of planets orbiting other stars, known as exoplanets, has revolutionized astronomy. Using techniques like the transit method, scientists have identified thousands of these distant worlds. This article delves into the hunt for exoplanets, focusing on the search for Earth-like planets within the habitable zone of their stars.",
                    imageUrl: "https://placehold.co/600x400/1abc9c/ffffff?text=Astronomy",
                    author: "Maria Fernandez",
                    authorEmail: "maria.f@blogify.com",
                    date: "2025-08-05",
                    category: "Astronomy",
                    isFeatured: false
                }       
            ];

            // --- UI ELEMENTS ---
            const ui = {
                auth: document.getElementById('auth-buttons'),
                user: document.getElementById('user-info'),
                createBtn: document.getElementById('create-post-header-btn'),
                accountDetails: document.getElementById('account-details'),
                posts: document.getElementById('posts-container'),
                categories: document.getElementById('categories-section'),
                headerTitle: document.getElementById('home-header-title'),
                headerSubtitle: document.getElementById('home-header-subtitle'),
                views: document.querySelectorAll('.view-container'),
                navLinks: document.querySelectorAll('.nav-link, .footer-link')
            };

            const editModal = new bootstrap.Modal(document.getElementById('editPostModal'));
            const deleteModal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));

            //Mock Api functions
            async function mockApiCall(endpoint, method = 'GET', body = null) {
                //network delay
                await new Promise(resolve => setTimeout(resolve, 500));

                if (endpoint === '/posts' && method === 'GET') {
                    return [...allPosts];
                }
                
                if (endpoint === '/posts' && method === 'POST') {
                    const newPost = {
                        id: Date.now(),
                        ...body,
                        date: new Date().toISOString().split('T')[0],
                        isFeatured: false
                    };
                    allPosts.unshift(newPost);
                    return newPost;
                }
                
                if (endpoint.startsWith('/posts/') && method === 'PUT') {
                    const postId = parseInt(endpoint.split('/')[2]);
                    const index = allPosts.findIndex(p => p.id === postId);
                    if (index !== -1) {
                        allPosts[index] = { ...allPosts[index], ...body };
                        return allPosts[index];
                    }
                    throw new Error('Post not found');
                }
                
                if (endpoint.startsWith('/posts/') && method === 'DELETE') {
                    const postId = parseInt(endpoint.split('/')[2]);
                    allPosts = allPosts.filter(p => p.id !== postId);
                    return { message: 'Post deleted successfully' };
                }
                
                if (endpoint === '/users/login' && method === 'POST') {
                    const user = mockUsers.find(u => u.email === body.email && u.password === body.password);
                    if (user) {
                        return { user: { id: user.id, name: user.name, email: user.email }, message: 'Login successful!' };
                    }
                    throw new Error('Invalid email or password');
                }
                
                if (endpoint === '/users/signup' && method === 'POST') {
                    if (body.password !== body.confirmPassword) {
                        throw new Error('Passwords do not match');
                    }
                    if (mockUsers.find(u => u.email === body.email)) {
                        throw new Error('Email already exists');
                    }
                    const newUser = {
                        id: Date.now(),
                        name: body.name,
                        email: body.email,
                        password: body.password
                    };
                    mockUsers.push(newUser);
                    return { user: { id: newUser.id, name: newUser.name, email: newUser.email }, message: 'Account created successfully!' };
                }
                
                throw new Error('Endpoint not found');
            }

            //ui and render function
            function showToast(message, type = 'success') {
                const toastContainer = document.querySelector('.toast-container');
                const toast = document.createElement('div');
                toast.className = `toast align-items-center text-white bg-${type} border-0 show`;
                toast.innerHTML = `
                    <div class="d-flex">
                        <div class="toast-body">${message}</div>
                        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
                    </div>
                `;
                toastContainer.appendChild(toast);
                const bsToast = new bootstrap.Toast(toast);
                bsToast.show();
                setTimeout(() => { 
                    bsToast.dispose(); 
                    toast.remove(); 
                }, 4000);
            }

            function updateUI() {
                const isUserLoggedIn = !!currentUser;
                ui.auth.classList.toggle('d-none', isUserLoggedIn);
                ui.user.classList.toggle('d-none', !isUserLoggedIn);
                ui.user.classList.toggle('d-flex', isUserLoggedIn);
                ui.createBtn.classList.toggle('d-none', !isUserLoggedIn);

                if (isUserLoggedIn) {
                    ui.accountDetails.innerHTML = `
                        <p class="lead"><strong>Name:</strong> ${currentUser.name}</p>
                        <p class="lead"><strong>Email:</strong> ${currentUser.email}</p>
                    `;
                    ui.headerTitle.textContent = `Welcome back, ${currentUser.name}!`;
                    ui.headerSubtitle.textContent = "Here are the stories you've shared.";
                } else {
                    ui.headerTitle.textContent = 'Welcome to Blogify!';
                    ui.headerSubtitle.textContent = 'A beautiful and modern blog platform to share your stories.';
                }
                renderPosts();
            }
            
            function renderPosts() {
                const postsToRender = isLoggedIn ? allPosts.filter(p => p.authorEmail === currentUser.email) : allPosts;
                ui.posts.innerHTML = ''; 

                if (postsToRender.length === 0 && isLoggedIn) {
                    ui.posts.innerHTML = `
                        <div class="col-12">
                            <div class="text-center p-5 bg-light rounded-3">
                                <i class="fas fa-pencil-alt fa-3x text-muted mb-3"></i>
                                <p class="lead">You haven't created any posts yet.</p>
                                <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#newPostModal">
                                    <i class="fas fa-plus-circle me-2"></i>Create Your First Post
                                </button>
                            </div>
                        </div>
                    `;
                    return;
                }

                postsToRender.forEach(post => {
                    const columnClass = post.isFeatured && !isLoggedIn ? 'col-12' : 'col-md-6';
                    
                    let buttonsHTML = `<button class="btn btn-primary read-more-btn" data-post-id="${post.id}">Read more →</button>`;
                    if (isLoggedIn && currentUser.email === post.authorEmail) {
                        buttonsHTML += `
                            <div>
                                <button class="btn btn-sm btn-outline-secondary edit-btn me-2" data-post-id="${post.id}">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn btn-sm btn-outline-danger delete-btn" data-post-id="${post.id}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        `;
                    }

                    ui.posts.insertAdjacentHTML('beforeend', `
                        <div class="${columnClass}">
                            <div class="card mb-4">
                                <img class="card-img-top" src="${post.imageUrl}" alt="${post.title}">
                                <div class="card-body">
                                    <div class="small text-muted">${new Date(post.date).toLocaleDateString()} by ${post.author}</div>
                                    <h2 class="card-title h4">${post.title}</h2>
                                    <p class="card-text">${post.content.substring(0, 100)}...</p>
                                </div>
                                <div class="card-footer d-flex justify-content-between align-items-center">
                                    ${buttonsHTML}
                                </div>
                            </div>
                        </div>
                    `);
                });
            }

            function renderCategories() {
                const categories = [...new Set(allPosts.map(post => post.category))];
                ui.categories.innerHTML = '';
                
                categories.forEach(category => {
                    const categoryPosts = allPosts.filter(post => post.category === category);
                    ui.categories.insertAdjacentHTML('beforeend', `
                        <div class="mb-5">
                            <h3 class="mb-4 text-primary">${category}</h3>
                            <div class="row">
                                ${categoryPosts.map(post => `
                                    <div class="col-md-6 col-lg-8 mb-4">
                                        <div class="card h-100">
                                            <img class="card-img-top" src="${post.imageUrl}" alt="${post.title}">
                                            <div class="card-body">
                                                <h5 class="card-title">${post.title}</h5>
                                                <p class="card-text">${post.content.substring(0, 80)}...</p>
                                                <button class="btn btn-primary read-more-btn" data-post-id="${post.id}">Read More</button>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `);
                });
            }

            function switchView(targetId) {
                ui.views.forEach(view => view.classList.add('d-none'));
                const targetView = document.getElementById(targetId);
                if(targetView) targetView.classList.remove('d-none');
                
                ui.navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.dataset.target === targetId) link.classList.add('active');
                });

                if (targetId === 'categories-view') renderCategories();
                window.scrollTo(0, 0);
            }

            // --- EVENT HANDLERS ---
            document.addEventListener('click', async (event) => {
                const target = event.target;
                const navLink = target.closest('.nav-link, .footer-link, #brand-link, #account-btn');
                const readMoreBtn = target.closest('.read-more-btn');
                const editBtn = target.closest('.edit-btn');
                const deleteBtn = target.closest('.delete-btn');
                const confirmDeleteBtn = target.closest('#confirm-delete-btn');
                const logoutBtn = target.closest('#logout-btn');
                const backBtn = target.closest('#back-to-blog-btn');

                if (navLink) {
                    event.preventDefault();
                    switchView(navLink.dataset.target);
                }
                
                if (readMoreBtn) {
                    const post = allPosts.find(p => p.id === parseInt(readMoreBtn.dataset.postId));
                    if (post) {
                        document.getElementById('post-title').textContent = post.title;
                        document.getElementById('post-meta').textContent = `By ${post.author} on ${new Date(post.date).toLocaleDateString()}`;
                        document.getElementById('post-image').src = post.imageUrl;
                        document.getElementById('post-content').innerHTML = post.content.replace(/\n/g, '<br>');
                        switchView('single-post-view');
                    }
                }
                
                if (editBtn) {
                    postIdToEdit = parseInt(editBtn.dataset.postId);
                    const post = allPosts.find(p => p.id === postIdToEdit);
                    if (post) {
                        document.getElementById('editPostId').value = post.id;
                        document.getElementById('editPostTitle').value = post.title;
                        document.getElementById('editPostImageUrl').value = post.imageUrl;
                        document.getElementById('editPostContent').value = post.content;
                        editModal.show();
                    }
                }
                
                if (deleteBtn) {
                    postIdToDelete = parseInt(deleteBtn.dataset.postId);
                    deleteModal.show();
                }
                
                if (confirmDeleteBtn) {
                    try {
                        await mockApiCall(`/posts/${postIdToDelete}`, 'DELETE', { email: currentUser.email });
                        updateUI();
                        deleteModal.hide();
                        showToast('Post deleted successfully.', 'info');
                    } catch (error) {
                        showToast(error.message, 'danger');
                    }
                }
                
                if (logoutBtn) {
                    currentUser = null;
                    isLoggedIn = false;
                    updateUI();
                    showToast('You have been logged out.', 'info');
                    switchView('home-view');
                }
                
                if (backBtn) {
                    switchView('home-view');
                }
            });

            document.addEventListener('submit', async (event) => {
                event.preventDefault();
                const form = event.target;
                const formData = new FormData(form);
                const body = Object.fromEntries(formData);

                try {
                    if (form.id === 'loginForm') {
                        const data = await mockApiCall('/users/login', 'POST', body);
                        currentUser = data.user;
                        isLoggedIn = true;
                        updateUI();
                        bootstrap.Modal.getInstance(form.closest('.modal')).hide();
                        showToast(data.message);
                        switchView('home-view');
                        form.reset();
                    }
                    
                    if (form.id === 'signupForm') {
                        const data = await mockApiCall('/users/signup', 'POST', body);
                        currentUser = data.user;
                        isLoggedIn = true;
                        updateUI();
                        bootstrap.Modal.getInstance(form.closest('.modal')).hide();
                        showToast(data.message);
                        switchView('home-view');
                        form.reset();
                    }
                    
                    if (form.id === 'newPostForm') {
                        const postData = {
                            ...body,
                            author: currentUser.name,
                            authorEmail: currentUser.email,
                            category: 'Technology'
                        };
                        const newPost = await mockApiCall('/posts', 'POST', postData);
                        updateUI();
                        form.reset();
                        bootstrap.Modal.getInstance(form.closest('.modal')).hide();
                        showToast('Post created successfully!');
                    }
                    
                    if (form.id === 'editPostForm') {
                        const updatedData = { ...body, email: currentUser.email };
                        const updatedPost = await mockApiCall(`/posts/${postIdToEdit}`, 'PUT', updatedData);
                        updateUI();
                        editModal.hide();
                        showToast('Post updated successfully!');
                        form.reset();
                    }
                    
                    if (form.id === 'contactForm') {
                        showToast('Thank you for your message! We\'ll get back to you soon.');
                        form.reset();
                    }
                } catch (error) {
                    showToast(error.message, 'danger');
                }
            });

            // --- INITIALIZATION ---
            async function init() {
                try {
                    // Initialize with mock posts
                    allPosts = [...mockPosts];
                    updateUI();
                    showToast('Welcome to Blogify!', 'info');
                } catch (error) {
                    showToast(error.message, 'danger');
                }
            }

            init();
        });
