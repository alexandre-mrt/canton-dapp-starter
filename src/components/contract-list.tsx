"use client";

import type { ActiveContract } from "@/types/canton";
import { FileText } from "lucide-react";

interface ContractListProps {
	contracts: ActiveContract[];
	onExercise: (contractId: string, choice: string) => void;
	loading?: boolean;
}

/**
 * Displays a list of active contracts with their payloads.
 * Each contract shows its ID, template, payload, signatories, and an Archive button.
 */
export function ContractList({ contracts, onExercise, loading }: ContractListProps) {
	if (loading) {
		return null; // Parent renders ContractListSkeleton
	}

	if (contracts.length === 0) {
		return (
			<div className="card text-center py-12">
				<FileText size={32} className="mx-auto text-[var(--muted)] mb-3" />
				<p className="text-[var(--muted)]">No active contracts</p>
				<p className="text-xs text-[var(--muted)] mt-1">
					Create a contract to see it here
				</p>
			</div>
		);
	}

	return (
		<div className="space-y-3">
			{contracts.map((contract) => (
				<div key={contract.contractId} className="card">
					<div className="flex items-start justify-between mb-2">
						<div>
							<span className="text-xs font-mono text-[var(--accent)]">
								{contract.contractId.slice(0, 20)}...
							</span>
							<div className="text-xs text-[var(--muted)] mt-0.5">
								{contract.templateId}
							</div>
						</div>
						<button
							type="button"
							onClick={() =>
								onExercise(contract.contractId, "Archive")
							}
							className="text-xs px-3 py-1 rounded border border-[var(--border)] text-[var(--muted)] hover:text-[var(--red)] hover:border-[var(--red)] transition-colors"
						>
							Archive
						</button>
					</div>
					<div className="bg-[var(--bg)] rounded-lg p-3 mt-2">
						<pre className="text-xs text-[var(--muted)] overflow-x-auto">
							{JSON.stringify(contract.payload, null, 2)}
						</pre>
					</div>
					<div className="flex gap-4 mt-2 text-xs text-[var(--muted)]">
						<span>
							Signatories:{" "}
							{contract.signatories
								.map((s) => s.split("::")[0])
								.join(", ")}
						</span>
						{contract.observers.length > 0 && (
							<span>
								Observers:{" "}
								{contract.observers
									.map((o) => o.split("::")[0])
									.join(", ")}
							</span>
						)}
					</div>
				</div>
			))}
		</div>
	);
}
