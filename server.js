const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.static(__dirname));
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
let conductores = []; let chats = []; let alertas = [];
io.on('connection', (socket) => {
  socket.emit('init', { conductores, chats, alertas });
  socket.on('registro', (data) => { data.id = socket.id; data.activo = true; conductores.push(data); io.emit('actualizar_conductores', conductores); });
  socket.on('pago', ({ conductorId, plan }) => {
    let dias = plan.includes('1 mes') ? 30 : plan.includes('6') ? 180 : 365;
    let vence = new Date(); vence.setDate(vence.getDate() + dias);
    let c = conductores.find(x => x.nombre === conductorId);
    if(c){ c.suscripcion = plan + ' - ACTIVA'; c.vence = vence.toLocaleDateString('es-AR'); }
    io.emit('pago_recibido', { conductorId, plan, vence: vence.toLocaleDateString('es-AR') });
    io.emit('actualizar_conductores', conductores);
  });
  socket.on('chat', (msg) => { chats.push(msg); io.emit('nuevo_chat', msg); });
  socket.on('sos', (data) => { alertas.push(data); io.emit('ALERTA_SOS', data); });
  socket.on('estoy_bien', (data) => { io.emit('ESTOY_BIEN', data); });
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('NUBE corriendo'));