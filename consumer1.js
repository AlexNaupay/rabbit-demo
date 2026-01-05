const amqp = require('amqplib');

async function iniciarConsumidorIlimitado(nombre) {
    const conn = await amqp.connect('amqp://localhost');
    const ch = await conn.createChannel();

    //await ch.assertQueue('unlimited_queue');
    await ch.checkQueue('unlimited_queue');

    // try {
    //     await ch.checkQueue('unlimited_queue');
    //     console.log("La cola existe, procedo a consumir...");
    // } catch (error) {
    //     console.error("La cola no existe. Debes ejecutar el setup primero.");
    // }

    // IMPORTANTE: Permite atender N mensajes a la vez
    ch.prefetch(5);

    console.log(` 🚀 Servicio ${nombre} listo. Esperando mensajes...`);

    ch.consume('unlimited_queue', async (msg) => {
        if (msg !== null) {
            const contenido = msg.content.toString();

            // Simular una falla aleatoria del internet I1/I2
            const internetFalla = Math.random() < 0.39;

            if (internetFalla) {
                console.log(` ❌ ${nombre}: Error de conexión for: ${contenido}`);
                // nack con requeue: false envía el mensaje al Dead Letter Exchange (I3)
                //ch.nack(msg, false, false);
                ch.nack(msg, false, false);
            } else {
                console.log(` ⚡ ${nombre}: Procesando "${contenido}" (Iniciando...)`);

                // Simulamos que el proceso tarda 2 segundos pero no bloquea otros
                await new Promise(res => setTimeout(res, 2000));

                console.log(` ✅ ${nombre}: "${contenido}" completado.`);
                ch.ack(msg);
            }
        }
    });
}

iniciarConsumidorIlimitado("Servidor-I1");
// Puedes ejecutar otra instancia para simular I2