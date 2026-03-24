/**
 * useCanton hook tests.
 *
 * Note: useCanton is a React hook using useState/useCallback/useRef, so it requires
 * a React rendering context. These tests use @testing-library/react's renderHook
 * to test the hook in isolation without a full component tree.
 */

import { renderHook, act } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useCanton } from "@/hooks/use-canton";

const TEMPLATE_ID = "com.example:Module:TestTemplate";

describe("useCanton", () => {
	it("starts in disconnected state with no account", () => {
		const { result } = renderHook(() => useCanton());

		expect(result.current.status).toBe("disconnected");
		expect(result.current.account).toBeNull();
		expect(result.current.error).toBeNull();
	});

	it("connects and sets account", async () => {
		const { result } = renderHook(() => useCanton());

		await act(async () => {
			await result.current.connect();
		});

		expect(result.current.status).toBe("connected");
		expect(result.current.account).not.toBeNull();
		expect(result.current.account?.partyId).toBe("Alice::demo123456789");
	});

	it("disconnects and clears state", async () => {
		const { result } = renderHook(() => useCanton());

		await act(async () => {
			await result.current.connect();
		});
		expect(result.current.status).toBe("connected");

		await act(async () => {
			await result.current.disconnect();
		});

		expect(result.current.status).toBe("disconnected");
		expect(result.current.account).toBeNull();
		expect(result.current.error).toBeNull();
	});

	it("creates a contract and queries it back", async () => {
		const { result } = renderHook(() => useCanton());

		await act(async () => {
			await result.current.connect();
		});

		let contractId: string;
		await act(async () => {
			contractId = await result.current.create(TEMPLATE_ID, { name: "Test" });
		});

		expect(contractId!).toBeDefined();

		let contracts: Awaited<ReturnType<typeof result.current.query>>;
		await act(async () => {
			contracts = await result.current.query(TEMPLATE_ID);
		});

		expect(contracts!).toHaveLength(1);
		expect(contracts![0].payload).toEqual({ name: "Test" });
	});

	it("exercises Archive choice and removes contract", async () => {
		const { result } = renderHook(() => useCanton());

		await act(async () => {
			await result.current.connect();
		});

		let contractId: string;
		await act(async () => {
			contractId = await result.current.create(TEMPLATE_ID, { name: "ToArchive" });
		});

		await act(async () => {
			await result.current.exercise(TEMPLATE_ID, contractId!, "Archive", {});
		});

		let contracts: Awaited<ReturnType<typeof result.current.query>>;
		await act(async () => {
			contracts = await result.current.query(TEMPLATE_ID);
		});

		expect(contracts!).toHaveLength(0);
	});
});
