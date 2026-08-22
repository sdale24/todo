const SUPABASE_URL = "https://kiqjsngccklbwsrfmcpp.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtpcWpzbmdjY2tsYndzcmZtY3BwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODczODMzNTIsImV4cCI6MjEwMjk1OTM1Mn0.WaGVHLPOgGpG6YNXndy41bsc9JagLiG52ZRE_F0bqa4";

const { createClient } = supabase;

const db = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


// Load tasks when page opens
document.addEventListener("DOMContentLoaded", loadTasks);


// Add task when pressing Enter
document
    .getElementById("taskInput")
    .addEventListener("keypress", function(event) {

        if (event.key === "Enter") {
            addTask();
        }

    });


// ==============================
// LOAD TASKS
// ==============================

async function loadTasks() {

    const { data, error } = await db
        .from("todos")
        .select("*")
        .order("created_at", {
            ascending: false
        });

    if (error) {

        console.error(error);

        alert("Failed to load tasks.");

        return;
    }

    displayTasks(data);
}


// ==============================
// DISPLAY TASKS
// ==============================

function displayTasks(tasks) {

    const taskList = document.getElementById("taskList");
    const emptyMessage = document.getElementById("emptyMessage");
    const taskCount = document.getElementById("taskCount");

    taskList.innerHTML = "";

    if (tasks.length === 0) {

        emptyMessage.style.display = "block";

    } else {

        emptyMessage.style.display = "none";

        tasks.forEach(task => {

            const li = document.createElement("li");

            li.className = "task";

            if (task.completed) {
                li.classList.add("completed");
            }

            li.innerHTML = `
                <input
                    type="checkbox"
                    class="task-checkbox"
                    ${task.completed ? "checked" : ""}
                    onchange="toggleTask(${task.id}, this.checked)"
                >

                <span class="task-text">
                    ${escapeHTML(task.task)}
                </span>

                <button
                    class="delete-btn"
                    onclick="deleteTask(${task.id})"
                >
                    Delete
                </button>
            `;

            taskList.appendChild(li);

        });
    }

    const remaining = tasks.filter(
        task => !task.completed
    ).length;

    taskCount.textContent =
        `${remaining} ${remaining === 1 ? "task" : "tasks"} remaining`;
}


// ==============================
// ADD TASK
// ==============================

async function addTask() {

    const input = document.getElementById("taskInput");

    const task = input.value.trim();

    if (!task) {

        alert("Please enter a task.");

        return;
    }

    const { error } = await db
        .from("todos")
        .insert([
            {
                task: task,
                completed: false
            }
        ]);

    if (error) {

        console.error(error);

        alert("Failed to add task.");

        return;
    }

    input.value = "";

    loadTasks();
}


// ==============================
// COMPLETE / UNCOMPLETE TASK
// ==============================

async function toggleTask(id, completed) {

    const { error } = await db
        .from("todos")
        .update({
            completed: completed
        })
        .eq("id", id);

    if (error) {

        console.error(error);

        alert("Failed to update task.");

        return;
    }

    loadTasks();
}


// ==============================
// DELETE TASK
// ==============================

async function deleteTask(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) {
        return;
    }

    const { error } = await db
        .from("todos")
        .delete()
        .eq("id", id);

    if (error) {

        console.error(error);

        alert("Failed to delete task.");

        return;
    }

    loadTasks();
}


// ==============================
// CLEAR COMPLETED
// ==============================

async function clearCompleted() {

    const confirmed = confirm(
        "Delete all completed tasks?"
    );

    if (!confirmed) {
        return;
    }

    const { error } = await db
        .from("todos")
        .delete()
        .eq("completed", true);

    if (error) {

        console.error(error);

        alert("Failed to clear completed tasks.");

        return;
    }

    loadTasks();
}


// ==============================
// SECURITY
// ==============================

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}