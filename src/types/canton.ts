/**
 * Canton Network type definitions for dApp development.
 * These types align with the Canton JSON Ledger API v2 and CIP-103 standard.
 */

/** Canton party identifier */
export type PartyId = string;

/** Canton contract identifier */
export type ContractId = string;

/** Canton template identifier (format: #package-name:Module:Template) */
export type TemplateId = string;

/** Wallet connection status */
export type ConnectionStatus =
	| "disconnected"
	| "connecting"
	| "connected"
	| "error";

/** Connected wallet account */
export interface CantonAccount {
	partyId: PartyId;
	displayName: string;
	participantId: string;
}

/** Token balance */
export interface TokenBalance {
	symbol: string;
	amount: string;
	contractId: ContractId;
}

/** Active contract from the ledger */
export interface ActiveContract<T = Record<string, unknown>> {
	contractId: ContractId;
	templateId: TemplateId;
	payload: T;
	signatories: PartyId[];
	observers: PartyId[];
}

/** Transaction event */
export interface TransactionEvent {
	eventType: "created" | "exercised";
	contractId: ContractId;
	templateId: TemplateId;
	timestamp: string;
}

/** Canton provider interface (CIP-103 aligned) */
export interface CantonProvider {
	/** Connect to wallet, returns accounts */
	connect(): Promise<CantonAccount[]>;

	/** Disconnect from wallet */
	disconnect(): Promise<void>;

	/** Get connected accounts */
	getAccounts(): Promise<CantonAccount[]>;

	/** Query active contracts by template */
	query<T>(templateId: TemplateId, filter?: Record<string, unknown>): Promise<ActiveContract<T>[]>;

	/** Create a new contract */
	create(templateId: TemplateId, payload: Record<string, unknown>): Promise<ContractId>;

	/** Exercise a choice on a contract */
	exercise(
		templateId: TemplateId,
		contractId: ContractId,
		choice: string,
		argument: Record<string, unknown>,
	): Promise<unknown>;
}

/** Configuration for Canton dApp */
export interface CantonConfig {
	/** JSON Ledger API URL */
	jsonApiUrl: string;
	/** Application identifier */
	applicationId: string;
	/** Network: mainnet, testnet, devnet, local */
	network: "mainnet" | "testnet" | "devnet" | "local";
}
