export class SpriteEditor {

    constructor({
        selectorCanvasId,
        zoomCanvasId,
        paletteId,
        textureImage,
        cols,
        rows,
        onTextureUpdate
    }) {

        this.isDrawing = false;
        this.tempCanvas = document.createElement("canvas");
        this.tempCtx = this.tempCanvas.getContext("2d");
        this.tempCtx.imageSmoothingEnabled = false;


        this.selectorCanvas = document.getElementById(selectorCanvasId);
        this.selectorCtx = this.selectorCanvas.getContext("2d");
        this.selectorCtx.imageSmoothingEnabled = false;

        this.zoomCanvas = document.getElementById(zoomCanvasId);
        this.zoomCtx = this.zoomCanvas.getContext("2d");
        this.zoomCtx.imageSmoothingEnabled = false;

        this.paletteCanvas = document.getElementById(paletteId);
        this.paletteCtx = this.paletteCanvas.getContext("2d");
        this.paletteCtx.imageSmoothingEnabled = false;

        this.currentColorPreview = document.getElementById("currentColorPreview");

        this.textureImage = textureImage;
        this.cols = cols;
        this.rows = rows;

        this.selectedTile = 0;
        this.selectedColor = null;
        this.eraserMode = false;

        this.onTextureUpdate = onTextureUpdate;

        this.selectorCanvas.addEventListener("click", this.selectTile.bind(this));
        this.zoomCanvas.addEventListener("mousedown", this.startDrawing.bind(this));
        this.zoomCanvas.addEventListener("mousemove", this.drawPixel.bind(this));
        window.addEventListener("mouseup", this.stopDrawing.bind(this));

        this.paletteCanvas.addEventListener("click", this.selectColor.bind(this));
    }

    startDrawing(e) {

        if (!this.selectedColor && !this.eraserMode) return;

        this.isDrawing = true;

        // Prepare temp canvas once
        this.tempCanvas.width = this.textureImage.width;
        this.tempCanvas.height = this.textureImage.height;

        this.tempCtx.clearRect(0, 0, this.tempCanvas.width, this.tempCanvas.height);
        this.tempCtx.drawImage(this.textureImage, 0, 0);

        this.drawPixel(e);
    }

    drawPixel(e) {

        if (!this.isDrawing) return;

        const rect = this.zoomCanvas.getBoundingClientRect();
        const { width, height } = this.getTileSize();

        const zoomX = this.zoomCanvas.width / width;
        const zoomY = this.zoomCanvas.height / height;

        const pixelX = Math.floor((e.clientX - rect.left) / zoomX);
        const pixelY = Math.floor((e.clientY - rect.top) / zoomY);

        if (pixelX < 0 || pixelY < 0 ||
            pixelX >= width || pixelY >= height) return;

        const tileX = (this.selectedTile % this.cols) * width;
        const tileY = Math.floor(this.selectedTile / this.cols) * height;

        if (this.eraserMode) {
            this.tempCtx.clearRect(tileX + pixelX, tileY + pixelY, 1, 1);
        } else {
            this.tempCtx.fillStyle =
                `rgba(${this.selectedColor[0]},${this.selectedColor[1]},${this.selectedColor[2]},${this.selectedColor[3] / 255})`;
            this.tempCtx.fillRect(tileX + pixelX, tileY + pixelY, 1, 1);
        }

        // Live preview while dragging
        this.zoomCtx.clearRect(0, 0, this.zoomCanvas.width, this.zoomCanvas.height);
        this.zoomCtx.drawImage(
            this.tempCanvas,
            tileX, tileY,
            width, height,
            0, 0,
            this.zoomCanvas.width,
            this.zoomCanvas.height
        );

        this.drawPixelGrid(width, height);
    }

    stopDrawing() {

        if (!this.isDrawing) return;

        this.isDrawing = false;

        // Commit texture once
        this.textureImage.src = this.tempCanvas.toDataURL();

        this.textureImage.onload = () => {
            this.drawSelector();
            this.drawZoom();
            this.onTextureUpdate();
        };
    }

    selectTile(e) {

        const rect = this.selectorCanvas.getBoundingClientRect();

        const scaleX = this.selectorCanvas.width / rect.width;
        const scaleY = this.selectorCanvas.height / rect.height;

        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        const tileWidth = this.selectorCanvas.width / this.cols;
        const tileHeight = this.selectorCanvas.height / this.rows;

        const tileX = Math.floor(x / tileWidth);
        const tileY = Math.floor(y / tileHeight);

        this.selectedTile = tileY * this.cols + tileX;

        this.drawSelector();
        this.drawZoom();
    }


    getTileSize() {
        return {
            width: this.textureImage.width / this.cols,
            height: this.textureImage.height / this.rows
        };
    }

    init() {
        this.drawSelector();
        this.drawZoom();
    }


    drawZoom() {

        const { width, height } = this.getTileSize();

        const tileX = (this.selectedTile % this.cols) * width;
        const tileY = Math.floor(this.selectedTile / this.cols) * height;

        this.zoomCtx.clearRect(0, 0, this.zoomCanvas.width, this.zoomCanvas.height);

        // Draw scaled tile
        this.zoomCtx.drawImage(
            this.textureImage,
            tileX, tileY,
            width, height,
            0, 0,
            this.zoomCanvas.width,
            this.zoomCanvas.height
        );

        this.drawPixelGrid(width, height);
    }

    drawSelector() {

        this.selectorCtx.clearRect(
            0, 0,
            this.selectorCanvas.width,
            this.selectorCanvas.height
        );

        this.selectorCtx.drawImage(
            this.textureImage,
            0, 0,
            this.textureImage.width,
            this.textureImage.height,
            0, 0,
            this.selectorCanvas.width,
            this.selectorCanvas.height
        );

        const tileWidth = this.selectorCanvas.width / this.cols;
        const tileHeight = this.selectorCanvas.height / this.rows;

        const fx = (this.selectedTile % this.cols) * tileWidth;
        const fy = Math.floor(this.selectedTile / this.cols) * tileHeight;

        this.selectorCtx.strokeStyle = "white";
        this.selectorCtx.lineWidth = 2;
        this.selectorCtx.strokeRect(fx, fy, tileWidth, tileHeight);
    }


    drawPixelGrid(pixelWidth, pixelHeight) {

        const zoomX = this.zoomCanvas.width / pixelWidth;
        const zoomY = this.zoomCanvas.height / pixelHeight;

        this.zoomCtx.strokeStyle = "rgba(0,0,0,0.4)";
        this.zoomCtx.lineWidth = 1;

        for (let x = 0; x <= pixelWidth; x++) {
            this.zoomCtx.beginPath();
            this.zoomCtx.moveTo(x * zoomX, 0);
            this.zoomCtx.lineTo(x * zoomX, this.zoomCanvas.height);
            this.zoomCtx.stroke();
        }

        for (let y = 0; y <= pixelHeight; y++) {
            this.zoomCtx.beginPath();
            this.zoomCtx.moveTo(0, y * zoomY);
            this.zoomCtx.lineTo(this.zoomCanvas.width, y * zoomY);
            this.zoomCtx.stroke();
        }
    }

    paint(e) {

        if (!this.selectedColor && !this.eraserMode) return;

        const rect = this.zoomCanvas.getBoundingClientRect();

        const { width, height } = this.getTileSize();

        const zoomX = this.zoomCanvas.width / width;
        const zoomY = this.zoomCanvas.height / height;

        const pixelX = Math.floor((e.clientX - rect.left) / zoomX);
        const pixelY = Math.floor((e.clientY - rect.top) / zoomY);

        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = this.textureImage.width;
        tempCanvas.height = this.textureImage.height;
        const tempCtx = tempCanvas.getContext("2d");
        tempCtx.imageSmoothingEnabled = false;

        tempCtx.drawImage(this.textureImage, 0, 0);

        const tileX = (this.selectedTile % this.cols) * width;
        const tileY = Math.floor(this.selectedTile / this.cols) * height;

        if (this.eraserMode) {
            tempCtx.clearRect(tileX + pixelX, tileY + pixelY, 1, 1);
        } else {
            tempCtx.fillStyle = `rgba(${this.selectedColor[0]},${this.selectedColor[1]},${this.selectedColor[2]},${this.selectedColor[3] / 255})`;
            tempCtx.fillRect(tileX + pixelX, tileY + pixelY, 1, 1);
        }

        this.textureImage.src = tempCanvas.toDataURL();

        this.textureImage.onload = () => {
            this.drawSelector();
            this.drawZoom();
            this.onTextureUpdate();
        };

    }

    selectColor(e) {

        const rect = this.paletteCanvas.getBoundingClientRect();

        const scaleX = this.paletteCanvas.width / rect.width;
        const scaleY = this.paletteCanvas.height / rect.height;

        const x = Math.floor((e.clientX - rect.left) * scaleX);
        const y = Math.floor((e.clientY - rect.top) * scaleY);

        const pixel = this.paletteCtx.getImageData(x, y, 1, 1).data;

        this.selectedColor = pixel;
        this.eraserMode = false;

        this.currentColorPreview.style.background =
            `rgba(${pixel[0]},${pixel[1]},${pixel[2]},${pixel[3] / 255})`;
    }

    loadPalette(image) {
        this.paletteCanvas.width = image.width;
        this.paletteCanvas.height = image.height;
        this.paletteCtx.drawImage(image, 0, 0);
    }

    enableEraser() {
        this.eraserMode = true;
        this.currentColorPreview.style.background = "transparent";
    }
}
