# 15-Tile Bitmask + Rotation Visualizer

## Purpose

This website is an interactive visualizer for a 15-tile (blob) autotiling system.

It demonstrates how a minimal set of 15 base tiles can generate all edge, corner, line, and solid configurations by:

* Building an 8-bit neighbor mask
* Matching that mask against a base mask list
* Rotating the mask in 90° increments until a match is found
* Rendering the matched tile frame with the corresponding rotation

It also includes:

* A clickable tilemap grid to test configurations
* A spritesheet tile selector
* A pixel-level tile editor with live updates
* A palette system for editing tiles
* A tileset reference table showing base masks and their rotated equivalents

The goal is to make the rotation logic visually understandable and editable in real time.

---

## How the Autotiling Works

Each tile checks its 8 surrounding neighbors:

* Top → 1
* Top-Right → 2
* Right → 4
* Bottom-Right → 8
* Bottom → 16
* Bottom-Left → 32
* Left → 64
* Top-Left → 128

These values form an 8-bit mask representing surrounding connectivity.

Important rule:

Diagonal neighbors are only considered if both adjacent cardinal neighbors exist.
This prevents invalid corner connections.

---

## Base Masks

Instead of creating 256 possible tile variants, this system uses only 15 base masks:

0
1
5
7
17
21
23
29
31
85
87
95
119
127
255

Every possible configuration is rotationally equivalent to one of these 15 masks.

---

## Rotation Logic

If a mask does not match a base mask directly:

1. The mask is rotated 90° clockwise.
2. The rotation is performed using bit shifting:

   * (mask << 2) | (mask >> 6)
   * Then masked to 8 bits.
3. The rotated mask is checked again.
4. This repeats up to 4 times (0°, 90°, 180°, 270°).

When a match is found:

* The frame index is selected.
* The tile is drawn with the corresponding rotation angle.

This allows reusing a single tile image for all four orientations.

---

## Why This Matters

Using 15 tiles instead of 256:

* Reduces artwork requirements
* Keeps spritesheets compact
* Ensures rotational consistency
* Makes tile generation deterministic and efficient

This site exists to:

* Visualize the bitmask logic
* Allow experimentation with tile shapes
* Edit sprites live and see how rotation behaves
* Understand how blob autotiling systems work internally

---

## Who This Is For

* Game developers building procedural tilemaps
* Pixel artists designing autotile sprites
* Anyone learning how blob/bitmask autotiling works
* Developers using ct.js or similar 2D engines

---

## Summary

This project demonstrates that:

A complete autotile system can be built from 15 intelligently chosen base tiles, combined with 90° rotational symmetry and bitmask matching.

The editor allows you to see, modify, and test that system in real time.