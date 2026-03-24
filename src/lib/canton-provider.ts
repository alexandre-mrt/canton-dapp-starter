/**
 * Canton Network provider implementation.
 *
 * This module provides two modes:
 * 1. Real mode: connects to a Canton JSON Ledger API (requires wallet extension or JWT)
 * 2. Demo mode: simulates a Canton ledger for development without a running node
 *
 * In production, replace this with @canton-network/dapp-sdk for full CIP-103 support:
 *   import { CantonDappProvider } from "@canton-network/dapp-sdk";
 */

import type {
	ActiveContract,
	CantonAccount,
	CantonConfig,
	CantonProvider,
	ContractId,
	TemplateId,
} from "@/types/canton";

const DEFAULT_CONFIG: CantonConfig = {
	jsonApiUrl: process.env.NEXT_PUBLIC_JSON_API_URL ?? "http://localhost:7575",
	applicationId: "canton-dapp-starter",
	network: "local",
};

/**
 * Demo provider for development without a Canton node.
 * Simulates wallet connection, contract queries, and choice exercises.
 */
export class DemoCantonProvider implements CantonProvider {
	private connected = false;
	private contracts: Map<string, ActiveContract> = new Map();
	private nextId = 1;

	async connect(): Promise<CantonAccount[]> {
		this.connected = true;
		return [
			{
				partyId: "Alice::demo123456789",
				displayName: "Alice (Demo)",
				participantId: "participant-demo-1",
			},
		];
	}

	async disconnect(): Promise<void> {
		this.connected = false;
	}

	async getAccounts(): Promise<CantonAccount[]> {
		if (!this.connected) return [];
		return [
			{
				partyId: "Alice::demo123456789",
				displayName: "Alice (Demo)",
				participantId: "participant-demo-1",
			},
		];
	}

	async query<T>(
		templateId: TemplateId,
		_filter?: Record<string, unknown>,
	): Promise<ActiveContract<T>[]> {
		return [...this.contracts.values()]
			.filter((c) => c.templateId === templateId)
			.map((c) => c as ActiveContract<T>);
	}

	async create(
		templateId: TemplateId,
		payload: Record<string, unknown>,
	): Promise<ContractId> {
		const id = `demo-contract-${this.nextId++}`;
		this.contracts.set(id, {
			contractId: id,
			templateId,
			payload,
			signatories: ["Alice::demo123456789"],
			observers: [],
		});
		return id;
	}

	async exercise(
		_templateId: TemplateId,
		contractId: ContractId,
		choice: string,
		_argument: Record<string, unknown>,
	): Promise<unknown> {
		if (choice === "Archive") {
			this.contracts.delete(contractId);
		}
		return { exerciseResult: null };
	}
}

/**
 * Real Canton provider using the JSON Ledger API.
 * Requires a running Canton participant node with JSON API enabled.
 */
export class JsonApiCantonProvider implements CantonProvider {
	private config: CantonConfig;
	private token: string;

	constructor(config: Partial<CantonConfig> = {}, token: string) {
		this.config = { ...DEFAULT_CONFIG, ...config };
		this.token = token;
	}

	private async request<T>(
		endpoint: string,
		body?: unknown,
		method = "POST",
	): Promise<T> {
		const response = await fetch(
			`${this.config.jsonApiUrl}${endpoint}`,
			{
				method,
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${this.token}`,
				},
				body: body ? JSON.stringify(body) : undefined,
			},
		);

		if (!response.ok) {
			const text = await response.text();
			throw new Error(`Canton API error ${response.status}: ${text}`);
		}

		return response.json();
	}

	async connect(): Promise<CantonAccount[]> {
		const result = await this.request<{ result: { party: string; displayName: string }[] }>(
			"/v2/parties",
			undefined,
			"GET",
		);
		return result.result.map((p) => ({
			partyId: p.party,
			displayName: p.displayName,
			participantId: "unknown",
		}));
	}

	async disconnect(): Promise<void> {
		// No-op for JWT-based auth
	}

	async getAccounts(): Promise<CantonAccount[]> {
		return this.connect();
	}

	async query<T>(
		templateId: TemplateId,
		filter?: Record<string, unknown>,
	): Promise<ActiveContract<T>[]> {
		const result = await this.request<{
			result: { contractId: string; templateId: string; payload: T; signatories: string[]; observers: string[] }[];
		}>("/v2/query", {
			templateId,
			query: filter ?? {},
		});

		return result.result.map((r) => ({
			contractId: r.contractId,
			templateId: r.templateId,
			payload: r.payload,
			signatories: r.signatories,
			observers: r.observers,
		}));
	}

	async create(
		templateId: TemplateId,
		payload: Record<string, unknown>,
	): Promise<ContractId> {
		const result = await this.request<{ contractId: string }>(
			"/v2/commands/submit-and-wait",
			{ templateId, payload },
		);
		return result.contractId;
	}

	async exercise(
		templateId: TemplateId,
		contractId: ContractId,
		choice: string,
		argument: Record<string, unknown>,
	): Promise<unknown> {
		return this.request("/v2/commands/submit-and-wait", {
			templateId,
			contractId,
			choice,
			argument,
		});
	}
}

/** Get the appropriate provider based on environment */
export function createProvider(
	token?: string,
	config?: Partial<CantonConfig>,
): CantonProvider {
	if (token) {
		return new JsonApiCantonProvider(config, token);
	}
	return new DemoCantonProvider();
}
