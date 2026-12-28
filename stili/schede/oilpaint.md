# Olio alla Van Gogh · `oilpaint`

**Si vede:** pennellate spesse che scorrono come vento.  
**Usalo per:** emozione, notte, paesaggi, momenti grandi.  
**Anteprima:** `stili/anteprime/oil_wheatfield.jpg`  
**Da copiare e modificare:** `motori/disegno/esempi/oil_wheatfield.py`  
**Modulo:** `motori/disegno/lib/oilpaint.py`, classe `OilPainting`  
**Formato:** `OilPainting(W=1920, H=1080, seed=0)`

## Che cosa lo rende credibile (dal testo originale)

thousands of strokes following a *flow field*; each pixel knows its place inside its stroke → flat-topped paint ridges, bristle grooves, heavier paint where the brush lands; lit relief

## Comandi (dal manuale originale)

- 先准备两张图：参考色 `ref`（H×W×3，画面要画成什么颜色）和流向图 `ang`（H×W，每个像素上笔触的角度，比如天空打旋、麦田横扫、树木向上）
- `layer(ref, ang, length, width, density, mask)`：铺一层笔触。先大笔铺底，再中笔，最后只在要紧处（`mask`）加细节笔
- `stroke_at(x, y, angle, length, width, 颜色)`：在指定位置画一笔（乌鸦、签名、点睛）
- `render()` 自动打光：颜料平顶鼓边、有笔毛沟，落笔处更厚

## Difetti già capitati: controllali guardando l'immagine

| 问题 | 改法 |
|---|---|
| 笔触像一根根塑料管、橡皮泥 | 凸起要克制：平顶鼓边的截面，高光约 0.1，打光范围约 0.8–1.18 |
| 笔触之间大量露底 | 铺底笔加密（density 约 2），宽笔铺满后再上细笔 |
