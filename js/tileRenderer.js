// tileRenderer.js

export class TileRenderer {

    constructor(textureImage, cols, rows) {
        this.textureImage = textureImage;
        this.cols = cols;
        this.rows = rows;

        this.baseMasks = [
            0, 1, 5, 7, 17,
            21, 23, 29, 31,
            85, 87, 95,
            119, 127, 255
        ];
    }

    isSolid(grid, x, y) {
        if (
            x < 0 || y < 0 ||
            x >= grid.length ||
            y >= grid[0].length
        ) return true;

        return grid[x][y] === 1;
    }

    getFrame(grid, x, y) {

        const top = this.isSolid(grid, x, y - 1);
        const right = this.isSolid(grid, x + 1, y);
        const bottom = this.isSolid(grid, x, y + 1);
        const left = this.isSolid(grid, x - 1, y);

        const topRight = top && right && this.isSolid(grid, x + 1, y - 1);
        const bottomRight = bottom && right && this.isSolid(grid, x + 1, y + 1);
        const bottomLeft = bottom && left && this.isSolid(grid, x - 1, y + 1);
        const topLeft = top && left && this.isSolid(grid, x - 1, y - 1);

        let mask =
            (top ? 1 : 0) +
            (topRight ? 2 : 0) +
            (right ? 4 : 0) +
            (bottomRight ? 8 : 0) +
            (bottom ? 16 : 0) +
            (bottomLeft ? 32 : 0) +
            (left ? 64 : 0) +
            (topLeft ? 128 : 0);

        for (let rotation = 0; rotation < 4; rotation++) {

            const frame = this.baseMasks.indexOf(mask);

            if (frame !== -1) {
                return {
                    frame,
                    angle: (360 - rotation * 90) % 360
                };
            }

            mask = ((mask << 2) | (mask >> 6)) & 0xFF;
        }

        return { frame: 0, angle: 0 };
    }

    draw(ctx, grid, cellSize) {

        const frameWidth = this.textureImage.width / this.cols;
        const frameHeight = this.textureImage.height / this.rows;

        for (let x = 0; x < grid.length; x++) {
            for (let y = 0; y < grid[0].length; y++) {

                if (grid[x][y] !== 1) continue;

                const { frame, angle } = this.getFrame(grid, x, y);

                const fx = (frame % this.cols) * frameWidth;
                const fy = Math.floor(frame / this.cols) * frameHeight;

                ctx.save();

                ctx.translate(
                    x * cellSize + cellSize / 2,
                    y * cellSize + cellSize / 2
                );

                ctx.rotate(angle * Math.PI / 180);

                ctx.drawImage(
                    this.textureImage,
                    fx, fy,
                    frameWidth, frameHeight,
                    -cellSize / 2,
                    -cellSize / 2,
                    cellSize,
                    cellSize
                );

                ctx.restore();
            }
        }
    }
}
