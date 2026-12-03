import { ServiceConnection } from "../core/serviceClient.js";
import { AddWhitelistedAddressRequest } from "../models/request/addWhitelistedAddress.js";
import { ConfirmFiatWithdrawRequest } from "../models/request/confirmFiatWithdraw.js";
import { ConfirmWhitelistedAddressRequest } from "../models/request/confirmWhitelistedAddress.js";
import { AddClientBankAccountRequest } from "../models/request/addClientBankAccount.js";
import { CreateCryptoWithdrawRequest } from "../models/request/createCryptoWithdraw.js";
import { CreateDepositAddressesRequest } from "../models/request/createDepositAddress.js";
import { CreateFiatDepositRequest } from "../models/request/createFiatDeposit.js";
import { CreateFiatWithdrawRequest } from "../models/request/createFiatWithdraw.js";
import { DeleteClientBankAccountRequest } from "../models/request/deleteClientBankAccount.js";
import { DeleteWhitelistedAddressRequest } from "../models/request/deleteWhitelistedAddress.js";
import { GetClientBankAccountRequest } from "../models/request/getClientBankAccount.js";
import { GetClientBankAccountsRequest } from "../models/request/getClientBankAccounts.js";
import { GetBankRequest } from "../models/request/getBanks.js";
import { GetNetworksTemplatesRequest } from "../models/request/getCurrencyNetworkTemplates.js";
import { GetDepositAddressesRequest } from "../models/request/getDepositAddresses.js";
import { GetOwnersFiatWithdrawRequest } from "../models/request/getOwnersFiatWithdraw.js";
import { GetTransactionsRequest } from "../models/request/getTransactions.js";
import { GetWhitelistedAddressesRequest } from "../models/request/getWhitelistedAddresses.js";
import { TransferFundsRequest } from "../models/request/transferFunds.js";
import { UpdateOneStepWithdrawRequest } from "../models/request/updateOneStepWithdraw.js";
import { Banks } from "../models/response/bank.js";
import { BankAccount, BankAccounts } from "../models/response/bankAccount.js";
import { CbuOwner } from "../models/response/cbuOwner.js";
import { CurrencyNetworkTemplates } from "../models/response/networkTemplates.js";
import { Transactions } from "../models/response/transaction.js";
import { WhiteListedAddress } from "../models/response/whiteListedAddress.js";
import { ResendVerificationCodeWhitelistedAddressRequest } from "../models/request/resendVerificationCodeWhitelistedAddress.js";
import { GetOneStepWithdrawRequest } from "../models/index.js";
import { Province } from "../models/response/index.js";
import { GetProvincesRequest } from "../models/request/index.js";
export declare class WalletService {
    #private;
    connection: ServiceConnection;
    constructor(connection: ServiceConnection);
    /**
     * https://apidoc.notbank.exchange/#getbanks
     */
    getBanks(request: GetBankRequest): Promise<Banks>;
    /**
     * https://apidoc.notbank.exchange/#getprovinces
     */
    getProvinces(request: GetProvincesRequest): Promise<Province[]>;
    /**
     * https://apidoc.notbank.exchange/#addclientbankaccount
     */
    AddClientBankAccount(request: AddClientBankAccountRequest): Promise<BankAccount>;
    /**
     * https://apidoc.notbank.exchange/#getclientbankaccount
     */
    getClientBankAccount(request: GetClientBankAccountRequest): Promise<BankAccount>;
    /**
     * https://apidoc.notbank.exchange/#getclientbankaccounts
     */
    getClientBankAccounts(request: GetClientBankAccountsRequest): Promise<BankAccounts>;
    /**
     * https://apidoc.notbank.exchange/#deleteclientbankaccount
     */
    deleteClientBankAccount(request: DeleteClientBankAccountRequest): Promise<void>;
    /**
     * https://apidoc.notbank.exchange/#getnetworkstemplates
     */
    getNetworksTemplates(request: GetNetworksTemplatesRequest): Promise<CurrencyNetworkTemplates[]>;
    /**
     * https://apidoc.notbank.exchange/#getdepositaddresses
     */
    getDepositAddresses(request: GetDepositAddressesRequest): Promise<string[]>;
    /**
     * https://apidoc.notbank.exchange/#createdepositaddress
     */
    createDepositAddress(request: CreateDepositAddressesRequest): Promise<string>;
    /**
     * https://apidoc.notbank.exchange/#getwhitelistedaddresses
     */
    getWhitelistedAddresses(request: GetWhitelistedAddressesRequest): Promise<WhiteListedAddress[]>;
    /**
     * https://apidoc.notbank.exchange/#addwhitelistedaddress
     */
    addWhitelistedAddress(request: AddWhitelistedAddressRequest): Promise<string>;
    /**
     * https://apidoc.notbank.exchange/#confirmwhitelistedaddress
     */
    confirmWhitelistedAddress(request: ConfirmWhitelistedAddressRequest): Promise<void>;
    resendVerificationCodeWhitelistedAddress(request: ResendVerificationCodeWhitelistedAddressRequest): Promise<void>;
    /**
     * https://apidoc.notbank.exchange/#deletewhitelistedaddress
     */
    deleteWhitelistedAddress(request: DeleteWhitelistedAddressRequest): Promise<void>;
    /**
     * https://apidoc.notbank.exchange/#updateonestepwithdraw
     */
    updateOneStepWithdraw(request: UpdateOneStepWithdrawRequest): Promise<void>;
    /**
     * https://apidoc.notbank.exchange/#createcryptowithdraw
     */
    createCryptoWithdraw(request: CreateCryptoWithdrawRequest): Promise<string>;
    /**
     * https://apidoc.notbank.exchange/#createfiatdeposit
     */
    createFiatDeposit(request: CreateFiatDepositRequest): Promise<string | undefined>;
    /**
     * https://apidoc.notbank.exchange/#getownersfiatwithdraw
     */
    getOwnersFiatWithdraw(request: GetOwnersFiatWithdrawRequest): Promise<CbuOwner[]>;
    /**
     * https://apidoc.notbank.exchange/#createfiatwithdraw
     *
     * ARS withdrawals with BANK_TRANSFER or CVU are authorized on creation and
     * require `otp` unless the one step withdrawal switch applies (see
     * {@link WalletService.getOneStepWithdraw}) and the amount is under its
     * limit. They no longer need {@link WalletService.confirmFiatWithdraw}.
     * CVU and GENERAL_CVU withdrawals send `bank_account_id`; GENERAL_CVU does
     * not use `otp`. CVU works only when it is enabled for the user.
     * On `user_id` requests, the 2FA of that user is checked, or the one of its
     * parent user when that user has none.
     *
     * Errors reject with a {@link NotbankError}; check its `nbCode` together
     * with its `httpStatus`:
     * - `required_token` with `httpStatus` 401: the otp is missing.
     * - `required_token` with `httpStatus` 400: the user has no 2FA enabled, so
     *   sending an otp does not help.
     * - `invalid_token`: the otp is wrong or was already used.
     * - `invalid_request`: among others, the amount exceeds the daily limit of
     *   the one step withdrawal, with or without otp.
     *
     * An accepted otp can not be used again, even when the withdrawal fails
     * afterwards: retry with the next code. Each call creates a new withdrawal,
     * so do not retry a call that may have succeeded.
     */
    createFiatWithdraw(request: CreateFiatWithdrawRequest): Promise<string | undefined>;
    /**
     * https://apidoc.notbank.exchange/#confirmfiatwithdraw
     *
     * A wrong `attempt_code` rejects with a {@link NotbankError} whose `nbCode`
     * is `invalid`, with the remaining attempts in its message.
     *
     * @deprecated ARS withdrawals are authorized on creation with `otp`. Only
     * confirms withdrawals created before that change.
     */
    confirmFiatWithdraw(request: ConfirmFiatWithdrawRequest): Promise<void>;
    /**
     * https://apidoc.notbank.exchange/#transferfunds
     */
    transferFunds(request: TransferFundsRequest): Promise<string | undefined>;
    /**
     * https://apidoc.notbank.exchange/#gettransactions
     */
    getTransactions(request: GetTransactionsRequest): Promise<Transactions>;
    /**
     * https://stg.apidoc.notbank.exchange/#getonestepwithdraw
     */
    getOneStepWithdraw(request: GetOneStepWithdrawRequest): Promise<Boolean>;
}
