#!/usr/bin/env python3
"""Publish the game's own art and sounds to the public R2 bucket.

Every file in public/art, public/audio and public-remote is stored once under a
name that carries its content hash, so nothing already published is ever
replaced. What is in public-remote never travels with the game: the package has
a limit of 299 files, and those drawings always come from the bucket.
src/publishedArt.js then says which files the live game may take from there.
Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in the environment.
"""
import concurrent.futures,hashlib,json,os,pathlib,sys,urllib.error,urllib.request
ROOT=pathlib.Path(__file__).resolve().parent.parent
BUCKET,PREFIX='tactical-shadowops-assets','game/v1/'
PUBLIC='https://pub-f0be1794299649a098887e77cc80047e.r2.dev/'
TYPES={'.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.m4a':'audio/mp4'}
REMOTE=ROOT/'public-remote'
files=sorted(p for d in (ROOT/'public'/'art',ROOT/'public'/'audio',REMOTE) for p in d.rglob('*') if p.suffix in TYPES)
def row(path):
    name=path.relative_to(REMOTE if REMOTE in path.parents else ROOT/'public');mark=hashlib.sha256(path.read_bytes()).hexdigest()[:10]
    return path,name.as_posix(),mark,PREFIX+name.with_suffix('').as_posix()+'.'+mark+name.suffix
rows=[row(p) for p in files]
api='https://api.cloudflare.com/client/v4/accounts/'+os.environ['CLOUDFLARE_ACCOUNT_ID']+'/r2/buckets/'+BUCKET+'/objects/'
def online(entry):
    path,name,mark,key=entry
    try:
        with urllib.request.urlopen(urllib.request.Request(PUBLIC+key,headers={'User-Agent':'tactical-art-publisher'}),timeout=40) as r:
            return hashlib.sha256(r.read()).hexdigest()[:10]==mark
    except urllib.error.HTTPError:return False
def send(entry):
    path,name,mark,key=entry
    if online(entry):return 'kept'
    request=urllib.request.Request(api+key,data=path.read_bytes(),method='PUT',headers={'Authorization':'Bearer '+os.environ['CLOUDFLARE_API_TOKEN'],
        'cf-r2-jurisdiction':'eu','Content-Type':TYPES[path.suffix],'Cache-Control':'public, max-age=31536000, immutable'})
    with urllib.request.urlopen(request,timeout=60):pass
    if not online(entry):raise RuntimeError('not readable after upload: '+key)
    return 'sent'
with concurrent.futures.ThreadPoolExecutor(6) as pool:done=list(pool.map(send,rows))
lines=['// Written by scripts/publish-art.py. A changed or new drawing that is not','// published yet simply has no line here and is served with the game.','export const PUBLISHED_ART=Object.freeze({']
lines+=[' '+json.dumps(name)+':'+json.dumps(mark)+',' for _,name,mark,_ in rows]
lines+=['});','// Only in the bucket: no copy in the game package.','export const REMOTE_ART=Object.freeze([']
lines+=[' '+json.dumps(name)+',' for path,name,_,_ in rows if REMOTE in path.parents]
(ROOT/'src/publishedArt.js').write_text('\n'.join(lines)+'\n]);\n')
print(json.dumps({'files':len(rows),'sent':done.count('sent'),'kept':done.count('kept')}))
