# Illustrazione da rivista · `editorial`

**Si vede:** pochi inchiostri piatti, grana, un'idea sola.  
**Usalo per:** metafore: l'idea che cresce, il tempo che scappa.  
**Anteprima:** `stili/anteprime/editorial_ideas.jpg`  
**Da copiare e modificare:** `motori/disegno/esempi/editorial_ideas.py`  
**Modulo:** `motori/disegno/lib/editorial.py`, classe `Editorial`  
**Formato:** `Editorial(W=1920, H=1080, seed=0, stock='#f4eee3', misreg=3.0)`

## Che cosa lo rende credibile (dal testo originale)

4–5 spot inks with grain, uneven density and mis-registration; overprinting; halftone shading; wobbly hand-drawn line; stylised figures

## Comandi (dal manuale originale)

- 形状：`circle()`、`ellipse()`、`rrect()` 圆角矩形、`blob()`、`poly()`
- `fill(mask, 专色)`：印一层专色油墨，带颗粒、浓淡不匀、套色错位，并**叠印**（重叠处颜色相乘）
- `halftone(mask, 专色, cell, angle, amount)`：半调网点做明暗
- `line(pts, 墨色, width, wobble, breaks)`：歪扭的手绘墨线；`dashes()` 虚线；`stars()` 小十字星
- 专色控制在 4–5 种，并刻意让它们互相重叠，叠出第三种颜色

## Difetti già capitati: controllali guardando l'immagine

| 问题 | 改法 |
|---|---|
| 色块死板，像电脑矢量图 | 每层专色都要有颗粒、浓淡不匀和几像素的套色错位 |
| 颜色太多太杂 | 4–5 种专色，靠叠印得到其他颜色（比如青叠黄出绿） |
