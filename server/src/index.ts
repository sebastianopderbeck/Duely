import { readConfig } from "./config.js";
import { connectMongo } from "./db/connection.js";
import { createApp } from "./http/app.js";

const DEFAULT_PORT = 4200;

const config = readConfig(process.env);
const port = Number(process.env.PORT ?? DEFAULT_PORT);

await connectMongo(config.mongoUrl);
createApp(config).listen(port, () => {
  console.log(`Vencimientos API en http://localhost:${port}`);
});
