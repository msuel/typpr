<h1 align="center"><img src="docs/wordmark.svg" alt="Typpr" width="190"></h1>

<p align="center"><strong>Good service. Simple math.</strong></p>

Typpr is a tip calculator for iPhone. Enter a bill, preview a few ways to round the total, and see exactly what to write on the receipt.

<p align="center"><strong><a href="https://msuel.github.io/typpr/">Open Typpr</a></strong></p>

<p align="center">
  <img src="docs/keypad.png" width="30%" alt="Entering $45.87 with the receipt visible above the keypad">
  <img src="docs/receipt.png" width="30%" alt="Rounding up to $55.25 gives a $9.38 tip">
  <img src="docs/settings.png" width="30%" alt="Choosing appearance and calculator defaults in Settings">
</p>

## Try it

1. Tap **Bill Amount** and enter `4587` for $45.87. Typpr places the decimal point for you. Tap **Done**.
2. Leave **Tip Percentage** at 20%. Choose **Up** and **25¢** to match the screenshots.
3. Read the bold **Final** column. Write **$9.38** on the tip line and **$55.25** on the total line.

The **Unrounded** column shows where you started. A 20% tip comes to $9.17, bringing the total to $55.04. Rounding adds 21¢ to the tip, so the actual tip is 20.45%. That adjustment is already included in the final amount.

## Install on iPhone

1. Open [Typpr](https://msuel.github.io/typpr/) in Safari.
2. Tap **Share** and choose **Add to Home Screen**. If needed, open the **More** menu to find Share.
3. Turn on **Open as Web App** if shown, then tap **Add**.
4. Open Typpr from the Home Screen while online once. Once the app files are cached, you can use it offline.

## How rounding works

Typpr starts at **20%**, rounding **Up** to **$1**. The original bill stays the same. Rounding changes the tip.

| Round To | What it does |
| --- | --- |
| Off | Keeps the total calculated to the cent. |
| 25¢, 50¢, 75¢ | Sets the cents of the total within the same dollar. |
| $1 | Rounds to a whole dollar. An exact dollar stays unchanged. |

Each available button previews the amount you would pay. At $71.35, **Up** offers $71.50, $71.75 or $72.00. **Down** offers $71.25 or $71.00. Typpr dims choices that would go the wrong way and never reduces the total below the bill.

## Make it yours

Tap the **gear** to choose your default tip, rounding direction and ending. Choose **Light**, **Dark** or **System** for appearance. Tap **Save Settings** to apply your changes.

- **Remember Last Settings** is on by default. Typpr remembers your choices, even when a particular bill temporarily needs a different ending.
- For one-time adjustments, turn **Remember Last Settings** off. **Clear** or a fresh launch brings back your saved defaults.
- **Reset to Defaults** followed by **Save Settings** restores the original settings.

## Privacy

Typpr calculates on your device. It never sends or saves bill amounts or receipts. Preferences stay in local browser storage when available. Typpr has no accounts, ads or analytics. GitHub Pages hosts the app files.

## Development

Typpr uses HTML, CSS and JavaScript with no build step or third-party runtime dependencies. Open `index.html` directly to try the calculator, or run a local server from the repository root to test offline support.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/) and let the service worker finish installing before testing offline.

Run the calculation tests with Node.js 22.12 or newer.

```sh
node tests/calculator.test.mjs
```

See the [product specification](docs/spec.md) for calculation rules, accessibility goals and release checks.

## Deployment

GitHub Pages publishes the root of `main`. To host a copy, go to **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**, then save.

When changing cached app files, increment the cache version in `sw.js` and update its asset list as needed. After the new service worker installs, close all open Typpr windows and relaunch to use the update.
