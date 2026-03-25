import type { ChildProcess } from "node:child_process";
import { spawn } from "node:child_process";
import puppeteer, { type Browser, type Page } from "puppeteer";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const PORT = 3998;
const BASE_URL = `http://localhost:${PORT}`;

let server: ChildProcess;
let browser: Browser;
let page: Page;

function waitForServerReady(timeout = 30_000): Promise<void> {
	return new Promise((resolve, reject) => {
		const start = Date.now();
		const interval = setInterval(async () => {
			if (Date.now() - start > timeout) {
				clearInterval(interval);
				reject(new Error("Server did not start within timeout"));
				return;
			}
			try {
				const res = await fetch(BASE_URL);
				if (res.ok) {
					clearInterval(interval);
					resolve();
				}
			} catch {
				// Server not ready yet
			}
		}, 500);
	});
}

beforeAll(async () => {
	server = spawn("npx", ["next", "dev", "--port", String(PORT)], {
		cwd: process.cwd(),
		stdio: "pipe",
		env: { ...process.env, NODE_ENV: "development" },
	});

	server.stderr?.on("data", (data: Buffer) => {
		const msg = data.toString();
		if (msg.includes("EADDRINUSE")) {
			throw new Error(`Port ${PORT} is already in use`);
		}
	});

	await waitForServerReady();

	browser = await puppeteer.launch({
		headless: true,
		args: ["--no-sandbox", "--disable-setuid-sandbox"],
	});
	page = await browser.newPage();
}, 60_000);

afterAll(async () => {
	await browser?.close();
	if (server) {
		server.kill("SIGTERM");
		await new Promise<void>((resolve) => {
			server.on("close", () => resolve());
			setTimeout(resolve, 5_000);
		});
	}
});

describe("Canton dApp Starter E2E", () => {
	it("Test 1: Homepage loads with hero section", async () => {
		await page.goto(BASE_URL, { waitUntil: "networkidle2", timeout: 30_000 });

		const title = await page.$eval("h1", (el) => el.textContent);
		expect(title).toBe("Canton dApp Starter");

		const heroText = await page.$eval("h2", (el) => el.textContent);
		expect(heroText).toBe("Build on Canton Network");

		const connectButton = await page.$("button");
		expect(connectButton).not.toBeNull();

		const headerConnectText = await page.$$eval("button", (buttons) =>
			buttons.map((b) => b.textContent?.trim()),
		);
		expect(headerConnectText.some((t) => t?.includes("Connect Wallet"))).toBe(true);
	});

	it("Test 2: Wallet connection flow (demo mode)", async () => {
		await page.goto(BASE_URL, { waitUntil: "networkidle2", timeout: 30_000 });

		// Click the hero "Connect Wallet (Demo Mode)" button
		const buttons = await page.$$("button");
		let demoButton: Awaited<ReturnType<typeof page.$>> = null;
		for (const btn of buttons) {
			const text = await btn.evaluate((el) => el.textContent?.trim());
			if (text?.includes("Connect Wallet (Demo Mode)")) {
				demoButton = btn;
				break;
			}
		}
		expect(demoButton).not.toBeNull();
		await demoButton!.click();

		// Wait for "Alice (Demo)" to appear
		await page.waitForFunction(
			() => document.body.textContent?.includes("Alice (Demo)"),
			{ timeout: 10_000 },
		);

		const bodyText = await page.evaluate(() => document.body.textContent);
		expect(bodyText).toContain("Alice (Demo)");

		// Verify "Active Contracts (0)" heading
		await page.waitForFunction(
			() => document.body.textContent?.includes("Active Contracts"),
			{ timeout: 10_000 },
		);
		const activeContracts = await page.$$eval("h2", (els) =>
			els.map((el) => el.textContent),
		);
		expect(activeContracts.some((t) => t?.includes("Active Contracts"))).toBe(true);

		// Verify "Create Contract" form is visible
		const createHeading = await page.$$eval("h3", (els) =>
			els.map((el) => el.textContent?.trim()),
		);
		expect(createHeading.some((t) => t?.includes("Create Contract"))).toBe(true);
	});

	it("Test 3: Contract creation and display", async () => {
		await page.goto(BASE_URL, { waitUntil: "networkidle2", timeout: 30_000 });

		// Connect first
		const buttons = await page.$$("button");
		for (const btn of buttons) {
			const text = await btn.evaluate((el) => el.textContent?.trim());
			if (text?.includes("Connect Wallet (Demo Mode)")) {
				await btn.click();
				break;
			}
		}
		await page.waitForFunction(
			() => document.body.textContent?.includes("Alice (Demo)"),
			{ timeout: 10_000 },
		);

		// Verify template ID has default value
		const templateValue = await page.$eval("#template-id", (el) =>
			(el as HTMLInputElement).value,
		);
		expect(templateValue).toBe("#my-app:Main:MyTemplate");

		// Verify payload textarea has default JSON
		const payloadValue = await page.$eval("#payload", (el) =>
			(el as HTMLTextAreaElement).value,
		);
		expect(payloadValue).toContain("Hello Canton!");

		// Click "Create Contract"
		const createButtons = await page.$$("button");
		for (const btn of createButtons) {
			const text = await btn.evaluate((el) => el.textContent?.trim());
			if (text === "Create Contract") {
				await btn.click();
				break;
			}
		}

		// Wait for contract to appear in the list
		await page.waitForFunction(
			() => document.body.textContent?.includes("demo-contract-"),
			{ timeout: 10_000 },
		);

		// Verify contract card shows payload data
		const preContent = await page.$eval("pre", (el) => el.textContent);
		expect(preContent).toContain("Hello Canton!");

		// Verify active contracts count updated
		const headings = await page.$$eval("h2", (els) =>
			els.map((el) => el.textContent),
		);
		expect(headings.some((t) => t?.includes("Active Contracts (1)"))).toBe(true);
	});

	it("Test 4: Disconnect wallet", async () => {
		await page.goto(BASE_URL, { waitUntil: "networkidle2", timeout: 30_000 });

		// Connect first
		const buttons = await page.$$("button");
		for (const btn of buttons) {
			const text = await btn.evaluate((el) => el.textContent?.trim());
			if (text?.includes("Connect Wallet (Demo Mode)")) {
				await btn.click();
				break;
			}
		}
		await page.waitForFunction(
			() => document.body.textContent?.includes("Alice (Demo)"),
			{ timeout: 10_000 },
		);

		// Click the disconnect button (has title="Disconnect")
		const disconnectBtn = await page.$('button[title="Disconnect"]');
		expect(disconnectBtn).not.toBeNull();
		await disconnectBtn!.click();

		// Verify the hero section reappears
		await page.waitForFunction(
			() => document.body.textContent?.includes("Build on Canton Network"),
			{ timeout: 10_000 },
		);

		const heroText = await page.$eval("h2", (el) => el.textContent);
		expect(heroText).toBe("Build on Canton Network");

		// Verify "Connect Wallet" button is back
		const allButtons = await page.$$eval("button", (btns) =>
			btns.map((b) => b.textContent?.trim()),
		);
		expect(allButtons.some((t) => t?.includes("Connect Wallet"))).toBe(true);
	});
});
