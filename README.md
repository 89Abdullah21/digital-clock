<div align="center">

<img src="docs/banner.png" alt="Digital Clock: digital, flip, timer and world clock" width="100%">

# Digital Clock

**Four time tools that run entirely in your browser.**

![HTML, CSS, JavaScript](https://img.shields.io/badge/HTML_·_CSS_·_JavaScript-66b8f0?style=flat-square)
![No build step](https://img.shields.io/badge/build_step-none-e58f2e?style=flat-square)
![No tracking](https://img.shields.io/badge/tracking-none-d54d39?style=flat-square)

[Features](#features) · [Themes](#themes) · [Run locally](#run-locally) · [Deploy](#deploy)

</div>

## Features

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/digital.png" alt="Digital clock in the amber theme, with the date below the time">
<h3>Digital clock</h3>
12 or 24-hour time, with optional seconds and date, and an adjustable size.
</td>
<td width="50%" valign="top">
<img src="docs/flip.png" alt="Flip clock in the purple theme">
<h3>Flip clock</h3>
Animated split-flap cards, with optional seconds and date.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/timer.png" alt="Timer running a work interval, with the settings panel open">
<h3>Timer</h3>
Countdown, work/rest intervals, meditation bells, and a stopwatch with splits.
</td>
<td width="50%" valign="top">
<img src="docs/world.png" alt="World clock comparing the hours of the day in six time zones">
<h3>World clock</h3>
Compare hours across 148 cities. Search to add one, drag to reorder.
</td>
</tr>
</table>

The digital clock, flip clock and timer also have fullscreen and keep-screen-on buttons. Settings are saved in your browser, and there is no backend.

## Themes

**Digital clock and timer**

<img src="docs/themes-digital.png" alt="Ten themes: digital, digital blue, digital red, digital amber, digital orange, pure dark, dark, light, classic and green" width="100%">

**Flip clock**

<img src="docs/themes-flip.png" alt="Ten themes: pure dark, dark, light, green, blue, red, orange, yellow, purple and pink" width="100%">

## Run locally

There is nothing to install or build. With [Node.js](https://nodejs.org), run this in the project folder:

```bash
npx serve
```

Then open the address it prints.

## Deploy

1. Import the repository in [Vercel](https://vercel.com/new).
2. Choose the **Other** framework preset.
3. Leave the build settings empty and deploy.

[`vercel.json`](vercel.json) sets the clean URLs and security headers.

## Credits

[DSEG7 font](https://github.com/keshikan/DSEG) by keshikan, under the [SIL Open Font License 1.1](fonts/DSEG-LICENSE.txt).
