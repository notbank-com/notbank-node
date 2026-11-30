import { FiatWithdrawPaymentMethod } from "../enums/index.js";
export interface CreateFiatWithdrawRequest {
    account_id: number;
    payment_method: FiatWithdrawPaymentMethod;
    currency: string;
    amount: string;
    bank_account_id?: string;
    cbu?: string;
    person_type?: string;
    cuit?: string;
    name?: string;
    user_id?: string;
    /**
     * 2FA code. Required for ARS withdrawals with BANK_TRANSFER and CVU unless
     * the one step withdrawal switch is enabled and the amount is under its
     * limit. A CaaS beneficiary may send its parent user's code.
     * GENERAL_CVU does not use it.
     */
    otp?: string;
}
