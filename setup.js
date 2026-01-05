const amqp = require('amqplib');

async function setup() {
    const conn = await amqp.connect('amqp://localhost');
    const ch = await conn.createChannel();

    const TOPIC_EX = 'internet_topic';
    const FALLBACK_EX = 'fallback_exchange';

    // 1. Declarar Exchanges
    await ch.assertExchange(TOPIC_EX, 'topic', { durable: true });
    await ch.assertExchange(FALLBACK_EX, 'direct', { durable: true });

    // 2. Declarar Colas con Dead Letter Exchange (DLX)
    await ch.assertQueue('unlimited_queue', {
        durable: true,
        arguments: {
            'x-dead-letter-exchange': FALLBACK_EX,
            'x-dead-letter-routing-key': 'to_limited'
        }
    });
    await ch.assertQueue('limited_queue', { durable: true });

    // 3. Bindings (Uniones)
    // I1 e I2 atienden estas llaves
    await ch.bindQueue('unlimited_queue', TOPIC_EX, '*.unlimited');
    await ch.bindQueue('unlimited_queue', TOPIC_EX, '*.I1');
    await ch.bindQueue('unlimited_queue', TOPIC_EX, '*.I2');

    // I3 atiende su llave directa y el fallback de los otros
    await ch.bindQueue('limited_queue', TOPIC_EX, '*.I3');
    await ch.bindQueue('limited_queue', FALLBACK_EX, 'to_limited');

    console.log("✅ Infraestructura configurada.");
    await conn.close();
}
setup();