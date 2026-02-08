const form = document.getElementById("routine-form");
const history = document.getElementById("history");
const filterDay = document.getElementById("filter-day");
const clearFilter = document.getElementById("clear-filter");
const totalSessions = document.getElementById("total-sessions");
const lastSession = document.getElementById("last-session");
const template = document.getElementById("history-item");

const STORAGE_KEY = "gym-routine";

const state = {
  sessions: [],
  filter: "",
};

const formatDate = (value) => {
  if (!value) {
    return "-";
  }
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
};

const loadSessions = () => {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (error) {
    return [];
  }
};

const saveSessions = () => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.sessions));
};

const setStats = () => {
  totalSessions.textContent = state.sessions.length.toString();
  const latest = [...state.sessions]
    .sort((a, b) => b.day.localeCompare(a.day))
    .shift();
  lastSession.textContent = latest ? formatDate(latest.day) : "-";
};

const createEmptyState = () => {
  const container = document.createElement("div");
  container.className = "empty-state";
  container.textContent =
    "Todavía no hay sesiones. Agrega tu primera rutina para comenzar.";
  return container;
};

const render = () => {
  history.innerHTML = "";
  const filtered = state.filter
    ? state.sessions.filter((session) => session.day === state.filter)
    : state.sessions;

  if (filtered.length === 0) {
    history.appendChild(createEmptyState());
    setStats();
    return;
  }

  filtered
    .sort((a, b) => b.day.localeCompare(a.day))
    .forEach((session) => {
      const node = template.content.cloneNode(true);
      node.querySelector('[data-field="exercise"]').textContent =
        session.exercise;
      node.querySelector('[data-field="day"]').textContent =
        formatDate(session.day);
      node.querySelector('[data-field="sets"]').textContent = session.sets;
      node.querySelector('[data-field="reps"]').textContent = session.reps;
      node.querySelector('[data-field="weight"]').textContent =
        session.weight;

      const notes = node.querySelector('[data-field="notes"]');
      if (session.notes.trim().length > 0) {
        notes.textContent = session.notes;
      } else {
        notes.textContent = "Sin notas adicionales.";
      }

      const removeButton = node.querySelector('[data-field="remove"]');
      removeButton.addEventListener("click", () => {
        state.sessions = state.sessions.filter((item) => item.id !== session.id);
        saveSessions();
        render();
      });

      history.appendChild(node);
    });

  setStats();
};

const addSession = (event) => {
  event.preventDefault();
  const session = {
    id: crypto.randomUUID(),
    day: document.getElementById("day").value,
    exercise: document.getElementById("exercise").value.trim(),
    sets: Number(document.getElementById("sets").value),
    reps: Number(document.getElementById("reps").value),
    weight: Number(document.getElementById("weight").value),
    notes: document.getElementById("notes").value.trim(),
  };

  state.sessions = [session, ...state.sessions];
  saveSessions();
  form.reset();
  document.getElementById("sets").value = 3;
  document.getElementById("reps").value = 10;
  render();
};

const init = () => {
  state.sessions = loadSessions();
  form.addEventListener("submit", addSession);
  filterDay.addEventListener("change", (event) => {
    state.filter = event.target.value;
    render();
  });
  clearFilter.addEventListener("click", () => {
    state.filter = "";
    filterDay.value = "";
    render();
  });
  render();
};

init();
