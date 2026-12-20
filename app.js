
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
  lesson2Done: false
};

let data = { ...defaults };

try {
  const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
  data = { ...defaults, ...saved };
} catch (error) {
  console.warn("Lernstand konnte nicht gelesen werden.", error);
}

const $ = id => document.getElementById(id);

function save() {
  localStorage.setItem(KEY, JSON.stringify(data));
}

function showDialog(id) {
  const dialog = $(id);
  if (dialog && !dialog.open) dialog.showModal();
}

function closeDialog(id) {
  const dialog = $(id);
  if (dialog && dialog.open) dialog.close();
}

function render() {
  if ($("points")) $("points").textContent = data.points;
  if ($("streak")) $("streak").textContent = data.streak;
  if ($("done")) $("done").textContent = data.done;

  if ($("levelTag")) $("levelTag").textContent = data.level;
  if ($("levelText")) {
    $("levelText").textContent =
      "Level " + (Math.floor(data.points / 100) + 1);
  }

  const progress = data.points % 100;

  if ($("progressBar")) {
    $("progressBar").style.width = progress + "%";
  }

  if ($("progressText")) {
    $("progressText").textContent =
      `${progress} von 100 Punkten bis zum nächsten Level`;
  }

  const greetings = {
    de: "Sprachentdecker",
    en: "Language explorer",
    es: "Explorador de idiomas",
    it: "Esploratore linguistico",
    pl: "Odkrywca języka",
    tr: "Dil kaşifi",
    hu: "Nyelvfelfedező",
    ro: "Explorator de limbi"
  };

  if ($("greeting")) {
    $("greeting").textContent =
      greetings[data.language] || "Sprachentdecker";
  }

  if ($("badgeFirst")) {
    $("badgeFirst").classList.toggle("locked", !data.lessonDone);
  }

  if ($("badgeWords")) {
    $("badgeWords").classList.toggle("locked", data.words < 10);
  }

  if ($("badgeStreak")) {
    $("badgeStreak").classList.toggle("locked", data.streak < 3);
  }

  if ($("lesson2Btn")) {
    $("lesson2Btn").disabled = !data.lessonDone;
  }

  if ($("lesson2Status")) {
    $("lesson2Status").textContent = data.lessonDone
      ? "Freigeschaltet – weiter geht's!"
      : "Schließe zuerst Lektion 1 ab.";
  }

// FREISCHALTUNG LEKTION 3
if ($("lesson3Btn")) {
  $("lesson3Btn").disabled = !data.lesson2Done;
}

if ($("lesson3Status")) {
  $("lesson3Status").textContent = data.lesson2Done
    ? "Freigeschaltet – weiter geht's!"
    : "Wird nach Lektion 2 freigeschaltet.";
}

}

function openProfile() {
  if ($("editLanguage")) $("editLanguage").value = data.language;
  if ($("editLevel")) $("editLevel").value = data.level;
  if ($("editPath")) $("editPath").value = data.path;
  showDialog("profileDialog");
}

if ($("startBtn")) {
  $("startBtn").onclick = () => {
    data.language = $("language").value;
    data.level = $("level").value;
    data.path = $("path").value;
    save();
    if ($("welcome")) $("welcome").hidden = true;
    if ($("app")) $("app").hidden = false;
    render();
  };
}

if ($("editBtn")) $("editBtn").onclick = openProfile;
if ($("profileBtn")) $("profileBtn").onclick = openProfile;

if ($("closeProfile")) {
  $("closeProfile").onclick = () => closeDialog("profileDialog");
}

if ($("saveProfile")) {
  $("saveProfile").onclick = () => {
    data.language = $("editLanguage").value;
    data.level = $("editLevel").value;
    data.path = $("editPath").value;
    save();
    closeDialog("profileDialog");
    render();
  };
}

if ($("resetData")) {
  $("resetData").onclick = () => {
    if (confirm("Möchtest du wirklich alle lokal gespeicherten Lerndaten auf diesem Gerät löschen?")) {
      localStorage.removeItem(KEY);
      data = { ...defaults };
      closeDialog("profileDialog");
      if ($("app")) $("app").hidden = true;
      if ($("welcome")) $("welcome").hidden = false;
      render();
    }
  };
}

// LEKTION 1

if ($("lessonBtn")) {
  $("lessonBtn").onclick = () => showDialog("lessonDialog");
}

if ($("closeLesson")) {
  $("closeLesson").onclick = () => closeDialog("lessonDialog");
}

document.querySelectorAll("[data-answer]").forEach(button => {
  button.onclick = () => {
    document.querySelectorAll("[data-answer]").forEach(item => {
      item.classList.remove("correct", "wrong");
    });

    const correct = button.dataset.answer === "true";
    button.classList.add(correct ? "correct" : "wrong");

    if ($("quizFeedback")) {
      $("quizFeedback").textContent = correct
        ? "Richtig! Молодець! (Gut gemacht!)"
        : "Noch nicht ganz. Привіт bedeutet Hallo.";
    }
  };
});

function updateStreak() {
  const today = new Date().toLocaleDateString("en-CA");

  if (data.lastDay === today) return;

  const yesterday = new Date(Date.now() - 86400000)
    .toLocaleDateString("en-CA");

  data.streak = data.lastDay === yesterday
    ? data.streak + 1
    : 1;

  data.lastDay = today;
}

if ($("completeLesson")) {
  $("completeLesson").onclick = () => {
    if (!data.lessonDone) {
      data.lessonDone = true;
      data.done += 1;
      data.points += 50;
      data.words += 3;

      updateStreak();
      save();
      render();

      if ($("celebration")) {
        $("celebration").classList.add("show");
        setTimeout(() => {
          $("celebration").classList.remove("show");
        }, 3200);
      }
    }

    closeDialog("lessonDialog");
  };
}

// LEKTION 2

if ($("lesson2Btn")) {
  $("lesson2Btn").onclick = () => {
    if (!data.lessonDone) {
      alert("Schließe zuerst Lektion 1 ab!");
      return;
    }
    showDialog("lesson2Dialog");
  };
}

if ($("closeLesson2")) {
  $("closeLesson2").onclick = () => closeDialog("lesson2Dialog");
}

let lesson2Correct = false;

document.querySelectorAll("[data-answer2]").forEach(button => {
  button.onclick = () => {
    document.querySelectorAll("[data-answer2]").forEach(item => {
      item.classList.remove("correct", "wrong");
    });

    lesson2Correct = button.dataset.answer2 === "true";
    button.classList.add(lesson2Correct ? "correct" : "wrong");

    if ($("quiz2Feedback")) {
      $("quiz2Feedback").textContent = lesson2Correct
        ? "Правильно! Sehr gut!"
        : "Versuche es noch einmal.";
    }
  };
});

if ($("completeLesson2")) {
  $("completeLesson2").onclick = () => {
    if (!lesson2Correct && !data.lesson2Done) {
      alert("Beantworte zuerst die Quizfrage richtig.");
      return;
    }

    if (!data.lesson2Done) {
      data.lesson2Done = true;
      data.done += 1;
      data.points += 75;
      data.words += 3;

      updateStreak();
      save();
      render();

      if ($("celebration")) {
        $("celebration").classList.add("show");
        setTimeout(() => {
          $("celebration").classList.remove("show");
        }, 3200);
      }
    }

    closeDialog("lesson2Dialog");
  };
}


// LEKTION 3 – WIE GEHT ES DIR?

let lesson3Correct = false;
let lesson3SpeechDone = false;

if ($("lesson3Btn")) {
  $("lesson3Btn").onclick = () => {
    if (!data.lesson2Done) {
      alert("Schließe zuerst Lektion 2 ab!");
      return;
    }
    showDialog("lesson3Dialog");
  };
}

if ($("closeLesson3")) {
  $("closeLesson3").onclick = () => closeDialog("lesson3Dialog");
}

// Quiz kontrollieren
document.querySelectorAll("[data-answer3]").forEach(button => {
  button.onclick = () => {
    document.querySelectorAll("[data-answer3]").forEach(item => {
      item.classList.remove("correct", "wrong");
    });

    lesson3Correct = button.dataset.answer3 === "true";

    button.classList.add(
      lesson3Correct ? "correct" : "wrong"
    );

    if ($("quiz3Feedback")) {
      $("quiz3Feedback").textContent = lesson3Correct
        ? "Richtig! Дякую bedeutet Danke!"
        : "Versuche es noch einmal.";
    }
  };
});

// Ukrainische Aussprache erkennen
if ($("speak3Btn")) {
  $("speak3Btn").onclick = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      if ($("speech3Feedback")) {
        $("speech3Feedback").textContent =
          "Dein Browser unterstützt leider keine Spracherkennung. Du kannst unten bestätigen, dass du laut nachgesprochen hast.";
      }
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "uk-UA";
    recognition.continuous = false;
    recognition.interimResults = false;

    if ($("speech3Feedback")) {
      $("speech3Feedback").textContent =
        "Ich höre zu. Sprich jetzt Ukrainisch!";
    }

    recognition.onresult = event => {
      const spoken = event.results[0][0].transcript
        .toLowerCase()
        .replace(/[.,!?]/g, "")
        .trim();

      const expected = "добре дякую";

      if (spoken.includes(expected)) {
        lesson3SpeechDone = true;
        $("speech3Feedback").textContent =
          "Sehr gut! Deine Antwort wurde erkannt. Молодець!";
      } else {
        $("speech3Feedback").textContent =
          "Ich habe „" + spoken +
          "“ verstanden. Versuche es noch einmal.";
      }
    };

    recognition.onerror = () => {
      if ($("speech3Feedback")) {
        $("speech3Feedback").textContent =
          "Mikrofon nicht verfügbar oder keine Sprache erkannt. Prüfe bitte die Mikrofonberechtigung.";
      }
    };

    recognition.onend = () => {
      if (!lesson3SpeechDone && $("speech3Feedback")) {
        $("speech3Feedback").textContent +=
          " Du kannst es erneut versuchen.";
      }
    };

    try {
      recognition.start();
    } catch (error) {
      if ($("speech3Feedback")) {
        $("speech3Feedback").textContent =
          "Bitte versuche es noch einmal.";
      }
    }
  };
}

// Manuelle Bestätigung, falls Spracherkennung nicht funktioniert
if ($("manualSpeak3Btn")) {
  $("manualSpeak3Btn").onclick = () => {
    lesson3SpeechDone = true;

    if ($("speech3Feedback")) {
      $("speech3Feedback").textContent =
        "Prima! Du hast den Satz laut nachgesprochen.";
    }
  };
}

// Lektion abschließen
if ($("completeLesson3")) {
  $("completeLesson3").onclick = () => {
    if (data.lesson3Done) {
      closeDialog("lesson3Dialog");
      return;
    }

    if (!lesson3Correct) {
      alert("Beantworte zuerst die Quizfrage richtig.");
      return;
    }

    if (!lesson3SpeechDone) {
      alert("Bitte absolviere zuerst deine Sprechaufgabe.");
      return;
    }

    data.lesson3Done = true;
    data.done += 1;
    data.points += 75;
    data.words += 4;

    updateStreak();
    save();
    render();

    if ($("celebration")) {
      $("celebration").classList.add("show");
      setTimeout(() => {
        $("celebration").classList.remove("show");
      }, 3200);
    }

    closeDialog("lesson3Dialog");
  };
}

// LEKTION 3 ÖFFNEN
if ($("lesson3Btn") && $("lesson3Dialog")) {
  $("lesson3Btn").addEventListener("click", () => {
    if (data.lesson2Done) {
      $("lesson3Dialog").showModal();
    }
  });
}

if ($("closeLesson3") && $("lesson3Dialog")) {
  $("closeLesson3").addEventListener("click", () => {
    $("lesson3Dialog").close();
  });
}
// UKRAINISCHES ALPHABET

const alphabet = [
  ["А", "а", "Автобус", "Bus"],
  ["Б", "б", "Банан", "Banane"],
  ["В", "в", "Вода", "Wasser"],
  ["Г", "г", "Гора", "Berg"],
  ["Ґ", "ґ", "Ґудзик", "Knopf"],
  ["Д", "д", "Дім", "Haus"],
  ["Е", "е", "Екран", "Bildschirm"],
  ["Є", "є", "Єнот", "Waschbär"],
  ["Ж", "ж", "Жаба", "Frosch"],
  ["З", "з", "Зима", "Winter"],
  ["И", "и", "Сир", "Käse"],
  ["І", "і", "Ім'я", "Name"],
  ["Ї", "ї", "Їжа", "Essen"],
  ["Й", "й", "Йод", "Jod"],
  ["К", "к", "Кіт", "Katze"],
  ["Л", "л", "Ліс", "Wald"],
  ["М", "м", "Мама", "Mama"],
  ["Н", "н", "Ніс", "Nase"],
  ["О", "о", "Око", "Auge"],
  ["П", "п", "Пес", "Hund"],
  ["Р", "р", "Риба", "Fisch"],
  ["С", "с", "Сонце", "Sonne"],
  ["Т", "т", "Тато", "Papa"],
  ["У", "у", "Урок", "Unterricht"],
  ["Ф", "ф", "Фрукт", "Frucht"],
  ["Х", "х", "Хліб", "Brot"],
  ["Ц", "ц", "Цукор", "Zucker"],
  ["Ч", "ч", "Час", "Zeit"],
  ["Ш", "ш", "Школа", "Schule"],
  ["Щ", "щ", "Щука", "Hecht"],
  ["Ь", "ь", "М'який знак", "Weichheitszeichen"],
  ["Ю", "ю", "Юшка", "Suppe"],
  ["Я", "я", "Яблуко", "Apfel"]
];

function showLetter(letter) {
  const item = alphabet.find(entry => entry[0] === letter);
  if (!item || !$("alphabetDetail")) return;

  $("alphabetDetail").innerHTML =
    `<strong>${item[0]} ${item[1]}</strong>
     <p>${item[2]} – ${item[3]}</p>`;
}

function buildAlphabet() {
  if (!$("alphabetGrid")) return;

  $("alphabetGrid").innerHTML = "";

  alphabet.forEach(item => {
    const button = document.createElement("button");
    button.className = "alphabet-letter";
    button.textContent = item[0] + item[1];
    button.type = "button";
    button.onclick = () => {
      document.querySelectorAll(".alphabet-letter").forEach(el => {
        el.classList.remove("selected");
      });
      button.classList.add("selected");
      showLetter(item[0]);
    };
    $("alphabetGrid").appendChild(button);
  });

  showLetter("А");
}

if ($("alphabetBtn")) {
  $("alphabetBtn").onclick = () => {
    buildAlphabet();
    showDialog("alphabetDialog");
  };
}

if ($("closeAlphabet")) {
  $("closeAlphabet").onclick = () => closeDialog("alphabetDialog");
}

if ($("closeAlphabetBottom")) {
  $("closeAlphabetBottom").onclick = () => closeDialog("alphabetDialog");
}

// MEMORY-SPIEL

const memoryWords = [
  { id: 1, uk: "кіт", de: "Katze" },
  { id: 2, uk: "дім", de: "Haus" },
  { id: 3, uk: "вода", de: "Wasser" },
  { id: 4, uk: "хліб", de: "Brot" },
  { id: 5, uk: "сонце", de: "Sonne" },
  { id: 6, uk: "риба", de: "Fisch" }
];

let memoryCards = [];
let flippedCards = [];
let matchedPairs = 0;
let memoryLocked = false;
let memoryRoundFinished = false;

function shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function startMemory() {
  matchedPairs = 0;
  flippedCards = [];
  memoryLocked = false;
  memoryRoundFinished = false;

  memoryCards = shuffle(
    memoryWords.flatMap(word => [
      { pair: word.id, text: word.uk },
      { pair: word.id, text: word.de }
    ])
  );

  if ($("memoryPoints")) $("memoryPoints").textContent = data.points;
  if ($("memoryStatus")) {
    $("memoryStatus").textContent = "Finde die passenden Wortpaare!";
  }

  const board = $("memoryBoard");
  if (!board) return;

  board.innerHTML = "";

  memoryCards.forEach((card, index) => {
    const button = document.createElement("button");
    button.className = "memory-card";
    button.type = "button";
    button.textContent = "?";
    button.setAttribute("aria-label", "Verdeckte Karte");

    button.onclick = () => flipMemoryCard(index, button);
    board.appendChild(button);
  });
}

function flipMemoryCard(index, button) {
  if (memoryLocked || button.classList.contains("flipped") ||
      button.classList.contains("matched")) return;

  button.classList.add("flipped");
  button.textContent = memoryCards[index].text;
  button.setAttribute("aria-label", memoryCards[index].text);

  flippedCards.push({ index, button });

  if (flippedCards.length !== 2) return;

  const [first, second] = flippedCards;

  if (memoryCards[first.index].pair === memoryCards[second.index].pair) {
    first.button.classList.add("matched");
    second.button.classList.add("matched");

    first.button.disabled = true;
    second.button.disabled = true;

    matchedPairs++;
    flippedCards = [];

    if ($("memoryStatus")) {
      $("memoryStatus").textContent =
        `Sehr gut! ${matchedPairs} von 6 Paaren gefunden.`;
    }

    if (matchedPairs === 6 && !memoryRoundFinished) {
      memoryRoundFinished = true;
      data.points += 25;
      data.words += 6;
      save();
      render();

      if ($("memoryPoints")) {
        $("memoryPoints").textContent = data.points;
      }

      if ($("memoryStatus")) {
        $("memoryStatus").textContent =
          "Gewonnen! Молодець! +25 Punkte!";
      }
    }
  } else {
    memoryLocked = true;

    if ($("memoryStatus")) {
      $("memoryStatus").textContent = "Nicht ganz – versuche es erneut!";
    }

    setTimeout(() => {
      first.button.classList.remove("flipped");
      second.button.classList.remove("flipped");
      first.button.textContent = "?";
      second.button.textContent = "?";
      flippedCards = [];
      memoryLocked = false;
    }, 900);
  }
}

if ($("memoryBtn")) {
  $("memoryBtn").onclick = () => {
    startMemory();
    showDialog("memoryDialog");
  };
}

if ($("restartMemory")) {
  $("restartMemory").onclick = startMemory;
}

if ($("closeMemory")) {
  $("closeMemory").onclick = () => closeDialog("memoryDialog");
}

if ($("closeMemoryBottom")) {
  $("closeMemoryBottom").onclick = () => closeDialog("memoryDialog");
}

// UKRAINISCHE SPRACHAUSGABE

document.querySelectorAll(".listen").forEach(button => {
  button.onclick = () => {
    if (!("speechSynthesis" in window)) {
      alert("Die Sprachausgabe wird von diesem Browser nicht unterstützt.");
      return;
    }

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(
      button.dataset.say
    );

    utterance.lang = "uk-UA";
    utterance.rate = 0.85;
    speechSynthesis.speak(utterance);
  };
});

// APP STARTEN

if ("serviceWorker" in navigator &&
    location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(error => {
    console.warn("Offline-Funktion konnte nicht gestartet werden.", error);
  });
}

if (localStorage.getItem(KEY)) {
  if ($("welcome")) $("welcome").hidden = true;
  if ($("app")) $("app").hidden = false;
} else {
  if ($("welcome")) $("welcome").hidden = false;
}

render();
