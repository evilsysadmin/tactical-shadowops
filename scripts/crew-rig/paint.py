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
WHO.update({
'street_thug':'street thug, bearded man, dark green hoodie with the hood down, blue jeans, white sneakers',
'street_thug_b':'street thug, young blond man, grey hoodie, black joggers, red sneakers',
'street_thug_c':'street thug, bearded man with a blue beanie, ochre brown hoodie, dark jeans, brown boots',
'street_soldier':'street gang enforcer, bearded man with a red beanie, dark red bomber jacket, grey jeans, brown leather boots',
'street_soldier_b':'street gang enforcer, man with short black hair, blue track jacket, light blue jeans, white sneakers',
'street_lieutenant':'gang lieutenant, man with slicked black hair, long burgundy leather coat, black trousers, brown boots',
'biker':'biker, man with long brown hair and beard, black leather jacket, blue jeans, brown boots',
'biker_b':'old biker, man with long grey hair and grey beard, brown leather jacket, dark jeans, brown boots',
'police_mossos':'regional police officer, man with a dark navy baseball cap with a red band, dark navy polo shirt with a red stripe across the chest under a black protective vest, black duty belt, dark navy cargo trousers, black boots',
'police_urbana':'municipal police officer, man with a navy cap, bright fluorescent yellow and navy blue high visibility jacket with a checkered band, black duty belt, navy trousers, black boots',
'police_gendarme':'french gendarme, man with a dark blue cap, light sky blue uniform shirt under a dark blue protective vest, black duty belt, dark blue trousers with a thin stripe, black boots',
'police_carabiniere':'italian police officer, man with a black cap with a red band, black uniform jacket with a white shoulder strap across the chest, black trousers with a red side stripe, black boots',
'police_gulf':'gulf police officer, man with a dark green beret, black moustache, olive khaki uniform shirt, brown leather duty belt, olive khaki trousers, black boots',
'police_porteno':'south american police officer, man with a navy cap, black moustache, pale blue uniform shirt under a bright orange reflective vest, black duty belt, navy trousers, black boots',
'police_civil':'spanish rural police officer, man with an olive green baseball cap, olive green uniform shirt under a dark green protective vest, black duty belt, olive green cargo trousers, black boots',
'police_swiss':'swiss police officer, man with a dark blue cap, light grey blue uniform shirt, dark blue protective vest with a reflective grey band, black duty belt, dark blue trousers, black boots',
'police_lux':'luxembourg police officer, woman with blonde hair in a ponytail, white shirt with dark blue shoulder boards, dark blue tie, black duty belt, dark blue trousers, black boots',
'police_turk':'turkish police officer, man with a black cap, black moustache, dark petrol blue polo shirt under a black protective vest, black duty belt, dark petrol blue trousers, black boots',
'police_met':'london police officer, man with a black peaked cap with a black and white checkered band, white short collar shirt under a black protective vest with a checkered band, black duty belt, black trousers, black boots',
'police_thai':'thai police officer, man with a dark brown peaked cap, tight fitted brown khaki uniform shirt with red shoulder tabs, wide black leather belt, tight brown khaki trousers, black boots',
'police_officer':'city police officer, man with a dark navy peaked cap, dark navy blue uniform jacket, black duty belt, dark navy trousers, black boots',
'police_officer_b':'city police officer, woman with brown hair in a ponytail, light blue uniform shirt under a dark navy protective vest, black duty belt, dark navy trousers, black boots',
'private_guard':'security guard, man with a navy cap, yellow high visibility jacket, navy trousers, black boots',
'private_guard_b':'security guard, woman with dark hair in a ponytail, light blue uniform shirt, navy trousers, black shoes',
'bodyguard':'bodyguard, man with short black hair, charcoal suit, white shirt, black shoes',
'bodyguard_b':'bodyguard, bald man, light grey suit, black shoes',
'soldier':'regular army soldier, man with an olive military patrol cap, olive green uniform, webbing straps, brown boots',
'soldier_b':'regular army soldier, man with a tan military patrol cap, desert tan uniform, webbing straps, brown boots',
'militia':'militia fighter, bearded man with reddish hair, tan canvas coat, brown trousers, brown boots',
'militia_b':'militia fighter, red bearded man with a red beanie, olive canvas coat, brown trousers, brown boots',
'militia_c':'militia fighter, bearded man with black hair, denim jacket, tan trousers, brown boots',
'warlord':'warlord, man with a red beret, olive military coat, olive trousers, black boots',
'zealot':'hooded cultist fighter, man with a black head wrap, long black coat, grey trousers, brown boots, brown gloves'})
STAFF={'dock_worker':'dock worker, heavyset bearded man, yellow safety helmet, bright orange work jacket, blue jeans, brown work boots',
'hotel_staff':'hotel bellboy, heavyset man with short brown hair and a short beard, dark red knitted cardigan over a white shirt, black bow tie, dark grey trousers, polished black shoes',
'housekeeper':'hotel housekeeper, heavyset woman with dark hair in a low bun, teal green long sleeve tunic, dark grey leggings, white sneakers',
'office_worker':'office worker, heavyset man with short brown hair, glasses and a short beard, light blue shirt with a beige tie, grey brown trousers, brown leather shoes',
'secretary':'office secretary, heavyset woman with shoulder length red hair, purple blazer, dark grey trousers, black shoes'}
WHO.update(STAFF)
CREW={'vega','echo','brick','bruma','lince','lumen','marea','sable'}
def view(who,d):return VIEW[d] if who in CREW else VIEW[d].replace(', backpack visible','')
ACT={'walk':'walking calmly, walk animation cycle','run':'running fast, sprint animation cycle','sneak':'sneaking crouched, stealth walk animation cycle','pose':'combat stances, standing, aiming with both hands, kneeling on one knee'}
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
    nm=upload(im,'rig_'+os.path.basename(out));t=f'sprite sheet of the same {WHO[who]}, {ACT[act]}, {view(who,d)}, eight frames, photorealistic video game character render, detailed fabric folds, realistic cloth and leather, soft studio light, plain solid blue background'
    g={"1":{"class_type":"CheckpointLoaderSimple","inputs":{"ckpt_name":"sd_xl_base_1.0.safetensors"}},"2":{"class_type":"LoadImage","inputs":{"image":nm}},"3":{"class_type":"VAEEncode","inputs":{"pixels":["2",0],"vae":["1",2]}},"4":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":t}},"5":{"class_type":"CLIPTextEncode","inputs":{"clip":["1",1],"text":NEG}},
    "6":{"class_type":"KSampler","inputs":{"model":["1",0],"positive":["4",0],"negative":["5",0],"latent_image":["3",0],"seed":seed,"steps":36,"cfg":6.5,"sampler_name":"dpmpp_2m","scheduler":"karras","denoise":den}},"7":{"class_type":"VAEDecode","inputs":{"samples":["6",0],"vae":["1",2]}},"8":{"class_type":"SaveImage","inputs":{"images":["7",0],"filename_prefix":"rig"}}}
    return json.load(urllib.request.urlopen(urllib.request.Request(U+'/prompt',json.dumps({"prompt":g,"front":True}).encode(),{'Content-Type':'application/json'})))['prompt_id'],out

def cell2(a):
    who,act,d,c=a;n,p=(act,c) if act!='pose' else (POSES[c],0);im=render(who,n,p,d,384,bg=BG)[0];return im,render.depth
def sheet2(pool,who,act,d):
    o=Image.new('RGB',(1536,768),BG);z=Image.new('RGB',(1536,768))
    for i,(m,q) in enumerate(pool.map(cell2,[(who,act,d,c) for c in range(8)])):at=(i%4*384,i//4*384);o.paste(m,at);z.paste(q.convert('RGB'),at)
    return o,z
STYLE='photorealistic, photo of a real person in studio, natural skin, detailed face, real fabric with folds and stitching, muted natural colours, soft studio light, plain solid blue background'
def queue2(im,z,who,act,d,den,seed,out,strength=.75,end=.8,cfg=6):
    b=os.path.basename(out);nm=upload(im,'rig_'+b);zn=upload(z,'dep_'+b)
    t=f'sprite sheet, eight frames of the same {WHO[who]}, {ACT[act]}, {view(who,d)}, empty hands, '+STYLE
    C=lambda k,**i:{"class_type":k,"inputs":i}
    g={"1":C("CheckpointLoaderSimple",ckpt_name="sd_xl_base_1.0.safetensors"),"2":C("LoadImage",image=nm),"3":C("VAEEncode",pixels=["2",0],vae=["1",2]),"4":C("CLIPTextEncode",clip=["1",1],text=t),"5":C("CLIPTextEncode",clip=["1",1],text=NEG+', 3d render, cgi, clay, smooth plastic skin, oversaturated, short sleeves, bare arms, vignette, backdrop gradient, floor shadow'),
    "10":C("ControlNetLoader",control_net_name="controlnet-union-sdxl-promax.safetensors"),"11":C("SetUnionControlNetType",control_net=["10",0],type="depth"),"12":C("LoadImage",image=zn),
    "13":C("ControlNetApplyAdvanced",positive=["4",0],negative=["5",0],control_net=["11",0],image=["12",0],strength=strength,start_percent=0,end_percent=end,vae=["1",2]),
    "6":C("KSampler",model=["1",0],positive=["13",0],negative=["13",1],latent_image=["3",0],seed=seed,steps=32,cfg=cfg,sampler_name="dpmpp_2m",scheduler="karras",denoise=den),"7":C("VAEDecode",samples=["6",0],vae=["1",2]),"8":C("SaveImage",images=["7",0],filename_prefix="rig")}
    try:return json.load(urllib.request.urlopen(urllib.request.Request(U+'/prompt',json.dumps({"prompt":g}).encode(),{'Content-Type':'application/json'})))['prompt_id'],out
    except urllib.error.HTTPError as e:raise SystemExit(e.read().decode()[:900])

from rig import LOOK
def who_text(who):
    t=WHO[who]
    if not LOOK[who].get('hat') and 'hood' not in t.split(',')[0]:t+=', bareheaded, short natural hair' if not LOOK[who].get('long') and not LOOK[who].get('pony') else ', bareheaded'
    return t+', long sleeves down to the wrists, muted worn clothes'
def queue3(im,z,who,act,d,seed,out,den=.74,strength=.7):
    old=WHO[who];WHO[who]=who_text(who)
    try:return queue2(im,z,who,act,d,den,seed,out,strength)
    finally:WHO[who]=old
