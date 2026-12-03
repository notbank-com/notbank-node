export var FiatWithdrawPaymentMethod;
(function (FiatWithdrawPaymentMethod) {
    FiatWithdrawPaymentMethod[FiatWithdrawPaymentMethod["BANK_TRANSFER"] = 1] = "BANK_TRANSFER";
    FiatWithdrawPaymentMethod[FiatWithdrawPaymentMethod["VIRTUAL_WALLET"] = 3] = "VIRTUAL_WALLET";
    /** Available only for users with this withdrawal method enabled. */
    FiatWithdrawPaymentMethod[FiatWithdrawPaymentMethod["CVU"] = 9] = "CVU";
    FiatWithdrawPaymentMethod[FiatWithdrawPaymentMethod["GENERAL_CVU"] = 11] = "GENERAL_CVU";
})(FiatWithdrawPaymentMethod || (FiatWithdrawPaymentMethod = {}));
