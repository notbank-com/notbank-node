import assert from "assert";
import "mocha";
import { AxiosResponse } from "axios";

import { NbResponseHandler } from "../../../lib/core/http/nbResponseHandler";
import { NotbankError } from "../../../lib/models/notbankError";

function errorResponse(data: any): AxiosResponse<any> {
  return { status: 400, data } as AxiosResponse<any>;
}

async function rejection(data: any): Promise<NotbankError> {
  try {
    await NbResponseHandler.handle(errorResponse(data), false);
  } catch (err) {
    return err as NotbankError;
  }
  throw new Error("expected the handler to reject");
}

describe("nb response handler", () => {
  it("exposes the api error code", async () => {
    const error = await rejection({
      status: "error",
      code: "required_token",
      message: "Two factor code required",
    });

    assert.ok(error instanceof NotbankError);
    assert.strictEqual(error.nbCode, "required_token");
    assert.strictEqual(error.httpStatus, 400);

    const other = await rejection({
      status: "error",
      code: "service_not_active",
      message: "Service is not available",
    });
    assert.strictEqual(other.nbCode, "service_not_active");
  });

  it("keeps the error message and numeric code", async () => {
    const error = await rejection({
      status: "error",
      code: "required_token",
      message: "Two factor code required",
    });

    assert.strictEqual(
      error.message,
      "Notbank Error. (http status=400) (status=error) (code=required_token) Two factor code required."
    );
    assert.strictEqual(error.code, -1);
  });

  it("exposes the code of a pending 2FA response", async () => {
    let error: NotbankError | undefined;
    try {
      await NbResponseHandler.handle(
        {
          status: 401,
          data: {
            status: "pending",
            code: "required_token",
            message: "Two factor code required",
          },
        } as AxiosResponse<any>,
        false
      );
    } catch (err) {
      error = err as NotbankError;
    }

    assert.ok(error instanceof NotbankError);
    assert.strictEqual(error.nbCode, "required_token");
    assert.strictEqual(error.httpStatus, 401);
    assert.strictEqual(error.code, -1);
    assert.strictEqual(
      error.message,
      "Notbank Error. (http status=401) (status=pending) (code=required_token) Two factor code required."
    );
  });

  it("leaves nbCode undefined when the api sends no code", async () => {
    const error = await rejection({ status: "error", message: "Bad request" });

    assert.strictEqual(error.nbCode, undefined);
    assert.strictEqual(error.httpStatus, 400);
    assert.strictEqual(error.code, -1);
  });

  it("keeps the http status of a response without body", async () => {
    let error: NotbankError | undefined;
    try {
      await NbResponseHandler.handle(
        { status: 502, data: "" } as AxiosResponse<any>,
        false
      );
    } catch (err) {
      error = err as NotbankError;
    }

    assert.ok(error instanceof NotbankError);
    assert.strictEqual(error.message, "Notbank Error. http error. (status=502)");
    assert.strictEqual(error.code, -1);
    assert.strictEqual(error.nbCode, undefined);
    assert.strictEqual(error.httpStatus, 502);
  });

  it("exposes a numeric api error code as text", async () => {
    const error = await rejection({ status: "error", code: 1001, message: "x" });

    assert.strictEqual(error.nbCode, "1001");
  });

  it("leaves nbCode undefined for errors built without it", () => {
    const error = new NotbankError("x", -1);

    assert.strictEqual(error.message, "Notbank Error. x");
    assert.strictEqual(error.code, -1);
    assert.strictEqual(error.nbCode, undefined);
    assert.strictEqual(error.httpStatus, undefined);
  });
});
