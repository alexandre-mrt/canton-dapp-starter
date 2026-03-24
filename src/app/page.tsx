"use client";

import { ContractList } from "@/components/contract-list";
import { ContractListSkeleton } from "@/components/contract-skeleton";
import { CreateContract } from "@/components/create-contract";
import { ErrorBoundary } from "@/components/error-boundary";
import { NetworkStatus } from "@/components/network-status";
import { ToastContainer, useToasts } from "@/components/toast";
import { WalletButton } from "@/components/wallet-button";
import { useCanton } from "@/hooks/use-canton";
import type { ActiveContract } from "@/types/canton";
import {
	BookOpen,
	Box,
	Code,
	ExternalLink,
	Layers,
	Rocket,
	Shield,
	Terminal,
	Zap,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export default function Home() {
	const { status, account, error, connect, disconnect, query, create, exercise, isHealthy } =
		useCanton();
	const [contracts, setContracts] = useState<ActiveContract[]>([]);
	const [contractsLoading, setContractsLoading] = useState(false);
	const { toasts, addToast, dismissToast } = useToasts();

	const refreshContracts = useCallback(async () => {
		if (status !== "connected") return;
		setContractsLoading(true);
		try {
			const results = await query<Record<string, unknown>>("#my-app:Main:MyTemplate");
			setContracts(results);
		} catch {
			// Demo mode returns empty
		} finally {
			setContractsLoading(false);
		}
	}, [status, query]);

	useEffect(() => {
		refreshContracts();
	}, [refreshContracts]);

	const handleCreate = async (
		templateId: string,
		payload: Record<string, unknown>,
	) => {
		try {
			await create(templateId, payload);
			addToast("success", "Contract created successfully");
			await refreshContracts();
		} catch (err) {
			const message = err instanceof Error ? err.message : "Failed to create contract";
			addToast("error", message);
			throw err;
		}
	};

	const handleExercise = async (contractId: string, choice: string) => {
		try {
			await exercise("#my-app:Main:MyTemplate", contractId, choice);
			addToast("success", `Choice "${choice}" exercised successfully`);
			await refreshContracts();
		} catch (err) {
			const message = err instanceof Error ? err.message : "Failed to exercise choice";
			addToast("error", message);
		}
	};

	return (
		<ErrorBoundary>
			<div className="min-h-screen">
				{/* Header */}
				<header className="border-b border-[var(--border)] bg-[var(--card)]">
					<div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
						<div className="flex items-center gap-3">
							<Layers className="text-[var(--accent)]" size={24} />
							<div>
								<h1 className="text-lg font-bold">Canton dApp Starter</h1>
								<div className="flex items-center gap-3">
									<p className="text-xs text-[var(--muted)]">
										Next.js + Canton Network
									</p>
									{status === "connected" && (
										<NetworkStatus checkHealth={isHealthy} />
									)}
								</div>
							</div>
						</div>
						<WalletButton
							status={status}
							account={account}
							onConnect={connect}
							onDisconnect={disconnect}
						/>
					</div>
				</header>

				<main className="max-w-5xl mx-auto px-4 py-8">
					{/* Hero */}
					{status === "disconnected" && (
						<div className="text-center py-16">
							<Rocket
								size={48}
								className="mx-auto text-[var(--accent)] mb-4"
							/>
							<h2 className="text-3xl font-bold mb-3">
								Build on Canton Network
							</h2>
							<p className="text-[var(--muted)] max-w-lg mx-auto mb-8">
								A complete Next.js starter template for building
								decentralized applications on Canton Network. Wallet
								connection, contract management, and Daml integration
								out of the box.
							</p>
							<button
								type="button"
								onClick={connect}
								className="bg-[var(--accent)] text-white px-8 py-3 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
							>
								Connect Wallet (Demo Mode)
							</button>

							{/* Quick Start */}
							<div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
								<QuickStep
									icon={<Terminal size={20} />}
									step="1"
									title="Clone & Install"
									code="git clone ... && bun install"
								/>
								<QuickStep
									icon={<Code size={20} />}
									step="2"
									title="Write Daml"
									code="template MyApp with ..."
								/>
								<QuickStep
									icon={<Rocket size={20} />}
									step="3"
									title="Launch"
									code="bun run dev"
								/>
							</div>
						</div>
					)}

					{/* Connecting State */}
					{status === "connecting" && (
						<div className="text-center py-16">
							<div className="w-12 h-12 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
							<p className="text-[var(--muted)]">Connecting to Canton Network...</p>
						</div>
					)}

					{/* Connected State */}
					{status === "connected" && (
						<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
							<div className="lg:col-span-2 space-y-6">
								<div className="flex items-center justify-between">
									<h2 className="text-lg font-bold">
										Active Contracts ({contracts.length})
									</h2>
									<button
										type="button"
										onClick={refreshContracts}
										className="text-xs text-[var(--accent)] hover:underline"
									>
										Refresh
									</button>
								</div>
								{contractsLoading ? (
									<ContractListSkeleton />
								) : (
									<ContractList
										contracts={contracts}
										onExercise={handleExercise}
									/>
								)}
							</div>
							<div>
								<CreateContract
									onCreate={handleCreate}
									disabled={status !== "connected"}
								/>
							</div>
						</div>
					)}

					{/* Error */}
					{error && (
						<div className="card border-[var(--red)] mt-4">
							<p className="text-sm text-[var(--red)]">{error}</p>
						</div>
					)}

					{/* Features Section */}
					<section className="mt-16 pt-12 border-t border-[var(--border)]">
						<h2 className="text-xl font-bold text-center mb-8">
							What&apos;s Included
						</h2>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
							<Feature
								icon={<Shield size={20} />}
								title="Type-Safe Canton"
								desc="Full TypeScript types for Canton parties, contracts, templates, and choices"
							/>
							<Feature
								icon={<Zap size={20} />}
								title="useCanton Hook"
								desc="React hook for wallet connection, queries, creates, and exercises"
							/>
							<Feature
								icon={<Box size={20} />}
								title="Demo Provider"
								desc="Development mode that simulates a Canton ledger -- no node required"
							/>
							<Feature
								icon={<BookOpen size={20} />}
								title="CIP-103 Ready"
								desc="Swap DemoProvider for canton-sdk for production with retry and events"
							/>
						</div>
					</section>

					{/* Resources */}
					<section className="mt-12 pb-12">
						<h2 className="text-xl font-bold text-center mb-6">
							Canton Resources
						</h2>
						<div className="flex flex-wrap justify-center gap-4">
							{[
								{ label: "Canton Network", url: "https://www.canton.network" },
								{ label: "Documentation", url: "https://docs.digitalasset.com" },
								{ label: "Daml Language", url: "https://docs.daml.com" },
								{ label: "Quickstart", url: "https://github.com/digital-asset/cn-quickstart" },
								{ label: "Wallet SDK", url: "https://github.com/hyperledger-labs/splice-wallet-kernel" },
								{ label: "Grants", url: "https://canton.foundation/grants-program/" },
							].map((link) => (
								<a
									key={link.label}
									href={link.url}
									target="_blank"
									rel="noopener noreferrer"
									className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--border)] text-sm text-[var(--muted)] hover:text-white hover:border-[var(--accent)] transition-colors"
								>
									{link.label}
									<ExternalLink size={12} />
								</a>
							))}
						</div>
					</section>
				</main>

				<footer className="border-t border-[var(--border)]">
					<div className="max-w-5xl mx-auto px-4 py-6 text-center text-xs text-[var(--muted)]">
						Canton dApp Starter -- Open source template for building on
						Canton Network. MIT License.
					</div>
				</footer>

				{/* Toast Notifications */}
				<ToastContainer toasts={toasts} onDismiss={dismissToast} />
			</div>
		</ErrorBoundary>
	);
}

function QuickStep({
	icon,
	step,
	title,
	code,
}: {
	icon: React.ReactNode;
	step: string;
	title: string;
	code: string;
}) {
	return (
		<div className="card">
			<div className="flex items-center gap-2 mb-2">
				<span className="w-6 h-6 rounded-full bg-[var(--accent)] text-white flex items-center justify-center text-xs font-bold">
					{step}
				</span>
				<span className="text-[var(--accent)]">{icon}</span>
				<h3 className="font-semibold text-sm">{title}</h3>
			</div>
			<code className="text-xs text-[var(--muted)] bg-[var(--bg)] rounded px-2 py-1 block mt-2">
				{code}
			</code>
		</div>
	);
}

function Feature({
	icon,
	title,
	desc,
}: {
	icon: React.ReactNode;
	title: string;
	desc: string;
}) {
	return (
		<div className="card">
			<div className="text-[var(--accent)] mb-2">{icon}</div>
			<h3 className="font-semibold text-sm mb-1">{title}</h3>
			<p className="text-xs text-[var(--muted)]">{desc}</p>
		</div>
	);
}
