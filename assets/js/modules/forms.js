import { APP_CONFIG, WEEKDAYS } from "../config.js";

function formActions() {
  return `
    <div class="form-actions">
      <button type="button" class="secondary-button" data-action="close-modal">Abbrechen</button>
      <button type="submit" class="primary-button">Speichern</button>
    </div>
  `;
}

function classOptions() {
  return APP_CONFIG.classes
    .map(item => `<option value="${item.title}">${item.title}</option>`)
    .join("");
}

export function buildForm(type) {
  if (type === "lesson") {
    return {
      title: "Stunde hinzufügen",
      html: `
        <div class="field"><label>Wochentag</label><select name="day" required>${WEEKDAYS.map(day => `<option>${day}</option>`).join("")}</select></div>
        <div class="field"><label>Uhrzeit</label><input name="start" type="time" required></div>
        <div class="field"><label>Lerngruppe</label><select name="className" required>${classOptions()}</select></div>
        <div class="field"><label>Fach oder Bereich</label><input name="subject" required placeholder="z. B. Deutsch"></div>
        <div class="field"><label>Raum</label><input name="room" placeholder="optional"></div>
        ${formActions()}
      `
    };
  }

  if (type === "todo") {
    return {
      title: "Aufgabe hinzufügen",
      html: `
        <div class="field"><label>Aufgabe</label><input name="title" required placeholder="Was muss erledigt werden?"></div>
        <div class="field"><label>Fällig am</label><input name="due" type="date"></div>
        <div class="field"><label>Bereich</label><input name="category" placeholder="z. B. Klassenleitung"></div>
        ${formActions()}
      `
    };
  }

  if (type === "appointment") {
    return {
      title: "Termin hinzufügen",
      html: `
        <div class="field"><label>Termin</label><input name="title" required></div>
        <div class="field"><label>Datum</label><input name="date" type="date" required></div>
        <div class="field"><label>Uhrzeit</label><input name="time" type="time"></div>
        <div class="field"><label>Art</label><input name="type" placeholder="z. B. Gesamtkonferenz"></div>
        ${formActions()}
      `
    };
  }

  return {
    title: "Stundenrückblick",
    html: `
      <div class="field"><label>Lerngruppe</label><select name="className" required>${classOptions()}</select></div>
      <div class="field"><label>Datum</label><input name="date" type="date" required value="${new Date().toISOString().slice(0, 10)}"></div>
      <div class="field"><label>Wie lief es?</label><select name="mood"><option>😀 gut</option><option>😐 gemischt</option><option>😕 schwierig</option></select></div>
      <div class="field"><label>Was wurde geschafft?</label><textarea name="done"></textarea></div>
      <div class="field"><label>Was blieb offen?</label><textarea name="open"></textarea></div>
      <div class="field"><label>Nächster Schritt</label><textarea name="next"></textarea></div>
      ${formActions()}
    `
  };
}
