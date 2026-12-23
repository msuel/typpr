# Typpr — iPhone tip calculator

**Good service. Simple math.**

Typpr (pronounced “Tipper”) helps someone fill out a restaurant receipt in seconds. Enter the bill with digits alone, then read the tip and total straight from the screen. Every edit updates the receipt immediately. There is no Calculate button.

## Mobile first

Design for touch in portrait first. Keep the calculator in one column on larger screens. The bill field opens a built-in keypad with large keys, double zero, backspace and Done. While entering digits, replace the settings with the live receipt and keypad. Show the active tip and rounding choices below the amount once typing starts. Keep the keypad still as the amount changes.

Support bills through $99,999.99. Reject additional digits with an inline message, preserving the last valid amount. Support a physical keyboard as well as touch.

## First use

Start each fresh launch at **$0.00**. On first use, start with a **20%** target tip and the **total rounded up to the next whole dollar**. A total already on a whole dollar stays there.

For a $42.34 bill, tap the bill field and type `4234`. The screen should look like this with the keyboard dismissed. Brackets indicate the selected options.

```text
typpr.                          Clear

Bill Amount
                               $42.34

Tip Percentage              −   20%   +

Round Total           [ ↑ Up ]   ↓ Down
Round To
  Off    25¢    50¢    75¢    [ $1 ]
 $50.81   —      —      —     $51.00

┌────────────────────────────────────┐
│ Tip %          20.00%       20.45% │
│             Unrounded        Final │
│ Bill           $42.34       $42.34 │
│ Tip             $8.47        $8.66 │
│ ────────────────────────────────── │
│ Total          $50.81       $51.00 │
└────────────────────────────────────┘

       Good service. Simple math.
```

The receipt repeats the original bill so the user can check all three amounts together. Keep the target percentage visible when rounding changes the actual percentage.

## Interaction

- **Bill Amount** uses a numeric keypad and automatic cents. Typing `4`, `2`, `3`, `4` displays $0.04 → $0.42 → $4.23 → $42.34. Type `2500` for $25.00. Show “Enter cents too · 2500 = $25.00” when empty.
- Append digits on the right. Backspace removes the last digit, stopping at zero. Ignore redundant leading zeros. Accept digit-only paste. Reject malformed paste without changing the bill. Provide a visible Done action to dismiss the keypad and keep the receipt in view while editing.
- **Clear** resets the bill and receipt. Keep bill and calculation values in memory only.
- With **Remember Last Settings** on (the initial state), remember Tip Percentage, Round Total and the preferred Round To ending on each explicit change. Restore them on the next launch, including 0% and Off. If storage is unavailable, use the defaults and keep changes for the session.
- **Tip Percentage** defaults to 20%. Each minus or plus tap changes it by one percentage point. Allow 0–100% inclusive and disable the corresponding button at either limit.
- **Round Total** offers mutually exclusive Up and Down buttons. **Round To** offers Off, 25¢, 50¢, 75¢ and $1. For Down, reverse the cent endings to 75¢, 50¢, 25¢. Keep Off first and $1 last. Off disables direction and preserves the last choice for when rounding resumes.
- A deliberate 0% target always leaves the total equal to the bill. Disable rounding while at 0% and restore the prior choices when the target increases.

## Settings and feedback

- Open Settings from the gear. Allow Light, Dark and System appearance, a default tip from 0–100%, default direction, default ending, Remember Last Settings, Reset to Defaults and a version label.
- Save Settings commits changes. Dismissing the sheet cancels edits, including a pending reset. Changing default calculation values applies them to the current bill. With Remember Last Settings off, restore these defaults on Clear or a fresh launch.
- Preview the payable total below each available choice. Mark unavailable options with a dash and explain the direction constraint. Wrap large previews onto additional rows.
- Place three pills above the receipt headings with Tip % at left, the target rate above Unrounded and the actual rate above Final. Hide the target pill in single-column mode. Keep the two columns for dollar amounts only. Match the Final bill and tip font sizes. Unrounded shows the requested rate and base calculation. Emphasize the payable figures and actual rate in Final on the right. With rounding Off or a 0% tip, show just the final values without column headings.
- Use subtle selection transitions and receipt feedback. Respect reduced motion.

## Calculation rules

Use USD and integer cents. Always recalculate from the original bill and target rate, even after several changes to rounding.

1. Multiply bill cents by the whole target percentage, divide by 100 and round to the nearest cent, with half cents rounded up. Add this base tip to the bill.
2. With rounding Off, use that sum. The 25¢, 50¢ and 75¢ buttons set the cents within the same dollar. Grey out endings below the original cents for Up and above them for Down. Matching endings stay selectable. The $1 option rounds to the next or previous whole dollar and preserves exact whole dollars. If a change makes the preferred ending unavailable, highlight and use the closest available ending in the chosen direction, including $1. Restore the preference when it becomes valid again.
3. If Down would put the total below the bill, use the bill as the total and show “Rounding down would go below the bill.” The tip is then zero.
4. Subtract the original bill from the final total to get the payable tip. Divide the payable tip by the original bill and multiply by 100 for the actual tip percentage. Display two decimal places, including trailing zeros. Never cap the displayed actual rate.
5. For an empty or zero bill, show $0.00 for all amounts and an em dash for the actual rate. Skip division and rounding.

### Acceptance examples

For $42.34 at 20%, the base tip is $8.47 and the sum is $50.81.

| Round To | Direction | Payable tip | Total | Actual tip |
|---|---|---:|---:|---:|
| $1 | Up | $8.66 | $51.00 | 20.45% |
| $1 | Down | $7.66 | $50.00 | 18.09% |
| 75¢ | Down | $8.41 | $50.75 | 19.86% |
| 50¢ | Down | $8.16 | $50.50 | 19.27% |
| 25¢ | Down | $7.91 | $50.25 | 18.68% |
| Off | — | $8.47 | $50.81 | 20.00% |

Also verify these boundaries.

- $59.77 at 19% gives $71.13 before rounding. Up with 25¢ gives $71.25.
- $59.96 at 19% gives $71.35 before rounding. Up disables 25¢ and selecting 50¢ gives $71.50. Down disables 50¢ and 75¢.
- $25.00 at 20% stays at $30.00 with whole-dollar rounding in either direction.
- $10.10 at 15% with rounding Off gives a $1.52 tip and $11.62 total.
- $1.10 at 20% rounded down to $1 gives a $0.00 tip and $1.10 total.
- $42.34 at 0% stays at $42.34, even with Up previously selected.

## Visual design

Use the supplied **typpr.** wordmark in tightly spaced, heavy lowercase lettering with the final period. Use charcoal `#141414` on a soft off-white background in the default light theme. In dark mode use soft lime `#B5F58A` on charcoal. Use the matching lime **t.** on charcoal for the Home Screen icon. Reserve the inverse icon as an alternate.

- Keep the header compact. Place a moon or sun button next to Clear. Switching themes preserves the active calculation and keypad state. Save the theme preference when local storage is available.
- Use white fields and charcoal text in light mode, charcoal surfaces and off-white text in dark mode. Use lime fills with charcoal lettering for selected controls in both themes. Use Title Case for the calculator labels. Give the receipt a soft lime background, dark type and a dark green border following the side cutouts. Use a fine divider above Total.
- Use the iPhone system sans serif with tabular numerals. Right-align amounts. Aim for 40–48 px for bill entry, 22–26 px for the payable tip and 34–40 px bold for Total. Keep the actual rate secondary but legible.
- Use 20 px side margins, an 8 px spacing rhythm and an 18 px receipt corner radius. Avoid decorative shadows and animated number rolls. Let the tagline drop below the fold before shrinking controls.
- Aim to fit the full calculator in portrait at 390 × 844 CSS pixels with the keypad closed. Respect safe areas, allow scrolling on smaller screens and reflow large text or long amounts without clipping cents.
- Provide 44 × 44 CSS pixel minimum tap targets, visible focus, accessible names and selected states, and a non-color selection cue. Support VoiceOver, zoom and reduced motion. Announce the updated receipt after a short pause in entry.

## GitHub Pages and iPhone installation

Support opening `index.html` directly from disk for calculations and theme switching. Enable the service worker only when served over a supported web origin.

Build a static progressive web app in the `typpr` repository. Publish the app at `https://<username>.github.io/typpr/` over HTTPS. Keep asset links relative to the project directory.

- Link a web app manifest with name and short name `Typpr`, start URL and scope `./`, standalone display, charcoal theme and background, and 192 px and 512 px PNG icons. Include a 180 px Apple touch icon.
- Register a service worker from the project directory. Cache the page, styles, scripts, manifest and icons for offline use after the first successful load. Version the cache and remove only obsolete Typpr caches. Apply updates between sessions to preserve an active calculation.
- Calculate locally. Keep bill values out of URLs, logs and persistent storage. No account, analytics or backend is needed.

### Release checks

1. Open the published project URL in iPhone Safari. Confirm all assets load under `/typpr/`.
2. Use Share → Add to Home Screen. Enable Open as Web App if offered, then tap Add. Verify the icon, Typpr label and standalone launch.
3. Run the examples above, including repeated direction changes, backspace, Clear and a fresh launch. Check the receipt remains readable with the keypad open and with enlarged text.
4. After the app has cached its files, close it, enable airplane mode and relaunch from the Home Screen. Repeat the $42.34 example offline.
