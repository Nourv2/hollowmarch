# How Hollowmarch is drawn

Everything is painted by code (js/paint.js). One file per family: art-heroes, art-foes, art-beasts, art-elder, dark/look, icons, skin (tiles and metalwork), backdrop and dark/scenes.

**Order of work for a new figure**
1. Silhouette first. One big shape that says what it does (square = guards, triangle = attacks, circle = harmless or swollen). Fill it black: it must still be itself.
2. Big, middle, small. One large mass, two or three middle ones, a few small details near the face or the weapon. Empty areas are allowed.
3. Something odd. Every creature gets one feature no other has, and that feature hints at its skill.
4. Colours: two ramps and one accent. Ramps are hue-shifted (cold shadows, warm lights). Single hand-placed pixels only for eyes and sparks.
5. Light from the upper left. The outline takes a little of the colour it borders. The place adds its own rim light (HM.setRim), so never paint it in.

**Movement** comes for free if hands and weapons go through `pick(a, standing, drawnBack, struck)`. The engine makes: six breathing frames (shoulders, then head, then cloth), blink, pre, wind, swing (with a smear), hit (held), back, hurt. Use `a.sw` for anything that hangs, `a.b` for bodies that bob, `a.blink` for eyes.

**Icons** 20x20, one object, seen from the front or at 45 degrees, filling the square. Skills get their tile by themselves from tags and effects.

**Check**: `bash tools/dz.sh look1,look2 9 idle0,idle2,blink,pre,wind,swing,hit,back`, `python3 tools/field.py`, `python3 tools/icons.py light`.

**A new place** needs: a region in js/data/places.js (foes, boss, law, turn), looks in js/art-places.js or js/dark/folk.js, a scene with two palettes in js/scenes-places.js, a tune in js/sound.js and a map mark in js/ui.js. Check with `python3 tools/lands.py light`, `python3 tools/scenes.py light out.png 6,7,8` and `node tools/lands.js 200 fresh`.
