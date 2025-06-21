export enum TransactionType {
    BRIDGE_LOAN_REQUEST = "BRIDGE_LOAN_REQUEST",
    BRIDGE_LOAN_CONSUME = "BRIDGE_LOAN_CONSUME",
    REPAY_MORPHO = "REPAY_MORPHO",
    UNCOLLATERALLIZE_MORPHO = "UNCOLLATERALLIZE_MORPHO",
    SEND_TO_FUND = "SEND_TO_FUND",
    COLLATERALLIZE_MORPHO = "COLLATERALLIZE_MORPHO",
    BORROW_MORPHO = "BORROW_MORPHO",
    BRIDGE_LOAN_REPAY = "BRIDGE_LOAN_REPAY",
    SETTLE_REQUESTS = "SETTLE_REQUESTS",
}

export interface BaseTransaction {
    type: TransactionType;
    cycleId: string;
    timestamp?: number;
}

export interface BridgeLoanRequestTx extends BaseTransaction {
    type: TransactionType.BRIDGE_LOAN_REQUEST;
    amount: number;
    currency: string;
    maxRate: number;
}

export interface BridgeLoanConsumeTx extends BaseTransaction {
    type: TransactionType.BRIDGE_LOAN_CONSUME;
    loanId: string;
    amount: number;
    rate: number;
}

export interface RepayMorphoTx extends BaseTransaction {
    type: TransactionType.REPAY_MORPHO;
    amount: number;
    currency: string;
}

export interface UncollaterallizeMorphoTx extends BaseTransaction {
    type: TransactionType.UNCOLLATERALLIZE_MORPHO;
    asset: string;
    amount: number;
}

export interface SendToFundTx extends BaseTransaction {
    type: TransactionType.SEND_TO_FUND;
    asset: string;
    amount: number;
}

export interface CollaterallizeMorphoTx extends BaseTransaction {
    type: TransactionType.COLLATERALLIZE_MORPHO;
    asset: string;
    amount: number;
}

export interface BorrowMorphoTx extends BaseTransaction {
    type: TransactionType.BORROW_MORPHO;
    amount: number;
    currency: string;
}

export interface BridgeLoanRepayTx extends BaseTransaction {
    type: TransactionType.BRIDGE_LOAN_REPAY;
    loanId: string;
    amount: number;
}

export interface SettleRequestsTx extends BaseTransaction {
    type: TransactionType.SETTLE_REQUESTS;
    finalSharePrice: number;
}

export type Transaction =
    | BridgeLoanRequestTx
    | BridgeLoanConsumeTx
    | RepayMorphoTx
    | UncollaterallizeMorphoTx
    | SendToFundTx
    | CollaterallizeMorphoTx
    | BorrowMorphoTx
    | BridgeLoanRepayTx
    | SettleRequestsTx;
