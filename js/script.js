document.addEventListener("DOMContentLoaded", () => {
  // 1. Get DOM elements
  const todoForm = document.getElementById("todo-form");
  const todoInput = document.getElementById("todo-input");
  const dateInput = document.getElementById("date-input");
  const todoList = document.getElementById("todo-list");
  const formError = document.getElementById("form-error");
  const filterSelect = document.getElementById("filter-select");
  const searchInput = document.getElementById("search-input");

  // 2. Initialize To-Do array from Local Storage or empty array
  let todos = loadTodosFromLocalStorage();

  // --- Helper Functions ---

  /**
   * Saves the current 'todos' array to Local Storage.
   */
  function saveTodosToLocalStorage() {
    localStorage.setItem("todos", JSON.stringify(todos));
  }

  /**
   * Loads 'todos' array from Local Storage.
   * @returns {Array} The loaded todos array.
   */
  function loadTodosFromLocalStorage() {
    const storedTodos = localStorage.getItem("todos");
    return storedTodos ? JSON.parse(storedTodos) : [];
  }

  /**
   * Displays an error message for the form.
   * @param {string} message - The error message to display.
   */
  function displayFormError(message) {
    formError.textContent = message;
    formError.style.visibility = "visible";
  }

  /**
   * Clears any displayed form error message.
   */
  function clearFormError() {
    formError.textContent = "";
    formError.style.visibility = "hidden";
  }

  /**
   * Renders the To-Do list based on current filters and search.
   */
  function renderTodos() {
    todoList.innerHTML = ""; // Clear existing list

    // Apply filters and search
    let filteredAndSearchedTodos = todos.filter((todo) => {
      const filterValue = filterSelect.value;
      const searchTerm = searchInput.value.toLowerCase();

      // Filter by completion status
      if (filterValue === "pending" && todo.completed) return false;
      if (filterValue === "completed" && !todo.completed) return false;

      // Filter by search term
      if (searchTerm && !todo.text.toLowerCase().includes(searchTerm))
        return false;

      return true;
    });

    if (filteredAndSearchedTodos.length === 0) {
      const emptyMessage = document.createElement("li");
      emptyMessage.className = "todo-item-empty";
      emptyMessage.textContent = "No To-Dos found.";
      todoList.appendChild(emptyMessage);
      return;
    }

    // Sort todos to always show pending first, then completed, then by date, then by creation date (id)
    filteredAndSearchedTodos.sort((a, b) => {
      // Pending items first
      if (a.completed && !b.completed) return 1;
      if (!a.completed && b.completed) return -1;

      // Then by date (earliest first for pending, latest first for completed)
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      if (dateA.getTime() !== dateB.getTime()) {
        return a.completed ? dateB - dateA : dateA - dateB; // Completed: newest first, Pending: oldest first
      }

      // Finally, by creation order (id)
      return a.id - b.id;
    });

    filteredAndSearchedTodos.forEach((todo) => {
      const listItem = document.createElement("li");
      listItem.className = `todo-item ${todo.completed ? "completed" : ""}`;
      listItem.setAttribute("data-id", todo.id);

      listItem.innerHTML = `
                <input type="checkbox" ${todo.completed ? "checked" : ""} aria-label="Mark ${todo.text} as complete">
                <span class="todo-item-text ${todo.completed ? "completed-text" : ""}">${todo.text}</span>
                <span class="todo-item-date">${todo.date}</span>
                <button class="delete-btn" aria-label="Delete ${todo.text}">Delete</button>
            `;

      // Attach event listeners for the new elements
      const checkbox = listItem.querySelector('input[type="checkbox"]');
      checkbox.addEventListener("change", () => toggleTodoComplete(todo.id));

      const deleteButton = listItem.querySelector(".delete-btn");
      deleteButton.addEventListener("click", () => deleteTodo(todo.id));

      todoList.appendChild(listItem);
    });
  }

  /**
   * Adds a new To-Do item.
   * @param {string} text - The To-Do description.
   * @param {string} date - The due date for the To-Do.
   */
  function addTodo(text, date) {
    const newTodo = {
      id: Date.now(), // Unique ID based on timestamp
      text: text.trim(),
      date: date,
      completed: false,
    };
    todos.push(newTodo);
    saveTodosToLocalStorage();
    renderTodos();
  }

  /**
   * Toggles the completion status of a To-Do item.
   * @param {number} id - The ID of the To-Do item to toggle.
   */
  function toggleTodoComplete(id) {
    todos = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo,
    );
    saveTodosToLocalStorage();
    renderTodos();
  }

  /**
   * Deletes a To-Do item.
   * @param {number} id - The ID of the To-Do item to delete.
   */
  function deleteTodo(id) {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodosToLocalStorage();
    renderTodos();
  }

  // --- Event Listeners ---

  // Handle form submission
  todoForm.addEventListener("submit", (event) => {
    event.preventDefault(); // Prevent default form submission

    const todoText = todoInput.value.trim();
    const todoDate = dateInput.value;

    // 3. Validate Input Form
    if (todoText === "" && todoDate === "") {
      displayFormError("Please enter a To-Do and select a date.");
      return;
    }
    if (todoText === "") {
      displayFormError("Please enter a To-Do description.");
      return;
    }
    if (todoDate === "") {
      displayFormError("Please select a due date.");
      return;
    }

    // Clear any previous error message
    clearFormError();

    // Add the To-Do
    addTodo(todoText, todoDate);

    // Clear form fields
    todoInput.value = "";
    dateInput.value = "";
    todoInput.focus(); // Return focus to the text input
  });

  // Handle filter change
  filterSelect.addEventListener("change", renderTodos);

  // Handle search input
  searchInput.addEventListener("input", renderTodos);

  // --- Initial Load ---
  renderTodos(); // Display todos when the page loads
});
