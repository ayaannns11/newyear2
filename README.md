# For Janvi — A New Year Wish from Sudhanshu

Version 1.4.0: credits the wish to Sudhanshu, removes mobile blue tap flashes, and adds a more conservative rendering mode for older phones and laptops.

A cinematic, interactive New Year wish from Sudhanshu to Janvi, built as a lightweight local website. It uses CSS depth, soft blur/fade reveals, a small canvas starfield, floating petals, animated butterflies, drifting hearts, celebratory confetti and layered fireworks. There are **no photos, external image assets, videos, music files, or remote image requests**.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

To check the JavaScript files:

```bash
npm run build
```

## Experience flow

1. A personal opening screen for Janvi, signed by Sudhanshu.
2. A 2026 note with an automatic transition after a short pause (or use the skip button).
3. A short 3–2–1 countdown.
4. The 2027 wish, a heart reaction that releases a little heart drift, and a reply composer.

The reply composer uses the device's native share sheet when available, otherwise it copies the reply to the clipboard. It does not send messages to a server or store replies remotely.

## Performance notes

The ambient canvas adapts its pixel ratio, frame rate and particle counts to smaller screens and lower-power devices; its draw loop is throttled rather than polling at 60fps; it pauses fully when the tab is hidden and debounces mobile viewport resizes. Low-power mode removes expensive blur, shadow, backdrop-filter and continuous decorative animations. It pauses while the page is hidden and honours reduced-motion preferences. The glass panels and background effects also use lighter settings on older phones and laptops. Mobile tap-highlight flashes are disabled while keyboard focus remains visible. The 3D feel is made with CSS perspective rather than a heavyweight 3D renderer so the page remains usable on phones and older laptops.

## Test on a phone over the same Wi-Fi

1. Start the site on your computer with `npm run dev`.
2. On Windows, run `ipconfig` and find the computer's IPv4 Address.
3. Connect the phone to the same Wi-Fi and open `http://YOUR-IP:5173` in its browser.

The site does not need an internet connection once the folder is on your computer.


### Browser tab branding
- Includes a custom S17 monogram favicon (`/favicon.svg`).
- The browser tab title reads `For Janvi — A New Year Wish from Sudhanshu · 2027`; the S17 mark remains the site icon.
- Browser security/UI does not allow a website to hide or replace the address-bar URL; the S17 mark appears as the site icon in the browser tab.
