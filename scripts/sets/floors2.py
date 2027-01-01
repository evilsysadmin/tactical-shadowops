from floors import B
from gen import *
F={'ware':'worn grey warehouse concrete floor slab, scuffs, tyre marks, dusty, fine cracks and expansion joints','vinyl':'old speckled grey green office linoleum floor, scuffed',
'pubwood':'dark stained old pub floorboards, sticky, scratched, beer stains','asphalt':'old cracked asphalt yard with oil stains, gravel and small weeds','oily':'dirty workshop concrete floor with black oil stains and metal shavings','carpetred':'worn dark red carpet, threadbare, stained'}
fetch([submit('f_'+k,v+B) for k,v in F.items()])
