import test from 'node:test';
import assert from 'node:assert/strict';
import {CLINIC_PHOTO_CROP,clinicPhotoStyle,showClinicPhoto} from '../src/clinicPhoto.js';

test('the crop maps to background size and position on the panorama',()=>{
 const {size,position}=clinicPhotoStyle({left:.25,top:.5,width:.5,height:.5});
 assert.equal(size,'200% auto');
 assert.equal(position,'50% 100%');
 const crop=CLINIC_PHOTO_CROP;
 assert.ok(crop.left+crop.width<=1&&crop.top+crop.height<=1,'crop stays inside the panorama');
});
test('the infirmary figure switches to the photo only with a figure and a url',()=>{
 const props={},figure={dataset:{},style:{setProperty:(k,v)=>{props[k]=v;}}};
 assert.equal(showClinicPhoto(figure,'https://example.test/h.webp'),true);
 assert.equal(figure.dataset.photo,'ready');
 assert.equal(props['--clinic-photo'],'url("https://example.test/h.webp")');
 assert.ok(props['--clinic-photo-size'].endsWith(' auto'));
 assert.equal(showClinicPhoto(null,'x'),false);
 assert.equal(showClinicPhoto({dataset:{}},''),false);
});
