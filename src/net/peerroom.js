// Salas por internet SIN Claude (para la página web de GitHub Pages).
// Usa WebRTC con PeerJS: la compu anfitriona "toma" el nombre de la sala en el
// servidor gratuito de PeerJS y los celulares se conectan directo a ella.
// Imita lo poco que usamos de la capacidad "room" de Claude: join(nombre) ->
// { presence(patch), onPeers(fn), leave() }.

const PREFIX = 'stick-legends-sebasmonsu-';
let loading = null;

function loadPeerJs() {
  if (window.Peer) return Promise.resolve(window.Peer);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = new URL('../vendor/peerjs.min.js', import.meta.url).href;
      s.onload = () => (window.Peer ? resolve(window.Peer) : reject(new Error('peerjs')));
      s.onerror = () => reject(new Error('peerjs'));
      document.head.appendChild(s);
    });
  }
  return loading;
}

// opciones del servidor (para pruebas se puede cambiar con window.STICK_PEER_SERVER)
function peerOptions() {
  return { debug: 0, ...(window.STICK_PEER_SERVER || {}) };
}

function openPeer(Peer, id) {
  return new Promise((resolve, reject) => {
    const peer = id ? new Peer(id, peerOptions()) : new Peer(peerOptions());
    const timer = setTimeout(() => { peer.destroy(); reject(new Error('timeout')); }, 12000);
    peer.once('open', () => { clearTimeout(timer); resolve(peer); });
    peer.once('error', (e) => { clearTimeout(timer); peer.destroy(); reject(e); });
  });
}

class PeerChannel {
  constructor(peer) {
    this.peer = peer;
    this.mine = {};
    this.conns = new Map(); // id -> DataConnection abierta
    this.peers = new Map(); // id -> { peer, presence, sameTab, updatedAt }
    this.fns = [];
    peer.on('disconnected', () => { try { peer.reconnect(); } catch { /* nada */ } });
  }

  emit(ch) {
    const change = { peers: [...this.peers.values()], joined: [], left: [], updated: [], ...ch };
    this.fns.forEach((fn) => { try { fn(change); } catch (e) { console.error(e); } });
  }

  attach(conn) {
    conn.on('open', () => {
      this.conns.set(conn.peer, conn);
      conn.send({ t: 'p', p: this.mine });
    });
    conn.on('data', (m) => {
      if (!m || m.t !== 'p' || typeof m.p !== 'object') return;
      const had = this.peers.has(conn.peer);
      const p = { peer: conn.peer, presence: m.p, sameTab: false, isMe: false, updatedAt: Date.now() };
      this.peers.set(conn.peer, p);
      this.emit(had ? { updated: [p] } : { joined: [p] });
    });
    const gone = () => {
      this.conns.delete(conn.peer);
      const p = this.peers.get(conn.peer);
      if (p) { this.peers.delete(conn.peer); this.emit({ left: [p] }); }
    };
    conn.on('close', gone);
    conn.on('error', gone);
  }

  async presence(patch) {
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) delete this.mine[k]; else this.mine[k] = v;
    }
    const msg = { t: 'p', p: this.mine };
    for (const c of this.conns.values()) { try { if (c.open) c.send(msg); } catch { /* nada */ } }
  }

  onPeers(fn) {
    this.fns.push(fn);
    fn({ peers: [...this.peers.values()], joined: [...this.peers.values()], left: [], updated: [] });
    return () => { this.fns = this.fns.filter((f) => f !== fn); };
  }

  async leave() {
    this.fns = [];
    try { this.peer.destroy(); } catch { /* nada */ }
  }
}

export async function createPeerRoom() {
  const Peer = await loadPeerJs();
  return {
    kind: 'peer',
    // hub = true: la compu anfitriona (toma el nombre de la sala)
    // hub = false: un celular que entra a la sala de otro
    async join(name, { hub = false } = {}) {
      if (hub) {
        const peer = await openPeer(Peer, PREFIX + name);
        const ch = new PeerChannel(peer);
        peer.on('connection', (conn) => ch.attach(conn));
        return ch;
      }
      const peer = await openPeer(Peer, null);
      const ch = new PeerChannel(peer);
      await new Promise((resolve, reject) => {
        const conn = peer.connect(PREFIX + name, { reliable: true });
        const timer = setTimeout(() => reject(new Error('timeout')), 12000);
        peer.once('error', (e) => { clearTimeout(timer); reject(e); });
        conn.once('open', () => { clearTimeout(timer); resolve(); });
        ch.attach(conn);
      }).catch((e) => { peer.destroy(); throw e; });
      return ch;
    },
  };
}
