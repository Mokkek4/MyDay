// ================================
// MYDAY - FUNZIONI PRINCIPALI
// ================================

let reminders = JSON.parse(localStorage.getItem("myday-reminders")) || [];

let selectedDate = new Date();
let calendarDate = new Date();

const quotes = [
    "Ogni giorno è una nuova opportunità per essere felici.",
    "La felicità si trova nelle piccole cose.",
    "Non avere fretta, le cose belle richiedono tempo.",
    "Credi in te stessa e nei tuoi sogni.",
    "Un sorriso può rendere speciale una giornata.",
    "La vita è fatta di piccoli momenti da amare.",
    "Non dimenticare mai quanto vali.",
    "Oggi scegli di essere felice.",
    "Anche il viaggio più lungo inizia con un piccolo passo.",
    "Meriti tutte le cose belle che la vita può offrirti.",
    "Abbi cura di te, sempre.",
    "La serenità nasce dalle piccole cose.",
    "Ogni mattina porta con sé una nuova speranza.",
    "Non smettere mai di sorridere.",
    "La bellezza della vita è nelle cose semplici."
];

const today = new Date();
const dateKey = formatDate(today);

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatItalianDate(date) {
    return date.toLocaleDateString("it-IT", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function saveReminders() {
    localStorage.setItem("myday-reminders", JSON.stringify(reminders));
}

// ================================
// DATA E FRASE DEL GIORNO
// ================================

function initializeHome() {
    document.getElementById("today-date").textContent =
        formatItalianDate(today);

    const dayNumber = Math.floor(
        new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
        / 86400000
    );

    const quote = quotes[dayNumber % quotes.length];

    document.getElementById("daily-quote").textContent = quote;
    document.getElementById("motivation-quote").textContent = quote;
}

// ================================
// NAVIGAZIONE
// ================================

function showPage(pageId, button) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.getElementById(pageId).classList.add("active");

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    button.classList.add("active");

    if (pageId === "calendar") {
        renderCalendar();
    }
}

// ================================
// PROMEMORIA
// ================================

function openReminderModal() {
    document.getElementById("reminder-modal").classList.add("open");

    document.getElementById("reminder-date").value =
        formatDate(selectedDate);

    document.getElementById("reminder-time").value = "09:00";
}

function closeReminderModal() {
    document.getElementById("reminder-modal").classList.remove("open");
}

document.getElementById("reminder-form").addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("reminder-title").value.trim();
    const description = document.getElementById("reminder-description").value.trim();
    const date = document.getElementById("reminder-date").value;
    const time = document.getElementById("reminder-time").value;
    const alert = Number(document.getElementById("reminder-alert").value);

    if (!title || !date || !time) {
        return;
    }

    reminders.push({
        id: Date.now(),
        title: title,
        description: description,
        date: date,
        time: time,
        alert: alert,
        completed: false
    });

    saveReminders();

    this.reset();
    closeReminderModal();

    renderReminders();
    renderCalendar();
});

// ================================
// VISUALIZZAZIONE PROMEMORIA
// ================================

function renderReminders() {
    const homeContainer = document.getElementById("home-reminders");
    const calendarContainer = document.getElementById("calendar-reminders");

    const todayReminders = reminders
        .filter(item => item.date === dateKey)
        .sort((a, b) => a.time.localeCompare(b.time));

    homeContainer.innerHTML = "";

    if (todayReminders.length === 0) {
        homeContainer.innerHTML = `
            <div class="empty-state">
                🌷<br><br>
                Non hai impegni per oggi.<br>
                Goditi la tua giornata!
            </div>
        `;
    } else {
        todayReminders.forEach(item => {
            homeContainer.appendChild(createReminderElement(item));
        });
    }

    renderCalendarReminders();
}

function createReminderElement(item) {
    const element = document.createElement("div");

    element.className = "reminder-item" +
        (item.completed ? " completed" : "");

    const time = document.createElement("div");
    time.className = "reminder-time";
    time.textContent = item.time;

    const info = document.createElement("div");
    info.className = "reminder-info";

    const title = document.createElement("h3");
    title.textContent = item.title;

    const description = document.createElement("p");
    description.textContent = item.description || "Nessuna descrizione";

    info.appendChild(title);
    info.appendChild(description);

    const actions = document.createElement("div");
    actions.className = "reminder-actions";

    const completeButton = document.createElement("button");
    completeButton.textContent = item.completed ? "↶" : "✓";
    completeButton.title = "Completa o riapri";
    completeButton.onclick = () => toggleReminder(item.id);

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "×";
    deleteButton.title = "Elimina";
    deleteButton.onclick = () => deleteReminder(item.id);

    actions.appendChild(completeButton);
    actions.appendChild(deleteButton);

    element.appendChild(time);
    element.appendChild(info);
    element.appendChild(actions);

    return element;
}

function renderCalendarReminders() {
    const container = document.getElementById("calendar-reminders");

    container.innerHTML = "";

    const date = formatDate(selectedDate);

    document.getElementById("selected-date-title").textContent =
        formatItalianDate(selectedDate);

    const selectedReminders = reminders
        .filter(item => item.date === date)
        .sort((a, b) => a.time.localeCompare(b.time));

    if (selectedReminders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                Nessun appuntamento per questo giorno.
            </div>
        `;
        return;
    }

    selectedReminders.forEach(item => {
        container.appendChild(createReminderElement(item));
    });
}

function toggleReminder(id) {
    const reminder = reminders.find(item => item.id === id);

    if (!reminder) return;

    reminder.completed = !reminder.completed;

    saveReminders();
    renderReminders();
    renderCalendar();
}

function deleteReminder(id) {
    if (!confirm("Vuoi eliminare questo promemoria?")) return;

    reminders = reminders.filter(item => item.id !== id);

    saveReminders();
    renderReminders();
    renderCalendar();
}

// ================================
// CALENDARIO
// ================================

function changeMonth(direction) {
    calendarDate = new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth() + direction,
        1
    );

    renderCalendar();
}

function renderCalendar() {
    const grid = document.getElementById("calendar-grid");

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    document.getElementById("calendar-month").textContent =
        calendarDate.toLocaleDateString("it-IT", {
            month: "long",
            year: "numeric"
        });

    grid.innerHTML = "";

    const weekdays = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

    weekdays.forEach(day => {
        const element = document.createElement("div");
        element.className = "calendar-day";
        element.textContent = day;
        grid.appendChild(element);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const offset = (firstDay + 6) % 7;

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < offset; i++) {
        grid.appendChild(document.createElement("div"));
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const key = formatDate(date);

        const button = document.createElement("button");
        button.className = "calendar-date";
        button.textContent = day;

        if (key === dateKey) {
            button.classList.add("today");
        }

        if (key === formatDate(selectedDate)) {
            button.classList.add("selected");
        }

        if (reminders.some(item => item.date === key)) {
            button.classList.add("has-reminder");
        }

        button.onclick = () => {
            selectedDate = date;
            renderCalendar();
            renderCalendarReminders();
        };

        grid.appendChild(button);
    }

    renderCalendarReminders();
}

// ================================
// BLOCCO NOTE
// ================================

const notesArea = document.getElementById("notes-area");

notesArea.value = localStorage.getItem("myday-notes") || "";

notesArea.addEventListener("input", function() {
    localStorage.setItem("myday-notes", this.value);

    document.getElementById("save-status").textContent =
        "✓ Note salvate";
});

// ================================
// AVVIO APP
// ================================

initializeHome();
renderReminders();
renderCalendar();

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => console.log("MyDay pronta!"))
            .catch(error => console.error("Errore:", error));
    });
}