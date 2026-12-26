import pino from "pino";
import { createApp } from "./app.js";
const logger = pino();
const port = Number(process.env.PORT ?? 4000);
createApp().listen(port, "0.0.0.0", () => logger.info({ port }, "QuickBite API listening"));

