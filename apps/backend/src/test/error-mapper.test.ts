import Fastify from "fastify";
import { describe, expect, it } from "vitest";
import { registerErrorHandler } from "../lib/http/error-mapper.js";
import { ApiError, errorCodes } from "../lib/policies/errors.js";
import { uploadTooLargeMessage } from "../features/analysis/validators.js";

describe("error mapper", () => {
  it("adds requestId to error responses", async () => {
    const app = Fastify();
    app.addHook("onRequest", async (request) => {
      request.requestId = "request-123";
    });
    registerErrorHandler(app);
    app.get("/", async () => {
      throw new ApiError(400, errorCodes.validation, "Bad request");
    });

    const response = await app.inject({ method: "GET", url: "/" });
    expect(response.statusCode).toBe(400);
    expect(response.json().requestId).toBe("request-123");
  });

  it("maps Fastify body-limit errors to a file-too-large response", async () => {
    const app = Fastify({ bodyLimit: 100 });
    app.addHook("onRequest", async (request) => {
      request.requestId = "request-456";
    });
    registerErrorHandler(app);
    app.post("/", async (request) => request.body);

    const response = await app.inject({
      method: "POST",
      url: "/",
      payload: {
        fileName: "call.mp3",
        mimeType: "audio/mpeg",
        sizeBytes: 200,
        fileContentBase64: "a".repeat(500)
      }
    });

    expect(response.statusCode).toBe(413);
    expect(response.json()).toMatchObject({
      status: 413,
      code: errorCodes.fileTooLarge,
      message: uploadTooLargeMessage,
      requestId: "request-456",
      retryable: false
    });
  });
});
