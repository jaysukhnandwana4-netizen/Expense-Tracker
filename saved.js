document.addEventListener('DOMContentLoaded', function() {
    
    const container = document.getElementById('sheets-container');
    const searchInput = document.getElementById('search-input');

    // 1. HELPER: Map Months
    const monthMap = {
        "January": 1, "February": 2, "March": 3, "April": 4, "May": 5, "June": 6,
        "July": 7, "August": 8, "September": 9, "October": 10, "November": 11, "December": 12
    };

    let allSheetsData = [];

    // 2. AUTHENTICATION CHECK
    window.auth.onAuthStateChanged(function(user) {
        if (user) {
            console.log("Logged in as:", user.email);
            fetchUserData(user.uid);
        } else {
            window.location.href = "login.html";
        }
    });

    // 3. FETCH DATA FROM USER FOLDER
    function fetchUserData(uid) {
        const userRef = window.db.ref('users/' + uid + '/expenseSheets');

        userRef.on('value', function(snapshot) {
            const data = snapshot.val();
            allSheetsData = [];
            
            if (data) {
                allSheetsData = Object.keys(data).map(function(key) {
                    return {
                        ...data[key],
                        firebaseId: key 
                    };
                });
            }
            renderSheets(allSheetsData);
        }, function(error) {
            console.error(error);
            container.innerHTML = "<p style='text-align:center; color:red;'>Error loading data.</p>";
        });
    }

    // 4. RENDER FUNCTION
    function renderSheets(dataToRender) {
        container.innerHTML = ""; 

        if(dataToRender.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; color: #666; margin-top: 50px;">
                    <i class="fa-regular fa-folder-open" style="font-size: 3rem; margin-bottom: 20px; opacity: 0.5;"></i>
                    <p>No saved sheets found.</p>
                </div>`;
            return;
        }

        const groupedData = {};
        dataToRender.forEach(function(sheet) {
            const y = sheet.year || "Unknown";
            if (!groupedData[y]) groupedData[y] = [];
            groupedData[y].push(sheet);
        });

        const sortedYears = Object.keys(groupedData).sort().reverse();

        sortedYears.forEach(function(year) {
            const yearSheets = groupedData[year];
            yearSheets.sort((a, b) => monthMap[a.month] - monthMap[b.month]);

            const yearSection = document.createElement('div');
            yearSection.className = 'year-section';

            const yearHeader = document.createElement('div');
            yearHeader.className = 'year-header';
            yearHeader.innerHTML = `${year} <span style="font-size: 0.9rem; opacity: 0.5;">(${yearSheets.length} sheets)</span>`;
            yearSection.appendChild(yearHeader);

            const grid = document.createElement('div');
            grid.className = 'sheets-grid';

            yearSheets.forEach(function(sheet) {
                const card = document.createElement('div');
                card.classList.add('sheet-card');

                card.innerHTML = `
                    <div class="card-header"><i class="fa-regular fa-file-lines file-icon"></i></div>
                    <div class="sheet-info">
                        <h3>${sheet.month}</h3>
                        <p>${sheet.itemCount} Expenses recorded</p>
                    </div>
                    <div class="sheet-total">Total: ₹${parseFloat(sheet.total).toLocaleString()}</div>
                    <div class="card-actions">
                        <button class="action-btn btn-open" onclick="openSheet('${sheet.firebaseId}')">Open</button>
                        <button class="action-btn btn-delete" onclick="deleteSheet('${sheet.firebaseId}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                `;
                grid.appendChild(card);
            });

            yearSection.appendChild(grid);
            container.appendChild(yearSection);
        });
    }

    // 5. GLOBAL ACTIONS
    window.openSheet = function(firebaseId) {
        window.location.href = `create.html?id=${firebaseId}`;
    };

    window.deleteSheet = function(firebaseId) {
        if(confirm(`Are you sure you want to permanently delete this sheet?`)) {
            const user = window.auth.currentUser;
            if (user) {
                window.db.ref('users/' + user.uid + '/expenseSheets/' + firebaseId).remove();
            }
        }
    };

    // 6. SEARCH
    searchInput.addEventListener('input', function(e) {
        const term = e.target.value.toLowerCase();
        const filtered = allSheetsData.filter(function(sheet) {
            return sheet.month.toLowerCase().includes(term) || 
                   (sheet.year && sheet.year.toString().includes(term));
        });
        renderSheets(filtered);
    });
});