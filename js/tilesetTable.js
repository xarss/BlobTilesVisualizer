export class TilesetTable {

    constructor(containerId, textureImage, cols, rows, baseMasks) {
        this.container = document.getElementById(containerId);
        this.textureImage = textureImage;
        this.cols = cols;
        this.rows = rows;
        this.baseMasks = baseMasks;
    }

    rotateMask(mask) {
        return ((mask << 2) | (mask >> 6)) & 0xFF;
    }

    build() {

        this.container.innerHTML = "";

        const frameWidth = this.textureImage.width / this.cols;
        const frameHeight = this.textureImage.height / this.rows;

        this.baseMasks.forEach((maskValue, index) => {

            const cell = document.createElement("div");
            cell.className = "tilesetCell";

            const canvas = document.createElement("canvas");
            canvas.width = frameWidth;
            canvas.height = frameHeight;

            const ctx = canvas.getContext("2d");
            ctx.imageSmoothingEnabled = false;

            const fx = (index % this.cols) * frameWidth;
            const fy = Math.floor(index / this.cols) * frameHeight;

            ctx.drawImage(
                this.textureImage,
                fx, fy,
                frameWidth, frameHeight,
                0, 0,
                frameWidth, frameHeight
            );

            let r1 = this.rotateMask(maskValue);
            let r2 = this.rotateMask(r1);
            let r3 = this.rotateMask(r2);

            cell.innerHTML = `
                <div>${maskValue}</div>
                <div style="font-size:10px;color:#aaa;">
                    ${r1}<br>
                    ${r2}<br>
                    ${r3}
                </div>
            `;

            cell.prepend(canvas);
            this.container.appendChild(cell);
        });
    }
}
