// State Management
let todos = [];
let currentFilter = 'all';

// DOM Elements
const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const dateInput = document.getElementById('dateInput');
const todoList = document.getElementById('todoList');
const filterButtons = document.querySelectorAll('.filter-btn');
const todoError = document.getElementById('todoError');
const dateError = document.getElementById('dateError');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    setMinDate();
    renderTodos();
    updateStats();

    // Event delegation for delete and toggle
    todoList.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-delete')) {
            const id = Number(e.target.closest('.todo-item').dataset.id);
            deleteTodo(id);
        }
    });

    todoList.addEventListener('change', (e) => {
        if (e.target.classList.contains('todo-checkbox')) {
            const id = Number(e.target.closest('.todo-item').dataset.id);
            toggleComplete(id);
        }
    });
});

// Set minimum date to today
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
    dateInput.value = today;
}

// Load todos from memory
function loadTodos() {
    // Using in-memory storage instead of localStorage
    if (!todos || todos.length === 0) {
        todos = [];
    }
}

// Save todos to memory
function saveTodos() {
    // Data persists in memory during session
    renderTodos();
    updateStats();
}

// Add new todo
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Clear previous errors
    todoError.textContent = '';
    dateError.textContent = '';
    
    // Validation
    let isValid = true;
    
    if (todoInput.value.trim() === '') {
        todoError.textContent = 'Tugas tidak boleh kosong!';
        todoInput.focus();
        isValid = false;
    }
    
    if (dateInput.value === '') {
        dateError.textContent = 'Tanggal tidak boleh kosong!';
        if (isValid) dateInput.focus();
        isValid = false;
    }
    
    if (!isValid) return;
    
    // Create new todo
    const newTodo = {
        id: Date.now(),
        text: todoInput.value.trim(),
        date: dateInput.value,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(newTodo);
    saveTodos();
    
    // Reset form
    todoForm.reset();
    setMinDate();
    todoInput.focus();
    
    // Show success feedback
    showFeedback('Tugas berhasil ditambahkan!');
});

// Render todos
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    if (filteredTodos.length === 0) {
        todoList.innerHTML = `
            <div class="empty-state">
                <p>📋 ${getEmptyMessage()}</p>
            </div>
        `;
        return;
    }
    
    todoList.innerHTML = filteredTodos.map(todo => {
        const dateInfo = getDateInfo(todo.date);
        return `
            <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input 
                    type="checkbox" 
                    class="todo-checkbox" 
                    ${todo.completed ? 'checked' : ''}
                >
                <div class="todo-content">
                    <div class="todo-text">${escapeHtml(todo.text)}</div>
                    <div class="todo-date">
                        <span class="date-badge ${dateInfo.class}">${dateInfo.label}</span>
                        ${formatDate(todo.date)}
                    </div>
                </div>
                <button type="button" class="btn-delete">Hapus</button>
            </div>
        `;
    }).join('');
}


// Get filtered todos
function getFilteredTodos() {
    const today = new Date().toISOString().split('T')[0];
    
    switch (currentFilter) {
        case 'today':
            return todos.filter(todo => todo.date === today && !todo.completed);
        case 'upcoming':
            return todos.filter(todo => todo.date > today && !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// Get empty message based on filter
function getEmptyMessage() {
    switch (currentFilter) {
        case 'today':
            return 'Tidak ada tugas untuk hari ini';
        case 'upcoming':
            return 'Tidak ada tugas mendatang';
        case 'completed':
            return 'Belum ada tugas yang diselesaikan';
        default:
            return 'Belum ada tugas. Tambahkan tugas pertamamu!';
    }
}

// Get date info (today, overdue, etc)
function getDateInfo(dateString) {
    const today = new Date().toISOString().split('T')[0];
    const todoDate = dateString;
    
    if (todoDate === today) {
        return { label: 'Hari Ini', class: 'today' };
    } else if (todoDate < today) {
        return { label: 'Terlewat', class: 'overdue' };
    } else {
        return { label: 'Mendatang', class: '' };
    }
}

// Format date to Indonesian
function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}

// Toggle complete status
function toggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
    }
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    showFeedback('Tugas berhasil dihapus!', '#c01300ff');
}


// Filter functionality
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTodos();
    });
});

// Update statistics
function updateStats() {
    const total = todos.length;
    const active = todos.filter(t => !t.completed).length;
    const completed = todos.filter(t => t.completed).length;
    
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('activeTasks').textContent = active;
    document.getElementById('completedTasks').textContent = completed;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show feedback message
function showFeedback(message, color = '#27ae60') {
    // Simple feedback without creating persistent elements
    const existingFeedback = document.querySelector('.feedback-message');
    if (existingFeedback) {
        existingFeedback.remove();
    }

    const feedback = document.createElement('div');
    feedback.className = 'feedback-message';
    feedback.textContent = message;
    feedback.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${color};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;

    document.body.appendChild(feedback);

    setTimeout(() => {
        feedback.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => feedback.remove(), 300);
    }, 2000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
