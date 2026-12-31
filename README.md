# Kolam Factory

A phone-first kolam flip book. Thousands of pulli kolams, from a small 3×3 to a big 1 to 15 to 1, plus festival kolams, all drawn by the app itself, line by line.

Open it at **https://bkar81.github.io/KolamFactory/** and use "Add to Home screen" / "Install app" to keep it like an app. It works offline after the first open.

## What is inside

- **4,103 kolams**: 4,025 pulli sikku kolams, 3 classic kolams and 75 festival / free-hand kolams (pongal pot, sun, lamps, lotus, flowers, rangoli rings, izhai vines, stars).
- **Dot layouts**: straight dots (3×3, 5×5, 4×3, 1-3-5-3-1, 2-4-2, 1 to 15 to 1, corner-cut squares …) and triangle / hexagon dots. Kambi kolams and in-between (idukku) dots are not in 1.1.0.
- **Quick search** by dot pattern with a dropdown, plus filters: kind, level (Easy / Medium / Complex, worked out from dots and lines), Done / Yet to try / Tried / Favourites, tags, collections and sort order.
- **Flip book**: swipe pages, pinch or double-tap to zoom, arrow keys on a PC, full screen.
- **Slow drawing animation** with speed control, and a **step by step** mode with next / back.
- **Her log**: mark Done, add the dates she tried it with notes, and add photos of her own version.
- **Share** one picture with the original and her version side by side.
- **Tags** (Pongal, Margazhi, New Year, Diwali, Competition and her own) and **collections**.
- **Practice**: trace the kolam over the dots with a finger, then lay the original on top.
- **Colour fill**: tap spaces to fill them with colour and save it as her version.
- **Make your own**: tap the gap between two dots to change how the line goes, mirror taps, surprise designs, save.
- **Add kolam from photo**, **dot sheets** to print, **print a kolam**.
- **Margazhi 30-day challenge** with a calendar, and **badges**.
- **Backgrounds**: clear, navy, black, maroon, green, wood floor, red floor, stone floor, paper. Line styles smooth, rice flour and glow; line and dot colours, line thickness.
- **Tamil and English** labels, dark and light themes.
- **Backup and restore**: one `.json` file with her log, tags, collections, her kolams and photos, and the original kolam pictures. Import merges it on another phone or PC.

Everything stays on the device (IndexedDB). No account, no server, no tracking.

## Adding new kolams without rebuilding the app

The kolams are data, not part of the app. The app reads `data/index.json` every time it opens and loads every pack listed there.

1. Add a pack file in `data/packs/`, for example `data/packs/pongal-2027.json`:

   ```json
   { "pack": "pongal-2027", "name": "Pongal 2027", "kolams": [
     { "i": "p27-001", "L": "1-3-5-7-5-3-1", "s": "<state string>", "k": "s", "d": 25, "n": 1, "v": 2, "t": ["Pongal"] }
   ] }
   ```

   - `i`: a unique id that never changes (her log is stored against it).
   - Pulli kolams: `L` dot layout code, `s` line states, `k` `s` (sikku) or `b` (kambi), `d` dots, `n` lines, `v` level 1-3, `t` tags.
   - Free-hand kolams: `k` `f`, `en` / `ta` names, `vb` view box, `p` list of `{ "d": "<svg path>", "c": "L" or colour, "f": fill colour }`.

2. Add a line for it in `data/index.json` → `packs`, and raise its `v` number whenever the file changes.

That's all. Phones pick the new pack up the next time the app opens and show "new kolams added".

To make more pulli kolams with the generator, edit the layout list in `tools/generate.js` and run `node tools/classic.js`, `node tools/free.js` and then `node tools/generate.js` (classic and festival packs are listed in the index by the generator). Ids come from the design itself, so running it again keeps every existing id.

Layout codes: `5x5`, `6x4` (rectangles), `1-3-5-3-1` (straight rows, steps of 2), `1-2-3-2-1` (in-between rows, steps of 1), `H4` (hexagon of side 4), `T5` (triangle of side 5), `t:3-4-5-4-3` (triangle-dot rows).

## Files

- `index.html` – the whole app (HTML, CSS and JavaScript in one file, with the kolam drawing engine between `ENGINE-START` and `ENGINE-END`).
- `sw.js`, `manifest.webmanifest`, `icons/` – offline and install.
- `data/` – kolam packs.
- `tools/` – pack generators (Node.js, no packages needed).
- `RELEASE-NOTES.md` – what is new in each version.

## Author

BYK · All Rights Reserved. For permission to use or share this app or its designs, write to bkar.dev@gmail.com.
