// Game logic

//console.log("new game.js is running");

// -------- Setup --------
const canvas = document.getElementById("board"); // finds canvas in HTML by id
const ctx = canvas.getContext("2d"); // Gets context(ctx) so we can draw, every draw op goes though here

// "const" declares value that doesn't needs changing. "Let" is the oposite (can be used for score later)
const COLS = 10; // Constants så we dont have to scatter 30 everywhere, name it once. Change number if i want bigger blocks
const ROWS = 20;
const block_size = 30;

// 0 = empty, 1 = first color, 2 = second color, ...
const COLORS = [null, "orange", "cyan", "red", "purple", "yellow", "lime", "blue"];
// "colors" array for counting the colors

// -------- Board data --------
function createBoard(){
    const board = [];
    for (let row = 0; row < ROWS; row++){ // Creates a row of 10 zeros, 20 times
        board.push(new Array(COLS).fill(0)); // Push each row to the board
    }
    return board;
}

let board = createBoard();

/*// Temporary test blocks for my sake
board[19][0] = 1; // "row 19, column 0"
board[19][1] = 1; // board[row][col]
board[19][2] = 1;
board[18][1] = 1;*/

// -------- Block --------
// 1 = a block is here, 0 = empty.
const T_BLOCK = [ 
    [0, 1, 0],
    [1, 1, 1]
];

const O_BLOCK = [
    [1, 1],
    [1, 1]
];

const J_BLOCK = [
    [1, 0, 0],
    [1, 1, 1]
];

const Z_BLOCK = [
    [1, 1, 0],
    [0, 1, 1]
];

const I_BLOCK = [
    [1, 1, 1, 1]
];

const L_BLOCK = [
    [0, 0, 1],
    [1, 1, 1]
];

const S_BLOCK = [
    [0, 1, 1],
    [1, 1, 0]
];

const PIECES = [
    { shape: L_BLOCK, color: 1},
    { shape: I_BLOCK, color: 2},
    { shape: Z_BLOCK, color: 3},
    { shape: T_BLOCK, color: 4},
    { shape: O_BLOCK, color: 5},
    { shape: S_BLOCK, color: 6},
    { shape: J_BLOCK, color: 7},
]

let piece = null; // The piece that is falling
let gameInterval = null; // The timer so it can be stopped later

// -------- SCORE --------
let score = 0;
const scoreElement = document.getElementById("score"); // score id from HTML
const LINE_POINTS = [0, 100, 300, 500, 800]; // points for clearing each amount of lines

function createPiece(){
    // Math.random() gives a number from 0 up to 1, multi by the lenght of list rounded down. It becomes; 0,1,2,3
    const choice = PIECES[Math.floor(Math.random() * PIECES.length)];
    return {
        shape: choice.shape,
        color: choice.color,
        x: Math.floor((COLS - choice.shape[0].length) / 2), // column of hte shapes left edge
        y: 0 // rowd of the shapes top edge
    };
}

// -------- Drawing --------
// Canvas begins in (0, 0) Top left corner)) x grows to the right and y down, thats why row 19 is at the bottom
function drawBlock(col, row, color){
    const x = col * block_size; // Turn the grid into pixels, we multiply by the block_size. Col gives x
    const y = row * block_size; // rows gives y. Column 2 therfore starts at pixel 60

    ctx.fillStyle = color; // gives color
    ctx.fillRect(x, y, block_size, block_size); // draws a filled rectangle in current color

    ctx.strokeStyle = "black"; // sets the color ... 
    ctx.strokeRect(x, y, block_size, block_size); // ... draws a outline to make an boarder
}

function drawBoard(){ // First whipe the canvas. We need to whipe to make the blokc appers like they are moving
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Whipes the canvas
    for (let row = 0; row < ROWS; row++){ // Nested loop to visit every cell. If cell != 0, draw ablock in the matching color
        for (let col = 0; col < COLS; col++){
            const value = board[row][col];
            if (value !== 0){
                drawBlock(col, row, COLORS[value]);
            }
        }
    }
}

function drawPiece(){
    for (let row = 0; row < piece.shape.length; row++){
        for (let col = 0; col < piece.shape[row].length; col++){
            if (piece.shape[row][col] !== 0){
                drawBlock(piece.x + col, piece.y + row, COLORS[piece.color]);
            }
        }
    }
}

function draw(){
    drawBoard(); // clears and draws the blocks that have landed
    drawPiece(); // draws the falling piece on top of another block
}

// -------- Collision --------
// will the shape hit something if it was in column newX, row newY?
// if no shape is given, we test the piece's current shape
function hasCollision(newX, newY, shape = piece.shape){
    for (let row = 0; row < shape.length; row++){
        for (let col = 0; col < shape[row].length; col++){
            if (shape[row][col] !== 0){
                const boardX = newX + col;
                const boardY = newY + row;

                // check if outside the board: left wall, right wall or floor
                if (boardX < 0 || boardX >= COLS || boardY >= ROWS){
                    return true;
                }
                // check to see if there already is a block in that cell
                if (board[boardY][boardX] !== 0){
                    return true;
                }
            }
        }
    }
    return false;
}

// Copy the blocks from the piece onto the board so that it stays there
function lockPiece(){
    for (let row = 0; row < piece.shape.length; row++){
        for (let col = 0; col < piece.shape[row].length; col++){
            if (piece.shape[row][col] !== 0){
                board[piece.y + row][piece.x + col] = piece.color;
            }
        }
    }
}

// -------- Clearing lines --------
function clearLines(){ // removes every full row, drops the above down and returns amout cleared
    let cleared = 0;
    for (let row = ROWS - 1; row >= 0; row--){ // start from the top and go up
        const isFull = board[row].every(function(cell){
            return cell !== 0; // true only if every cell in row is filled
        });
        if (isFull){
            board.splice(row, 1); // removes the row from board
            board.unshift(new Array(COLS).fill(0)); // add a new emty row at the top
            cleared++;
            row++; // shifts every row down
        }
    }
    return cleared
}

// -------- Game loop --------
function update(){
    if (!hasCollision(piece.x, piece.y + 1)){
        piece.y++; // free up space bellow 
    } else{
        lockPiece(); // is blocked, make it part of the board

        const cleared = clearLines();
        if (cleared > 0){
            score += LINE_POINTS[cleared];
            scoreElement.textContent = score; // shows new score
        }
        piece = createPiece(); // send in a new piece from the top
    }
    draw();

    if (hasCollision(piece.x, piece.y)){
        endGame();
    }
}

// -------- Controls --------
function movePiece(dx){ // "dx" stands for "change in x" and is used to move either 1 column right or left
    if (!hasCollision(piece.x + dx, piece.y)){
        piece.x += dx;
        draw(); // call draw here so the move is immediate instead of waiting for the next tick
    }
}

function rotate(shape){ // returns a new shape that is the old one roteted 90 degrees clockwise
    const rows = shape.length;
    const cols = shape[0].length;

    const rotated = []; // cols are now rows tall and rows are cols wide
    for (let c = 0; c < cols; c++){
        rotated.push(new Array(rows).fill(0));
    }
    // Moves every cell from row r and col c to row c and col row-1-r
    for (let r = 0; r < rows; r++){
        for (let c = 0; c < cols; c++){ 
            rotated[c][rows - 1 - r] = shape[r][c];
        }
    }
    return rotated;
}
/*  [0, 1, 0]        [1, 0]
    [1, 1, 1]   -->  [1, 1]
                     [1, 0] */

function rotatePiece(){
    const rotated = rotate(piece.shape);

    const offsets = [0, -1, 1, -2, 2, -3, 3]; // Try to rotate, then nudge if needed
    for (let i = 0; i < offsets.length; i++){
        const newX = piece.x + offsets[i];
        if (!hasCollision(newX, piece.y, rotated)){
            piece.shape = rotated;
            piece.x = newX;
            draw();
            return; // if no spot worked, don't rotate
        }
    }
}

document.addEventListener("keydown", function(event){
    if (gameInterval === null){
        return; // no game running, ignore the keys
    }

    if (event.key === "ArrowLeft"){
        movePiece(-1);
    } else if (event.key === "ArrowRight"){
        movePiece(1);
    } else if (event.key === "ArrowUp"){
        rotatePiece();
    } else if (event.key === "ArrowDown"){
        update(); // same as one tick. Move down or lock if blocked
    } else {
        return; // any other key, do nothing
    }

    event.preventDefault(); // stops the arrow keys from scrolling the page
});


function endGame(){
    clearInterval(gameInterval); // stop the timer
    gameInterval = null;

    ctx.fillStyle = "white";
    ctx.font = "32px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Game over", canvas.width / 2, canvas.height / 2);
}

function startGame(){
    if (gameInterval !== null){
        clearInterval(gameInterval); // dont run multiple timers
    }
    board = createBoard();
    score = 0;
    scoreElement.textContent = score; // resets score on the page
    piece = createPiece();
    draw();
    gameInterval = setInterval(update, 500); // call every 0,5 sec
}

const startButton = document.getElementById("start-button");
startButton.addEventListener("click", function(){
    startGame();
    startButton.blur(); // take keyboard focus of start button
});
drawBoard();

//console.log("game.js is connected!");
/* -------- The board in the memory ---------

[
    [0, 0, 0, 0, 0, ,0, 0, 0, 0, 0]  <--- row 0 (top)
    [0, 0, 0, 0, 0, ,0, 0, 0, 0, 0]  <--- row 1
    ...
    [0, 0, 0, 0, 0, ,0, 0, 0, 0, 0]  <--- row 19 (bottom)
]

*/
