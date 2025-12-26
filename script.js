      // State management
      let tasks = [];
      let currentFilter = "all";
      let editingTaskId = null;

      // Load tasks and theme from localStorage on page load
      window.addEventListener("DOMContentLoaded", () => {
        loadTasks();
        loadTheme();
      });

      // Theme Toggle with localStorage
      const themeToggle = document.getElementById("themeToggle");
      const body = document.body;

      themeToggle.addEventListener("click", () => {
        body.classList.toggle("dark-theme");
        body.classList.toggle("light-theme");
        const isDark = body.classList.contains("dark-theme");
        themeToggle.textContent = isDark ? "🌙" : "☀️";

        // Save theme to localStorage
        localStorage.setItem("theme", isDark ? "dark" : "light");
      });

      // Load saved theme from localStorage
      function loadTheme() {
        const savedTheme = localStorage.getItem("theme") || "light";
        if (savedTheme === "dark") {
          body.classList.replace("light-theme", "dark-theme");
          themeToggle.textContent = "🌙";
        } else {
          body.classList.remove("dark-theme");
          body.classList.add("light-theme");
          themeToggle.textContent = "☀️";
        }
      }

      // Add Task
      document.getElementById("addBtn").addEventListener("click", addTask);
      document.getElementById("taskInput").addEventListener("keypress", (e) => {
        if (e.key === "Enter") addTask();
      });

      // Reset edit mode function
      function resetEditMode() {
        editingTaskId = null;
        document.getElementById("addBtn").textContent = "➕";
        document.getElementById("taskInput").value = "";
        document.getElementById("prioritySelect").value = "medium";
        document.getElementById("dueDateInput").value = "";
      }

      function addTask() {
        const input = document.getElementById("taskInput");
        const priority = document.getElementById("prioritySelect").value;
        const dueDate = document.getElementById("dueDateInput").value;
        const taskText = input.value.trim();

        if (taskText === "") {
          input.style.borderColor = "var(--danger-color)";
          setTimeout(() => {
            input.style.borderColor = "var(--input-border)";
          }, 500);
          return;
        }

        if (editingTaskId !== null) {
          // Check if the task still exists
          const task = tasks.find((t) => t.id === editingTaskId);
          if (task) {
            // Update existing task
            task.text = taskText;
            task.priority = priority;
            task.dueDate = dueDate;
          } else {
            // Task was deleted, treat as new task
            const newTask = {
              id: Date.now(),
              text: taskText,
              completed: false,
              priority: priority,
              dueDate: dueDate,
              createdAt: new Date().toLocaleDateString(),
            };
            tasks.push(newTask);
          }
          resetEditMode();
        } else {
          // Add new task
          const task = {
            id: Date.now(),
            text: taskText,
            completed: false,
            priority: priority,
            dueDate: dueDate,
            createdAt: new Date().toLocaleDateString(),
          };
          tasks.push(task);

          input.value = "";
          document.getElementById("prioritySelect").value = "medium";
          document.getElementById("dueDateInput").value = "";
        }

        saveTasks();
        renderTasks();
      }

      // Render Tasks
      function renderTasks() {
        const taskList = document.getElementById("taskList");
        taskList.innerHTML = "";

        const filteredTasks = tasks.filter((task) => {
          if (currentFilter === "active") return !task.completed;
          if (currentFilter === "completed") return task.completed;
          return true;
        });

        if (filteredTasks.length === 0) {
          taskList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">📭</div>
                        <p>No tasks found. Add one to get started!</p>
                    </div>
                `;
          updateStats();
          return;
        }

        // Sort by priority and completion status
        filteredTasks.sort((a, b) => {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          const priorityOrder = { high: 0, medium: 1, low: 2 };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        });

        filteredTasks.forEach((task) => {
          const li = document.createElement("li");
          li.className = `priority-${task.priority}`;
          if (task.completed) li.classList.add("completed");

          const dueDateText = task.dueDate ? `📅 ${task.dueDate}` : "";
          const priorityText =
            task.priority.charAt(0).toUpperCase() + task.priority.slice(1);

          li.innerHTML = `
                    <div class="task-content">
                        <input type="checkbox" class="checkbox" ${
                          task.completed ? "checked" : ""
                        }>
                        <div class="task-details">
                            <div class="task-text">${task.text}</div>
                            <div class="task-meta">
                                <span class="priority-badge">${priorityText}</span>
                                ${
                                  dueDateText
                                    ? `<span>${dueDateText}</span>`
                                    : ""
                                }
                                <span>📝 ${task.createdAt}</span>
                            </div>
                        </div>
                    </div>
                    <div class="actions">
                        <button class="edit-btn">✏️ Edit</button>
                        <button class="delete-btn">🗑️ Delete</button>
                    </div>
                `;

          // Toggle completion
          li.querySelector(".checkbox").addEventListener("change", (e) => {
            task.completed = e.target.checked;
            saveTasks();
            renderTasks();
          });

          // Edit task
          li.querySelector(".edit-btn").addEventListener("click", () => {
            document.getElementById("taskInput").value = task.text;
            document.getElementById("prioritySelect").value = task.priority;
            document.getElementById("dueDateInput").value = task.dueDate;
            editingTaskId = task.id;
            document.getElementById("addBtn").textContent = "✅";
            document.getElementById("taskInput").focus();
          });

          // Delete task
          li.querySelector(".delete-btn").addEventListener("click", () => {
            if (confirm("Delete this task?")) {
              // If deleting the task being edited, reset edit mode
              if (editingTaskId === task.id) {
                resetEditMode();
              }
              tasks = tasks.filter((t) => t.id !== task.id);
              saveTasks();
              renderTasks();
            }
          });

          taskList.appendChild(li);
        });

        updateStats();
      }

      // Filter Tasks
      document.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          document
            .querySelectorAll(".filter-btn")
            .forEach((b) => b.classList.remove("active"));
          e.target.classList.add("active");
          currentFilter = e.target.dataset.filter;
          renderTasks();
        });
      });

      // Update Stats
      function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter((t) => t.completed).length;
        const pending = total - completed;

        document.getElementById("totalTasks").textContent = total;
        document.getElementById("completedTasks").textContent = completed;
        document.getElementById("pendingTasks").textContent = pending;
      }

      // Clear Completed
      document
        .getElementById("clearCompleted")
        .addEventListener("click", () => {
          const completedCount = tasks.filter((t) => t.completed).length;
          if (completedCount === 0) {
            alert("No completed tasks to clear!");
            return;
          }
          if (confirm(`Clear ${completedCount} completed task(s)?`)) {
            // Check if editing task is in completed tasks
            const completedTask = tasks.find(
              (t) => t.id === editingTaskId && t.completed
            );
            if (completedTask) {
              resetEditMode();
            }
            tasks = tasks.filter((t) => !t.completed);
            saveTasks();
            renderTasks();
          }
        });

      // Clear All
      document.getElementById("clearAll").addEventListener("click", () => {
        if (tasks.length === 0) {
          alert("No tasks to clear!");
          return;
        }
        if (confirm("Clear ALL tasks? This cannot be undone!")) {
          tasks = [];
          resetEditMode();
          saveTasks();
          renderTasks();
        }
      });

      // localStorage functions
      function saveTasks() {
        localStorage.setItem("todoTasks", JSON.stringify(tasks));
      }

      function loadTasks() {
        const saved = localStorage.getItem("todoTasks");
        if (saved) {
          tasks = JSON.parse(saved);
          renderTasks();
        }
      }