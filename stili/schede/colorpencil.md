# Matite colorate · `colorpencil`

**Si vede:** tratti corti e morbidi, sfondo chiaro.  
**Usalo per:** dolci, pasticcerie, prodotti delicati.  
**Anteprima:** `stili/anteprime/colorpencil_dessert.jpg`  
**Da copiare e modificare:** `motori/disegno/esempi/colorpencil_dessert.py`  
**Modulo:** `motori/disegno/lib/colorpencil.py`, classe `ColorPencil`  
**Formato:** `ColorPencil(W=1920, H=1080, seed=0, paper_tone='#fcf8f0')`

## Che cosa lo rende credibile (dal testo originale)

short directional hatching; wax that catches on the paper tooth, with pressure reaching the valleys; soft layered blending; brown pencil outlines; gel-pen sparkles

## Comandi (dal manuale originale)

- `paper()`：细纸纹
- 遮罩：`mask_poly(pts)`、`mask_blob()`、`mask_ellipse()`
- `hatch(mask, 颜色, pressure, angle)`：短排线铺色。蜡只挂在纸纹凸起上，pressure 越大越能压进凹处；边缘自动变淡
- `shade(mask, 颜色, angle=另一个角度)`：交叉排线加阴影
- `outline(pts, '#8a6a5a')`：浅褐色铅笔勾线；`line(pts)` 用于不闭合的线
- `sparkle(x, y, r)` 白色高光笔；`dots(mask, 颜色)` 草莓籽、糖粒之类
- 白色物体不要用白色画（白纸上看不见）：用暖奶白色，配淡紫灰或淡蓝灰阴影

## Difetti già capitati: controllali guardando l'immagine

| 问题 | 改法 |
|---|---|
| 颜色淡得几乎看不见 | 排线要够密（叠加后趋于饱和）；颗粒阈值不要卡太狠，用 pressure 控制能压进多少纸纹 |
| 奶油、白瓷等白色物体消失 | 用暖奶白色铺底，配淡紫灰或淡蓝灰阴影，再加一点白色高光 |
