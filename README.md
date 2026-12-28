# Midnight Balls

One ball bounces inside a clock. When the minute hand hits a ball, it becomes two. The glass can hold 2,026 balls, so ball 2,027 breaks it, exactly at midnight. Then all 2,027 balls land as the number 2027.

Made by [Axiomyra](https://www.axiomyra.workers.dev) with Claude. Plain JavaScript, nothing to install.

## Try it

Run a small web server in this folder, then open the address it shows:

```
python -m http.server 8000
```

Type any number from 10 to 3,000 and the glass breaks at that ball.

## How it works

- `sim.js`: the rules. Balls bounce, bump into each other and split when the hand passes. The same start always gives the same result.
- `draw.js`: the clock, the cracks, the break and the number.
- `test.js`: run `node test.js`. It checks that the glass breaks at the right ball, that no ball escapes and that every ball gets a place in the number.

The clock is a trick: the program first works out when the glass will break, then sets the clock so that moment is 12. The balls also shrink as the glass fills, so they always fit.

## Licence

Code: MIT, see `LICENSE`. Fonts: Big Shoulders and Instrument Sans, SIL Open Font License, see `fonts/`.
