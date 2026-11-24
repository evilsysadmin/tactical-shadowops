import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4173';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}if(i===59)throw Error('Preview unavailable');await new Promise(r=>setTimeout(r,250));}
 browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1280,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);
 const canvas=page.locator('#game canvas');
 await canvas.waitFor({state:'visible',timeout:20000});
 await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('PAUSA TÁCTICA'));
 // Allow the initial scene frame to paint before testing canvas input.
 await page.waitForFunction(()=>document.querySelector('#game').dataset.spriteState!=='loading',{},{timeout:15000});
 const assetState=await page.locator('#game').getAttribute('data-sprite-state');
 console.log('Live R2 sprite status:',assetState,await page.locator('#game').getAttribute('data-sprite-sheets'));
 await page.waitForTimeout(350);
 async function clickWorld(x,y){const b=await canvas.boundingBox();await page.mouse.click(b.x+b.width*x/20,b.y+b.height*y/13);}
 await clickWorld(3.5,2.5);
 assert.equal(await page.locator('#a1').getAttribute('aria-pressed'),'true');
 await clickWorld(7.5,2.5);
 await page.locator('#zoom-in').click();await page.locator('#zoom-in').click();
 assert.equal(await page.locator('#zoom-level').textContent(),'150%');
 await page.locator('#pan').click();
 const b=await canvas.boundingBox();
 await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5);await page.mouse.down();await page.mouse.move(b.x+b.width*.7,b.y+b.height*.65,{steps:5});await page.mouse.up();
 assert.equal(await page.locator('#a1').getAttribute('aria-pressed'),'true');
 await page.locator('#pan').click();
 await page.locator('#fit').click();assert.equal(await page.locator('#zoom-level').textContent(),'100%');
 await clickWorld(2.5,1.5);assert.equal(await page.locator('#a0').getAttribute('aria-pressed'),'true');
 await page.locator('#both').click();
 await page.locator('#stop').click();
 await page.locator('#hold').click();
 assert.equal(await page.locator('#sync-status').textContent(),'Espera: 2/2 listos');
 assert.equal(await page.locator('#go').isEnabled(),true);
 await page.locator('#go').click();
 assert.equal(await page.locator('#sync-status').textContent(),'Sin puntos de espera');
 await page.locator('#pause').click();
 await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('EN CURSO'));
 await page.locator('#pause').click();
 await page.locator('#restart').click();
 await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('PAUSA TÁCTICA'));
 await mkdir('artifacts',{recursive:true});await page.screenshot({path:'artifacts/black-envelope-desktop.png'});
 await page.setViewportSize({width:390,height:844});
 await page.waitForTimeout(350);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile horizontal overflow');
 await page.screenshot({path:'artifacts/black-envelope-mobile.png',fullPage:true});
 const fallback=await browser.newPage({viewport:{width:960,height:800}});const fallbackErrors=[];fallback.on('pageerror',e=>fallbackErrors.push(e.message));await fallback.route('**/sprites/v1/*.webp',route=>route.abort());await fallback.goto(url);await fallback.waitForFunction(()=>document.querySelector('#game').dataset.spriteState==='fallback');await fallback.locator('#pause').click();await fallback.waitForFunction(()=>document.querySelector('#status').textContent.includes('EN CURSO'));assert.deepEqual(fallbackErrors,[]);await fallback.close();
 assert.deepEqual(errors,[]);
 assert.equal(assetState,'premium','Live R2 textures must load (check bucket keys and CORS)');
 console.log('Browser smoke passed: render, canvas selection, camera, pause, restart, mobile layout');
}finally{await browser?.close();server.kill();}
