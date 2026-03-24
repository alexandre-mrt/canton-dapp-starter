"use client";

import { createProvider } from "@/lib/canton-provider";
import type {
	ActiveContract,
	CantonAccount,
	CantonProvider,
	ConnectionStatus,
	ContractId,
	TemplateId,
} from "@/types/canton";
import { useCallback, useRef, useState } from "react";

/**
 * React hook for Canton Network wallet connection and ledger interaction.
 *
 * Usage:
 *   const { connect, disconnect, status, account, query, create, exercise } = useCanton();
 */
export function useCanton() {
	const [status, setStatus] = useState<ConnectionStatus>("disconnected");
	const [account, setAccount] = useState<CantonAccount | null>(null);
	const [error, setError] = useState<string | null>(null);
	const providerRef = useRef<CantonProvider | null>(null);

	const getProvider = useCallback((): CantonProvider => {
		if (!providerRef.current) {
			providerRef.current = createProvider();
		}
		return providerRef.current;
	}, []);

	const connect = useCallback(async () => {
		setStatus("connecting");
		setError(null);
		try {
			const provider = getProvider();
			const accounts = await provider.connect();
			if (accounts.length === 0) {
				throw new Error("No accounts available");
			}
			setAccount(accounts[0]);
			setStatus("connected");
			return accounts[0];
		} catch (err) {
			const message = err instanceof Error ? err.message : "Connection failed";
			setError(message);
			setStatus("error");
			throw err;
		}
	}, [getProvider]);

	const disconnect = useCallback(async () => {
		try {
			const provider = getProvider();
			await provider.disconnect();
		} finally {
			setAccount(null);
			setStatus("disconnected");
			setError(null);
		}
	}, [getProvider]);

	const query = useCallback(
		async <T,>(
			templateId: TemplateId,
			filter?: Record<string, unknown>,
		): Promise<ActiveContract<T>[]> => {
			const provider = getProvider();
			return provider.query<T>(templateId, filter);
		},
		[getProvider],
	);

	const create = useCallback(
		async (
			templateId: TemplateId,
			payload: Record<string, unknown>,
		): Promise<ContractId> => {
			const provider = getProvider();
			return provider.create(templateId, payload);
		},
		[getProvider],
	);

	const exercise = useCallback(
		async (
			templateId: TemplateId,
			contractId: ContractId,
			choice: string,
			argument: Record<string, unknown> = {},
		): Promise<unknown> => {
			const provider = getProvider();
			return provider.exercise(templateId, contractId, choice, argument);
		},
		[getProvider],
	);

	return {
		status,
		account,
		error,
		connect,
		disconnect,
		query,
		create,
		exercise,
	};
}
