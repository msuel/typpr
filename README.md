# Typpr

**Good service. Simple math.**

A mobile-first, offline-capable tip calculator for iPhone. Tap **Bill Amount**, type `4234` for $42.34 and tap **Done**. With the default 20% tip and upward dollar rounding, the receipt shows an $8.66 tip, a 20.45% effective tip and a $51.00 total.

Choose **Up** or **Down**, then pick the ending for the final total. For example, at $71.35 before rounding, **Up** disables 25¢ and lets you choose $71.50, $71.75 or $72.00. **Off** keeps the original total. **Clear** and a fresh launch reset the bill to $0.00.

Each available rounding choice previews the final total. With **Down**, the cent endings run from 75¢ to 25¢. Compare the original calculation in **Unrounded** with the payable amounts in **Final**. The Tip % pills show the target above Unrounded and the actual percentage above Final. Use the bold tip and total on the right for your receipt. Turning rounding off or choosing 0% shows a single column.

## Settings

Tap the gear to choose your default **Tip Percentage**, **Round Total** and **Round To**. Pick Light, Dark or System for appearance. Use **Save Settings** to apply changes or the × to cancel. **Reset to Defaults** followed by **Save Settings** restores 20%, Up, $1, Light and automatic remembering.

**Remember Last Settings** starts on. Typpr keeps your chosen ending even if a bill requires a temporary fallback. Turn this switch off for one-time adjustments. **Clear** and a fresh launch will then restore your saved defaults. Preferences use local browser storage when available. Bill amounts and receipts are never saved.

<img src="docs/keypad.png" alt="Entering the bill with the live receipt above the keypad" width="260"> <img src="docs/receipt.png" alt="Adjusting the tip and rounding the total" width="260"> <img src="docs/settings.png" alt="Settings and calculator defaults" width="260">

## Publish and install

1. Push the local `main` branch to a GitHub repository named `typpr`.
2. Under **Settings → Pages**, select **Deploy from a branch**, then **main** and **/ (root)**. Save.
3. Open the published HTTPS URL in iPhone Safari, typically `https://<username>.github.io/typpr/`.
4. Use **Share → Add to Home Screen**, enable **Open as Web App** if shown, then tap **Add**.
5. Launch Typpr from the Home Screen while online once. After the files have cached, close the app and reopen in airplane mode to confirm offline use.

## Local development

The app uses static HTML, CSS and JavaScript with no build step or runtime dependencies. Double-click `index.html` to use the calculator directly. Keep the scripts, styles and icons in their original locations.

To test the service worker and offline cache, start a local server. From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/`.

Run `node tests/calculator.test.mjs` with Node.js 22.12+ to check the calculations. See [the specification](docs/spec.md) for the interaction design and manual release checks.

When changing cached files, increment the cache version in `sw.js` and update the asset list as needed. Close all open Typpr windows after the new worker installs to use the updated version.
