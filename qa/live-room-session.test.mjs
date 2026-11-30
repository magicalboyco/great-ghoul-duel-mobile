import test from 'node:test';
import assert from 'node:assert/strict';

/**
 * Exercises a temporary real Cloudflare Durable Objects room.
 * No leaderboard writes or credentials are stored.
 * The test closes both WebSockets; reservations expire automatically.
 */
const origin='https://ghost-duel-rooms.jonathanjoyner.workers.dev';
const timeoutMs=10000;

function receive(socket, predicate){
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>finish(new Error('Timed out waiting for Worker message')),timeoutMs);
    const onMessage=event=>{
      let message;try{message=JSON.parse(String(event.data))}catch{return}
      if(message.type==='error')return finish(new Error('Worker returned error: '+message.reason));
      if(predicate(message))finish(null,message);
    };
    const onError=()=>finish(new Error('WebSocket connection failed'));
    const onClose=()=>finish(new Error('WebSocket closed before expected reply'));
    function finish(err,value){
      clearTimeout(timeout);
      socket.removeEventListener('message',onMessage);
      socket.removeEventListener('error',onError);
      socket.removeEventListener('close',onClose);
      if(err)reject(err);else resolve(value);
    }
    socket.addEventListener('message',onMessage);
    socket.addEventListener('error',onError);
    socket.addEventListener('close',onClose);
  });
}
function opened(socket){
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error('WebSocket open timeout')),timeoutMs);
    socket.addEventListener('open',()=>{clearTimeout(timer);resolve()},{once:true});
    socket.addEventListener('error',()=>{clearTimeout(timer);reject(new Error('WebSocket open error'))},{once:true});
  });
}
test('two real devices can join, start, relay input and finish a private room',{timeout:50000},async()=>{
  const sockets=[];
  try{
    const response=await fetch(origin+'/rooms',{
      method:'POST',
      headers:{Origin:'https://magicalboyco.github.io','Content-Type':'application/json'},
      body:JSON.stringify({mode:'classic'}),
      signal:AbortSignal.timeout(timeoutMs)
    });
    assert.equal(response.status,201,'Room creation should return Created');
    const reserved=await response.json();
    assert.match(reserved.code,/^[A-Z2-9]{6}$/);
    assert.equal(reserved.hostToken.length,48);
    const initial=await fetch(origin+'/rooms/'+reserved.code,{signal:AbortSignal.timeout(timeoutMs)});
    assert.equal(initial.status,200);
    assert.equal((await initial.json()).mode,'classic');

    const url=origin.replace('https://','wss://')+'/room/'+reserved.code;
    const host=new WebSocket(url);sockets.push(host);await opened(host);
    const hostWelcome=receive(host,msg=>msg.type==='welcome');
    host.send(JSON.stringify({type:'hello',role:'host',token:reserved.hostToken,name:'QA Host'}));
    assert.equal((await hostWelcome).seat,0);

    const guest=new WebSocket(url);sockets.push(guest);await opened(guest);
    const guestWelcome=receive(guest,msg=>msg.type==='welcome');
    const hostRoster=receive(host,msg=>msg.type==='roster'&&msg.seats?.length===2);
    guest.send(JSON.stringify({type:'hello',role:'guest',name:'QA Guest'}));
    const welcome=await guestWelcome;
    assert.notEqual(welcome.seat,0);
    const roster=await hostRoster;
    assert.deepEqual(roster.seats.slice().sort((a,b)=>a-b),[0,welcome.seat].sort((a,b)=>a-b));

    const prepareHost=receive(host,msg=>msg.type==='prepare');
    const prepareGuest=receive(guest,msg=>msg.type==='prepare');
    host.send(JSON.stringify({type:'start'}));
    const prepared=await prepareHost;
    assert.equal(prepared.mode,'classic');
    assert.equal((await prepareGuest).roundId,prepared.roundId);

    const startHost=receive(host,msg=>msg.type==='start');
    const startGuest=receive(guest,msg=>msg.type==='start');
    host.send(JSON.stringify({type:'ready',roundId:prepared.roundId}));
    guest.send(JSON.stringify({type:'ready',roundId:prepared.roundId}));
    const started=await startHost;
    assert.equal((await startGuest).roundId,started.roundId);

    const hostInput=receive(host,msg=>msg.type==='input'&&msg.seq===1);
    guest.send(JSON.stringify({type:'input',seq:1,x:.4,y:0}));
    const relayed=await hostInput;
    assert.equal(relayed.seat,welcome.seat);
    assert.equal(relayed.x,.4);
    const guestAck=receive(guest,msg=>msg.type==='controlAck'&&msg.seq===1);
    host.send(JSON.stringify({type:'controlAck',seat:welcome.seat,seq:1}));
    await guestAck;

    const finishedHost=receive(host,msg=>msg.type==='finish');
    const finishedGuest=receive(guest,msg=>msg.type==='finish');
    host.send(JSON.stringify({type:'finish'}));
    await Promise.all([finishedHost,finishedGuest]);
    const after=await fetch(origin+'/rooms/'+reserved.code,{signal:AbortSignal.timeout(timeoutMs)});
    assert.equal(after.status,200);
    assert.equal((await after.json()).started,false);
    console.log('Live session validated: reservation, two-player lobby, start, input relay, ack, finish');
  }finally{
    for(const socket of sockets){
      try{if(socket.readyState===WebSocket.OPEN)socket.close(1000,'QA finished')}catch{}
    }
  }
});
