document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Get all buttons by their IDs
    const createBtn = document.getElementById('create-btn');
    const savedBtn = document.getElementById('saved-btn');
    const analyticsBtn = document.getElementById('analytics-btn');

    // 2. Link "Create Sheet"
    if (createBtn) {
        createBtn.addEventListener('click', () => {
            console.log("Create Clicked");
            window.location.href = 'create.html';
        });
    }

    // 3. Link "Saved Sheets"
    if (savedBtn) {
        savedBtn.addEventListener('click', () => {
            console.log("Saved Clicked");
            window.location.href = 'saved.html';
        });
    }

    // 4. Link "Analytics" (The new button)
    if (analyticsBtn) {
        analyticsBtn.addEventListener('click', () => {
            console.log("Analytics Clicked");
            window.location.href = 'analytics.html';
        });
    } else {
        console.error("Analytics button NOT found in HTML. Check your ID!");
    }
});