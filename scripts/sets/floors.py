from gen import *
B=', flat orthographic top down texture photo, camera pointing straight down, even overcast light, photorealistic, sharp detail, seamless material scan'
F={'lawn':'freshly mown garden lawn, dense green grass with slight natural variation, few fallen leaves',
'terracotta':'outdoor mediterranean patio floor of worn terracotta clay tiles with pale grout',
'parquet':'old oak wood plank floor, warm brown, subtle varnish wear',
'kitchen':'beige travertine stone kitchen floor, large tiles, thin grout',
'garage':'smooth grey garage concrete floor with faint tyre marks and oil stains',
'walnut':'dark walnut herringbone parquet floor, polished, elegant'}
fetch([submit('f_'+k,v+B) for k,v in F.items()])
