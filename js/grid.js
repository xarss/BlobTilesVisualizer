export class Grid {

    constructor(size, canvas, renderer) {
        this.size = size;
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");

        this.ctx.imageSmoothingEnabled = false;

        this.cellSize = canvas.width / size;
        this.renderer = renderer;

        this.cells = Array.from({ length: size }, () =>
            Array(size).fill(0)
        );

        this.showGrid = true;

        this.canvas.addEventListener("click", this.handleClick.bind(this));
    }

    handleClick(e) {

        const rect = this.canvas.getBoundingClientRect();

        const x = Math.floor((e.clientX - rect.left) / this.cellSize);
        const y = Math.floor((e.clientY - rect.top) / this.cellSize);

        this.cells[x][y] = this.cells[x][y] ? 0 : 1;

        this.redraw();
    }

    drawGridLines() {

        this.ctx.strokeStyle = "#555";
        this.ctx.lineWidth = 1;

        for (let i = 0; i <= this.size; i++) {

            this.ctx.beginPath();
            this.ctx.moveTo(i * this.cellSize, 0);
            this.ctx.lineTo(i * this.cellSize, this.canvas.height);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.cellSize);
            this.ctx.lineTo(this.canvas.width, i * this.cellSize);
            this.ctx.stroke();
        }
    }

    redraw() {

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.renderer) {
            this.renderer.draw(this.ctx, this.cells, this.cellSize);
        }

        if (this.showGrid) {
            this.drawGridLines();
        }
    }
}
