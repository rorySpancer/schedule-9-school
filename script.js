const MAX_LESSONS = 8;

const CONFIG = {
  schoolTitle: "Школа №9",
  channelUrl: "https://t.me",
  updatedAt: "Пост от 13 декабря, 19:40",
  // Сюда позже вставится ссылка на таблицу (пока не подключаем)
  sheetCsvUrl: ""
};

const BELLS = {
  1: "08:00–08:40",
  2: "08:50–09:30",
  3: "09:45–10:25",
  4: "10:40–11:20",
  5: "11:35–12:15",
  6: "12:25–13:05",
  7: "13:15–13:55",
  8: "14:05–14:45"
};

const BREAKS = {
  1: "Перемена 10 мин",
  2: "Перемена 15 мин",
  3: "Перемена 15 мин",
  4: "Перемена 15 мин",
  5: "Перемена 10 мин",
  6: "Перемена 10 мин",
  7: "Перемена 10 мин",
  8: "Конец смены"
};

function createEmptyDay() {
  return { lessons: [], extraNote: "" };
}

function buildClassList() {
  const list = [];
  for (let grade = 5; grade <= 9; grade += 1) {
    ["А", "Б", "В"].forEach((letter) => list.push(`${grade}${letter}`));
  }
  for (let grade = 10; grade <= 11; grade += 1) {
    ["А", "Б"].forEach((letter) => list.push(`${grade}${letter}`));
  }
  return list;
}

const CLASSES = buildClassList();

// Единая структура под будущую набивку из таблицы:
// lessons — максимум 8 уроков, extraNote — заметка после 8 уроков
const SCHEDULE = Object.fromEntries(
  CLASSES.map((cls) => [
    cls,
    {
      today: createEmptyDay(),
      tomorrow: createEmptyDay()
    }
  ])
);

SCHEDULE["9А"] = {
  today: {
    lessons: [
      { num: 1, subject: "Алгебра", room: "каб. 204", changed: false },
      { num: 2, subject: "Русский язык", room: "каб. 112", changed: false },
      { num: 3, subject: "Физика", room: "каб. 308", changed: true, note: "вместо информатики" },
      { num: 4, subject: "История", room: "каб. 215", changed: false },
      { num: 5, subject: "Английский язык", room: "каб. 105 / 107", changed: false }
    ],
    extraNote: "После уроков классный час в 204 кабинете (20 минут)."
  },
  tomorrow: {
    lessons: [
      { num: 1, subject: "Геометрия", room: "каб. 204", changed: false },
      { num: 2, subject: "Литература", room: "каб. 112", changed: false },
      { num: 3, subject: "Химия", room: "каб. 301", changed: false },
      { num: 4, subject: "Физкультура", room: "спортзал", changed: false }
    ],
    extraNote: ""
  }
};

SCHEDULE["9Б"] = {
  today: {
    lessons: [
      { num: 1, subject: "Обществознание", room: "каб. 215", changed: false },
      { num: 2, subject: "Алгебра", room: "каб. 204", changed: false },
      { num: 3, subject: "Биология", room: "каб. 310", changed: true, note: "перенос с 5 урока" },
      { num: 4, subject: "Русский язык", room: "каб. 112", changed: false }
    ],
    extraNote: ""
  },
  tomorrow: {
    lessons: [
      { num: 1, subject: "Информатика", room: "каб. 220", changed: false },
      { num: 2, subject: "Физика", room: "каб. 308", changed: false },
      { num: 3, subject: "Английский язык", room: "каб. 105", changed: false }
    ],
    extraNote: ""
  }
};

SCHEDULE["10А"] = {
  today: {
    lessons: [
      { num: 1, subject: "Разговоры о важном", room: "каб. 206", changed: false },
      { num: 2, subject: "Профильная математика", room: "каб. 206", changed: false },
      { num: 3, subject: "Информатика", room: "каб. 220", changed: false },
      { num: 4, subject: "Физика", room: "каб. 308", changed: false },
      { num: 5, subject: "Литература", room: "каб. 114", changed: true, note: "каб. изменён" },
      { num: 6, subject: "Английский язык", room: "каб. 107", changed: false },
      { num: 7, subject: "История", room: "каб. 215", changed: false },
      { num: 8, subject: "Физкультура", room: "спортзал", changed: false }
    ],
    extraNote: "После 8 урока — консультация по профильной математике в 206 кабинете."
  },
  tomorrow: {
    lessons: [
      { num: 1, subject: "История", room: "каб. 215", changed: false },
      { num: 2, subject: "Английский язык", room: "каб. 107", changed: false },
      { num: 3, subject: "Профильная математика", room: "каб. 206", changed: false }
    ],
    extraNote: ""
  }
};

// Заготовка под загрузку строк из таблицы (колонки: class, day, num, subject, room, changed, note, extraNote)
function applyTableRows(rows) {
  if (!Array.isArray(rows)) return;
  CLASSES.forEach((cls) => {
    SCHEDULE[cls] = {
      today: createEmptyDay(),
      tomorrow: createEmptyDay()
    };
  });

  rows.forEach((row) => {
    const cls = String(row.class || "").trim().toUpperCase();
    const day = row.day === "tomorrow" ? "tomorrow" : "today";
    if (!SCHEDULE[cls]) return;

    const bucket = SCHEDULE[cls][day];
    if (row.extraNote) {
      bucket.extraNote = String(row.extraNote).trim();
    }

    const num = Number(row.num);
    if (!Number.isInteger(num) || num < 1 || num > MAX_LESSONS || !row.subject) return;
    if (bucket.lessons.length >= MAX_LESSONS) return;

    bucket.lessons.push({
      num,
      subject: String(row.subject).trim(),
      room: String(row.room || "").trim(),
      changed: row.changed === true || String(row.changed).toLowerCase() === "true" || row.changed === "1",
      note: String(row.note || "").trim()
    });
  });

  CLASSES.forEach((cls) => {
    ["today", "tomorrow"].forEach((day) => {
      SCHEDULE[cls][day].lessons = SCHEDULE[cls][day].lessons
        .sort((a, b) => a.num - b.num)
        .slice(0, MAX_LESSONS);
    });
  });
}

const NEWS = [
  {
    group: "Сегодня",
    tag: "Замены",
    time: "19:40",
    title: "Обновили замены на понедельник для 9–10 классов",
    text: "У 9А третьим уроком физика вместо информатики, у 9Б биология перенесена с пятого урока на третий."
  },
  {
    group: "Сегодня",
    tag: "Школа",
    time: "15:15",
    title: "Сбор украшений для актового зала к Новому году",
    text: "Гирлянды и мишуру можно занести в 210 кабинет на большой перемене до четверга."
  },
  {
    group: "Вчера",
    tag: "Событие",
    time: "18:05",
    title: "Открыта запись на школьный турнир по волейболу",
    text: "Собирайте команды по 6 человек от класса и пишите старосте или в предложку канала."
  }
];

const ICONS = {
  sun: `<svg xmlns="http://w3.org" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  moon: `<svg xmlns="http://w3.org" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  chevronDown: `<svg xmlns="http://w3.org" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`
};

const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
}

const root = document.documentElement;
const themeBtn = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const menuDropdown = document.getElementById("menuDropdown");
const menuLabel = document.getElementById("menuLabel");
document.getElementById("menuIcon").innerHTML = ICONS.chevronDown;

function applyTheme(theme) {
  const next = theme === "light" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("school9Theme", next);

  const iconName = next === "dark" ? "sun" : "moon";
  themeBtn.innerHTML = ICONS[iconName];
  themeBtn.title = next === "dark" ? "Включить светлую тему" : "Включить тёмную тему";
}

const savedTheme = localStorage.getItem("school9Theme") || tg?.colorScheme || "dark";
applyTheme(savedTheme);

themeBtn.onclick = () => {
  applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
};

const SECTIONS = {
  schedule: { el: document.getElementById("scheduleSection"), shortLabel: "Уроки" },
  news: { el: document.getElementById("newsSection"), shortLabel: "Новости" },
  bells: { el: document.getElementById("bellsSection"), shortLabel: "Звонки" }
};

function setMenuOpen(open) {
  menuDropdown.hidden = !open;
  menuToggle.setAttribute("aria-expanded", String(open));
}

function switchSection(sectionKey) {
  Object.entries(SECTIONS).forEach(([key, cfg]) => {
    cfg.el.hidden = key !== sectionKey;
  });
  menuLabel.textContent = SECTIONS[sectionKey].shortLabel;
  document.querySelectorAll(".menu-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === sectionKey);
  });
  setMenuOpen(false);
}

menuToggle.onclick = (e) => {
  e.stopPropagation();
  setMenuOpen(menuDropdown.hidden);
};

document.querySelectorAll(".menu-item").forEach((btn) => {
  btn.onclick = () => switchSection(btn.dataset.section);
});

document.querySelectorAll("[data-footer-section]").forEach((btn) => {
  btn.onclick = () => switchSection(btn.dataset.footerSection);
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".menu-wrap")) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    setMenuOpen(false);
  }
});

let selectedClass = localStorage.getItem("selectedClass");
if (!CLASSES.includes(selectedClass)) selectedClass = "9А";
let selectedDay = "today";

document.getElementById("schoolTitle").textContent = CONFIG.schoolTitle;
document.getElementById("updatedAt").textContent = CONFIG.updatedAt;
document.getElementById("channelLink").href = CONFIG.channelUrl;
document.getElementById("footerChannelLink").href = CONFIG.channelUrl;

function renderClasses() {
  const bar = document.getElementById("classBar");
  bar.innerHTML = "";
  CLASSES.forEach((cls) => {
    const btn = document.createElement("button");
    btn.className = "chip" + (cls === selectedClass ? " active" : "");
    btn.textContent = cls;
    btn.onclick = () => {
      selectedClass = cls;
      localStorage.setItem("selectedClass", cls);
      renderClasses();
      renderLessons();
    };
    bar.appendChild(btn);
  });
}

function renderLessons() {
  const list = document.getElementById("lessonList");
  const dayNoteEl = document.getElementById("dayNote");
  const dayData = SCHEDULE[selectedClass]?.[selectedDay] || createEmptyDay();
  const items = (dayData.lessons || [])
    .filter((item) => item.num >= 1 && item.num <= MAX_LESSONS)
    .slice(0, MAX_LESSONS);

  list.innerHTML = "";

  if (!items.length) {
    list.innerHTML = `<div class="lesson"><div class="info"><div class="subject">Для ${selectedClass} расписание пока не заполнено</div></div></div>`;
  } else {
    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "lesson";
      const badge = item.changed ? `<span class="badge">замена</span>` : "";
      const time = BELLS[item.num] || "";
      const extra = item.note ? ` · ${item.note}` : "";

      card.innerHTML = `
        <div class="num">${item.num}</div>
        <div class="info">
          <div class="subject-row">
            <span class="subject">${item.subject}</span>
            ${badge}
          </div>
          <div class="meta">${time}${extra}</div>
        </div>
        <div class="room">${item.room}</div>
      `;
      list.appendChild(card);
    });
  }

  const noteText = (dayData.extraNote || "").trim();
  if (noteText) {
    dayNoteEl.hidden = false;
    dayNoteEl.innerHTML = `<span class="day-note-label">Заметка после уроков</span>${noteText}`;
  } else {
    dayNoteEl.hidden = true;
    dayNoteEl.innerHTML = "";
  }

  document.getElementById("noteText").textContent =
    `Класс ${selectedClass} сохранён — лимит ${MAX_LESSONS} уроков в день.`;
}

function renderNews() {
  const list = document.getElementById("newsList");
  list.innerHTML = "";
  let currentGroup = "";

  NEWS.forEach((item) => {
    if (item.group !== currentGroup) {
      currentGroup = item.group;
      const heading = document.createElement("div");
      heading.className = "news-group";
      heading.textContent = currentGroup;
      list.appendChild(heading);
    }

    const card = document.createElement("article");
    card.className = "news-card";
    card.innerHTML = `
      <div class="news-top">
        <span class="news-tag">${item.tag}</span>
        <span class="news-time">${item.time}</span>
      </div>
      <div class="news-title">${item.title}</div>
      <div class="news-text">${item.text}</div>
    `;
    list.appendChild(card);
  });
}

function renderBells() {
  const list = document.getElementById("bellsList");
  list.innerHTML = "";

  for (let num = 1; num <= MAX_LESSONS; num += 1) {
    const time = BELLS[num] || "";
    const card = document.createElement("div");
    card.className = "lesson";
    const breakText = BREAKS[num] || "";

    card.innerHTML = `
      <div class="num">${num}</div>
      <div class="info">
        <div class="subject">${num} урок</div>
        <div class="meta">${breakText}</div>
      </div>
      <div class="room">${time}</div>
    `;
    list.appendChild(card);
  }
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.onclick = () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    selectedDay = tab.dataset.day;
    renderLessons();
  };
});

switchSection("schedule");
renderClasses();
renderLessons();
renderNews();
renderBells();