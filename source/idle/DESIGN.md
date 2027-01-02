# Hollowmarch: The Long March (idle game) — design v2, after two reviews

What the reviews changed: opening slowed 6x; one global stat **Might** (Attack and HP together) so tanks and healers matter at every stage; six currencies instead of eleven (Gold, Embers, Lore, Moonshards, Umbra, Crowns); Grain, Ore, Wellwater, Torches, Scrap, reforge, keepsake copies, achievements, expeditions, 7th place deleted or merged; spending never lowers Might (stars buy rules); Evolution 50 / Awakening 100 / Ascension 200; forms written in one vocabulary with a job tag; skipped stages still pay their gold; the game says why you lost; offline is played for real, then farmed; automation comes early; no red dots except for a choice that waits.

## Layers
1. March: 6 waves per stage, boss every 10th (40 s). Regions of 25 stages, 6 per side, each with one trait. After stage 150 the Deep versions, one more trait per round.
2. Village (kept through Moonfall): folk in 3 jobs (Smiths: Embers, Scholars: Lore, Scouts: chests and keepsakes), 6 buildings.
3. Moonfall (from stage 60): new forms, Moonshards raise Might and buy stars in the Sky. Oaths from Moonfall 3.
4. The Well (stage 100): 3 descents stored, 1 more every 8 h. Choose a curse every 5 floors. Depth = Might.
5. Eclipse (stage 300, +50 each): the other side. Umbra raises Might, Black Sun buys rules. Mixed bands after the 3rd, 6th place.
6. Ages (5th Eclipse, stage 500): a Law for the whole Age, kept as a small rule afterwards. Crowns.
Collections kept forever: Book of Forms (55), Bonds (81), Foes (100), Keepsakes (24), Oaths, Well, Goals.

## Numbers
Foe HP 20 x 1.18^(s-1). Foe Attack 0.05 x HP. Gold 0.1 x HP^0.9. Level cost 5 x 1.10^(L-1). x2 at 10, 25, 50, 75, 100 ... Form x3, Awakening x5, Ascension x25, Star x3 per 100 after 200.
Might = (1 + shards earned this Eclipse) x (1 + Umbra earned)^1.58 x Book x Bonds x Foes x Well x Goals x Ages.
Shards 10 x 1.0425^(best-60). Umbra 3 x 1.025^(best-300).
Targets: first boss 4 min, Evolution 12 min, Moonfall 50 min, Eclipse 1 about 4 days, first Age about 3 weeks.
