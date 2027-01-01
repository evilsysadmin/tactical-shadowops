import json,urllib.request,time,sys
import os
U=os.environ.get('COMFY_URL','http://127.0.0.1:8188')
def post(p,d):return json.load(urllib.request.urlopen(urllib.request.Request(U+p,json.dumps(d).encode(),{'Content-Type':'application/json'}),timeout=30))
NEG='perspective, horizon, people, text, watermark, logo, vignette, blurry, cartoon, painting, strong shadows, border, frame'
def submit(name,prompt,neg=NEG,seed=11,w=1024,h=1024,steps=30,cfg=6.5):
    g={'1':{'class_type':'CheckpointLoaderSimple','inputs':{'ckpt_name':'sd_xl_base_1.0.safetensors'}},
     '2':{'class_type':'CLIPTextEncode','inputs':{'clip':['1',1],'text':prompt}},'3':{'class_type':'CLIPTextEncode','inputs':{'clip':['1',1],'text':neg}},
     '4':{'class_type':'EmptyLatentImage','inputs':{'width':w,'height':h,'batch_size':1}},
     '5':{'class_type':'KSampler','inputs':{'model':['1',0],'positive':['2',0],'negative':['3',0],'latent_image':['4',0],'seed':seed,'steps':steps,'cfg':cfg,'sampler_name':'dpmpp_2m','scheduler':'karras','denoise':1}},
     '6':{'class_type':'VAEDecode','inputs':{'samples':['5',0],'vae':['1',2]}},'7':{'class_type':'SaveImage','inputs':{'images':['6',0],'filename_prefix':'set_'+name}}}
    return name,post('/prompt',{'prompt':g})['prompt_id']
def fetch(jobs,limit=900):
    t=time.time()
    while jobs and time.time()-t<limit:
        for name,pid in list(jobs):
            h=json.load(urllib.request.urlopen(U+'/history/'+pid,timeout=30)).get(pid)
            if h and h.get('outputs'):
                i=next(iter(h['outputs'].values()))['images'][0];open(f'out/{name}.png','wb').write(urllib.request.urlopen(f"{U}/view?filename={i['filename']}&subfolder={i['subfolder']}&type={i['type']}",timeout=60).read());jobs.remove((name,pid));print(name,round(time.time()-t),flush=True)
            elif h and h.get('status',{}).get('status_str')=='error':print('ERROR',name);jobs.remove((name,pid))
        time.sleep(2)
