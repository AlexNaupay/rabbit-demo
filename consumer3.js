const amqp = require('amqplib');

async function iniciarConsumidorI3() {
    const conn = await amqp.connect('amqp://localhost');
    const ch = await conn.createChannel();

    // await ch.assertQueue('limited_queue');
    await ch.checkQueue('unlimited_queue');
    ch.prefetch(2); // Menos concurrencia por ser servicio limitado

    console.log(' 🚧 I3 (Respaldo Limitado) activo...');

    ch.consume('limited_queue', async (msg) => {
        let content = msg.content.toString();
        if (content !== null) {
            console.log(` ⚠️ I3: Procesando emergencia: ${content}`);

            await new Promise(res => setTimeout(res, 1000));

            console.log(` ✅ I3: Mensaje procesado con éxito. ${content}`);
            ch.ack(msg);
        }
    });
}

iniciarConsumidorI3();