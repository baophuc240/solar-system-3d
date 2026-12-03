# 3D Solar System

A simple, interactive 3D solar system built with Three.js. The project renders the Sun and eight planets inside a skybox, with orbit rings and basic rotation/revolution animations. It's intended as a small demo / learning project to explore WebGL, Three.js, textures and simple orbital motion.

## Live demo
No hosted demo included. Run locally (instructions below) to view the scene.

## Features
- 3D models for Sun and planets using SphereGeometry and texture maps
- Skybox background for space
- Orbit rings for visualizing orbital paths
- Planet rotation and revolution around the Sun
- Orbit controls to pan/zoom/rotate the camera (OrbitControls)

## Tech stack
- HTML, CSS, JavaScript (ES Modules)
- Three.js (loaded from CDN via skypack)
- Uses browser module imports so a local HTTP server is required to avoid CORS errors

## Prerequisites
- A modern browser with WebGL support (Chrome, Firefox, Edge, Safari)
- A simple HTTP server to serve files (examples below)

## Getting started

1. Clone the repository (or copy the project files)
   ```
   git clone <repo-url>
   cd <repo-directory>
   ```

2. Start a local static server from the project root so ES module imports and textures load correctly.

   Using Node (serve):
   ```
   npm install -g serve
   serve -s . -l 8000
   ```

   Or use any static server of your choice.

3. Open the project in your browser:
   ```
   http://localhost:8000/
   ```

   Open the browser devtools (Console) if you see a blank screen — the console will show missing file or CORS errors.

## File structure
(This reflects the code you provided — adjust paths if your repo differs)

- index.html
- style.css
- js/
  - main.js
- img/
  - skybox/
    - space_ft.png
    - space_bk.png
    - space_up.png
    - space_dn.png
    - space_rt.png
    - space_lf.png
  - sun_hd.jpg
  - mercury_hd.jpg
  - venus_hd.jpg
  - earth_hd.jpg
  - mars_hd.jpg
  - jupiter_hd.jpg
  - saturn_hd.jpg
  - uranus_hd.jpg
  - neptune_hd.jpg

Notes:
- main.js imports textures using relative paths like `../img/earth_hd.jpg` — these paths are relative to the `js/` file, so keep the `img/` directory at the expected location.

## Customize the scene
- Planet sizes, orbit radii and speeds are defined near the top of `js/main.js`:

  Example variables you can edit:
  ```js
  let mercury_orbit_radius = 50
  let venus_orbit_radius = 60
  ...
  let earth_revolution_speed = 1
  let mars_revolution_speed = 0.8
  ...
  ```

- To change rotation speed, adjust `rotationSpeed` inside `animate()`.

- To swap textures, replace files in `img/` or update the paths passed into `loadPlanetTexture()`.

- To change skybox images, update files in `img/skybox/` and the `skyboxImagepaths` array in `createMaterialArray()`.

## Troubleshooting
- Blank page / module import error:
  - Ensure you served the files over HTTP — opening `index.html` directly with the `file://` protocol will break ES module imports and texture loading.
- Textures not loading:
  - Check the console for 404s and confirm your `img/` path is correct (relative to `js/main.js`).
- Performance issues:
  - Lower sphere geometry segments (reduce widthSegments / heightSegments in SphereGeometry).
  - Reduce renderer size or disable antialiasing.

## Possible improvements
- Add planet labels (TextGeometry or HTML overlays)
- Add Saturn's ring texture and tilt
- Implement realistic scaled distances / sizes (with logarithmic scaling)
- Add UI to play/pause or change simulation speed
- Optimize performance (LOD, fewer segments, texture compression)
- Add mobile-specific controls and UI

## Credits
- Three.js — https://threejs.org/ (used via skypack CDN in the project)
- Texture and skybox images — replace or attribute original texture sources you used. If you used public domain or Creative Commons textures, include attribution here with links.

## Contributing
Contributions welcome. Suggested workflow:
1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes and push
4. Open a PR with a description of changes

Please open issues for bugs or enhancement requests.

## License
This project is provided under the MIT License. See LICENSE file for details (or add an appropriate license to your repo).
