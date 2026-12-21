
const words = [
    {
        answer: "ՀՐԱՄԱՆ",
        question: "Ի՞նչ է օգտագործողի կողմից համակարգին տրվող ցուցումը։",
        row: 0,
        col: 5,
        dir: "across"
    },
    {
        answer: "ՄԻՋՈՒԿ",
        question: "Ինչպե՞ս է կոչվում համակարգի հիմնական մասը, որը կառավարում է սարքավորումները։",
        row: 2,
        col: 5,
        dir: "across"
    },
    {
        answer: "ԿՈԴ",
        question: "Ինչպե՞ս է կոչվում ծրագրի սկզբնական գրառումը։",
        row: 4,
        col: 5,
        dir: "across"
    },
    {
        answer: "ՍԵՐՎԵՐ",
        question: "Համակարգիչ կամ ծրագիր, որը ծառայություններ է տրամադրում այլ համակարգիչներին։",
        row: 6,
        col: 3,
        dir: "across"
    },
    {
        answer: "ՀԻՇՈՂՈՒԹՅՈՒՆ",
        question: "Համակարգչի այն բաղադրիչը, որտեղ պահվում են տվյալները և ծրագրերը։",
        row: 8,
        col: 4,
        dir: "across"
    },
    {
        answer: "ՀԱՄԱԿԱՐԳԻՉ",
        question: "Էլեկտրոնային սարք, որի վրա կարող է աշխատել Linux-ը։",
        row: 0,
        col: 5,
        dir: "down"
    }
];

const board = document.getElementById("board");
const questionsBox = document.getElementById("questions");

let cells = new Map();
let activeWord = 0;
let activeCell = "";
let solved = new Set();
let revealed = new Set();
let victoryShown = false;

function getPositions(word) {

    return Array.from(word.answer).map((letter, i) => {

        const row = word.row +
            (word.dir === "down" ? i : 0);

        const col = word.col +
            (word.dir === "across" ? i : 0);

        return `${row},${col}`;
    });

}

words.forEach(word => {
    word.positions = getPositions(word);
});

function createBoard() {

    cells.clear();
    board.innerHTML = "";

    let maxRow = 0;
    let maxCol = 0;

    words.forEach((word, index) => {

        const letters = Array.from(word.answer);

        word.positions.forEach((key, i) => {

            const [row, col] = key.split(",").map(Number);

            maxRow = Math.max(maxRow, row);
            maxCol = Math.max(maxCol, col);

            if (!cells.has(key)) {

                cells.set(key, {
                    letter: letters[i],
                    value: "",
                    words: [],
                    number: null,
                    locked: false,
                    error: false
                });

            }

            const cell = cells.get(key);

            cell.words.push(index);

            if (i === 0 && cell.number === null) {
                cell.number = index + 1;
            }

        });

    });

    board.style.gridTemplateColumns =
        `repeat(${maxCol + 1}, minmax(0, 1fr))`;

    for (let r = 0; r <= maxRow; r++) {

        for (let c = 0; c <= maxCol; c++) {

            const key = `${r},${c}`;

            if (cells.has(key)) {

                const button = document.createElement("button");

                button.className = "cell";
                button.id = `cell-${r}-${c}`;

                button.setAttribute(
                    "aria-label",
                    `Վանդակ ${r + 1}, ${c + 1}`
                );

                button.onclick = () => selectCell(key);

                board.appendChild(button);

            } else {

                const empty = document.createElement("div");
                empty.className = "empty";
                board.appendChild(empty);

            }

        }

    }

    activeWord = 0;
    activeCell = words[0].positions[0];

    createQuestions();
    render();

}

function createQuestions() {

    questionsBox.innerHTML = "";

    words.forEach((word, index) => {

        const button = document.createElement("button");

        button.className = "question";
        button.id = `question-${index}`;

        const number = document.createElement("span");
        number.className = "q-number";
        number.textContent = index + 1;

        const text = document.createElement("span");
        text.className = "q-text";
        text.textContent = word.question;

        const direction = document.createElement("small");
        direction.className = "q-direction";

        direction.textContent =
            word.dir === "across"
            ? "Հորիզոնական →"
            : "Ուղղահայաց ↓";

        text.appendChild(direction);

        button.appendChild(number);
        button.appendChild(text);

        button.onclick = () => selectWord(index);

        questionsBox.appendChild(button);

    });

}

function selectWord(index) {

    activeWord = index;

    const positions = words[index].positions;

    activeCell = positions.find(key => {

        const cell = cells.get(key);
        return !cell.locked && !cell.value;

    }) || positions[0];

    clearMessage();
    render();

}

function selectCell(key) {

    const cell = cells.get(key);

    if (!cell) return;

    if (activeCell === key && cell.words.length > 1) {

        const index = cell.words.indexOf(activeWord);

        activeWord =
            cell.words[(index + 1) % cell.words.length];

    } else if (!cell.words.includes(activeWord)) {

        activeWord = cell.words[0];

    }

    activeCell = key;

    clearMessage();
    render();

}

function render() {

    const selectedPositions =
        words[activeWord].positions;

    cells.forEach((cell, key) => {

        const [r, c] = key.split(",");

        const element =
            document.getElementById(`cell-${r}-${c}`);

        element.className = "cell";
        element.innerHTML = "";

        if (selectedPositions.includes(key)) {
            element.classList.add("selected");
        }

        if (cell.locked) {
            element.classList.add("solved");
        }

        if (cell.error) {
            element.classList.add("error");
        }

        if (key === activeCell && !cell.locked) {
            element.classList.add("focused");
        }

        if (cell.number !== null) {

            const number = document.createElement("span");

            number.className = "cell-number";
            number.textContent = cell.number;

            element.appendChild(number);

        }

        const letter = document.createElement("span");
        letter.textContent = cell.value;

        element.appendChild(letter);

    });

    words.forEach((word, index) => {

        const element =
            document.getElementById(`question-${index}`);

        element.classList.toggle(
            "active", index === activeWord
        );

        element.classList.toggle(
            "done", solved.has(index)
        );

        element.querySelector(".q-number").textContent =
            solved.has(index) ? "✓" : index + 1;

    });

    const word = words[activeWord];

    document.getElementById("activeQuestion").textContent =
        `${activeWord + 1}. ${word.question}`;

    document.getElementById("wordLength").textContent =
        `Տառերի քանակը՝ ${Array.from(word.answer).length}`;

    document.getElementById("score").textContent =
        solved.size;

    const percent =
        Math.round(solved.size / words.length * 100);

    document.getElementById("percent").textContent =
        percent + "%";

    document.getElementById("progressBar").style.width =
        percent + "%";

}

function writeLetter(letter) {

    if (!activeCell) return;

    const cell = cells.get(activeCell);

    if (!cell || cell.locked) return;

    cell.value = letter.toUpperCase();
    cell.error = false;

    clearMessage();
    moveForward();
    render();

}

function moveForward() {

    const positions = words[activeWord].positions;
    const index = positions.indexOf(activeCell);

    for (let i = index + 1; i < positions.length; i++) {

        if (!cells.get(positions[i]).locked) {

            activeCell = positions[i];
            return;

        }

    }

}

function backspace() {

    const positions = words[activeWord].positions;
    let cell = cells.get(activeCell);

    if (!cell) return;

    if (cell.value && !cell.locked) {

        cell.value = "";
        cell.error = false;

    } else {

        const index = positions.indexOf(activeCell);

        for (let i = index - 1; i >= 0; i--) {

            cell = cells.get(positions[i]);

            if (!cell.locked) {

                activeCell = positions[i];
                cell.value = "";
                cell.error = false;
                break;

            }

        }

    }

    clearMessage();
    render();

}

function checkWord() {

    if (solved.has(activeWord)) {

        showMessage("✓ Այս բառն արդեն լուծված է։", true);
        return;

    }

    const word = words[activeWord];

    const letters = Array.from(word.answer);

    let correct = true;
    let incomplete = false;

    word.positions.forEach((key, i) => {

        const cell = cells.get(key);

        cell.error = false;

        if (!cell.value) {

            incomplete = true;
            correct = false;

        } else if (cell.value !== letters[i]) {

            cell.error = true;
            correct = false;

        }

    });

    if (correct) {

        markSolved(activeWord);

        showMessage("✓ Գերազանց։ Ճիշտ պատասխան։", true);

    } else if (incomplete) {

        showMessage("Լրացրու բառի բոլոր վանդակները։", false);

    } else {

        showMessage("✗ Սխալ պատասխան։ Փորձիր նորից։", false);

    }

    render();
    checkVictory();

}

function markSolved(index) {

    solved.add(index);

    words[index].positions.forEach(key => {

        const cell = cells.get(key);

        cell.value = cell.letter;
        cell.locked = true;
        cell.error = false;

    });

}

function revealLetter() {

    if (solved.has(activeWord)) {

        showMessage("Այս բառն արդեն բացված է։", true);
        return;

    }

    const word = words[activeWord];

    let key = activeCell;

    if (
        !word.positions.includes(key) ||
        cells.get(key).locked ||
        cells.get(key).value === cells.get(key).letter
    ) {

        key = word.positions.find(position => {

            const cell = cells.get(position);

            return !cell.locked &&
                cell.value !== cell.letter;

        });

    }

    if (!key) {

        checkWord();
        return;

    }

    const cell = cells.get(key);

    cell.value = cell.letter;
    cell.locked = true;
    cell.error = false;

    revealed.add(key);
    activeCell = key;

    showMessage("💡 Մեկ տառ բացվեց։", true);

    render();

    const complete = word.positions.every(position => {

        const item = cells.get(position);
        return item.value === item.letter;

    });

    if (complete) {
        checkWord();
    }

}

function nextWord() {

    for (let i = 1; i <= words.length; i++) {

        const index = (activeWord + i) % words.length;

        if (!solved.has(index)) {

            selectWord(index);
            return;

        }

    }

    checkVictory();

}

function checkAll() {

    let firstWrong = -1;

    words.forEach((word, index) => {

        if (solved.has(index)) return;

        const correct = word.positions.every(key => {

            const cell = cells.get(key);
            return cell.value === cell.letter;

        });

        if (correct) {

            markSolved(index);

        } else {

            if (firstWrong === -1) {
                firstWrong = index;
            }

            word.positions.forEach(key => {

                const cell = cells.get(key);

                cell.error =
                    Boolean(cell.value) &&
                    cell.value !== cell.letter;

            });

        }

    });

    if (firstWrong !== -1) {

        selectWord(firstWrong);

        showMessage(
            "Որոշ բառեր դեռ սխալ են կամ լրացված չեն։",
            false
        );

    }

    render();
    checkVictory();

}

function showMessage(text, good) {

    const message = document.getElementById("message");

    message.textContent = text;
    message.className = good ? "good" : "bad";

}

function clearMessage() {

    const message = document.getElementById("message");

    message.textContent = "";
    message.className = "";

}

// ՀԱՅԵՐԵՆ ՍՏԵՂՆԱՇԱՐ

const alphabet = Array.from(
    "ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ"
);

function createKeyboard() {

    const keyboard = document.getElementById("keyboard");

    keyboard.innerHTML = "";

    alphabet.forEach(letter => {

        const button = document.createElement("button");

        button.className = "key";
        button.textContent = letter;

        button.onclick = () => writeLetter(letter);

        keyboard.appendChild(button);

    });

    const erase = document.createElement("button");

    erase.className = "key";
    erase.textContent = "⌫";
    erase.title = "Ջնջել տառը";
    erase.onclick = backspace;

    keyboard.appendChild(erase);

}

document.addEventListener("keydown", event => {

    if (victoryShown) return;

    if (event.ctrlKey || event.altKey || event.metaKey) return;

    if (
        event.key === "Enter" &&
        document.activeElement.tagName === "BUTTON"
    ) return;

    const key = event.key.toUpperCase();

    if (alphabet.includes(key)) {

        event.preventDefault();
        writeLetter(key);

    } else if (event.key === "Backspace") {

        event.preventDefault();
        backspace();

    } else if (event.key === "Enter") {

        event.preventDefault();
        checkWord();

    } else if (event.key === "ArrowRight") {

        event.preventDefault();
        nextWord();

    }

});

// ՀԱՂԹԱՆԱԿ

function checkVictory() {

    if (solved.size !== words.length) return;

    if (victoryShown) return;

    victoryShown = true;

    setTimeout(() => {

        if (!victoryShown) return;

        document.getElementById("victory")
            .classList.remove("hidden");

        startConfetti();

    }, 600);

}

// ԿՈՆՖԵՏԻ ԱՆԻՄԱՑԻԱ

let confettiFrame = null;

function startConfetti() {

    const canvas = document.getElementById("confetti");
    const ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = [
        "#38cfff",
        "#a478ff",
        "#38e6a1",
        "#ffd166",
        "#ff647d"
    ];

    const particles = [];

    for (let i = 0; i < 180; i++) {

        particles.push({

            x: Math.random() * canvas.width,

            y: -Math.random() * canvas.height,

            size: 5 + Math.random() * 8,

            speed: 2 + Math.random() * 5,

            rotation: Math.random() * 360,

            color: colors[
                Math.floor(Math.random() * colors.length)
            ]

        });

    }

    let frames = 0;

    function animate() {

        ctx.clearRect(
            0, 0, canvas.width, canvas.height
        );

        particles.forEach(p => {

            p.y += p.speed;
            p.x += Math.sin(p.y / 40);
            p.rotation += 3;

            ctx.save();

            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation * Math.PI / 180);

            ctx.fillStyle = p.color;

            ctx.fillRect(
                -p.size / 2,
                -p.size / 2,
                p.size,
                p.size * .6
            );

            ctx.restore();

        });

        frames++;

        if (frames < 350 && victoryShown) {

            confettiFrame =
                requestAnimationFrame(animate);

        } else {

            ctx.clearRect(
                0, 0, canvas.width, canvas.height
            );

        }

    }

    animate();

}

// ԽԱՂԻ ՎԵՐԱԳՈՐԾԱՐԿՈՒՄ

function resetGame() {

    solved.clear();
    revealed.clear();

    victoryShown = false;

    if (confettiFrame) {
        cancelAnimationFrame(confettiFrame);
    }

    const canvas = document.getElementById("confetti");

    canvas.getContext("2d").clearRect(
        0, 0, canvas.width, canvas.height
    );

    document.getElementById("victory")
        .classList.add("hidden");

    clearMessage();
    createBoard();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// ԽԱՂԻ ՄԵԿՆԱՐԿ

createBoard();
createKeyboard();

