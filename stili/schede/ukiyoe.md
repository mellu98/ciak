# Stampa giapponese · `ukiyoe`

**Si vede:** onde, monti, colori sfumati a mano.  
**Usalo per:** viaggio, calma, sushi e cucina asiatica.  
**Anteprima:** `stili/anteprime/ukiyoe_fuji.jpg`  
**Da copiare e modificare:** `motori/disegno/esempi/ukiyoe_fuji.py`  
**Modulo:** `motori/disegno/lib/ukiyoe.py`, classe `Ukiyoe`  
**Formato:** `Ukiyoe(W=1920, H=1080, seed=0, washi='#efe2c4')`

## Che cosa lo rende credibile (dal testo originale)

one block per colour on washi, with wood grain and registration drift; *bokashi* graded wipes; black key-block outlines; seigaiha waves; cloud bands; title cartouche and seal

## Comandi (dal manuale originale)

- `block(mask, 颜色)`：印一块平涂色版，带木纹和套印偏移
- `bokashi(mask, 颜色, y_strong, y_fade)`：晕色，从某一边浓到另一边消失，用于天空和海面
- `key(pts, width)`：墨色主版勾线
- 物件：`cloud_band(x0, x1, y, h, glow)` 不透明云带、`seigaiha(mask, 颜色, r)` 青海波纹
- 标题签和朱印：`cartouche(x, y, w, h, '标题')`、`seal()`
- 形状：`poly()`、`rect()`、`circle()`

## Difetti già capitati: controllali guardando l'immagine

| 问题 | 改法 |
|---|---|
| 云带半透明，透出后面的轮廓线 | 云带用不透明的色版（strength 超过 1，确保完全盖住） |
| 标题签和云带、主体撞在一起 | 标题签放在天空的空白处，其他元素给它让位 |
