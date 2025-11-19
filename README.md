# Spranc Labs Landing Page

A minimalist landing page featuring 3D isometric dithered blocks that fall and form a building structure.

## Features

- Minimalist black & white design
- 3D isometric blocks with retro dither shader effect
- Falling block animation that transforms into organized building structure
- Interactive "Build with us" button to trigger transformation
- Built with React, Vite, and Three.js

## Tech Stack

- **React** - UI framework
- **Vite** - Build tool and dev server
- **Three.js** - 3D graphics library
- **React Three Fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for React Three Fiber

## Getting Started

### Install dependencies

```bash
npm install
```

### Run development server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## Project Structure

```
src/
├── App.jsx              # Main application component
├── App.css              # Application styles
├── main.jsx             # React entry point
├── index.css            # Global styles
└── components/
    ├── DitherBlocks.jsx # 3D canvas and block animations
    └── DitherMaterial.jsx # Custom dither shader material
```

## Customization

### Adjust number of blocks

Edit `numBlocks` in `src/components/DitherBlocks.jsx`:

```javascript
const numBlocks = 50 // Change this value
```

### Modify building structure

Edit the building structure parameters in `src/components/DitherBlocks.jsx`:

```javascript
const floors = 6
const blocksPerFloor = 8
```

### Change colors

Update the color scheme in `src/App.css` and the shader material color in `src/components/DitherBlocks.jsx`.
