// Game logic

console.log("new game.js is running");

// -------- Setup --------
const canvas = document.getElementById("board"); // finds canvas in HTML by id
const ctx = canvas.getContext("2d"); // Gets context(ctx) so we can draw, every draw op goes though here

// "const" declares value that doesn't needs changing. "Let" is the oposite (can be used for score later)
const COLS = 10; // Constants så we dont have to scatter 30 everywhere, name it once. Change number if i want bigger blocks
const ROWS = 20;
const block_size = 30;

// 0 = empty, 1 = first color, 2 = second color, ...
const COLORS = [null, "cyan", "orange", "yellow", "lime"];
// "colors" array for counting the colors

// -------- Board data --------
function createBoard(){
    const board = [];
    for (let row = 0; row < ROWS; row++){ // Creates a row of 10 zeros, 20 times
        board.push(new Array(COLS).fill(0)); // Push each row to the board
    }
    return board;
}

const board = createBoard();

// Temporary test blocks for my sake
board[19][0] = 1; // "row 19, column 0"
board[19][1] = 1; // board[row][col]
board[19][2] = 1;
board[18][1] = 1;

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
    ctx.clearRect(0, 0, canvas.Width, canvas.height); // Whipes the canvas
    for (let row = 0; row < ROWS; row++){ // Nested loop to visit every cell. If cell != 0, draw ablock in the matching color
        for (let col = 0; col < COLS; col++){
            const value = board[row][col];
            if (value !== 0){
                drawBlock(col, row, COLORS[value]);
            }
        }
    }
}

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
