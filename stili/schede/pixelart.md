# Pixel · `pixelart`

**Si vede:** pixel grossi, notte di pioggia, insegne.  
**Usalo per:** videogioco, missioni, locale aperto di notte.  
**Anteprima:** `stili/anteprime/pixel_rainy_cafe.jpg`  
**Da copiare e modificare:** `motori/disegno/esempi/pixel_rainy_cafe.py`  
**Modulo:** `motori/disegno/lib/pixelart.py`, classe `PixelArt`  
**Formato:** `PixelArt(w=320, h=180, scale=6, seed=0, bg='#000000')`

## Che cosa lo rende credibile (dal testo originale)

a 320×180 canvas painted pixel by pixel; limited palette; ordered (Bayer) dithering for gradients, glows and reflections; 3×5 bitmap font; crisp ×6 upscale

## Comandi (dal manuale originale)

- 在低分辨率上画（默认 320×180，放大 6 倍）。坐标都是整数像素
- 画形状：`rect()`、`poly()`、`circle()`、`line()`（Bresenham 直线）、`outline(mask)`、`put(x, y)`
- 抖动：`gradient(x0, y0, x1, y1, c0, c1, steps)` 分带渐变，带与带之间用抖动过渡；`dither(mask, 颜色, alpha)` 按 Bayer 矩阵抖动上色；`glow(cx, cy, r, 颜色)` 抖动光晕
- 其他：`text('CAFE', x, y, 颜色, size)` 3×5 像素字、`rain()` 雨丝
- 交付用 PNG（无损），像素才清晰

## Difetti già capitati: controllali guardando l'immagine

| 问题 | 改法 |
|---|---|
| 背景底部露出一条黑带 | 天空渐变和楼群都要铺到地面线，不留缝 |
| 光晕变成一大块方形点阵 | 光晕半径要小（约 20 像素）、强度约 0.4–0.5；霓虹光晕压扁一些 |
