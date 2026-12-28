"""La maschera del soggetto per quadri-vivi, disegnata dagli stessi punti usati nei quadri.

  from sagoma import sagoma
  sagoma([corpo, coda, pinna], 'assets/soggetto.png')        # ogni voce è un elenco di punti (x, y) in pixel

Ricavarla per differenza fra opera e sfondo non funziona: mosaici e carte cambiano grana ovunque, non solo sul soggetto.
"""
from PIL import Image, ImageDraw, ImageFilter


def sagoma(poligoni, uscita, W=1080, H=1920, allarga=7, sfuma=1.6):
    """allarga: di quanti pixel uscire dal contorno, per non lasciare un filo di soggetto attaccato allo sfondo"""
    m = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(m)
    for p in poligoni:
        d.polygon([(float(x), float(y)) for x, y in p], fill=255)
    m = m.filter(ImageFilter.MaxFilter(2 * allarga + 1)).filter(ImageFilter.GaussianBlur(sfuma))
    m.save(uscita, optimize=True)
    return m
