const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const completedTasksContainer = document.getElementById('completedTasksContainer');
const navTabs = document.querySelectorAll('.nav-tab');
const tabContents = document.querySelectorAll('.tab-content');

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let completedTasks = JSON.parse(localStorage.getItem('completedTasks')) || {};
let expandedItems = JSON.parse(localStorage.getItem('expandedItems')) || {};

// Generate unique IDs
function generateId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

// Save todos to localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('completedTasks', JSON.stringify(completedTasks));
    localStorage.setItem('expandedItems', JSON.stringify(expandedItems));
}

// Get formatted date string
function getDateString(date) {
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Format date for storage
function getDateKey(date) {
    return date.toISOString().split('T')[0];
}

// Add completed task to history
function addCompletedTask(taskText) {
    const today = new Date();
    const dateKey = getDateKey(today);
    
    if (!completedTasks[dateKey]) {
        completedTasks[dateKey] = [];
    }
    
    completedTasks[dateKey].push(taskText);
    saveTodos();
}

// Remove completed task
function removeCompletedTask(dateKey, taskIndex) {
    if (completedTasks[dateKey]) {
        completedTasks[dateKey].splice(taskIndex, 1);
        
        // Remove date group if no tasks left
        if (completedTasks[dateKey].length === 0) {
            delete completedTasks[dateKey];
        }
        
        saveTodos();
        renderCompletedTasks();
    }
}

// Render completed tasks page
function renderCompletedTasks() {
    completedTasksContainer.innerHTML = '';
    
    if (Object.keys(completedTasks).length === 0) {
        completedTasksContainer.innerHTML = '<p class="no-completed">No completed tasks yet. Complete some tasks to see them here!</p>';
        return;
    }
    
    // Sort dates in descending order (newest first)
    const sortedDates = Object.keys(completedTasks).sort().reverse();
    
    sortedDates.forEach(dateKey => {
        const date = new Date(dateKey + 'T00:00:00');
        const dateString = getDateString(date);
        const tasks = completedTasks[dateKey];
        
        const dateGroup = document.createElement('div');
        dateGroup.className = 'completed-date-group';
        
        const dateHeader = document.createElement('div');
        dateHeader.className = 'completed-date-header';
        dateHeader.textContent = dateString;
        
        const tasksList = document.createElement('ul');
        tasksList.className = 'completed-date-tasks';
        
        tasks.forEach((task, taskIndex) => {
            const li = document.createElement('li');
            li.className = 'completed-date-task-item';
            
            const taskText = document.createElement('span');
            taskText.className = 'completed-date-task-text';
            taskText.textContent = task;
            
            const removeBtn = document.createElement('button');
            removeBtn.className = 'completed-task-remove-btn';
            removeBtn.textContent = 'Remove';
            removeBtn.type = 'button';
            removeBtn.addEventListener('click', () => {
                removeCompletedTask(dateKey, taskIndex);
            });
            
            li.appendChild(taskText);
            li.appendChild(removeBtn);
            tasksList.appendChild(li);
        });
        
        dateGroup.appendChild(dateHeader);
        dateGroup.appendChild(tasksList);
        completedTasksContainer.appendChild(dateGroup);
    });
}

// Tab switching
navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const tabName = tab.getAttribute('data-tab');
        
        // Remove active class from all tabs and contents
        navTabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        // Add active class to clicked tab and corresponding content
        tab.classList.add('active');
        document.getElementById(tabName).classList.add('active');
        
        // Refresh completed tasks when switching to that tab
        if (tabName === 'completed-tasks') {
            renderCompletedTasks();
        }
    });
});

// Recursive function to render items and their sub-tasks
function renderTodos(parentElement = todoList, itemsArray = todos) {
    parentElement.innerHTML = '';
    
    itemsArray.forEach((item, index) => {
        const li = document.createElement('li');
        li.className = `todo-item ${item.completed ? 'completed' : ''}`;
        li.dataset.id = item.id;
        
        // Create the main task container
        const taskContent = document.createElement('div');
        
        // Task text
        const taskText = document.createElement('span');
        taskText.textContent = item.text;
        
        // Toggle completion on text click
        taskText.addEventListener('click', (e) => {
            e.stopPropagation();
            item.completed = !item.completed;
            saveTodos();
            renderTodos();
        });
        
        // Control buttons container
        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'controls';
        
        // Calculate current depth to determine if we can add subtasks
        let currentDepth = 0;
        let checkParent = li.parentElement;
        while (checkParent && checkParent !== todoList) {
            if (checkParent.classList.contains('nested-list')) {
                currentDepth++;
            }
            checkParent = checkParent.parentElement;
        }
        
        // Add sub-task button only if depth < 3
        if (currentDepth < 3) {
            const addSubtaskBtn = document.createElement('button');
            addSubtaskBtn.className = 'add-subtask-btn';
            addSubtaskBtn.textContent = '+ Sub';
            addSubtaskBtn.type = 'button';
            addSubtaskBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const subtaskText = prompt('Enter sub-task:');
                if (subtaskText && subtaskText.trim() !== '') {
                    if (!item.subtasks) {
                        item.subtasks = [];
                    }
                    item.subtasks.push({
                        id: generateId(),
                        text: subtaskText,
                        completed: false,
                        subtasks: []
                    });
                    expandedItems[item.id] = true;
                    saveTodos();
                    renderTodos();
                }
            });
            controlsDiv.appendChild(addSubtaskBtn);
        }
        
        // Toggle subtasks button - only show if there are subtasks
        if (item.subtasks && item.subtasks.length > 0) {
            const toggleBtn = document.createElement('button');
            toggleBtn.className = 'toggle-subtasks-btn';
            toggleBtn.type = 'button';
            const isExpanded = expandedItems[item.id] !== false;
            toggleBtn.textContent = isExpanded ? '▼' : '▶';
            toggleBtn.title = isExpanded ? 'Hide subtasks' : 'Show subtasks';
            
            toggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                expandedItems[item.id] = !expandedItems[item.id];
                saveTodos();
                renderTodos();
            });
            controlsDiv.appendChild(toggleBtn);
        }
        
        // Complete button
        const completeBtn = document.createElement('button');
        completeBtn.className = 'complete-btn';
        completeBtn.textContent = item.completed ? 'Undo' : 'Done';
        completeBtn.type = 'button';
        completeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!item.completed) {
                // Mark as complete
                createFallingEmojis();
                addCompletedTask(item.text);
            }
            item.completed = !item.completed;
            saveTodos();
            renderTodos();
        });
        controlsDiv.appendChild(completeBtn);
        
        // Remove button
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.textContent = 'Remove';
        removeBtn.type = 'button';
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            itemsArray.splice(index, 1);
            saveTodos();
            renderTodos();
        });
        
        controlsDiv.appendChild(removeBtn);
        
        taskContent.appendChild(taskText);
        taskContent.appendChild(controlsDiv);
        
        li.appendChild(taskContent);
        
        // Recursively render sub-tasks if they exist
        if (item.subtasks && item.subtasks.length > 0) {
            const nestedList = document.createElement('ul');
            nestedList.className = 'nested-list';
            
            const isExpanded = expandedItems[item.id] !== false;
            if (!isExpanded) {
                nestedList.classList.add('collapsed');
            }
            
            renderTodos(nestedList, item.subtasks);
            li.appendChild(nestedList);
        }
        
        parentElement.appendChild(li);
    });
}

// Add new todo
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (todoInput.value.trim() === '') {
        alert('Please enter a task!');
        return;
    }
    
    todos.push({
        id: generateId(),
        text: todoInput.value,
        completed: false,
        subtasks: []
    });
    
    saveTodos();
    renderTodos();
    todoInput.value = '';
    todoInput.focus();
});

// Initial render
renderTodos();

console.log('todo.js loaded');
