import { APP_CONFIG } from "./config.js";
import { loadState, saveState, resetState } from "./core/storage.js";
import { createId } from "./core/utils.js";
import {
  renderHeader,
  renderClasses,
  renderTimetable,
  renderDashboardLessons,
  renderTodos,
  renderAppointments,
  renderReviews
} from "./modules/render.js";
import { buildForm } from "./modules/forms.js";

let state = loadState();
let currentFormType = null;

function renderAll() {
  renderHeader();
  renderClasses();
  renderTimetable(state);
  renderDashboardLessons(state);
  renderTodos(state);
  renderAppointments(state);
  renderReviews(state);
}

function persist() {
  saveState(state);
  renderAll();
}

function setView(view) {
  document.querySelectorAll(".view").forEach(element => {
    element.classList.toggle("is-active", element.id === `view-${view}`);
  });

  document.querySelectorAll(".nav-button").forEach(button => {
    button.classList.toggle("is-active", button.dataset.view === view);
  });

  const titles = {
    dashboard: "Heute",
    classes: "Klassen",
    timetable: "Stundenplan",
    todos: "To-dos",
    appointments: "Termine",
    reviews: "Rückblicke",
    settings: "Einstellungen"
  };

  document.querySelector("#pageTitle").textContent = titles[view];
  document.querySelector("#sidebar").classList.remove("is-open");
}

function openModal(type) {
  currentFormType = type;
  const form = buildForm(type);
  document.querySelector("#modalTitle").textContent = form.title;
  document.querySelector("#dynamicForm").innerHTML = form.html;
  document.querySelector("#modalBackdrop").hidden = false;
}

function closeModal() {
  currentFormType = null;
  document.querySelector("#modalBackdrop").hidden = true;
}

function handleSubmit(event) {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  const id = createId();

  if (currentFormType === "lesson") state.lessons.push({ id, ...data });
  if (currentFormType === "todo") state.todos.push({ id, done: false, ...data });
  if (currentFormType === "appointment") state.appointments.push({ id, ...data });
  if (currentFormType === "review") state.reviews.push({ id, ...data });

  closeModal();
  persist();
}

function exportData() {
  const content = JSON.stringify(state, null, 2);
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `LehrerCoach_Sicherung_${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function importData(file) {
  const reader = new FileReader();

  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      state = {
        version: APP_CONFIG.version,
        lessons: Array.isArray(parsed.lessons) ? parsed.lessons : [],
        todos: Array.isArray(parsed.todos) ? parsed.todos : [],
        appointments: Array.isArray(parsed.appointments) ? parsed.appointments : [],
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : []
      };
      persist();
      alert("Die Datensicherung wurde erfolgreich importiert.");
    } catch {
      alert("Die Datei konnte nicht gelesen werden.");
    }
  };

  reader.readAsText(file);
}

document.addEventListener("click", event => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) setView(viewButton.dataset.view);

  const jumpButton = event.target.closest("[data-jump]");
  if (jumpButton) setView(jumpButton.dataset.jump);

  if (event.target.id === "addLessonButton") openModal("lesson");
  if (event.target.id === "addTodoButton" || event.target.id === "quickAddButton") openModal("todo");
  if (event.target.id === "addAppointmentButton") openModal("appointment");
  if (event.target.id === "addReviewButton") openModal("review");
  if (event.target.id === "closeModalButton" || event.target.closest('[data-action="close-modal"]')) closeModal();
  if (event.target.id === "menuButton") document.querySelector("#sidebar").classList.toggle("is-open");

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;

  if (actionButton.dataset.action === "toggle-todo") {
    const todo = state.todos.find(item => item.id === actionButton.dataset.id);
    if (todo) {
      todo.done = !todo.done;
      persist();
    }
  }

  if (actionButton.dataset.action === "delete-item") {
    const group = actionButton.dataset.group;
    state[group] = state[group].filter(item => item.id !== actionButton.dataset.id);
    persist();
  }
});

document.querySelector("#dynamicForm").addEventListener("submit", handleSubmit);
document.querySelector("#exportButton").addEventListener("click", exportData);
document.querySelector("#importInput").addEventListener("change", event => {
  const file = event.target.files?.[0];
  if (file) importData(file);
});
document.querySelector("#resetButton").addEventListener("click", () => {
  if (confirm("Wirklich alle lokalen LehrerCoach-Daten auf diesem Gerät löschen?")) {
    state = resetState();
    renderAll();
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {});
  });
}

renderAll();
