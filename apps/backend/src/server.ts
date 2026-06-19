import "./lib/config/load-env.js";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import Fastify from "fastify";
import { registerAnalysisRoutes } from "./features/analysis/routes.js";
import { registerGenerationRoutes } from "./features/generation/routes.js";
import { registerErrorHandler } from "./lib/http/error-mapper.js";
import { requestIdHook } from "./lib/http/request-id.js";

const server = Fastify({
  logger: false
});

await server.register(cors, {
  origin:
    process.env.CORS_ALLOW_ALL === "true"
      ? true
      : (process.env.CORS_ORIGIN ?? "http://localhost:5173").split(",")
});

await server.register(swagger, {
  openapi: {
    info: {
      title: "Voice Metrics API",
      version: "0.1.0"
    }
  }
});

await server.register(swaggerUi, {
  routePrefix: "/docs"
});

server.addHook("onRequest", requestIdHook);
registerErrorHandler(server);

await registerGenerationRoutes(server);
await registerAnalysisRoutes(server);

server.get("/health", async () => ({ ok: true }));

if (process.argv[1] && process.argv[1].endsWith("server.ts")) {
  const port = Number(process.env.PORT ?? 4000);
  await server.listen({ port, host: "0.0.0.0" });
}

export default server;
