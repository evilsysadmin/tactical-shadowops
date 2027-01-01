from compose import *
m=Map(sys.argv[1]);a=tex('garage',5,.62,.35);p=tex('pubwood',4,1.15,.9);c=tex('carpetred',3,.85,.8);o=tex('oily',5,.9,.7)
m.floor(a,0,0,6.5,5.5);m.floor(p,6.5,0,9,8.5);m.floor(p,0,5.5,20,3);m.floor(c,15.5,0,4.5,5.5);m.floor(o,0,8.5,6.5,4.5);m.floor(tex('ware',5,.8,.7),6.5,8.5,7,4.5);m.floor(p,13.5,8.5,6.5,4.5)
P=m.put
def green(n):
    a=np.asarray(Image.open(f'out/{n}.png').convert('RGB'),'float32').copy();H,W=a.shape[:2];r=a[...,0]/(a[...,2]+1);z=np.zeros((H,W),bool);z[int(H*.17):int(H*.83),int(W*.09):int(W*.91)]=1
    q=z&(r>1.7)&(a.max(2)<235);l=a[q].mean(1)/110;a[q]=np.stack([26*l,112*l,70*l],1);Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'out/{n}_g.png')
green('p_pool_55');green('p_pool_68')
P('p_books_55',17.5,1.2,2.8,h=.4,mask='m_books',bright=.9)
P('p_chopper_68',5,1.55,1.95,mask='m_chopper',bright=1.15);P('p_crates_68',2.5,3.5,.95,mask='m_crates')
P('p_pool_55_g',10,2.5,1.96,h=.98,mask='m_pool');P('p_pool_68_g',13,2.5,1.96,180,h=.98,mask='m_pool')
P('p_bar_55',11,4.5,3.97,180,h=1.1,mask='m_bar')
P('p_sofa3_55',7.5,5.5,.95,h=.6,mask='m_sofa3',bright=.7);P('p_juke_55',14.5,5.5,.95,mask='m_juke',bright=1.15);P('p_juke_68',1.5,7.5,.9,mask='m_juke',bright=1.1)
P('p_beer_55',6.5,7.5,.92,mask='m_beer');P('p_beer_68',13.5,7.5,.92,90,mask='m_beer');P('p_drums_68',17.5,7.5,.96,mask='m_drums')
P('p_chopper_55',3,10.5,1.95,180,mask='m_chopper',bright=1.15);P('p_chest_55',4.5,10.5,.9,mask='m_chest')
P('p_crates_55',8.5,10.5,.97,mask='m_crates');P('p_beer_55',9.5,10.5,.94,mask='m_beer');P('p_pallet_68',11.5,10.5,.97,mask='m_pallet')
P('p_bunk_55',17,10.5,1.95,h=.95,mask='m_bunk');P('p_files_68',18.5,11.5,.9,mask='m_files');P('p_files_55',16.5,4.5,.9,mask='m_files')
m.light(.72,[(3,2.5,3.5,'#b9cbe0',.5),(10,2.4,3.2,'#ffb06a',.85),(13,2.6,3.2,'#ffb06a',.85),(11,4.6,3,'#ff9a58',.5),(17.4,2.3,3,'#ffd08c',.8),(5,6.6,3.3,'#e0b88a',.5),(14,6.8,3.4,'#e0b88a',.5),(3,10.4,3.2,'#dce8ee',.75),(10,10.4,3.2,'#dce8ee',.5),(16.5,10.3,3.2,'#ffc490',.65)])
m.save(sys.argv[2])
