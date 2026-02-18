import { TileRenderer } from './tileRenderer.js';
import { Grid } from './grid.js';
import { TilesetTable } from './tilesetTable.js';
import { SpriteEditor } from './spriteEditor.js';

const canvas = document.getElementById("gridCanvas");
const clearButton = document.getElementById("clearGrid");
const uploadTextureInput = document.getElementById("uploadTexture");
const textureImage = new Image();
textureImage.src = "guide-texture.png";

const baseMasks = [
    0, 1, 5, 7, 17,
    21, 23, 29, 31,
    85, 87, 95,
    119, 127, 255
];

let grid;
let renderer;
let table;
let editor;

const paletteImage = new Image();
paletteImage.src = "colors.png";

paletteImage.onload = () => {
    editor.loadPalette(paletteImage);
};

clearButton.addEventListener("click", () => {

    grid.cells = Array.from({ length: grid.size }, () =>
        Array(grid.size).fill(0)
    );

    grid.redraw();
});


document.getElementById("uploadPalette").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
        paletteImage.src = ev.target.result;
    };
    reader.readAsDataURL(file);
});

document.getElementById("eraserBtn").addEventListener("click", () => {
    editor.enableEraser();
});

uploadTextureInput.addEventListener("change", (e) => {

    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (ev) => {

        textureImage.onload = () => {

            // Rebuild renderer
            renderer = new TileRenderer(textureImage, 5, 3);

            // Rebind renderer to grid
            grid.renderer = renderer;

            // Refresh editor
            editor.textureImage = textureImage;
            editor.init();

            // Rebuild tileset table
            table.textureImage = textureImage;
            table.build();

            // Redraw grid
            grid.redraw();
        };

        textureImage.src = ev.target.result;
    };

    reader.readAsDataURL(file);
});


textureImage.onload = () => {

    renderer = new TileRenderer(textureImage, 5, 3);

    grid = new Grid(10, canvas, renderer);

    table = new TilesetTable(
        "tilesetTable",
        textureImage,
        5,
        3,
        baseMasks
    );

    editor = new SpriteEditor({
        selectorCanvasId: "tileSelectorCanvas",
        zoomCanvasId: "tileZoomCanvas",
        paletteId: "paletteCanvas",
        textureImage,
        cols: 5,
        rows: 3,
        onTextureUpdate: () => {
            grid.redraw();
            table.build();
        }
    });



    editor.init();
    table.build();
    grid.redraw();
};