const { Server, Room } = require('colyseus');

class Mundo extends Room {
  onCreate() {
    this.maxClients = 16;
    this.jugadores = {};
    this.onMessage('estado', (client, d) => {
      const ok = d && [d.x, d.y, d.z, d.a].every(Number.isFinite) &&
        Array.isArray(d.r) && d.r.length === 9 && d.r.every(Number.isFinite);
      if (!ok) return;
      const j = { x: d.x, y: d.y, z: d.z, a: d.a, r: d.r, pj: d.pj ? 1 : 0, v: !!d.v };
      this.jugadores[client.sessionId] = j;
      this.broadcast('estado', { id: client.sessionId, ...j }, { except: client });
    });
    // el cliente pide quiénes ya estaban cuando termina de preparar sus mensajes
    this.onMessage('hola', client => client.send('todos', this.jugadores));
  }
  onLeave(client) {
    delete this.jugadores[client.sessionId];
    this.broadcast('salio', client.sessionId);
  }
}

const juego = new Server();
juego.define('mundo', Mundo);
const puerto = Number(process.env.PORT) || 2567;
juego.listen(puerto).then(() => console.log('Servidor listo en el puerto ' + puerto));
