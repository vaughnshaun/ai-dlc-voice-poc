import type { FastifyReply, FastifyRequest } from "fastify";
import { randomUUID } from "node:crypto";

declare module "fastify" {
  interface FastifyRequest {
    requestId: string;
  }
}

export async function requestIdHook(
  request: FastifyRequest,
  _reply: FastifyReply
): Promise<void> {
  request.requestId = request.headers["x-request-id"]?.toString() ?? randomUUID();
}
