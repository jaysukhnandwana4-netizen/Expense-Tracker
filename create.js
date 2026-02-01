document.addEventListener('DOMContentLoaded', function() {
    
    // Selectors
    const addBtn = document.getElementById('add-btn');
    const saveBtn = document.getElementById('save-btn'); 
    const monthInput = document.getElementById('month');
    const yearInput = document.getElementById('year');
    const budgetInput = document.getElementById('budget-goal');
    const dateInput = document.getElementById('expense-date');
    const nameInput = document.getElementById('expense-name');
    const amountInput = document.getElementById('amount');
    const categoryInput = document.getElementById('category');
    const listBody = document.getElementById('expense-list');
    const totalDisplay = document.getElementById('total-amount');

    let total = 0;
    let expenseCount = 0;
    let currentUser = null;

    // --- AUTHENTICATION CHECK ---
    window.auth.onAuthStateChanged(function(user) {
        if (user) {
            currentUser = user;
            console.log("User logged in:", user.uid);
            
            // Check for Edit Mode
            const urlParams = new URLSearchParams(window.location.search);
            const editId = urlParams.get('id');
            if (editId) {
                loadSheetData(editId);
            }
        } else {
            // Redirect to login if not authenticated
            window.location.href = 'login.html';
        }
    });

    // --- LOAD DATA ---
    function loadSheetData(id) {
        const sheetRef = window.db.ref('users/' + currentUser.uid + '/expenseSheets/' + id);
        sheetRef.once('value').then(function(snapshot) {
            const data = snapshot.val();
            if (!data) return;

            monthInput.value = data.month;
            yearInput.value = data.year;
            budgetInput.value = data.budget || "";
            
            listBody.innerHTML = "";
            total = 0;
            expenseCount = 0;

            if (data.items) {
                data.items.forEach(function(item) {
                    renderRow(item.date, item.name, item.amount.replace('₹', ''), item.category);
                });
            }
        });
    }

    // --- RENDER ROW ---
    function renderRow(date, name, amt, cat) {
        const amount = parseFloat(amt);
        const listItem = document.createElement('div');
        listItem.classList.add('list-item');
        listItem.innerHTML = `
            <span class="col-date" style="color:#e8d5a7;">${date}</span>
            <span class="col-name">${name}</span>
            <span class="col-amount">₹${amount.toFixed(2)}</span>
            <span class="col-category">${cat}</span>
            <span class="col-action actions-container">
                <button class="action-btn edit-btn"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="action-btn delete-btn"><i class="fa-solid fa-trash"></i></button>
            </span>
        `;
        listBody.appendChild(listItem);
        updateTotal(amount);
        expenseCount++;

        listItem.querySelector('.delete-btn').onclick = function() {
            listItem.remove();
            updateTotal(-amount);
            expenseCount--;
        };

        listItem.querySelector('.edit-btn').onclick = function() {
            dateInput.value = date;
            nameInput.value = name;
            amountInput.value = amount;
            categoryInput.value = cat;
            listItem.remove();
            updateTotal(-amount);
            expenseCount--;
        };
    }

    // --- ADD EXPENSE ---
    addBtn.onclick = function() {
        const date = dateInput.value;
        const name = nameInput.value;
        const amount = parseFloat(amountInput.value);
        const category = categoryInput.value;

        if (!date || !name || isNaN(amount)) {
            alert("Please fill all fields correctly.");
            return;
        }

        renderRow(date, name, amount, category);
        nameInput.value = "";
        amountInput.value = "";
        nameInput.focus();
    };

    function updateTotal(amt) {
        total += amt;
        totalDisplay.textContent = Math.max(0, total).toFixed(2);
    }

    // --- SAVE / UPDATE ---
    saveBtn.onclick = function() {
        if (expenseCount === 0) return alert("Sheet is empty!");
        if (!currentUser) return alert("Login required!");

        const urlParams = new URLSearchParams(window.location.search);
        const editId = urlParams.get('id');

        const expenseItems = [];
        document.querySelectorAll('.list-item').forEach(function(row) {
            expenseItems.push({
                date: row.querySelector('.col-date').innerText,
                name: row.querySelector('.col-name').innerText,
                amount: row.querySelector('.col-amount').innerText,
                category: row.querySelector('.col-category').innerText
            });
        });

        const sheetData = {
            month: monthInput.value,
            year: yearInput.value,
            budget: budgetInput.value,
            total: total.toFixed(2),
            itemCount: expenseCount,
            items: expenseItems,
            updatedAt: Date.now()
        };

        const userPath = 'users/' + currentUser.uid + '/expenseSheets';
        
        if (editId) {
            window.db.ref(userPath + '/' + editId).set(sheetData).then(function() {
                alert("Updated!");
                window.location.href = 'saved.html';
            });
        } else {
            const newRef = window.db.ref(userPath).push();
            newRef.set(sheetData).then(function() {
                alert("Saved!");
                window.location.href = 'saved.html';
            });
        }
    };
});