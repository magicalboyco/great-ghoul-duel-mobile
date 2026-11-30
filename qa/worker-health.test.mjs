import test from 'node:test';
import assert from 'node:assert/strict';

/**
 * Read-only health check against deployed multiplayer Worker.
 * No room is created, no client token is transmitted or logged.
 */
const service='https://ghost-duel-rooms.jonathanjoyner.workers.dev/health';
test('live multiplayer Worker exposes the three playable modes and CORS', {timeout:12000},async()=>{
  const response=await fetch(service,{
    method:'GET',
    headers:{Origin:'https://magicalboyco.github.io',Accept:'application/json'},
    cache:'no-store',
    signal:AbortSignal.timeout(9500)
  });
  assert.equal(response.status,200,'Worker health HTTP status');
  assert.match(response.headers.get('content-type')||'',/application\/json/);
  assert.equal(response.headers.get('access-control-allow-origin'),'*',
    'Pages browser clients must be permitted to read the Worker response');
  const body=await response.json();
  assert.equal(body.ok,true,'Worker reports healthy');
  assert.ok(typeof body.service==='string'&&body.service.startsWith('ghost-duel-'),
    'Expected Ghost Duel Worker; not an unrelated endpoint');
  for(const mode of ['classic','coop','fourway'])
    assert.ok(body.modes?.includes(mode),'Missing multiplayer mode: '+mode);
  assert.equal(body.rematchVoting,true,'Multiplayer rematch voting supported');
  console.log('Verified modes:',body.modes.join(', '),'; service:',body.service);
});
