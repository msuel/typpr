# Typpr product specification

**Version 1.1** · [Open Typpr](https://msuel.github.io/typpr/) · [Installation and development](../README.md)

Typpr (pronounced “Tipper”) helps someone fill out a restaurant receipt in US dollars. It shows how rounding changes the tip and gives the two amounts to write on the check.

## Using the calculator

Typpr opens with a $0.00 bill. The initial settings are **20%**, **Up**, **$1** and **Light**. Every edit updates the receipt immediately.

| Control | Behavior |
| --- | --- |
| Bill Amount | Opens the built-in keypad. The last two digits represent cents. |
| Tip Percentage | Minus and plus change the rate by one percentage point from 0% through 100%. Each button disables at its limit. |
| Round Total | Up and Down select the direction for the final total. |
| Round To | Each available ending previews the resulting total. Off uses the original calculation. |
| Clear | Resets the bill and receipt. The Remember Last Settings switch determines which preferences carry over. |

### Entering a bill

Typing `4587` displays $0.04 → $0.45 → $4.58 → $45.87. A whole-dollar bill needs the cents too. For $25.00, tap **2**, **5**, **00**.

- Digits append on the right. Backspace removes one digit at a time and stops at zero.
- Redundant leading zeros have no effect. The maximum bill is $99,999.99.
- Physical keyboards and digit-only paste are supported. Invalid paste or an amount above the limit leaves the previous bill intact and shows an inline message.
- During entry the keypad takes the place of the tip controls. The receipt stays visible, and the bill field summarizes the active settings. **Done** returns to the tip controls.
- On a physical keyboard, Enter toggles the keypad when the bill field has focus. Escape dismisses the keypad.

### Reading the receipt

For a $45.87 bill with a 20% target, **Up** and **25¢** give the following result.

| | Unrounded | Final |
| --- | ---: | ---: |
| Tip % | 20.00% | **20.45%** |
| Bill | $45.87 | **$45.87** |
| Tip | $9.17 | **$9.38** |
| Total | $55.04 | **$55.25** |

The three Tip % pills sit above the headings to keep percentages separate from dollar amounts. The left amount column shows the base calculation. The right column emphasizes the payable tip and total. Bill and Tip use the same font size in Final. Total has the largest figures.

With rounding Off or a 0% target, the receipt shows a single column and the actual percentage. For an empty bill, all amounts are $0.00 and the actual rate is an em dash.

[Keypad](keypad.png) · [Receipt](receipt.png) · [Settings](settings.png) · [Desktop layout](desktop.png)

## Rounding rules

Typpr uses integer cents. Each calculation starts from the bill and the requested percentage, even when switching between several previews.

1. Multiply the bill in cents by the target percentage and divide by 100. Round half cents up. Add the resulting base tip to the original bill to obtain the unrounded total.
2. Apply the selected ending to that total. A 0% target bypasses rounding and disables the controls. Off bypasses rounding and preserves the last direction.
3. If rounding down would reduce the total below the bill, use the original bill, set the tip to zero and display a warning.
4. Subtract the original bill from the final total to calculate the payable tip. Previews use the same rules, including the minimum payable amount.
5. For a positive bill, divide the payable tip by the original bill and multiply by 100. Round the actual percentage to two decimal places. Small bills may yield a rate above 100%.

### Available endings

The 25¢, 50¢ and 75¢ buttons specify the cents within the current dollar. The $1 button goes to a whole dollar and preserves a total already on a whole dollar. An ending that exactly matches the unrounded amount remains selectable.

For an unrounded total of $71.35, the controls appear in this order.

| Direction | First | Second | Third | Fourth | Last |
| --- | --- | --- | --- | --- | --- |
| Up | Off · $71.35 | 25¢ · — | 50¢ · $71.50 | 75¢ · $71.75 | $1 · $72.00 |
| Down | Off · $71.35 | 75¢ · — | 50¢ · — | 25¢ · $71.25 | $1 · $71.00 |

An unavailable ending appears dimmed with a dash. A short explanation identifies the direction constraint. If an edit makes the preferred ending unavailable, Typpr selects the closest eligible ending in the chosen direction. The original preference returns when it becomes available again.

### Acceptance examples

For a $42.34 bill at 20%, the base tip is $8.47 and the unrounded total is $50.81.

| Round To | Direction | Payable tip | Total | Actual tip |
| --- | --- | ---: | ---: | ---: |
| $1 | Up | $8.66 | $51.00 | 20.45% |
| $1 | Down | $7.66 | $50.00 | 18.09% |
| 75¢ | Down | $8.41 | $50.75 | 19.86% |
| 50¢ | Down | $8.16 | $50.50 | 19.27% |
| 25¢ | Down | $7.91 | $50.25 | 18.68% |
| Off | — | $8.47 | $50.81 | 20.00% |

Additional cases covered by the [calculation tests](../tests/calculator.test.mjs) include the following.

- $59.77 at 19% gives $71.13 before rounding. Up with 25¢ gives $71.25.
- $59.96 at 19% gives $71.35 before rounding. Up disables 25¢ and offers $71.50 as the next ending.
- $25.00 at 20% stays at $30.00 with whole-dollar rounding in either direction.
- $10.10 at 15% with rounding Off gives a $1.52 tip and $11.62 total.
- $1.10 at 20% rounded down to a whole dollar gives a $0.00 tip and $1.10 total.
- $42.34 at 0% stays at $42.34 even when Up was previously selected.

## Settings and storage

The gear opens a sheet with appearance, calculator defaults, a preference switch and the version number. The sheet uses the same minus, plus, direction and ending buttons as the calculator. Default choices are independent of the active bill, so a user can save an ending that the current bill cannot use.

- **Save Settings** applies edits. Changing a calculator default applies the new defaults to the current bill. Changing appearance alone leaves the calculation intact.
- **Cancel** (×) discards unsaved edits, including a pending reset.
- **Remember Last Settings** starts on. Each explicit change to the calculator carries over to the next bill and fresh launch, including 0% and Off. With the switch off, Clear and a fresh launch restore the saved defaults.
- **Reset to Defaults** followed by **Save Settings** restores 20%, Up, $1, Light and Remember Last Settings on.
- **System** follows the device appearance. The header moon or sun button switches directly to Dark or Light.

The browser stores preferences locally when permitted. If storage is blocked, changes last for the current session. Bill amounts and receipts stay in memory. Typpr excludes them from storage, URLs and network requests. No account, third-party scripts or analytics are required.

## Layout and accessibility

Typpr is designed for portrait use on iPhone. Wider screens center the calculator in a bordered panel with a subtle shadow. The header contains the **typpr.** wordmark, appearance control, Settings and Clear.

The light theme uses charcoal `#141414` on off-white `#F6F7F4`. The dark theme uses soft lime `#B5F58A` on charcoal for the wordmark. Both themes use lime for selections and the receipt. A thin vertical divider separates the two amount columns and a dashed line separates Total.

Release targets include the following.

- Fit the calculator at 390 × 844 CSS pixels in portrait with the keypad closed. Respect safe areas and allow scrolling on smaller screens.
- Use right-aligned tabular numerals. Preserve cents on long amounts and wrap large previews as needed.
- Keep touch targets at least 44 × 44 CSS pixels. Maintain visible keyboard focus, accessible control names and selected states.
- Keep the keypad stable during entry. Respect reduced motion and announce the final receipt after a short pause.
- Check enlarged text and VoiceOver on an iPhone before claiming accessibility support for a release.

## Hosting and offline behavior

[GitHub Pages](https://msuel.github.io/typpr/) serves the static app over HTTPS under `/typpr/`. Asset URLs are relative. Opening `index.html` directly supports calculations and preferences. Service worker registration requires a supported origin such as HTTPS or localhost.

The [manifest](../manifest.webmanifest) uses Typpr for both names, `./` for the start URL and scope, standalone display and `#f6f7f4` for the initial theme and background. It references 192 px and 512 px icons. The HTML links a 180 px Apple touch icon.

The [service worker](../sw.js) caches the page, scripts, stylesheet, manifest and icons. A new release uses a new cache version. The worker removes obsolete Typpr caches on activation. Existing windows can finish their calculations before the update takes over.

## Release checks

1. Run `node tests/calculator.test.mjs` and check the examples above.
2. Open the published URL in Safari, add Typpr to the Home Screen and verify the icon and standalone launch.
3. Enter `4587`, choose 20%, Up and 25¢, and confirm a $9.38 tip and $55.25 total. Test Down, Off, backspace and Clear.
4. Open Settings. Confirm that the calculator defaults use tap controls without opening the software keyboard or picker menus. Check Save, Cancel, Reset and both states of Remember Last Settings.
5. Check the keyboard, VoiceOver, enlarged text, both themes and a long bill. Confirm that the final payable values remain readable.
6. After caching completes, close the app, disconnect from the network and relaunch from the Home Screen. Repeat the calculation offline.
