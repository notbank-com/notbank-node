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
import { Endpoint } from "../../lib/constants/endpoints.js";
import { RequestType } from "../../lib/core/serviceClient.js";
import { FiatWithdrawPaymentMethod, NotbankError } from "../../lib/models/index.js";
import { WalletService } from "../../lib/services/walletService.js";
import { ConnectionSpy } from "./connectionSpy.js";
describe("fiat withdraw", () => {
    let connection;
    let service;
    const bankTransferRequest = {
        account_id: 235,
        payment_method: FiatWithdrawPaymentMethod.BANK_TRANSFER,
        currency: "ARS",
        amount: "1000",
        cbu: "2850320040095190840828",
        person_type: "F",
        cuit: "2033898390",
        name: "Test User",
    };
    beforeEach(() => {
        connection = new ConnectionSpy();
        connection.response = { withdrawal_id: "a-withdrawal-uuid" };
        service = new WalletService(connection);
    });
    it("sends the otp when creating a bank transfer withdrawal", () => __awaiter(void 0, void 0, void 0, function* () {
        yield service.createFiatWithdraw(Object.assign(Object.assign({}, bankTransferRequest), { otp: "123456" }));
        assert.strictEqual(connection.nbRequests.length, 1);
        const [request] = connection.nbRequests;
        assert.strictEqual(request.endpoint, Endpoint.FIAT_WITHDRAW);
        assert.strictEqual(request.endpoint, "wallet/fiat/withdrawal");
        assert.strictEqual(request.requestType, RequestType.POST);
        assert.strictEqual(request.message.payment_method, 1);
        assert.strictEqual(request.message.otp, "123456");
    }));
    it("omits the otp when it is not given", () => __awaiter(void 0, void 0, void 0, function* () {
        yield service.createFiatWithdraw(bankTransferRequest);
        const [request] = connection.nbRequests;
        assert.ok(!("otp" in request.message));
        assert.ok(!JSON.stringify(request.message).includes("otp"));
    }));
    it("sends the cvu payment method with the otp", () => __awaiter(void 0, void 0, void 0, function* () {
        yield service.createFiatWithdraw({
            account_id: 235,
            payment_method: FiatWithdrawPaymentMethod.CVU,
            currency: "ARS",
            amount: "1000",
            bank_account_id: "a-bank-account-uuid",
            otp: "123456",
        });
        const [request] = connection.nbRequests;
        assert.strictEqual(FiatWithdrawPaymentMethod.CVU, 9);
        assert.deepStrictEqual(request.message, {
            account_id: 235,
            payment_method: 9,
            currency: "ARS",
            amount: "1000",
            bank_account_id: "a-bank-account-uuid",
            otp: "123456",
        });
    }));
    it("sends the general cvu payment method with its bank account", () => __awaiter(void 0, void 0, void 0, function* () {
        yield service.createFiatWithdraw({
            account_id: 235,
            payment_method: FiatWithdrawPaymentMethod.GENERAL_CVU,
            currency: "ARS",
            amount: "1000",
            bank_account_id: "a-bank-account-uuid",
        });
        const [request] = connection.nbRequests;
        assert.strictEqual(FiatWithdrawPaymentMethod.GENERAL_CVU, 11);
        assert.deepStrictEqual(request.message, {
            account_id: 235,
            payment_method: 11,
            currency: "ARS",
            amount: "1000",
            bank_account_id: "a-bank-account-uuid",
        });
    }));
    it("returns the withdrawal id", () => __awaiter(void 0, void 0, void 0, function* () {
        for (const payment_method of [
            FiatWithdrawPaymentMethod.BANK_TRANSFER,
            FiatWithdrawPaymentMethod.CVU,
            FiatWithdrawPaymentMethod.GENERAL_CVU,
        ]) {
            const withdrawalId = yield service.createFiatWithdraw(Object.assign(Object.assign({}, bankTransferRequest), { payment_method }));
            assert.strictEqual(withdrawalId, "a-withdrawal-uuid");
        }
    }));
    it("confirmFiatWithdraw still posts the attempt code", () => __awaiter(void 0, void 0, void 0, function* () {
        connection.response = undefined;
        yield service.confirmFiatWithdraw({
            withdrawal_id: "a-withdrawal-uuid",
            attempt_code: "527005",
            user_id: "a-user-uuid",
        });
        const [request] = connection.nbRequests;
        assert.strictEqual(request.endpoint, "wallet/fiat/withdrawal/a-withdrawal-uuid");
        assert.strictEqual(request.requestType, RequestType.POST);
        assert.deepStrictEqual(request.message, {
            attempt_code: "527005",
            user_id: "a-user-uuid",
        });
        assert.strictEqual(FiatWithdrawPaymentMethod.BANK_TRANSFER, 1);
        assert.strictEqual(FiatWithdrawPaymentMethod.VIRTUAL_WALLET, 3);
    }));
    it("confirmFiatWithdraw resolves when the code is accepted", () => __awaiter(void 0, void 0, void 0, function* () {
        connection.response = "Solicitud recibida";
        yield assert.doesNotReject(service.confirmFiatWithdraw({
            withdrawal_id: "a-withdrawal-uuid",
            attempt_code: "527005",
        }));
    }));
    it("confirmFiatWithdraw rejects a wrong attempt code", () => __awaiter(void 0, void 0, void 0, function* () {
        connection.response = { status_code: "invalid", remaining_attempts: 2 };
        yield assert.rejects(service.confirmFiatWithdraw({
            withdrawal_id: "a-withdrawal-uuid",
            attempt_code: "000000",
        }), (error) => {
            assert.ok(error instanceof NotbankError);
            assert.strictEqual(error.nbCode, "invalid");
            assert.strictEqual(error.code, -1);
            assert.strictEqual(error.message, "Notbank Error. invalid attempt code. remaining attempts: 2");
            return true;
        });
    }));
    it("confirmFiatWithdraw rejects a wrong attempt code without remaining attempts", () => __awaiter(void 0, void 0, void 0, function* () {
        connection.response = { status_code: "invalid" };
        yield assert.rejects(service.confirmFiatWithdraw({
            withdrawal_id: "a-withdrawal-uuid",
            attempt_code: "000000",
        }), (error) => {
            assert.strictEqual(error.nbCode, "invalid");
            assert.strictEqual(error.message, "Notbank Error. invalid attempt code.");
            return true;
        });
    }));
});
