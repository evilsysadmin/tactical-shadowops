import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HELP_NOTES,notePosition,tuckNote} from '../src/quietHelp.js';
test('a note opens under its question mark and never leaves the window',()=>{
 const view={width:800,height:600},note={width:300,height:100};
 assert.deepEqual(notePosition({left:40,top:20,bottom:42},note,view),{left:40,top:50});
 assert.deepEqual(notePosition({left:780,top:560,bottom:582},note,view),{left:492,top:452});
});
test('without popovers the instructions simply stay visible; ids exist in the page',()=>{
 assert.equal(tuckNote({ownerDocument:{}},null,'x'),null);
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 for(const [note,anchor,label] of HELP_NOTES){assert.ok(label);for(const s of [note,anchor].filter(Boolean))for(const m of s.matchAll(/[#.]([a-z][\w-]+)/g))assert.ok(html.includes(m[1]),m[1]);}
});
