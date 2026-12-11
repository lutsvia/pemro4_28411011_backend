const amqp = require("amqplib");

amqp
  .connect("amqp://localhost:5672")
  .then((conn) => {
    return conn.createChannel().then((ch) => {
      const q = "message";

      const ok = ch.assertQueue(q, {
        durable: true,
      });

      ok.then(() => {
        return ch.consume(
          q,
          (msg) => {
            if (msg !== null) {
              console.log("Pesan Masuk:", msg.content.toString());
            }
          },
          {
            noAck: true,
          },
        );
      }).then(() => {
        console.log("Menunggu pesan masuk...");
      });
    });
  })
  .catch(console.warn);
