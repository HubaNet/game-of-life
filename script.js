 const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        const randomBtn = document.getElementById('randomBtn');
        const clearBtn = document.getElementById('clearBtn');
        const speedRange = document.getElementById('speedRange');

        // Configuration
        const cellSize = 10;
        const cols = 100;
        const rows = 60;
        
        canvas.width = cols * cellSize;
        canvas.height = rows * cellSize;

        let grid = createGrid();
        let animationId = null;
        let isRunning = false;
        let speed = 100; // ms between frames
        let lastFrameTime = 0;
        let isDrawing = false;

        // Initialize
        randomizeGrid();
        drawGrid();

        // Event Listeners
        startBtn.addEventListener('click', startGame);
        stopBtn.addEventListener('click', stopGame);
        randomBtn.addEventListener('click', () => {
            randomizeGrid();
            drawGrid();
        });
        clearBtn.addEventListener('click', () => {
            stopGame();
            clearGrid();
            drawGrid();
        });
        
        speedRange.addEventListener('input', (e) => {
            // Invert logic: higher slider value = lower speed (faster)
            speed = 510 - e.target.value; 
        });

        // Mouse interaction to draw cells
        canvas.addEventListener('mousedown', (e) => {
            isDrawing = true;
            toggleCell(e);
        });
        canvas.addEventListener('mousemove', (e) => {
            if (isDrawing) toggleCell(e);
        });
        window.addEventListener('mouseup', () => isDrawing = false);

        function createGrid() {
            return new Array(cols).fill(null).map(() => new Array(rows).fill(0));
        }

        function clearGrid() {
            grid = createGrid();
        }

        function randomizeGrid() {
            for (let col = 0; col < cols; col++) {
                for (let row = 0; row < rows; row++) {
                    grid[col] [row] = Math.random() > 0.8 ? 1 : 0;
                }
            }
        }

        function toggleCell(e) {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const col = Math.floor(x / cellSize);
            const row = Math.floor(y / cellSize);

            if (col >= 0 && col < cols && row >= 0 && row < rows) {
                grid[col] [row] = grid[col] [row] ? 0 : 1;
                drawGrid();
            }
        }

        function drawGrid() {
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--dead-color');
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--cell-color');
            
            for (let col = 0; col < cols; col++) {
                for (let row = 0; row < rows; row++) {
                    if (grid[col] [row] === 1) {
                        ctx.fillRect(
                            col * cellSize, 
                            row * cellSize, 
                            cellSize - 1, 
                            cellSize - 1
                        );
                    }
                }
            }
        }

        function updateGrid() {
            let nextGrid = createGrid();

            for (let col = 0; col < cols; col++) {
                for (let row = 0; row < rows; row++) {
                    let cell = grid[col] [row];
                    let numNeighbors = countNeighbors(grid, col, row);

                    if (cell === 1 && (numNeighbors < 2 || numNeighbors > 3)) {
                        nextGrid[col] [row] = 0;
                    } else if (cell === 0 && numNeighbors === 3) {
                        nextGrid[col] [row] = 1;
                    } else {
                        nextGrid[col] [row] = cell;
                    }
                }
            }

            grid = nextGrid;
            drawGrid();
        }

        function countNeighbors(grid, x, y) {
            let sum = 0;
            for (let i = -1; i < 2; i++) {
                for (let j = -1; j < 2; j++) {
                    if (i === 0 && j === 0) continue;
                    
                    let col = (x + i + cols) % cols;
                    let row = (y + j + rows) % rows;
                    
                    sum += grid[col] [row];
                }
            }
            return sum;
        }

        function gameLoop(timestamp) {
            if (!isRunning) return;

            if (timestamp - lastFrameTime > speed) {
                updateGrid();
                lastFrameTime = timestamp;
            }

            animationId = requestAnimationFrame(gameLoop);
        }

        function startGame() {
            if (!isRunning) {
                isRunning = true;
                startBtn.style.display = 'none';
                stopBtn.style.display = 'inline-block';
                gameLoop(0);
            }
        }

        function stopGame() {
            isRunning = false;
            cancelAnimationFrame(animationId);
            startBtn.style.display = 'inline-block';
            stopBtn.style.display = 'none';
        }