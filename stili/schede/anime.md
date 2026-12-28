# Anime · `anime`

**Si vede:** cieli enormi, nuvole, strada d'estate.  
**Usalo per:** aspirazione, partenza, libertà.  
**Anteprima:** `stili/anteprime/anime_summer.jpg`  
**Da copiare e modificare:** `motori/disegno/esempi/anime_summer.py`  
**Modulo:** `motori/disegno/lib/anime.py`, classe `Anime`  
**Formato:** `Anime(W=1920, H=1080, seed=0)`

## Che cosa lo rende credibile (dal testo originale)

gradient skies; cumulus with *crescent* cel shadows on every puff; bloom, god rays, lens flare; flat-shaded fields, perspective roads, power lines; line-art characters

## Comandi (dal manuale originale)

- `sky(top, mid, horizon_col, horizon)`：天空渐变
- `cumulus(cx, base_y, w, h, light)`：积雨云。许多不规则团块从后往前叠，每团的暗面是「团块减去朝光源偏移的自身」形成的月牙形硬边
- `sun_flare(x, y)`：光晕、光束、镜头光斑；`sparkles()`；最后加 `bloom()` 泛光和 `vignette()` 暗角
- `field(top_y, colours)`：平涂分带的田野；`pole()` 电线杆、`wire(p0, p1, sag)` 下垂电线
- 平涂和线稿：`fill(mask, 颜色)`、`gradient()`、`screen()`；`lines(pts, width, 颜色)` 画干净线稿；`poly()`、`circle()`
- 角色：平涂两色（亮色和阴影色）加深色描边

## Difetti già capitati: controllali guardando l'immagine

| 问题 | 改法 |
|---|---|
| 云是一个个正圆泡泡，明暗交界是斜直线 | 用不规则团块，数量多、大小不一；暗面用「团块减去偏移的自身」做成月牙形 |
| 人物腿太长 | 裙摆到膝盖附近，露出的腿约为身高的三分之一 |
