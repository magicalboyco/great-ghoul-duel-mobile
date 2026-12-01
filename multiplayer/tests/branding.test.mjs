import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const root=new URL('../../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');

test('published game is independently branded without third-party game names',()=>{
  const html=read('index.html');
  assert.match(html,/<title>Spooktacular Showdown — The Boo Crew \| Joy Haus<\/title>/);
  assert.match(html,/✦ JOY HAUS PRESENTS ✦/);
  assert.doesNotMatch(html,/<title>[^<]*Alpha\s*35/i);
  assert.doesNotMatch(html,/Google's 2018 Halloween Doodle|The Great Ghoul Duel|My Little Pony|Hasbro/i);
  assert.match(html,/Spooktacular Showdown is an independent game from Joy Haus/);
  // Existing rooms and saved server overrides must survive a branding pass.
  assert.match(html,/ghost-duel-rooms\.jonathanjoyner\.workers\.dev/);
  assert.match(html,/ghost-duel-server-url/);
});

test('retired menu preview redirects while preserving room invitation codes',()=>{
  const html=read('preview/start-menu/index.html');
  assert.match(html,/meta name="robots" content="noindex, follow"/);
  assert.match(html,/new URL\('\.\.\/\.\.\/', window\.location\.href\)/);
  assert.match(html,/destination\.search = window\.location\.search/);
  assert.match(html,/destination\.hash = window\.location\.hash/);
  assert.doesNotMatch(html,/Google's 2018 Halloween Doodle|My Little Pony|Hasbro|ALPHA 35/i);
});

test('precise historical credits and font licensing remain transparent',()=>{
  const attribution=read('ATTRIBUTIONS.md');
  assert.match(attribution,/Spooktacular Showdown — The Boo Crew/);
  assert.match(attribution,/Google's 2018 Halloween Doodle, \*The Great Ghoul Duel\*/);
  assert.match(attribution,/My Little Pony/);
  assert.match(attribution,/Caprasimo.*SIL Open Font License 1\.1/);
  assert.match(attribution,/Fredoka.*SIL Open Font License 1\.1/);
  const multiplayerDoc=read('multiplayer/README.md');
  assert.match(multiplayerDoc,/^# Spooktacular Showdown — online multiplayer/m);
  assert.doesNotMatch(multiplayerDoc,/# Ghost Duel|Open Ghost Duel's menu/i);
});
