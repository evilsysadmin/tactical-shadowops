import test from 'node:test';
import assert from 'node:assert/strict';
import {serialOptionLabel,serialAppearancePreview,serialConfigurationLabel,serialGameProfilePreview} from '../src/weaponSerialView.js';
test('serial selector displays condition and special edition only when identified',()=>{
 const unit={serial:52,condition:92,edition:{id:'selecta',sourceRun:12}};
 assert.equal(serialOptionLabel({...unit,identified:true}),'Unidad #52 · 92/100 · Serie Selecta');
 assert.equal(serialOptionLabel({...unit,identified:false}),'Unidad #52 · Pendiente de análisis');
 assert.equal(serialOptionLabel({serial:37,condition:64,identified:true}),'Unidad #37 · 64/100');
});

test('serial inspection uses the same family overlay and hides unknown appearance',()=>{
 const first=serialAppearancePreview({serial:1,identified:true},'kyonshang');
 const second=serialAppearancePreview({serial:2,identified:true},'kyonshang');
 assert.ok(first&&second);
 assert.equal(first.base,second.base);assert.notEqual(first.overlay,second.overlay);
 assert.match(first.label,/Cachas/);
 assert.equal(serialAppearancePreview({serial:1,identified:false},'kyonshang'),null);
 assert.equal(serialAppearancePreview({serial:1,identified:true},'invented'),null);
 assert.equal(serialAppearancePreview({serial:null,identified:true},'kyonshang'),null);
});

import {lootAppearanceSeed} from '../src/lootAppearance.js';
import {weaponAppearancePreview} from '../src/weaponPatina.js';
test('recovered appearance and historical marks match the source across serial reassignment',()=>{
 const appearanceSeed=lootAppearanceSeed(9,'body:0:1');
 const unit={serial:37,identified:true,appearanceSeed,serviceUses:250};
 const preview=serialAppearancePreview(unit,'kyonshang');
 assert.equal(preview.kind,'model');
 assert.equal(preview.overlay,weaponAppearancePreview('kyonshang','pistols',appearanceSeed,250).overlay);
 assert.equal(serialAppearancePreview({...unit,serial:99},'kyonshang').overlay,preview.overlay);
 assert.match(preview.label,/Pátina de servicio: 3 marcas/);
 assert.equal(serialAppearancePreview({...unit,identified:false},'kyonshang'),null);
});

import {rackConfigurationLabel} from '../src/squadStockView.js';
test('briefing and rack share recorded game configuration wording and conceal unknown units',()=>{
 for(const configuration of [{version:1,caliber:'factory',magazine:'factory'},{version:1,caliber:'light',magazine:'compact'},{version:99}]){
  const unit={serial:3,model:'mp5',identified:true,configuration};
  assert.equal(serialConfigurationLabel(unit),rackConfigurationLabel(unit));
  assert.equal(serialConfigurationLabel({...unit,identified:false}),null);
 }
 assert.equal(serialConfigurationLabel(undefined),null);
 assert.equal(serialConfigurationLabel({identified:true}),'Configuración no disponible');
});

test('briefing game balance preview compares the exact known serial with the same accessory',()=>{
 const unit={serial:3,identified:true,configuration:{version:1,caliber:'light',magazine:'compact'}};
 assert.match(serialGameProfilePreview(unit,'mp5'),/Vista previa de balance \(no activa\):/);
 assert.match(serialGameProfilePreview(unit,'mp5'),/Daño de juego.*Capacidad.*Reserva inicial/);
 assert.notEqual(serialGameProfilePreview(unit,'mp5','optic'),serialGameProfilePreview(unit,'mp5'));
 assert.equal(serialGameProfilePreview(unit,'mp5','extended-mag'),'Vista previa no disponible con el accesorio seleccionado.');
 assert.equal(serialGameProfilePreview({...unit,identified:false},'mp5'),null);
 assert.equal(serialGameProfilePreview({...unit,configuration:{version:99}},'mp5'),null);
 assert.equal(serialGameProfilePreview({...unit,configuration:{version:1,caliber:'factory',magazine:'factory'}},'mp5'),null);
 assert.equal(serialGameProfilePreview(unit,'missing'),null);
});
