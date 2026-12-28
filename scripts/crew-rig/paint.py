import sys,json,urllib.request,io,os
from rig import *
from multiprocessing import Pool
import time
U=os.environ.get('COMFY_URL','http://127.0.0.1:8188')
def wait(pid,out):
    for _ in range(600):
        h=json.load(urllib.request.urlopen(U+'/history/'+pid)).get(pid)
        if h and h.get('outputs'):
            i=next(iter(h['outputs'].values()))['images'][0];b=urllib.request.urlopen(f"{U}/view?filename={i['filename']}&subfolder={i['subfolder']}&type={i['type']}").read();open(out,'wb').write(b);return
        if h and h.get('status',{}).get('status_str')=='error':raise SystemExit('ComfyUI error '+out)
        time.sleep(1)
    raise SystemExit('timeout '+out)
BG=(38,82,190);POSES=['idle','aim','fire','hit','crouch','crouchaim','crouchfire','half']
WHO={'vega':'athletic woman soldier, long dark brown hair in a ponytail, muted ochre scarf, dark olive tactical vest over a beige khaki long sleeve shirt, green backpack, dark grey cargo trousers, thigh holster, brown leather combat boots, bare hands',
'echo':'sturdy man soldier, short dark hair, stubble, charcoal scarf, brown canvas field jacket, brown backpack, dark grey cargo trousers, thigh holster, dark brown combat boots, black gloves',
'brick':'huge burly man soldier, short black hair, full black beard, charcoal scarf, black canvas vest over a grey knit sweater, black backpack, black cargo trousers, thigh holster, heavy black boots',
'bruma':'slender woman soldier, short silver grey hair, grey scarf, slate grey tactical jacket, dark grey backpack, slate grey cargo trousers, thigh holster, dark boots, black gloves',
'lince':'broad man soldier, short blond hair, short blond beard, brown scarf, olive green field jacket, olive backpack, khaki brown cargo trousers, thigh holster, brown leather boots',
'lumen':'athletic woman soldier, red hair in a ponytail, cream scarf, teal green field jacket, teal backpack, brown cargo trousers, thigh holster, brown leather boots, brown gloves',
'marea':'athletic woman soldier, black hair in a ponytail, dark red scarf, khaki vest over a cream shirt, khaki backpack, grey cargo trousers, thigh holster, brown boots',
'sable':'athletic black woman soldier, dark brown skin, black braided hair in a ponytail, brown canvas jacket, tan backpack, dark grey cargo trousers, thigh holster, dark brown boots'}
ACT={'run':'running fast, sprint animation cycle','sneak':'sneaking crouched, stealth walk animation cycle','pose':'combat stances, standing, aiming with both hands, kneeling on one knee'}
VIEW=['side view facing right','three quarter front view facing right','front view','three quarter front view facing left','side view facing left','three quarter back view facing left, backpack visible','back view, seen from behind, backpack visible','three quarter back view facing right, backpack visible']
NEG='text, watermark, logo, gun, rifle, weapon, scenery, ground, shadow, cartoon, flat shading, plastic, mannequin, doll, blurry, low quality, extra limbs, extra heads, cropped, border, frame, grid lines, nude'
def cell(a):
    who,act,d,c=a;n,p=(act,c) if act!='pose' else (POSES[c],0)
    return render(who,n,p,d,384,bg=BG)[0]
def sheet(pool,who,act,d):
    o=Image.new('RGB',(1536,768),BG)
    for i,m in enumerate(pool.map(cell,[(who,act,d,c) for c in range(8)])):o.paste(m,(i%4*384,i//4*384))
    return o
def upload(im,name):
    b=io.BytesIO();im.save(b,'PNG');bd='xxbd';body=(f'--{bd}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode()+b.getvalue()+(f'\r\n--{bd}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{bd}--\r\n').encode()
    return json.load(urllib.request.urlopen(urllib.request.Request(U+'/upload/image',body,{'Content-Type':'multipart/form-data; boundary='+bd})))['name']
def queue(im,who,act,d,den,seed,out):
    nm=upload(im,'rig_'+os.path.basename(out));t=f'sprite sheet of the same {WHO[who]}, {ACT[act]}, {VIEW[d]}, eight frames, photorealistic video game character render, detailed fabric folds, realistic cloth and leather, soft studio light, plain solid blue background'
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"sd_xl_base_1.0.safetensors"}},"2":{"class_type":"LoadImage","inputs":{"image":nm}},"3":{"class_type":"VAEEncode","inputs":{"pixels":["2",0],"vae":["1",2]}},"4":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}},"5":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":NEG}},
    "6":{"class_type":"KSampler","inputs":{"model":["1",0],"positive":["4",0],"negative":["5",0],"latent_image":["3",0],"seed":seed,"steps":36,"cfg":6.5,"sampler_name":"dpmpp_2m","scheduler":"karras","denoise":den}},"7":{"class_type":"VAEDecode","inputs":{"samples":["6",0],"vae":["1",2]}},"8":{"class_type":"SaveImage","inputs":{"images":["7",0],"filename_prefix":"rig"}}}
    return json.load(urllib.request.urlopen(urllib.request.Request(U+'/prompt',json.dumps({"prompt":g,"front":True}).encode(),{'Content-Type':'application/json'})))['prompt_id'],out
