
import { supabase } from "./supabase.js";

// ================================
// MYDAY - FUNZIONI PRINCIPALI
// ================================

let reminders = [];
let selectedDate = new Date();
let calendarDate = new Date();
let currentUser = null;

const today = new Date();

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

const dateKey = formatDate(today);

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

// ================================
// ACCESSO E REGISTRAZIONE
// ================================

function createAuthScreen() {
    const style = document.createElement("style");

    style.textContent = `
        #auth-screen {
            position: fixed;
            inset: 0;
            z-index: 9999;
            background: #F8F5F0;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }

        #auth-card {
            background: white;
            padding: 30px;
            border-radius: 22px;
            width: 100%;
            max-width: 380px;
            box-shadow: 0 6px 25px rgba(70,60,50,0.08);
        }

        #auth-card h2 {
            color: #403D39;
            margin-bottom: 10px;
        }

        #auth-card p {
            color: #96918A;
            margin-bottom: 20px;
        }

        #auth-card input {
            width: 100%;
            padding: 13px;
            margin-bottom: 12px;
            border: 1px solid #EEE9E2;
            border-radius: 10px;
            box-sizing: border-box;
            font-size: 15px;
        }

        #auth-card button {
            width: 100%;
            padding: 13px;
            margin-top: 8px;
            border: none;
            border-radius: 10px;
            background: #718A72;
            color: white;
            font-size: 15px;
            cursor: pointer;
        }

        #auth-card button.secondary {
            background: #EBD6D5;
            color: #403D39;
        }

        #auth-message {
            margin-top: 15px;
            font-size: 13px;
        }

        #auth-logout {
            position: fixed;
            bottom: 85px;
            right: 12px;
            z-index: 100;
            padding: 9px 13px;
            border: none;
            border-radius: 20px;
            background: #EBD6D5;
            color: #403D39;
            cursor: pointer;
        }
    `;

    document.head.appendChild(style);

    const screen = document.createElement("div");
    screen.id = "auth-screen";

    screen.innerHTML = `
        <div id="auth-card">
            <h2>Benvenuta in MyDay 🌷</h2>
            <p>Accedi per ritrovare i tuoi impegni e le tue note.</p>

            <form id="auth-form">
                <input
                    type="email"
                    id="auth-email"
                    placeholder="La tua email"
                    required
                >

                <input
                    type="password"
                    id="auth-password"
                    placeholder="La tua password"
                    minlength="6"
                    required
                >

                <button type="submit">Accedi</button>
                <button type="button" class="secondary" id="register-button">
                    Crea un account
                </button>
            </form>

            <div id="auth-message"></div>
        </div>
    `;

    document.body.appendChild(screen);

    const logoutButton = document.createElement("button");
    logoutButton.id = "auth-logout";
    logoutButton.textContent = "Esci";
    logoutButton.style.display = "none";

    logoutButton.onclick = logout;

    document.body.appendChild(logoutButton);

data    document.getElementById("auth-form").addEventListener(
        "submit",
        login
    );

    document.getElementById("register-button").addEventListener(
        "click",
        register
    );
}

function showAuthMessage(message) {
    document.getElementById("auth-message").textContent = message;
}

async function login(event) {
    event.preventDefault();

    const email = document.getElementById("auth-email").value;
    const password = document.getElementById("auth-password").value;

    showAuthMessage("Accesso in corso...");

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        showAuthMessage("Errore: " + error.message);
        return;
    }

    currentUser = data.user;

    await startApp();
}

async function register() {
    const email = document.getElementById("auth-email").value;
    const password = document.getElementById("auth-password").value;

    if (!email || password.length < 6) {
        showAuthMessage("Inserisci email e password di almeno 6 caratteri.");
        return;
    }

    showAuthMessage("Creazione account in corso...");

    const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
        emailRedirectTo: window.location.origin + window.location.pathname
    }
});

    if (error) {
        showAuthMessage("Errore: " + error.message);
        return;
    }

    if (data.session) {
        currentUser = data.user;
        await startApp();
    } else {
        showAuthMessage(
            "Account creato! Controlla la tua email per confermare la registrazione."
        );
    }
}

async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
        alert("Errore durante l'uscita.");
        return;
    }

    currentUser = null;
    reminders = [];

    location.reload();
}

// ================================
// AVVIO E CARICAMENTO DATI
// ================================

async function startApp() {
    document.getElementById("auth-screen").style.display = "none";
    document.getElementById("auth-logout").style.display = "block";

    await loadReminders();
    await loadNotes();

    initializeHome();
    renderReminders();
    renderCalendar();
}

async function loadReminders() {
    const { data, error } = await supabase
        .from("reminders")
        .select("*")
        .eq("user_id", currentUser.id)
        .order("reminder_date");

    if (error) {
        alert("Errore nel caricamento dei promemoria: " + error.message);
        return;
    }

    reminders = data.map(item => ({
        id: item.id,
        title: item.title,
        description: item.description || "",
        date: item.reminder_date,
        time: item.reminder_time
            ? item.reminder_time.substring(0, 5)
            : "09:00",
        alert: Number(item.alert || 0),
        completed: item.completed
    }));
}

async function loadNotes() {
    const { data, error } = await supabase
        .from("notes")
        .select("*")
        .eq("user_id", currentUser.id)
        .maybeSingle();

    if (error) {
        alert("Errore nel caricamento delle note.");
        return;
    }

    document.getElementById("notes-area").value =
        data ? data.content : "";
}

// ================================
// DATA E FRASE DEL GIORNO
// ================================

function initializeHome() {
    document.getElementById("today-date").textContent =
        formatItalianDate(today);

    const dayNumber = Math.floor(
        new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        ).getTime() / 86400000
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

document.getElementById("reminder-form").addEventListener(
    "submit",
    async function(event) {
        event.preventDefault();

        const title = document.getElementById("reminder-title").value.trim();
        const description = document.getElementById("reminder-description").value.trim();
        const date = document.getElementById("reminder-date").value;
        const time = document.getElementById("reminder-time").value;
        const alertValue = document.getElementById("reminder-alert").value;

        if (!title || !date || !time) {
            return;
        }

        const { data, error } = await supabase
            .from("reminders")
            .insert({
                user_id: currentUser.id,
                title: title,
                description: description,
                reminder_date: date,
                reminder_time: time,
                alert: String(alertValue),
                completed: false
            })
            .select()
            .single();

        if (error) {
            alert("Errore nel salvataggio: " + error.message);
            return;
        }

        reminders.push({
            id: data.id,
            title: data.title,
            description: data.description || "",
            date: data.reminder_date,
            time: data.reminder_time.substring(0, 5),
            alert: Number(data.alert || 0),
            completed: data.completed
        });

        this.reset();
        closeReminderModal();

        renderReminders();
        renderCalendar();
    }
);

// ================================
// VISUALIZZAZIONE PROMEMORIA
// ================================

function renderReminders() {
    const homeContainer = document.getElementById("home-reminders");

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

async function toggleReminder(id) {
    const reminder = reminders.find(item => item.id === id);

    if (!reminder) return;

    const newStatus = !reminder.completed;

    const { error } = await supabase
        .from("reminders")
        .update({ completed: newStatus })
        .eq("id", id)
        .eq("user_id", currentUser.id);

    if (error) {
        alert("Errore durante la modifica.");
        return;
    }

    reminder.completed = newStatus;

    renderReminders();
    renderCalendar();
}

async function deleteReminder(id) {
    if (!confirm("Vuoi eliminare questo promemoria?")) return;

    const { error } = await supabase
        .from("reminders")
        .delete()
        .eq("id", id)
        .eq("user_id", currentUser.id);

    if (error) {
        alert("Errore durante l'eliminazione.");
        return;
    }

    reminders = reminders.filter(item => item.id !== id);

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

let noteTimeout;

notesArea.addEventListener("input", function() {
    document.getElementById("save-status").textContent =
        "Salvataggio...";

    clearTimeout(noteTimeout);

    noteTimeout = setTimeout(saveNotes, 700);
});

async function saveNotes() {
    if (!currentUser) return;

    const content = notesArea.value;

    const { error } = await supabase
        .from("notes")
        .upsert({
            user_id: currentUser.id,
            content: content,
            updated_at: new Date().toISOString()
        }, {
            onConflict: "user_id"
        });

    if (error) {
        document.getElementById("save-status").textContent =
            "Errore nel salvataggio";
        return;
    }

    document.getElementById("save-status").textContent =
        "✓ Note salvate";
}

// ================================
// FUNZIONI GLOBALI PER HTML
// ================================

window.showPage = showPage;
window.openReminderModal = openReminderModal;
window.closeReminderModal = closeReminderModal;
window.changeMonth = changeMonth;

// ================================
// AVVIO APP
// ================================

async function initializeApp() {
    createAuthScreen();

    const { data, error } = await supabase.auth.getSession();

    if (error) {
        showAuthMessage("Errore di connessione.");
        return;
    }

    if (data.session) {
        currentUser = data.session.user;
        await startApp();
    }
}

initializeApp();

// ================================
// SERVICE WORKER
// ================================

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => console.log("MyDay pronta!"))
            .catch(error => console.error("Errore:", error));
    });
}
