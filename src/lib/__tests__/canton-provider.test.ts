import { describe, expect, it, beforeEach } from "vitest";
import { DemoCantonProvider, createProvider } from "@/lib/canton-provider";

const TEMPLATE_ID = "com.example:Module:MyTemplate";

describe("DemoCantonProvider", () => {
	let provider: DemoCantonProvider;

	beforeEach(() => {
		provider = new DemoCantonProvider();
	});

	describe("connect", () => {
		it("returns a demo account with Alice party", async () => {
			const accounts = await provider.connect();

			expect(accounts).toHaveLength(1);
			expect(accounts[0].partyId).toBe("Alice::demo123456789");
			expect(accounts[0].displayName).toBe("Alice (Demo)");
			expect(accounts[0].participantId).toBe("participant-demo-1");
		});
	});

	describe("disconnect", () => {
		it("clears connection so getAccounts returns empty", async () => {
			await provider.connect();
			await provider.disconnect();

			const accounts = await provider.getAccounts();
			expect(accounts).toHaveLength(0);
		});
	});

	describe("getAccounts", () => {
		it("returns empty when not connected", async () => {
			const accounts = await provider.getAccounts();
			expect(accounts).toHaveLength(0);
		});

		it("returns accounts when connected", async () => {
			await provider.connect();
			const accounts = await provider.getAccounts();
			expect(accounts).toHaveLength(1);
			expect(accounts[0].partyId).toBe("Alice::demo123456789");
		});
	});

	describe("create", () => {
		it("returns a unique contract id", async () => {
			const id1 = await provider.create(TEMPLATE_ID, { owner: "Alice" });
			const id2 = await provider.create(TEMPLATE_ID, { owner: "Bob" });

			expect(id1).toMatch(/^demo-contract-\d+$/);
			expect(id2).toMatch(/^demo-contract-\d+$/);
			expect(id1).not.toBe(id2);
		});

		it("stores the contract so it can be queried", async () => {
			await provider.create(TEMPLATE_ID, { owner: "Alice" });

			const contracts = await provider.query(TEMPLATE_ID);
			expect(contracts).toHaveLength(1);
			expect(contracts[0].templateId).toBe(TEMPLATE_ID);
			expect(contracts[0].payload).toEqual({ owner: "Alice" });
			expect(contracts[0].signatories).toEqual(["Alice::demo123456789"]);
			expect(contracts[0].observers).toEqual([]);
		});
	});

	describe("query", () => {
		it("returns empty array when no contracts exist", async () => {
			const contracts = await provider.query(TEMPLATE_ID);
			expect(contracts).toEqual([]);
		});

		it("filters by template id", async () => {
			const otherTemplate = "com.example:Module:OtherTemplate";
			await provider.create(TEMPLATE_ID, { value: 1 });
			await provider.create(otherTemplate, { value: 2 });

			const result = await provider.query(TEMPLATE_ID);
			expect(result).toHaveLength(1);
			expect(result[0].payload).toEqual({ value: 1 });
		});

		it("returns multiple contracts for the same template", async () => {
			await provider.create(TEMPLATE_ID, { value: 1 });
			await provider.create(TEMPLATE_ID, { value: 2 });

			const result = await provider.query(TEMPLATE_ID);
			expect(result).toHaveLength(2);
		});
	});

	describe("exercise", () => {
		it("removes the contract on Archive choice", async () => {
			const contractId = await provider.create(TEMPLATE_ID, { value: 1 });

			const result = await provider.exercise(TEMPLATE_ID, contractId, "Archive", {});
			expect(result).toEqual({ exerciseResult: null });

			const contracts = await provider.query(TEMPLATE_ID);
			expect(contracts).toHaveLength(0);
		});

		it("keeps the contract for non-Archive choices", async () => {
			const contractId = await provider.create(TEMPLATE_ID, { value: 1 });

			await provider.exercise(TEMPLATE_ID, contractId, "Transfer", { newOwner: "Bob" });

			const contracts = await provider.query(TEMPLATE_ID);
			expect(contracts).toHaveLength(1);
		});

		it("returns exerciseResult null for any choice", async () => {
			const contractId = await provider.create(TEMPLATE_ID, { value: 1 });

			const result = await provider.exercise(TEMPLATE_ID, contractId, "SomeChoice", {});
			expect(result).toEqual({ exerciseResult: null });
		});
	});
});

describe("createProvider", () => {
	it("returns DemoCantonProvider when no token is provided", () => {
		const provider = createProvider();
		expect(provider).toBeInstanceOf(DemoCantonProvider);
	});

	it("returns DemoCantonProvider when token is undefined", () => {
		const provider = createProvider(undefined);
		expect(provider).toBeInstanceOf(DemoCantonProvider);
	});

	it("returns a non-Demo provider when token is provided", () => {
		const provider = createProvider("my-jwt-token");
		expect(provider).not.toBeInstanceOf(DemoCantonProvider);
	});
});
