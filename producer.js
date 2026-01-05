const amqp = require('amqplib');

async function enviarMensaje(cliente, servicio, contenido) {
    const conn = await amqp.connect('amqp://localhost');
    const ch = await conn.createChannel();

    const exchange = 'internet_topic';
    const routingKey = `${cliente}.${servicio}`; // Ejemplo: cliente1.unlimited

    ch.publish(exchange, routingKey, Buffer.from(contenido), { persistent: true });

    console.log(` [x] Enviado: ${contenido} | Ruta: ${routingKey}`);

    setTimeout(() => { conn.close(); }, 500);
}

// Ejemplos:
enviarMensaje('cliente1', 'unlimited', 'Message to unlimited 1');
enviarMensaje('cliente1', 'unlimited', 'Message to unlimited 2');
//enviarMensaje('cliente2', 'I1', 'Message to I1');
//enviarMensaje('cliente2', 'I2', 'Message to I2');
//enviarMensaje('cliente2', 'I3', 'Message to I3:sat');