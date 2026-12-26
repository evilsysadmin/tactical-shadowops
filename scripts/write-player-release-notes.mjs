// Stamp the reviewed journal with the exact source SHA of the browser build.
import {writeFile} from 'node:fs/promises';
import {PLAYER_RELEASE_JOURNAL} from '../src/playerReleaseJournal.js';
import {NOTES_MAX_BYTES,validatePlayerNotes} from '../src/playerReleaseNotes.js';

const sha=process.env.VITE_SOURCE_SHA;
if(sha){
 const value={schema:1,source_sha:sha,entries:PLAYER_RELEASE_JOURNAL};
 if(!validatePlayerNotes(value,sha))throw Error('Invalid player release journal');
 const data=JSON.stringify(value)+'\n';
 if(Buffer.byteLength(data)>NOTES_MAX_BYTES)throw Error('Player release journal exceeds budget');
 await writeFile('dist/release-notes.json',data,{flag:'wx'});
 console.log('TACTICAL_PLAYER_NOTES_READY',value.entries.length);
}
