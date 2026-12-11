const amqp = require("amqplib");
console.log("Masukkan Pesan Yang akan Dikirim");
process.stdin.once("data", (chunk) => {
  let name = chunk.toString().trim();
  console.log("Pesan Terkirim adalah " + name + "!");

  amqp
    .connect("amqp://localhost:5673")
    .then((conn) => {
      return conn
        .createChannel()
        .then((ch) => {
          const q = "message";
          const msg = name;

          const ok = ch.assertQueue(q, {
            durable: true,
          });
          return ok.then(() => {
            ch.sendToQueue(q, Buffer.from(msg));

            return ch.close();
          });
        })

        .finally(() => conn.close());
    })
    .catch(console.warn);
});
