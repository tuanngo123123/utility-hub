globalThis.process ??= { env: {}, platform: "browser", argv: [], cwd: () => "/", version: "", versions: {}, nextTick: (f, ...a) => queueMicrotask(() => f(...a)) };
globalThis.Buffer ??= class Buffer extends Uint8Array {
  static from(data, enc, len) {
    if (typeof data === 'string') {
      if (enc === 'base64') { const bin = atob(data); const u = new Uint8Array(bin.length); for (let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return Buffer.from(u); }
      if (enc === 'hex') { const u = new Uint8Array(data.length/2); for (let i=0;i<u.length;i++) u[i]=parseInt(data.slice(i*2,i*2+2),16); return Buffer.from(u); }
      return Buffer.from(new TextEncoder().encode(data));
    }
    if (data instanceof ArrayBuffer) return new Buffer(new Uint8Array(data, enc||0, len));
    if (ArrayBuffer.isView(data)) return new Buffer(new Uint8Array(data.buffer, data.byteOffset, data.byteLength).slice());
    return new Buffer(Uint8Array.from(data));
  }
  static alloc(n, fill) { const b = new Buffer(n); if (fill) b.fill(typeof fill==='number'?fill:0); return b; }
  static concat(list, total) { const len = total ?? list.reduce((s,c)=>s+c.length,0); const out = new Buffer(len); let o=0; for (const c of list){ out.set(c,o); o+=c.length; } return out; }
  static isBuffer(x) { return x instanceof Buffer; }
  static byteLength(s) { return new TextEncoder().encode(s).length; }
  toString(enc) {
    if (enc === 'base64') { let bin=''; for (let i=0;i<this.length;i+=8192) bin += String.fromCharCode(...this.subarray(i,i+8192)); return btoa(bin); }
    if (enc === 'hex') return [...this].map(b=>b.toString(16).padStart(2,'0')).join('');
    return new TextDecoder().decode(this);
  }
};
import{a,b,c,d,e,f,g,h,i,j,k,l,m,n,o}from"./chunk-RJ2553LS.js";import"./chunk-HEMWSW73.js";export{a as closeSync,o as default,l as dirname,i as existsSync,k as homedir,m as join,h as mkdirSync,j as open,b as openSync,c as readFileSync,d as readSync,e as readdirSync,n as spawnSync,f as statSync,g as writeFileSync};
