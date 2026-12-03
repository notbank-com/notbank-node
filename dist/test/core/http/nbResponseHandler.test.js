var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import assert from "assert";
import "mocha";
import { NbResponseHandler } from "../../../lib/core/http/nbResponseHandler.js";
import { NotbankError } from "../../../lib/models/notbankError.js";
function errorResponse(data) {
    return { status: 400, data };
}
function rejection(data) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            yield NbResponseHandler.handle(errorResponse(data), false);
        }
        catch (err) {
            return err;
        }
        throw new Error("expected the handler to reject");
    });
}
describe("nb response handler", () => {
    it("exposes the api error code", () => __awaiter(void 0, void 0, void 0, function* () {
        const error = yield rejection({
            status: "error",
            code: "required_token",
            message: "Two factor code required",
        });
        assert.ok(error instanceof NotbankError);
        assert.strictEqual(error.nbCode, "required_token");
        assert.strictEqual(error.httpStatus, 400);
        const other = yield rejection({
            status: "error",
            code: "service_not_active",
            message: "Service is not available",
        });
        assert.strictEqual(other.nbCode, "service_not_active");
    }));
    it("keeps the error message and numeric code", () => __awaiter(void 0, void 0, void 0, function* () {
        const error = yield rejection({
            status: "error",
            code: "required_token",
            message: "Two factor code required",
        });
        assert.strictEqual(error.message, "Notbank Error. (http status=400) (status=error) (code=required_token) Two factor code required.");
        assert.strictEqual(error.code, -1);
    }));
    it("exposes the code of a pending 2FA response", () => __awaiter(void 0, void 0, void 0, function* () {
        let error;
        try {
            yield NbResponseHandler.handle({
                status: 401,
                data: {
                    status: "pending",
                    code: "required_token",
                    message: "Two factor code required",
                },
            }, false);
        }
        catch (err) {
            error = err;
        }
        assert.ok(error instanceof NotbankError);
        assert.strictEqual(error.nbCode, "required_token");
        assert.strictEqual(error.httpStatus, 401);
        assert.strictEqual(error.code, -1);
        assert.strictEqual(error.message, "Notbank Error. (http status=401) (status=pending) (code=required_token) Two factor code required.");
    }));
    it("leaves nbCode undefined when the api sends no code", () => __awaiter(void 0, void 0, void 0, function* () {
        const error = yield rejection({ status: "error", message: "Bad request" });
        assert.strictEqual(error.nbCode, undefined);
        assert.strictEqual(error.httpStatus, 400);
        assert.strictEqual(error.code, -1);
    }));
    it("keeps the http status of a response without body", () => __awaiter(void 0, void 0, void 0, function* () {
        let error;
        try {
            yield NbResponseHandler.handle({ status: 502, data: "" }, false);
        }
        catch (err) {
            error = err;
        }
        assert.ok(error instanceof NotbankError);
        assert.strictEqual(error.message, "Notbank Error. http error. (status=502)");
        assert.strictEqual(error.code, -1);
        assert.strictEqual(error.nbCode, undefined);
        assert.strictEqual(error.httpStatus, 502);
    }));
    it("exposes a numeric api error code as text", () => __awaiter(void 0, void 0, void 0, function* () {
        const error = yield rejection({ status: "error", code: 1001, message: "x" });
        assert.strictEqual(error.nbCode, "1001");
    }));
    it("leaves nbCode undefined for errors built without it", () => {
        const error = new NotbankError("x", -1);
        assert.strictEqual(error.message, "Notbank Error. x");
        assert.strictEqual(error.code, -1);
        assert.strictEqual(error.nbCode, undefined);
        assert.strictEqual(error.httpStatus, undefined);
    });
});
