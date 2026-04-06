const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const activeCount = document.getElementById('active-count');
const filters = document.querySelectorAll('.filter-btn');
const clearBtn = document.getElementById('clear-completed');

// Application state
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all'; // all, active, completed

// Save to LocalStorage
const saveTodos = () => {
    localStorage.setItem('todos', JSON.stringify(todos));
};

// Render logic
const renderTodos = () => {
    // Filter todos
    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.completed);
    }

    // Update the list UI
    todoList.innerHTML = '';
    
    if (filteredTodos.length === 0) {
        todoList.innerHTML = `<li class="empty-state">No tasks to display</li>`;
    } else {
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <label class="checkbox-container">
                    <input type="checkbox" class="checkbox-input" ${todo.completed ? 'checked' : ''} onchange="toggleTodo('${todo.id}')">
                    <span class="checkbox-custom"></span>
                </label>
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <button class="delete-btn" onclick="deleteTodo('${todo.id}')" aria-label="Delete Task">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            `;
            todoList.appendChild(li);
        });
    }

    updateFooterInfo();
};

// Update footer counters
const updateFooterInfo = () => {
    const activeTodos = todos.filter(t => !t.completed).length;
    activeCount.textContent = activeTodos;
};

// Escape HTML to prevent XSS
const escapeHtml = (unsafe) => {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

// Global scope functions for inline event handlers
window.toggleTodo = (id) => {
    todos = todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveTodos();
    renderTodos();
};

window.deleteTodo = (id) => {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
};

// Form submit
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;

    const newTodo = {
        id: Date.now().toString(),
        text,
        completed: false
    };

    todos.push(newTodo);
    saveTodos();
    todoInput.value = '';
    
    // Automatically switch to 'all' or 'active' view if currently on 'completed' to see the new task
    if (currentFilter === 'completed') {
        currentFilter = 'all';
        updateFilterButtons();
    }
    
    renderTodos();
});

// Filter handlers
filters.forEach(btn => {
    btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter;
        updateFilterButtons();
        renderTodos();
    });
});

const updateFilterButtons = () => {
    filters.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === currentFilter);
    });
};

// Clear completed
clearBtn.addEventListener('click', () => {
    todos = todos.filter(todo => !todo.completed);
    saveTodos();
    renderTodos();
});

// Initial render
renderTodos();
