"""Generate context-specific top-down surface swatches using the existing material atlas."""
import json,os,pathlib,sys,time,urllib.request
import numpy as np
from PIL import Image

ROOT=pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'scripts'/'crew-rig'))
from paint import upload
U=os.environ.get('COMFY_URL','http://127.0.0.1:8188')
OUT=ROOT/'scripts'/'crew-rig'/'out'/'site-floors';OUT.mkdir(parents=True,exist_ok=True)
CELL=160;COLS=4
SURFACES={
 'garageConcrete':(0,'dark gray worn concrete parking garage surface, subtle mottled oil patina and fine aggregate, matte, natural photographic texture without slabs or bolts',True),
 'warehouseConcrete':(0,'aged dusty industrial warehouse concrete floor, warm gray fine irregular aggregate and wear, matte rough cast concrete without metal panels',True),
 'hotelCarpet':(2,'old dark burgundy hotel carpet, subtle fine woven red and muted brown fibers, small-scale speckled weave, soft almost uniform texture',True),
 'consulateMarble':(5,'elegant gray-beige polished marble floor, one large square stone tile, subtle fine vein pattern, muted cream, no harsh reflections',False),
 'labVinyl':(5,'pale desaturated blue-green laboratory vinyl floor, fine cleanroom square panel seams, lightly matte, subtle speckled finish',False),
 'barracksConcrete':(0,'olive-gray military barracks concrete floor, mottled worn concrete with small dusty patches and fine mineral aggregate, no seams, matte',True),
 'radioSteel':(6,'aged dark gray industrial steel tread plate floor, very fine subtle raised diamond texture, matte worn patina',False),
 'desertEarth':(0,'photographic close-up of flat dry dusty ochre compacted desert earth, very small fine grains of sand, subtly irregular dirt, no stones or lines',True)
}

def source_image(index,key):
 with Image.open(ROOT/'public'/'art'/'environment'/'materials-v1.webp') as atlas:
  x,y=index%4*80,index//4*80;im=atlas.crop((x,y,x+80,y+80)).convert('RGB').resize((640,640),Image.Resampling.LANCZOS)
 if key=='desertEarth':im=Image.blend(im,Image.new('RGB',im.size,(164,126,76)),.60)
 return upload(im,'tactical_surface_ref_'+key+'.png')

def generate(key,ref,subject):
 path=OUT/(key+'.png')
 if path.exists():return path
 C=lambda k,**i:{'class_type':k,'inputs':i}
 fresh=key in ('garageConcrete','warehouseConcrete','hotelCarpet','barracksConcrete','desertEarth')
 prompt=f'{subject}, macro photograph of a real material surface, flat orthographic overhead seamless texture swatch, view directly from above, material fills entire square edge to edge, even diffuse lighting, subtle natural grain suitable for real world tactical game map, no scenery or objects'
 graph={'1':C('CheckpointLoaderSimple',ckpt_name='sd_xl_base_1.0.safetensors'),'2':C('EmptyLatentImage',width=640,height=640,batch_size=1) if fresh else C('LoadImage',image=source_image(ref,key)),'3':C('CLIPTextEncode',clip=['1',1],text=prompt),'4':C('CLIPTextEncode',clip=['1',1],text='text, logo, watermark, objects, furniture, walls, perspective, room, horizon, shadow, bright light spot, border, vignette, cartoon, checkerboard, strong pattern, high contrast, footprints'+(', bolts, metal panels, rivets, grout, lines, tile seams, stones, large squares, stripes, ornament, illustration, painted cartoon' if fresh else '')),'5':C('KSampler',model=['1',0],positive=['3',0],negative=['4',0],latent_image=['2' if fresh else '8',0],seed=20271+list(SURFACES).index(key)+(909 if fresh else 0),steps=30,cfg=6.5,sampler_name='dpmpp_2m',scheduler='karras',denoise=1 if fresh else .66),'6':C('VAEDecode',samples=['5',0],vae=['1',2]),'7':C('SaveImage',images=['6',0],filename_prefix='tactical_floor_'+key)}
 if not fresh:graph['8']=C('VAEEncode',pixels=['2',0],vae=['1',2])
 req=urllib.request.Request(U+'/prompt',json.dumps({'prompt':graph}).encode(),{'Content-Type':'application/json'});pid=json.load(urllib.request.urlopen(req))['prompt_id']
 for _ in range(600):
  h=json.load(urllib.request.urlopen(U+'/history/'+pid)).get(pid)
  if h and h.get('outputs'):
   i=next(iter(h['outputs'].values()))['images'][0];path.write_bytes(urllib.request.urlopen(f"{U}/view?filename={i['filename']}&subfolder={i['subfolder']}&type={i['type']}").read());return path
  if h and h.get('status',{}).get('status_str')=='error':raise RuntimeError(key)
  time.sleep(2)
 raise TimeoutError(key)

def tile(path,seamless):
 im=Image.open(path).convert('RGB');w,h=im.size;pad=min(w,h)//12
 im=im.crop((pad,pad,w-pad,h-pad)).resize((CELL,CELL),Image.Resampling.LANCZOS)
 if seamless:
  a=np.array(im,dtype='float32');n=12
  for axis in (0,1):
   b=a.swapaxes(0,axis)
   for i in range(n):
    weight=.5*(1-i/n);left=b[i].copy();right=b[-1-i].copy();b[i]=left*(1-weight)+right*weight;b[-1-i]=right*(1-weight)+left*weight
  im=Image.fromarray(np.clip(a,0,255).astype('uint8'),'RGB')
 return im

if __name__=='__main__':
 for key in sys.argv[1:] or SURFACES:
  ref,subject,seamless=SURFACES[key];path=generate(key,ref,subject);tile(path,seamless).save(OUT/(key+'-tile.png'));print(key,flush=True)
 if all((OUT/(key+'.png')).exists() for key in SURFACES):
  atlas=Image.new('RGB',(COLS*CELL,2*CELL))
  for i,(key,(_,_,seamless)) in enumerate(SURFACES.items()):atlas.paste(tile(OUT/(key+'.png'),seamless),(i%COLS*CELL,i//COLS*CELL))
  atlas.save(ROOT/'public'/'art'/'environment'/'site-materials-v1.webp',quality=84,method=6)
