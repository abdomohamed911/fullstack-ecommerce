# Gymshark reference measurements

Measured live on 2026-12-10 with the cloud browser (viewport 1440x900 and 390x844), via
getComputedStyle on the real DOM. Our own numbers are beside each block for comparison.

## Type scale (Gymshark, html base 10px so their rem values are x10)

| element | 1440 | 390 |
| --- | --- | --- |
| hero headline | 48px / 800 / line-height 43.2 (0.9) | 32.25px / 800 / 29.03 (0.9) |
| page H1 (category) | 48px / 800 / 43.2 | 32.25px / 800 / 29.03 |
| section head (tile rows) | 20px / 500 / 18.8 | 18.04px / 500 / 16.96 |
| carousel row title | 14px / 400 / 19.6 | 14px / 400 / 19.6 |
| body / card text | 14px / 400 / 19.6 | 14px / 400 / 19.6 |
| breadcrumb | 12px / 400 / 15.6 | 12px |

Ours today: html base 16px, hero 48.96/800, section heads 22.4/800 and 28/800, body 14-16.
Fix: section heads drop to 20px/500 uppercase-ish tracking at desktop, 18px/500 at 390.
Hero stays 48/800 with line-height 0.9.

## Home page, 1440 (page width 1425 with scrollbar)

Section order and heights (y from top of document):

1. Hero: y=124 h=504, full-bleed image, no padding, headline left, two buttons.
2. Product carousel: y=708 h=522. Row title 14px + "View all" on the right; cards 266x332 (ratio 0.8), 4 across visible plus a peek.
3. Two-up banner: y=1311 h=533. Grid 2 x 710px, gap 5px, images 710x533 (ratio 1.33 = 4:3).
4. Product carousel: y=1923 h=522 (same as 2).
5. Product carousel: y=2525 h=503.
6. Tile grid: y=3108 h=631. Head 20/500, 4 tiles of 333x535, gap 4px.
7. Tile grid: y=3819 h=553. Head 20/500, 4 tiles of 333x456, gap 4px.
8. Tile grid: y=4452 h=631. Head 20/500, 4 tiles of 333x535, gap 4px.
9. Text block + link columns: y=5162 h=922, items 318x224.

Section rhythm: the gap between sections is a flat 80px everywhere (79-81 measured).
Container: content is 1345 wide inside a 1425 page, i.e. 40px side padding, no max-width.
Card gutters: carousels 4px column gap; tile grids 4px; two-up 5px; product grid rows 24px.

## Home page, 390 (page width 390)

1. Hero y=124 h=477: full-bleed with 16px side margin, headline 32.25/800, two full-width buttons.
2. Carousel y=681 h=478: cards 234x293 (ratio 0.8), one and a bit visible, title row 390x18.
3. Two-up y=1239 h=590: stacks to one column, gap 5px, images 390x293 (4:3).
4. Carousel y=1909 h=478.
5. Carousel y=2467 h=458.
6. Tile grid y=3006 h=859: 2 columns of 177, gap 16px column / 4px row, tiles 177x320 and 177x437.
7. Tile grid y=3945 h=616: 2 columns of 177x257.
8. Tile grid y=4642 h=899.
9. Text block y=5620 h=2126.

Section gap on mobile is also 80px. Side padding 16px.

## Category page, 1440

- Breadcrumb 12px, y=124.
- H1 48px/800 at y=180, then "281 Products" (14px), intro paragraph 14px/19.6 at 798px wide, then a row of subcategory links.
- Category carousel: cards 266x450 (ratio 0.59), gap 4px.
- Product grid: 4 columns of 243px, column gap 4px, row gap 24px, card 243x476 with a 243x304 image (ratio 0.8) and 14px/400 text. The grid sits beside a filter sidebar (grid 985 wide inside the 1345 container).

## Category page, 390

- H1 32.25px/800 at y=168, intro 352px wide, 14px/19.6.
- Product grid 2 columns, card text 14px/400, image ratio 0.8.

## Our site today (for the diff)

1440: content 1096 wide (max-width), hero h=759, section heads 22.4/800 and 28/800, carousels 230x365 with 12px gaps, tiles 253x96, listing grid 473+236+236+103, section gaps vary 20-80px with per-section padding 32px.
390: content 358 wide, hero h=769, heads 17.6/800, cards 190x342, gaps 12px, section padding 16-32px.
