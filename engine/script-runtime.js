// Isolated JavaScript game-script runner. Scripts can only affect the world through
// the small message-based API exposed here; they do not receive the game's objects.
export class ScriptRuntime {
  constructor({onCreate,onLog}={}){this.onCreate=onCreate||(()=>{});this.onLog=onLog||(()=>{});this.sequence=0}
  run(source){
    const id='living-city-script-'+(++this.sequence);
    const frame=document.createElement('iframe');
    frame.setAttribute('sandbox','allow-scripts');
    frame.hidden=true;
    const safeSource=JSON.stringify(String(source));
    frame.srcdoc=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; connect-src 'none'; img-src data:"><script>
      const channel=${JSON.stringify(id)};
      const send=(type,data)=>parent.postMessage({channel,type,data},'*');
      const game=Object.freeze({
        createBox(spec={}){send('createBox',spec)},
        createSphere(spec={}){send('createSphere',spec)},
        createCylinder(spec={}){send('createCylinder',spec)},
        log(message){send('log',String(message))},
        version:'0.1'
      });
      try { (new Function('game', ${safeSource}))(game); send('log','Script finished.'); }
      catch(error){send('log','Script error: '+error.message)}
    <\/script>`;
    const listener=event=>{
      const message=event.data;
      if(!message||message.channel!==id)return;
      if(['createBox','createSphere','createCylinder'].includes(message.type)){
        const s=message.data||{};
        const validArray=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
        if(typeof s.name!=='string'||!validArray(s.position,3)||!validArray(s.size,3)||s.size.some(v=>v<=0||v>20)){
          this.onLog('Rejected object: provide name, three numeric position values, and positive size values up to 20.');return;
        }
        this.onCreate({...s,shape:message.type});
        this.onLog('Created '+s.name+'. Residents can discover it.');
      }else if(message.type==='log')this.onLog(message.data);
    };
    addEventListener('message',listener);
    document.body.appendChild(frame);
    setTimeout(()=>{removeEventListener('message',listener);frame.remove()},1500);
  }
}
