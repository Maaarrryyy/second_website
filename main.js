// 1. КОНСТАНТЫ (Данные)
const TEXT_DATABASE = [
  { id: 1, level: 'easy', content: 'The sun sets behind the green mountains.', category: 'nature' },
  { id: 2, level: 'medium', content: 'Success is not final, failure is not fatal.', category: 'motivation' },
  { id: 3, level: 'hard', content: 'Async functions return a promise and simplify code.', category: 'tech' },
  { id: 4, level: 'hard', content: 'To be, or not to be, that is the question of life.', category: 'literature' },
  { id: 5, level: 'expert', content: 'document.querySelectorAll(".char").forEach(el => el.update());', category: 'code' }
];

// 2. ЭЛЕМЕНТЫ DOM
const elements = {
    timer: document.getElementById('timer'),
    btn: document.getElementById('btn'),
    display: document.getElementById('words-display'),
    input: document.getElementById('keyboard-focus'),
    results: document.getElementById('results'),
    wpmRes: document.getElementById('wpm-res'),
    accRes: document.getElementById('acc-res')
};

// 3. СОСТОЯНИЕ (STATE)
let timerInterval = null;
const state = {
    currentText: "",
    cursorIndex: 0,
    errors: 0,
    isStarted: false,
    startTime: null,
};

// 4. ФУНКЦИИ ЛОГИКИ И ОТРИСОВКИ

function renderText(text) {
    elements.display.innerHTML = "";
    text.split("").forEach((char, index) => {
        const span = document.createElement("span");
        span.textContent = char;
        span.classList.add("char", "transition-all", "duration-100", "text-zinc-300"); // базовый серый
        span.setAttribute("data-index", index);
        if (index === 0) span.classList.add('border-b-2', 'border-zinc-900');
        elements.display.appendChild(span);
    });
}

function startTimer() {
    state.isStarted = true;
    state.startTime = Date.now();
    timerInterval = setInterval(() => {
        const secondsElapsed = Math.floor((Date.now() - state.startTime) / 1000);
        const mins = Math.floor(secondsElapsed / 60).toString().padStart(2, '0');
        const secs = (secondsElapsed % 60).toString().padStart(2, '0');
        elements.timer.textContent = `${mins}:${secs}`;
    }, 1000);
}

function finishGame() {
    clearInterval(timerInterval);
    state.isStarted = false;

    const totalTimeInSeconds = (Date.now() - state.startTime) / 1000;
    const timeInMinutes = totalTimeInSeconds / 60;
    const finalWPM = Math.round((state.currentText.length / 5) / (timeInMinutes || 1));
    
    const totalAttempts = state.currentText.length + state.errors;
    const accuracy = Math.round((state.currentText.length / totalAttempts) * 100);

    elements.wpmRes.textContent = finalWPM;
    elements.accRes.textContent = `${accuracy}%`;
    elements.results.classList.remove('hidden');
    elements.input.blur();
}

function initGame() {
    clearInterval(timerInterval);
    elements.timer.textContent = "00:00";
    elements.results.classList.add('hidden'); // Скрываем результаты при рестарте

    const randomIndex = Math.floor(Math.random() * TEXT_DATABASE.length);
    state.currentText = TEXT_DATABASE[randomIndex].content;
    state.cursorIndex = 0;
    state.errors = 0;
    state.isStarted = false;

    renderText(state.currentText);
    elements.input.focus();
}

// 5. ОБРАБОТЧИКИ СОБЫТИЙ (EVENTS)

elements.btn.addEventListener('click', initGame);

elements.input.addEventListener('input', (event) => {
    if (!state.currentText || state.cursorIndex >= state.currentText.length) return;

    if (!state.isStarted) startTimer();

    const typedChar = event.target.value.slice(-1);
    const targetChar = state.currentText[state.cursorIndex];
    const charSpan = document.querySelector(`[data-index="${state.cursorIndex}"]`);

    if (charSpan) {
        if (typedChar === targetChar) {
            charSpan.classList.replace('text-zinc-300', 'text-zinc-900');
            charSpan.classList.add('font-bold');
            charSpan.classList.remove('border-b-2', 'border-zinc-900');
        } else {
            charSpan.classList.replace('text-zinc-300', 'text-red-500');
            charSpan.classList.add('bg-red-100');
            charSpan.classList.remove('border-b-2', 'border-zinc-900');
            state.errors++;
        }
    }

    state.cursorIndex++;
    
    const nextCharSpan = document.querySelector(`[data-index="${state.cursorIndex}"]`);
    if (nextCharSpan) {
        nextCharSpan.classList.add('border-b-2', 'border-zinc-900');
    } else {
        finishGame();
    }

    event.target.value = "";
});