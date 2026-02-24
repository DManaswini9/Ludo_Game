const board = document.getElementById("board");

// 1. Precise Grid Initialization
for (let i = 0; i < 225; i++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    board.appendChild(cell);
}
const cells = document.querySelectorAll(".cell");

function colorCell(r, c, cls) {
    if (r >= 0 && r < 15 && c >= 0 && c < 15) cells[r * 15 + c].classList.add(cls);
}

// 2. Full Quadrant Rendering
for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 6; c++) colorCell(r, c, "red");
    for (let c = 9; c < 15; c++) colorCell(r, c, "green");
}
for (let r = 9; r < 15; r++) {
    for (let c = 0; c < 6; c++) colorCell(r, c, "blue");
    for (let c = 9; c < 15; c++) colorCell(r, c, "yellow");
}

for (let i = 1; i < 6; i++) {
    colorCell(7, i, "red"); colorCell(i, 7, "green");
    colorCell(7, 14 - i, "yellow"); colorCell(14 - i, 7, "blue");
}

// 3. Arrows & Stars
cells[7 * 15 + 0].classList.add("arrow-cell", "red-arrow");
cells[0 * 15 + 7].classList.add("arrow-cell", "green-arrow");
cells[7 * 15 + 14].classList.add("arrow-cell", "yellow-arrow");
cells[14 * 15 + 7].classList.add("arrow-cell", "blue-arrow");
colorCell(6, 1, "red"); colorCell(1, 8, "green"); colorCell(8, 13, "yellow"); colorCell(13, 6, "blue");
[[6, 2], [2, 8], [8, 12], [12, 6]].forEach(([r, c]) => colorCell(r, c, "star-cell"));

// 4. Coordinates & State
const commonPath = [
    [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 7], [0, 8],
    [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14], [7, 14], [8, 14],
    [8, 13], [8, 12], [8, 11], [8, 10], [8, 9], [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [14, 7],
    [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0], [7, 0]
];

const players = {
    red: { startIdx: 1, pos: [-1, -1, -1, -1] },
    green: { startIdx: 14, pos: [-1, -1, -1, -1] },
    yellow: { startIdx: 27, pos: [-1, -1, -1, -1] },
    blue: { startIdx: 40, pos: [-1, -1, -1, -1] }
};

const turnOrder = ['red', 'green', 'blue', 'yellow'];
const playerColors = ["#f44336", "#4caf50", "#00bcd4", "#ffeb3b"];
const playerNames = ["Player 1", "Player 2", "Player 4", "Player 3"];
let currentPlayerIdx = 0;
let currentRoll = 0;
let hasMoved = true;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function createHomeArea(row, col, colorName, labelText) {
    const area = document.createElement("div");
    area.className = `home-box ${colorName}`;
    area.id = `home-${colorName}`;
    area.style.top = (row * 40) + "px";
    area.style.left = (col * 40) + "px";
    const whiteInner = document.createElement("div");
    whiteInner.className = "white-inner";
    for (let i = 0; i < 4; i++) {
        const token = document.createElement("div");
        token.className = `token ${colorName}`;
        token.id = `token-${colorName}-${i}`; // Added specific ID for capture logic
        token.dataset.color = colorName;
        token.dataset.index = i;
        whiteInner.appendChild(token);
    }
    area.appendChild(whiteInner);
    board.appendChild(area);
}

createHomeArea(0, 0, "red", "P1"); createHomeArea(0, 9, "green", "P2");
createHomeArea(9, 0, "blue", "P4"); createHomeArea(9, 9, "yellow", "P3");

const finish = document.createElement("div");
finish.className = "center-finish";
finish.innerHTML = `<div class="red-tr"></div><div class="green-tr"></div><div class="yellow-tr"></div><div class="blue-tr"></div>`;
board.appendChild(finish);

// 5. Game Logic
const rollBtn = document.getElementById("rollBtn");
const diceElement = document.getElementById("dice");
const dots = document.querySelectorAll(".dot");
const indicatorToken = document.getElementById("indicatorToken");
const turnText = document.getElementById("turnText");

function updateTurnUI() {
    indicatorToken.style.background = playerColors[currentPlayerIdx];
    turnText.innerText = `${playerNames[currentPlayerIdx]} Turn`;
}

async function switchTurn() {
    currentPlayerIdx = (currentPlayerIdx + 1) % 4;
    updateTurnUI();
    hasMoved = true;
    rollBtn.disabled = false;
}

rollBtn.addEventListener("click", async () => {
    if (!hasMoved) return;
    hasMoved = false; rollBtn.disabled = true;
    diceElement.classList.add("rolling");
    dots.forEach(d => d.style.visibility = "hidden");
    await sleep(600);
    diceElement.classList.remove("rolling");
    currentRoll = Math.floor(Math.random() * 6) + 1;
    const patterns = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
    patterns[currentRoll].forEach(i => dots[i].style.visibility = "visible");

    const color = turnOrder[currentPlayerIdx];
    if (!players[color].pos.some(p => p !== -1 || currentRoll === 6)) {
        await sleep(800); switchTurn();
    }
});

// Capture Logic
function checkCapture(color, globalIdx) {
    const safeCells = [2, 8, 12, 6]; // Local indices of star cells relative to quadrant logic can be complex, 
    // Simplified: Check if target cell has 'star-cell' class
    const targetCell = cells[commonPath[globalIdx][0] * 15 + commonPath[globalIdx][1]];
    if (targetCell.classList.contains('star-cell')) return;

    Object.keys(players).forEach(pColor => {
        if (pColor === color) return;
        players[pColor].pos.forEach((pos, idx) => {
            if (pos === -1) return;
            let pGlobalIdx = (players[pColor].startIdx + pos) % 52;
            if (pGlobalIdx === globalIdx) {
                // SEND OPPONENT HOME
                players[pColor].pos[idx] = -1;
                const tokenEl = document.getElementById(`token-${pColor}-${idx}`);
                const homeBoxInner = document.querySelector(`.home-box.${pColor} .white-inner`);
                homeBoxInner.appendChild(tokenEl);
                updateStacking(targetCell);
            }
        });
    });
}

// Stacking Logic
function updateStacking(cell) {
    const tokens = cell.querySelectorAll('.token');
    const count = tokens.length;
    tokens.forEach((t, i) => {
        if (count > 1) {
            const offset = i * 4;
            t.style.left = `${5 + offset}px`;
            t.style.top = `${5 + offset}px`;
            t.style.zIndex = i + 1;
        } else {
            t.style.left = "auto";
            t.style.top = "auto";
            t.style.zIndex = "1";
        }
    });
}

document.addEventListener("click", async (e) => {
    if (!e.target.classList.contains("token") || hasMoved) return;
    const color = e.target.dataset.color;
    const idx = parseInt(e.target.dataset.index);
    if (color !== turnOrder[currentPlayerIdx]) return;

    let oldCell = e.target.parentElement;

    if (players[color].pos[idx] === -1) {
        if (currentRoll === 6) {
            players[color].pos[idx] = 0; 
            const newCell = moveToken(e.target, color, 0); 
            updateStacking(newCell);
            hasMoved = true;
        } else return;
    } else {
        hasMoved = true;
        for (let i = 0; i < currentRoll; i++) {
            players[color].pos[idx] = (players[color].pos[idx] + 1) % 52;
            e.target.classList.add("jumping");
            const newCell = moveToken(e.target, color, players[color].pos[idx]);
            updateStacking(newCell);
            if (oldCell) updateStacking(oldCell);
            oldCell = newCell;
            await sleep(250); e.target.classList.remove("jumping");
        }
        // Capture check after move finishes
        checkCapture(color, (players[color].startIdx + players[color].pos[idx]) % 52);
    }
    
    if (currentRoll === 6) { rollBtn.disabled = false; hasMoved = true; } else switchTurn();
});

function moveToken(el, color, relPos) {
    const globalIdx = (players[color].startIdx + relPos) % 52;
    const [r, c] = commonPath[globalIdx];
    const targetCell = cells[r * 15 + c];
    targetCell.appendChild(el);
    return targetCell;
}

updateTurnUI();