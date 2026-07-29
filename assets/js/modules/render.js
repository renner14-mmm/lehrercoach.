import { APP_CONFIG, WEEKDAYS } from "../config.js";
import { escapeHtml, formatDate, localWeekday } from "../core/utils.js";

export function renderHeader() {
  const now = new Date();
  document.querySelector("#dateLabel").textContent =
    new Intl.DateTimeFormat("de-DE", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).format(now);
  document.querySelector("#weekdayLabel").textContent = localWeekday();
}

export function renderClasses() {
  const card = item => `
    <article class="class-card">
      <div class="class-icon">${item.icon}</div>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.subtitle)}</p>
    </article>`;

  document.querySelector("#classCards").innerHTML = APP_CONFIG.classes.map(card).join("");
  document.querySelector("#dashboardClassCards").innerHTML = APP_CONFIG.classes.slice(0, 4).map(card).join("");
}

export function renderTimetable(state) {
  document.querySelector("#timetableGrid").innerHTML = WEEKDAYS.map(day => {
    const lessons = state.lessons
      .filter(item => item.day === day)
      .sort((a, b) => a.start.localeCompare(b.start))
      .map(item => `
        <div class="timetable-item">
          <strong>${escapeHtml(item.start)} · ${escapeHtml(item.className)}</strong>
          <span>${escapeHtml(item.subject)}${item.room ? ` · Raum ${escapeHtml(item.room)}` : ""}</span>
        </div>
      `).join("");

    return `
      <section class="day-column">
        <h3>${day}</h3>
        <div class="day-lessons">${lessons || '<div class="empty-state">Noch leer</div>'}</div>
      </section>
    `;
  }).join("");
}

export function renderDashboardLessons(state) {
  const today = localWeekday();
  const lessons = state.lessons
    .filter(item => item.day === today)
    .sort((a, b) => a.start.localeCompare(b.start));

  const container = document.querySelector("#todayLessons");

  if (!lessons.length) {
    container.className = "empty-state";
    container.textContent = "Noch keine Stunden für heute eingetragen.";
    document.querySelector("#nextLessonTitle").textContent = "Noch keine Stunde geplant";
    document.querySelector("#nextLessonMeta").textContent = "Trage deinen Stundenplan ein.";
    return;
  }

  container.className = "lesson-list";
  container.innerHTML = lessons.map(item => `
    <div class="lesson-row">
      <div class="lesson-time">${escapeHtml(item.start)}</div>
      <div>
        <strong>${escapeHtml(item.className)} · ${escapeHtml(item.subject)}</strong>
        <div class="muted">${item.room ? `Raum ${escapeHtml(item.room)}` : "Kein Raum eingetragen"}</div>
      </div>
      <div class="lesson-meta">${escapeHtml(item.day)}</div>
    </div>
  `).join("");

  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();
  const next = lessons.find(item => {
    const [hours, minutes] = item.start.split(":").map(Number);
    return hours * 60 + minutes >= nowMinutes;
  }) ?? lessons[0];

  document.querySelector("#nextLessonTitle").textContent = `${next.className} · ${next.subject}`;
  document.querySelector("#nextLessonMeta").textContent = `${next.start}${next.room ? ` · Raum ${next.room}` : ""}`;
}

export function renderTodos(state) {
  const sorted = [...state.todos].sort((a, b) => Number(a.done) - Number(b.done));

  document.querySelector("#todoList").innerHTML = sorted.length
    ? sorted.map(item => `
      <article class="list-card ${item.done ? "completed" : ""}">
        <div class="list-card-main">
          <strong>${escapeHtml(item.title)}</strong>
          <span>${item.due ? `Fällig: ${formatDate(item.due)}` : "Ohne Termin"}${item.category ? ` · ${escapeHtml(item.category)}` : ""}</span>
        </div>
        <div class="list-actions">
          <button class="check-button" data-action="toggle-todo" data-id="${item.id}">${item.done ? "↺" : "✓"}</button>
          <button class="delete-button" data-action="delete-item" data-group="todos" data-id="${item.id}">✕</button>
        </div>
      </article>
    `).join("")
    : '<div class="empty-state">Noch keine Aufgaben.</div>';

  const open = state.todos.filter(item => !item.done).slice(0, 4);
  const dashboard = document.querySelector("#dashboardTodos");
  dashboard.className = open.length ? "compact-list" : "empty-state";
  dashboard.innerHTML = open.length
    ? open.map(item => `<div class="compact-row"><strong>${escapeHtml(item.title)}</strong></div>`).join("")
    : "Noch keine offenen Aufgaben.";
}

export function renderAppointments(state) {
  const sorted = [...state.appointments].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  document.querySelector("#appointmentList").innerHTML = sorted.length
    ? sorted.map(item => `
      <article class="list-card">
        <div class="list-card-main">
          <strong>${escapeHtml(item.title)}</strong>
          <span>${formatDate(item.date)}${item.time ? ` · ${escapeHtml(item.time)}` : ""}${item.type ? ` · ${escapeHtml(item.type)}` : ""}</span>
        </div>
        <button class="delete-button" data-action="delete-item" data-group="appointments" data-id="${item.id}">✕</button>
      </article>
    `).join("")
    : '<div class="empty-state">Noch keine Termine.</div>';

  const dashboardItems = sorted.slice(0, 4);
  const dashboard = document.querySelector("#dashboardAppointments");
  dashboard.className = dashboardItems.length ? "compact-list" : "empty-state";
  dashboard.innerHTML = dashboardItems.length
    ? dashboardItems.map(item => `
      <div class="compact-row">
        <div>
          <strong>${escapeHtml(item.title)}</strong>
          <div class="muted">${formatDate(item.date)}${item.time ? ` · ${escapeHtml(item.time)}` : ""}</div>
        </div>
      </div>
    `).join("")
    : "Keine anstehenden Termine.";
}

export function renderReviews(state) {
  const sorted = [...state.reviews].sort((a, b) => b.date.localeCompare(a.date));

  document.querySelector("#reviewList").innerHTML = sorted.length
    ? sorted.map(item => `
      <article class="list-card">
        <div class="list-card-main">
          <strong>${escapeHtml(item.className)} · ${formatDate(item.date)} · ${escapeHtml(item.mood)}</strong>
          <span>Geschafft: ${escapeHtml(item.done || "—")} · Offen: ${escapeHtml(item.open || "—")} · Nächster Schritt: ${escapeHtml(item.next || "—")}</span>
        </div>
        <button class="delete-button" data-action="delete-item" data-group="reviews" data-id="${item.id}">✕</button>
      </article>
    `).join("")
    : '<div class="empty-state">Noch keine Rückblicke gespeichert.</div>';
}
