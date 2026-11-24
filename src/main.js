import Phaser from 'phaser';
import {MAP,makeSim} from './sim.js';
const S=48,W=20*S,H=13*S;
let sim=makeSim(MAP),gfx,scene,lastEvent=0,audio;
const el=id=>document.getElementById(id);
function tone(freq=420){try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.frequency.setValueAtTime(freq,audio.currentTime);g.gain.setValueAtTime(.05,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.13);}catch{}}
function sync(){const s=sim.state;el('pause').textContent=s.paused?'▶ Ejecutar':'Ⅱ Pausa';el('a0').setAttribute('aria-pressed',s.selected===0);el('a1').setAttribute('aria-pressed',s.selected===1);el('quiet').setAttribute('aria-pressed',s.crouch);el('status').textContent=s.message+' | '+(s.paused?'PAUSA TÁCTICA':s.phase==='active'?'EN CURSO':s.phase==='won'?'ÉXITO':'ALARMA')+' | '+Math.floor(s.time)+' s | Detección máxima '+Math.round(s.alert*100)+'%';}
function select(i){sim.state.selected=i;tone(550);sync();}
function toggle(){if(sim.state.phase==='active'){sim.state.paused=!sim.state.paused;tone(300);sync();}}
function quiet(){sim.state.crouch=!sim.state.crouch;tone(240);sync();}
function reset(){sim=makeSim(MAP);lastEvent=0;sync();}
el('a0').onclick=()=>select(0);el('a1').onclick=()=>select(1);el('pause').onclick=toggle;el('quiet').onclick=quiet;el('restart').onclick=reset;
function cone(g){const a=g.angle,range=sim.state.crouch?3:4.3;gfx.fillStyle(0xeab35f,.13);gfx.beginPath();gfx.moveTo(g.x*S,g.y*S);for(let i=0;i<=32;i++){const angle=a-.62+1.24*i/32;let r=0;for(let d=.05;d<=range;d+=.05){if(sim.cell(Math.floor(g.x+Math.cos(angle)*d),Math.floor(g.y+Math.sin(angle)*d))==='#')break;r=d;}gfx.lineTo((g.x+Math.cos(angle)*r)*S,(g.y+Math.sin(angle)*r)*S);}gfx.closePath();gfx.fillPath();}
function render(){const s=sim.state;gfx.clear();
 for(let y=0;y<sim.h;y++)for(let x=0;x<sim.w;x++){const c=sim.cell(x,y);gfx.fillStyle(c==='#'?0x53616a:(x+y)%2?0x222d34:0x26323a);gfx.fillRect(x*S,y*S,S-1,S-1);if(c==='#'){gfx.fillStyle(0x84949b,.35);gfx.fillRect(x*S,y*S,S-1,4);}if(c==='+'){gfx.fillStyle(0x8e7956);gfx.fillRect(x*S+3,y*S+3,S-6,5);}}
 gfx.fillStyle(0x2c9979,.22);gfx.fillCircle(sim.exit.x*S,sim.exit.y*S,1.55*S);gfx.lineStyle(2,0x72d8af);gfx.strokeCircle(sim.exit.x*S,sim.exit.y*S,1.55*S);
 if(s.carrier===null){gfx.fillStyle(0xecc36b);gfx.fillRect(sim.objective.x*S-11,sim.objective.y*S-8,22,16);gfx.lineStyle(1,0x785a26);gfx.lineBetween(sim.objective.x*S-11,sim.objective.y*S-8,sim.objective.x*S,sim.objective.y*S);}
 for(const g of s.guards)cone(g);
 for(const a of s.agents){gfx.lineStyle(2,a===s.agents[s.selected]?0x89e5d6:0x6895a3,.8);let p=a;for(const t of a.route){gfx.lineBetween(p.x*S,p.y*S,t.x*S,t.y*S);p=t;}if(a.route.length){gfx.strokeCircle(p.x*S,p.y*S,5);}}
 for(const g of s.guards){gfx.fillStyle(0xb06452);gfx.fillCircle(g.x*S,g.y*S,11);gfx.lineStyle(4,0xf4b49b);gfx.lineBetween(g.x*S,g.y*S,(g.x+.30*Math.cos(g.angle))*S,(g.y+.30*Math.sin(g.angle))*S);}
 s.agents.forEach((a,i)=>{const x=a.x*S,y=a.y*S;gfx.fillStyle(i===0?0x68c7bb:0x6498c7);gfx.fillCircle(x,y,12);if(i===s.selected){gfx.lineStyle(2,0xe0f8e4);gfx.strokeCircle(x,y,17);}if(s.carrier===i){gfx.fillStyle(0xf2cc70);gfx.fillRect(x+8,y-13,9,8);}if(a.exposure>0){gfx.fillStyle(0x171b20);gfx.fillRect(x-17,y-24,34,5);gfx.fillStyle(0xf3ab52);gfx.fillRect(x-17,y-24,34*a.exposure,5);}});
 if(s.paused&&s.phase==='active'){gfx.lineStyle(3,0x6ebeb1,.5);gfx.strokeRect(2,2,W-4,H-4);}if(s.phase!=='active'){gfx.lineStyle(5,s.phase==='won'?0x70e0aa:0xdf7466);gfx.strokeRect(3,3,W-6,H-6);}
}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:W,height:H,backgroundColor:'#182127',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:{create(){scene=this;gfx=this.add.graphics();this.input.on('pointerdown',p=>{if(sim.state.phase!=='active')return;const x=p.worldX/S,y=p.worldY/S;const hit=sim.state.agents.findIndex(a=>Math.hypot(a.x-x,a.y-y)<.4);if(hit>=0)select(hit);else{tone(sim.order(x,y)?390:125);sync();}});this.input.keyboard.on('keydown',e=>{if(e.repeat||e.target?.tagName==='BUTTON')return;if(e.code==='Space'){e.preventDefault();toggle();}else if(e.code==='Digit1')select(0);else if(e.code==='Digit2')select(1);else if(e.code==='KeyC')quiet();else if(e.code==='KeyR')reset();});sync();},update(_,ms){sim.tick(ms/1000);if(sim.state.events.length!==lastEvent){lastEvent=sim.state.events.length;tone(sim.state.phase==='failed'?110:sim.state.phase==='won'?800:620);}render();sync();}}});
