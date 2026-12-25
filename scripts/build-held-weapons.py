"""Build public/art/enemies/held-weapons.webp from the rack cutouts.

usage: build-held-weapons.py <folder with the remote cutouts>
Every weapon shares one cell with its grip on the same point, drawn at a
common scale, so the game only has to place and turn the cell.
"""
import sys
from PIL import Image, ImageEnhance, ImageFilter
CELL, GRIP, COLUMNS = (104, 60), (30, 24), 5
LOCAL = 'public/art/weapons/rack/%s-rack-v1.webp'
REMOTE = {'glock17': 'glock17-r2.webp', 'p226': 'p226-r2.webp', 'mp5': 'mp5-r2.webp', 'kyonshang': 'raven-mp25.png',
          'star-bm': 'star-bm.png', 'torque-38': 'rossi-model-68.png', 'cobre-9': 'jennings-j-22.png',
          'beretta-81': 'beretta-81-cheetah.png', 'rata-9': 'skorpion.png'}
# id: (length in pixels, grip as a fraction of the drawn weapon)
GUNS = {'glock17': (46, .22, .5), 'p226': (46, .22, .5), 'sidearm': (48, .2, .5), 'usp': (46, .2, .5), 'kyonshang': (38, .25, .5),
        'star-bm': (44, .2, .5), 'torque-38': (46, .18, .5), 'cobre-9': (38, .25, .5), 'beretta-81': (42, .2, .5),
        'rata-9': (58, .12, .5), 'mp5': (72, .25, .6), 'p90': (68, .4, .6), 'mp7': (66, .4, .45), 'veil-4': (62, .15, .5),
        'uzi': (66, .38, .5), 'r870': (100, .28, .5), 'zabala-12': (78, .25, .4)}
sheet = Image.new('RGBA', (CELL[0] * COLUMNS, CELL[1] * -(-len(GUNS) // COLUMNS)))
for n, (name, (length, gx, gy)) in enumerate(GUNS.items()):
    path = sys.argv[1] + '/' + REMOTE[name] if name in REMOTE else LOCAL % {'sidearm': 'beretta92'}.get(name, name)
    gun = Image.open(path).convert('RGBA')
    gun = gun.crop(gun.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
    gun = gun.resize((length, max(1, round(length * gun.height / gun.width))), Image.LANCZOS)
    alpha = gun.getchannel('A')
    gun = ImageEnhance.Brightness(gun.convert('RGB')).enhance(1.35).convert('RGBA'); gun.putalpha(alpha)
    cell = Image.new('RGBA', CELL)
    cell.paste(gun, (round(GRIP[0] - gx * gun.width), round(GRIP[1] - gy * gun.height)), gun)
    # A thin dark edge separates the weapon from the clothes behind it.
    edge = Image.new('RGBA', CELL, (8, 11, 13, 0)); edge.putalpha(cell.getchannel('A').filter(ImageFilter.MaxFilter(3)))
    edge.alpha_composite(cell)
    sheet.paste(edge, (n % COLUMNS * CELL[0], n // COLUMNS * CELL[1]))
sheet.save('public/art/enemies/held-weapons.webp', quality=90, method=6)
print(sheet.size, list(GUNS))
