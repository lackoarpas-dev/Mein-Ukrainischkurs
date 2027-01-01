

"use strict";

const KEY = "ukrainischkurs_v5";

const defaults = {
  language: "de",
  level: "A0",
  path: "mix",
  points: 0,
  done: 0,
  words: 0,
  streak: 0,
  lastDay: null,
  lessonDone: false,
  lesson2Done: false,
  lesson3Done: false,
  lesson4Done: false,
  lesson5Done: false,
  lesson6Done: false,
  memoryRecent: []
};

let data;

try {
  data = {
    ...defaults,
    ...JSON.parse(localStorage.getItem(KEY) || "{}")
  };
} catch (e) {
  data = { ...defaults };
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(data));
}

const $ = id => document.getElementById(id);

function open(id) {
  $(id).showModal();
}

function close(id) {
  $(id).close();
}

function render() {
  $("points").textContent = data.points;
  $("streak").textContent = data.streak;
  $("done").textContent = data.done;
  $("levelInfo").textContent = "Level " + (Math.floor(data.points / 100) + 1);

  const flags = ["lessonDone", "lesson2Done", "lesson3Done", "lesson4Done", "lesson5Done", "lesson6Done"];
  flags.forEach((flag, index) => {
    const n = index + 1;
    const button = $("open" + n);
    const status = $("status" + n);
    if (!button || !status) return;
    const unlocked = n === 1 || flags.slice(0, index).every(previous => !!data[previous]);
    button.disabled = !unlocked;
    status.textContent = data[flag] ? "✓ Abgeschlossen" : unlocked ? "Freigeschaltet" : "Wird nach der vorherigen Lektion freigeschaltet.";
  });
}

function updateStreak() {
  const today = new Date().toLocaleDateString("en-CA");

  if (data.lastDay === today) return;

  const yesterday =
    new Date(Date.now() - 86400000).toLocaleDateString("en-CA");

  data.streak =
    data.lastDay === yesterday ? data.streak + 1 : 1;

  data.lastDay = today;
}

function finish(n) {
  const key = n === 1 ? "lessonDone" : "lesson" + n + "Done";
  if (!data[key]) {
    data[key] = true;
    data.done++;
    data.points += n === 1 ? 50 : 75;
    data.words += n === 1 ? 3 : 4;
    updateStreak();
    save();
  }
  render();
  close("lesson" + n);
  alert("Молодець! Gut gemacht! 🎉");
}

// START UND EINSTELLUNGEN

$("start").onclick = () => {
  data.language = $("language").value;
  data.level = $("level").value;
  data.path = $("path").value;

  save();

  $("welcome").classList.add("hidden");
  $("course").classList.remove("hidden");

  render();
};

if (localStorage.getItem(KEY)) {
  $("welcome").classList.add("hidden");
  $("course").classList.remove("hidden");
}

// LEKTIONEN

$("open1").onclick = () => open("lesson1");

$("open2").onclick = () => {
  if (data.lessonDone) open("lesson2");
};

$("open3").onclick = () => { if (data.lesson2Done) open("lesson3"); };
[4, 5, 6].forEach(n => {
  $("open" + n).onclick = () => {
    const previous = n === 4 ? "lesson3Done" : "lesson" + (n - 1) + "Done";
    if (data[previous]) open("lesson" + n);
  };
});

[1, 2, 3, 4, 5, 6].forEach(n => {
  $("finish" + n).onclick = () => finish(n);
});

document.querySelectorAll("[data-close]").forEach(button => {
  button.onclick = () => close(button.dataset.close);
});

// UKRAINISCHE AUDIOAUSGABE

function speakText(text) {
  if (!("speechSynthesis" in window)) {
    alert("Audioausgabe wird nicht unterstützt.");
    return;
  }

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "uk-UA";
  utterance.rate = 0.8;

  speechSynthesis.speak(utterance);
}

document.querySelectorAll("[data-say]").forEach(button => {
  button.onclick = () => speakText(button.dataset.say);
});

// QUIZ

document.querySelectorAll("[data-quiz]").forEach(button => {
  button.onclick = () => {
    const n = button.dataset.quiz;

    document.querySelectorAll('[data-quiz="' + n + '"]')
      .forEach(x => x.style.outline = "");

    button.style.outline =
      "3px solid " +
      (button.dataset.correct === "true" ? "#3d8065" : "#bd5145");

    $("feedback" + n).textContent =
      button.dataset.correct === "true"
        ? "Richtig! Молодець!"
        : "Noch nicht ganz. Versuche es erneut.";
  };
});

// SPRECHÜBUNG

$("speak").onclick = () => {
  const SR =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SR) {
    $("speechFeedback").textContent =
      "Spracherkennung nicht verfügbar. Nutze die Bestätigung darunter.";
    return;
  }

  const recognition = new SR();
  recognition.lang = "uk-UA";

  recognition.onresult = event => {
    $("speechFeedback").textContent =
      "Erkannt: " + event.results[0][0].transcript;
  };

  recognition.onerror = () => {
    $("speechFeedback").textContent =
      "Nicht erkannt. Versuche es erneut.";
  };

  recognition.start();
};

$("manualSpeak").onclick = () => {
  $("speechFeedback").textContent =
    "Prima! Du hast laut geübt. Молодець!";
};

// UKRAINISCHES ALPHABET

const alphabet = [
["А","автобус","Bus","🚌","a"],
["Б","банан","Banane","🍌","b"],
["В","вода","Wasser","💧","w"],
["Г","гора","Berg","⛰️","h"],
["Ґ","ґанок","Veranda","🏡","g"],
["Д","дім","Haus","🏠","d"],
["Е","екран","Bildschirm","📱","e"],
["Є","єнот","Waschbär","🦝","je"],
["Ж","жук","Käfer","🐞","sch"],
["З","зебра","Zebra","🦓","s"],
["И","ирій","mythisches Paradies / warmer Süden","🌤️","y"],
["І","іграшка","Spielzeug","🧸","i"],
["Ї","їжак","Igel","🦔","ji"],
["Й","йогурт","Joghurt","🥛","j"],
["К","кіт","Katze","🐈","k"],
["Л","лимон","Zitrone","🍋","l"],
["М","мама","Mama","👩","m"],
["Н","ніс","Nase","👃","n"],
["О","огірок","Gurke","🥒","o"],
["П","пес","Hund","🐕","p"],
["Р","риба","Fisch","🐟","r"],
["С","сонце","Sonne","☀️","s"],
["Т","тато","Papa","👨","t"],
["У","урок","Unterricht","📚","u"],
["Ф","фото","Foto","📷","f"],
["Х","хліб","Brot","🍞","ch"],
["Ц","цукор","Zucker","🍬","z"],
["Ч","чай","Tee","🍵","tsch"],
["Ш","шапка","Mütze","🧢","sch"],
["Щ","щука","Hecht","🐟","schtsch"],
["Ь","день","Tag (weiches Zeichen)","📅","kein eigener Laut"],
["Ю","юнак","junger Mann","🧑","ju"],
["Я","яблуко","Apfel","🍎","ja"]
];

$("openABC").onclick = () => open("abc");

alphabet.forEach(a => {
  const button = document.createElement("button");
  button.className = "letter";
  button.textContent = a[0];

  button.onclick = () => {
    document.querySelectorAll(".letter")
      .forEach(x => x.classList.remove("active"));

    button.classList.add("active");

    $("letterDetail").innerHTML =
      "<div class='big'>" + a[0] + " " +
      a[0].toLowerCase() + "</div>" +
      "<h3>" + a[0] + " – Aussprache: " + a[4] + "</h3>" +
      "<p>" + a[1] + " – " + a[2] + " " + a[3] + "</p>" +
      "<button class='primary' id='sayLetter'>Buchstaben anhören</button> " +
      "<button class='secondary' id='sayWord'>Wort anhören</button>";

    $("sayLetter").onclick = () => speakText(a[0]);
    $("sayWord").onclick = () => speakText(a[1]);
  };

  $("letters").appendChild(button);
});

// NEUES MEMORY-SPIEL MIT ZUFÄLLIGEN WÖRTERN

let firstCard = null;
let memoryLocked = false;
let memoryMatches = 0;
let memoryPairs = [];

function shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function makeMemory() {
  if (typeof WORDS === "undefined" || WORDS.length < 6) {
    $("memoryFeedback").textContent =
      "Der Wortschatz wurde nicht geladen. Bitte words.js prüfen.";
    return;
  }

  firstCard = null;
  memoryLocked = false;
  memoryMatches = 0;

  $("memoryFeedback").textContent = "";

  const uniqueWords = [...new Map(WORDS.filter(w => w && w.ua && w.de).map(w => [w.ua.trim().toLowerCase(), w])).values()];
  const recent = Array.isArray(data.memoryRecent) ? data.memoryRecent : [];
  let available = uniqueWords.filter(w => !recent.includes(w.ua));
  let cycleRestarted = false;
  if (available.length < 6) {
    data.memoryRecent = [];
    available = uniqueWords;
    cycleRestarted = true;
  }
  memoryPairs = shuffle(available).slice(0, 6);
  // Erst alle Wörter des Vorrats verwenden, bevor ein Wort erneut erscheint.
  data.memoryRecent = [...(data.memoryRecent || []), ...memoryPairs.map(w => w.ua)];
  save();
  const remaining = Math.max(0, uniqueWords.length - data.memoryRecent.length);
  $("memoryInfo").textContent = cycleRestarted
    ? `Neuer Durchgang! ${uniqueWords.length} verschiedene Wörter stehen bereit.`
    : `${uniqueWords.length} Wörter im Vorrat · noch ${remaining} bisher nicht verwendete Wörter in diesem Durchgang.`;

  const cards = shuffle(
    memoryPairs.flatMap((word, index) => [
      { value: word.ua, id: index },
      { value: word.de, id: index }
    ])
  );

  $("memoryGrid").innerHTML = "";

  cards.forEach(card => {
    const button = document.createElement("button");
    button.textContent = "?";
    button.className = "memory-card";

    button.onclick = () => {
      if (memoryLocked || button.dataset.done) return;
      if (firstCard && firstCard.button === button) return;

      button.textContent = card.value;

      if (!firstCard) {
        firstCard = { button, card };
        return;
      }

      if (firstCard.card.id === card.id) {
        firstCard.button.dataset.done = "1";
        button.dataset.done = "1";

        firstCard.button.disabled = true;
        button.disabled = true;

        memoryMatches++;
        firstCard = null;

        $("memoryFeedback").textContent = "Richtig! Молодець!";

        if (memoryMatches === memoryPairs.length) {
          $("memoryFeedback").textContent =
            "Alle sechs Paare gefunden! Молодець! 🎉";
        }
      } else {
        memoryLocked = true;

        const previous = firstCard;
        firstCard = null;

        setTimeout(() => {
          previous.button.textContent = "?";
          button.textContent = "?";
          memoryLocked = false;
        }, 900);
      }
    };

    $("memoryGrid").appendChild(button);
  });
}

$("openMemory").onclick = () => {
  makeMemory();
  open("memory");
};

$("restartMemory").onclick = makeMemory;

// PROFIL

$("profileBtn").onclick = () => {
  $("editLanguage").value = data.language;
  $("editLevel").value = data.level;
  open("settingsDialog");
};

$("saveProfile").onclick = () => {
  data.language = $("editLanguage").value;
  data.level = $("editLevel").value;

  save();
  close("settingsDialog");
  render();
};

// INITIALISIERUNG

render();
