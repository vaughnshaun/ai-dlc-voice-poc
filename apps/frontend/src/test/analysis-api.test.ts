import { afterEach, describe, expect, it, vi } from "vitest";
import { arrayBufferToBase64, createUploadJob } from "../lib/api/analysis-api.js";

describe("analysis-api", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("encodes array buffers to base64 without spreading the entire byte array at once", () => {
    const input = new Uint8Array(100_000);
    for (let index = 0; index < input.length; index += 1) {
      input[index] = index % 251;
    }

    expect(arrayBufferToBase64(input.buffer)).toBe(Buffer.from(input).toString("base64"));
  });

  it("submits upload jobs with the expected base64 payload", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(JSON.stringify({ jobId: "upload-job", status: "running" }), {
          status: 200,
          headers: { "content-type": "application/json" }
        })
      );

    const bytes = new Uint8Array([0, 1, 2, 3, 252, 253, 254, 255]);
    const file = {
      name: "call.mp3",
      type: "audio/mpeg",
      size: bytes.length,
      arrayBuffer: async () => bytes.buffer
    } as File;

    await expect(createUploadJob(file)).resolves.toEqual({
      jobId: "upload-job",
      status: "running"
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [, init] = fetchSpy.mock.calls[0] ?? [];
    expect(init?.method).toBe("POST");

    const parsedBody = JSON.parse(String(init?.body));
    expect(parsedBody).toMatchObject({
      fileName: "call.mp3",
      mimeType: "audio/mpeg",
      sizeBytes: 8,
      fileContentBase64: Buffer.from(bytes).toString("base64")
    });
  });
});
