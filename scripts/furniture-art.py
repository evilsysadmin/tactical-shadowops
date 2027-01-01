"""Generate context-specific furniture sprites for Tactical's authored maps."""
import json,os,pathlib,sys,time,urllib.request
import numpy as np
import cv2
from PIL import Image

ROOT=pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'scripts'/'crew-rig'))
from rival_compose import cut, finish, EL
from paint import upload, BG

U=os.environ.get('COMFY_URL','http://127.0.0.1:8188')
OUT=ROOT/'scripts'/'crew-rig'/'out'/'furniture'
OUT.mkdir(parents=True,exist_ok=True)
SUBJECTS={
 'officeDesk':'a worn dark wooden office desk with a brass desk lamp, paper files, telephone, pen holder, closed drawers',
 'labBench':'a stainless steel laboratory workbench with small optical microscope, specimen trays and neatly arranged capped vials',
 'monitorDesk':'compact industrial security guard console with two small 1980s CRT surveillance monitors and wired telephone on a gray desk',
 'workbench':'a sturdy old mechanic workbench with scratched wooden top, vise, a few spanners and lower metal drawers',
 'recordsCabinet':'a tall utilitarian gray steel filing cabinet with four closed drawers, label slots and subtle scuffed corners',
 'labCabinet':'a white metal laboratory storage cabinet with glass upper doors revealing bottles and two closed lower drawers',
 'locker':'a low olive military steel equipment cabinet, two doors, ventilation slots and worn paint',
 'hotelCabinet':'a dark walnut hotel sideboard with two cabinet doors, polished brass handles and small folded towels on top',
 'shippingCrate':'a rectangular weathered freight shipping crate with wood slats, steel corners and two canvas cargo straps',
 'fieldCrate':'a compact olive drab rectangular military supply crate, flat closed lid, flush recessed metal latches and scratched paint, clean silhouette with no protruding parts',
 'dataRack':'a compact black data-centre server rack, illuminated status LEDs and tightly stacked vented metal modules',
 'radioRack':'a dark olive radio communications equipment rack with analogue dials, cable sockets and old field radio units'
}
CELL=256;COLS=4
REFERENCE_CELLS={'largeDesk':0,'desk':1,'cabinet':2,'crate':3,'lowCabinet':5,'server':6}
REFERENCE_FOR={'officeDesk':'largeDesk','labBench':'desk','monitorDesk':'largeDesk','workbench':'desk','recordsCabinet':'cabinet','labCabinet':'cabinet','locker':'lowCabinet','hotelCabinet':'lowCabinet','shippingCrate':'crate','fieldCrate':'crate','dataRack':'server','radioRack':'server'}
REFERENCE_URL='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/sprites/v3/tactical_props_sprite_sheet.webp'

def reference(key):
 path=pathlib.Path(os.environ.get('TACTICAL_PROP_REFERENCE',OUT/'base-props.webp'))
 if not path.exists():path.write_bytes(urllib.request.urlopen(REFERENCE_URL,timeout=40).read())
 with Image.open(path) as sheet:
  n=REFERENCE_CELLS[REFERENCE_FOR[key]];x,y=n%3*sheet.width//3,n//3*sheet.height//3
  im=sheet.crop((x,y,(n%3+1)*sheet.width//3,(n//3+1)*sheet.height//3)).convert('RGBA')
 im=im.crop(im.getchannel('A').getbbox());im.thumbnail((490,490),Image.Resampling.LANCZOS)
 canvas=Image.new('RGB',(640,640),BG);canvas.paste(im,((640-im.width)//2,(640-im.height)//2),im)
 return upload(canvas,'furniture_reference_'+key+'.png')

def generate(key,subject):
 path=OUT/(key+'.png')
 if path.exists():return path
 C=lambda k,**i:{'class_type':k,'inputs':i}
 prompt=f'{subject}, single complete isolated photorealistic piece of furniture, realistic tactical videogame prop, maintain the front-facing overhead perspective and proportions of the reference sprite, natural dark worn wood and steel surfaces, centered with generous margins, uniform solid cobalt blue background, no room, no floor, no shadow, no readable lettering'
 graph={'1':C('CheckpointLoaderSimple',ckpt_name='sd_xl_base_1.0.safetensors'),'2':C('LoadImage',image=reference(key)), '8':C('VAEEncode',pixels=['2',0],vae=['1',2]),'3':C('CLIPTextEncode',clip=['1',1],text=prompt),'4':C('CLIPTextEncode',clip=['1',1],text='text, logo, watermark, room background, floor, walls, scenery, person, hand, cartoon, flat icon, outline, cut off object, duplicated furniture, futuristic, oversaturated, blue furniture'+(', antenna, protruding rod, wires, crank' if key=='fieldCrate' else '')),'5':C('KSampler',model=['1',0],positive=['3',0],negative=['4',0],latent_image=['8',0],seed=41701+list(SUBJECTS).index(key)+(100 if key=='fieldCrate' else 0),steps=30,cfg=6.5,sampler_name='dpmpp_2m',scheduler='karras',denoise=.50 if key=='fieldCrate' else .63),'6':C('VAEDecode',samples=['5',0],vae=['1',2]),'7':C('SaveImage',images=['6',0],filename_prefix='tactical_furniture_'+key)}
 req=urllib.request.Request(U+'/prompt',json.dumps({'prompt':graph}).encode(),{'Content-Type':'application/json'})
 pid=json.load(urllib.request.urlopen(req))['prompt_id']
 for _ in range(600):
  h=json.load(urllib.request.urlopen(U+'/history/'+pid)).get(pid)
  if h and h.get('outputs'):
   i=next(iter(h['outputs'].values()))['images'][0];path.write_bytes(urllib.request.urlopen(f"{U}/view?filename={i['filename']}&subfolder={i['subfolder']}&type={i['type']}").read());return path
  if h and h.get('status',{}).get('status_str')=='error':raise RuntimeError(key)
  time.sleep(2)
 raise TimeoutError(key)

def cutout(path):
 frame=np.asarray(Image.open(path).convert('RGB')).astype('float32')
 excess=frame[...,2]-np.maximum(frame[...,0],frame[...,1]);mask=cv2.morphologyEx((excess<32).astype('uint8'),cv2.MORPH_CLOSE,EL(7))
 n,labels,stats,_=cv2.connectedComponentsWithStats(mask)
 if n>1:mask=(labels==1+np.argmax(stats[1:,cv2.CC_STAT_AREA])).astype('uint8')
 f,al=cut(frame,mask*255);im=finish(f,al,640)
 box=im.getchannel('A').point(lambda v:255 if v>55 else 0).getbbox()
 if not box:raise ValueError(f'empty sprite {path}')
 im=im.crop(box);im.thumbnail((CELL-12,CELL-12),Image.Resampling.LANCZOS);return im

def assemble():
 atlas=Image.new('RGBA',(COLS*CELL,3*CELL));frames={}
 for n,key in enumerate(SUBJECTS):
  im=cutout(OUT/(key+'.png'));x=n%COLS*CELL+(CELL-im.width)//2;y=n//COLS*CELL+(CELL-im.height)//2
  atlas.paste(im,(x,y));frames[key]=[x,y,im.width,im.height]
 atlas.save(ROOT/'public'/'art'/'environment'/'furniture-variants-v1.webp',quality=84,method=5,alpha_quality=85)
 (ROOT/'src'/'furnitureArtFrames.js').write_text('// Cropped frame rectangles in the furniture variants atlas.\nexport const FURNITURE_ART_FRAMES=Object.freeze('+json.dumps(frames,separators=(',',':'))+');\n')

if __name__=='__main__':
 keys=sys.argv[1:] or list(SUBJECTS)
 for key in keys:
  path=generate(key,SUBJECTS[key]);cutout(path).save(OUT/(key+'-cutout.png'));print(key,flush=True)
 if all((OUT/(key+'.png')).exists() for key in SUBJECTS):assemble()
