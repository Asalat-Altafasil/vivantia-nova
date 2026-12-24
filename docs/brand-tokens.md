# VIVANTIA NOVA Brand Tokens — Stage 3
Status: PROPOSED (mu approves). Date: 2026-12-23. Owner: mu. Review date: REQUIRED.

Source: supplied official logo — gold gradient `#ffdf92` → `#ebbb66` → `#d19841` on dark green `#012a1c`.
Conflict for mu's decision: earlier Ultra palette (Midnight `#0B1728`, Sand `#C4A374`, Nexus Fold) vs this logo palette. Tokens follow the logo until mu decides (playbook Stage 3). Machine-readable copy: `brand-tokens.json` beside this file.

## Light
| Token | Value | Use |
|---|---|---|
| green | `#012a1c` | header, hero, footer, dark buttons |
| green2 | `#063b28` | gradient start, Arabic labels |
| gold | `#ebbb66` | accents on dark, button gradient mid |
| gold2 | `#d19841` | button gradient end, focus outline — NOT text on light |
| goldLight | `#ffdf92` | button gradient start, headline gradient |
| goldText | `#8a5a12` | gold-coloured TEXT on light backgrounds (contrast-safe) |
| pearl | `#f7f5ef` | page background |
| ink | `#10231b` | body text |
| muted | `#5b6b62` | secondary text |
| line | `#ddd6c4` | borders |
| card | `#ffffff` | card surface |

## Dark
Background `#012a1c`, surface `#063b28`, text `#ffffff`, muted text `#d8e6dd`, accents `#ebbb66` / `#ffdf92` / `#d19841` (all pass AA on green, see table).

## Fonts
Manrope (Latin) + IBM Plex Sans Arabic — licence check REQUIRED before production use. Logical CSS properties; Arabic RTL and English LTR both first-class.

## WCAG contrast (computed 2026-12-23, WCAG 2.x relative-luminance formula)
| Foreground | Background | Use | Ratio | Verdict |
|---|---|---|---|---|
| `#ffffff` | `#012a1c` | white on green header/hero | 15.56:1 | PASS AA normal text |
| `#ebbb66` | `#012a1c` | gold badge/kicker on green | 8.77:1 | PASS AA normal text |
| `#ffdf92` | `#012a1c` | gold-light on green | 12.02:1 | PASS AA normal text |
| `#d19841` | `#012a1c` | deep gold on green | 6.14:1 | PASS AA normal text |
| `#d8e6dd` | `#012a1c` | hero subtext on green | 12.07:1 | PASS AA normal text |
| `#012a1c` | `#ebbb66` | green text on gold button | 8.77:1 | PASS AA normal text |
| `#012a1c` | `#d19841` | green text on deep-gold button end | 6.14:1 | PASS AA normal text |
| `#10231b` | `#f7f5ef` | body ink on pearl | 15.07:1 | PASS AA normal text |
| `#5b6b62` | `#f7f5ef` | muted on pearl | 5.17:1 | PASS AA normal text |
| `#5b6b62` | `#ffffff` | muted on card | 5.64:1 | PASS AA normal text |
| `#d19841` | `#f7f5ef` | deep gold kicker on pearl - DO NOT USE for text | 2.33:1 | **FAIL AA normal text** |
| `#d19841` | `#ffffff` | deep gold number on card - DO NOT USE for text | 2.54:1 | **FAIL AA normal text** |
| `#8a5a12` | `#f7f5ef` | gold-text kicker on pearl (replacement) | 5.42:1 | PASS AA normal text |
| `#8a5a12` | `#ffffff` | gold-text on card (replacement) | 5.91:1 | PASS AA normal text |
| `#063b28` | `#ffffff` | green2 Arabic label on card | 12.62:1 | PASS AA normal text |
| `#ebbb66` | `#063b28` | gold on green2 surface | 7.11:1 | PASS AA normal text |

Finding: deep gold `#d19841` as small text on pearl/white FAILS AA (2.33:1 / 2.54:1). Fixed in the site CSS by using `goldText #8a5a12` (5.42:1 / 5.91:1) for kickers and card numbers on light backgrounds. `#d19841` remains fine on dark green (6.14:1) and as non-text decoration/focus outline.
