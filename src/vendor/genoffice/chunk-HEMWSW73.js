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
var g=Object.create;var f=Object.defineProperty;var h=Object.getOwnPropertyDescriptor;var i=Object.getOwnPropertyNames;var j=Object.getPrototypeOf,k=Object.prototype.hasOwnProperty;var m=(a=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(a,{get:(b,c)=>(typeof require<"u"?require:b)[c]}):a)(function(a){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+a+'" is not supported')});var n=(a,b)=>()=>(b||a((b={exports:{}}).exports,b),b.exports);var l=(a,b,c,e)=>{if(b&&typeof b=="object"||typeof b=="function")for(let d of i(b))!k.call(a,d)&&d!==c&&f(a,d,{get:()=>b[d],enumerable:!(e=h(b,d))||e.enumerable});return a};var o=(a,b,c)=>(c=a!=null?g(j(a)):{},l(b||!a||!a.__esModule?f(c,"default",{value:a,enumerable:!0}):c,a));export{m as a,n as b,o as c};
