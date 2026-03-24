"use client";

import type { CantonAccount, ConnectionStatus } from "@/types/canton";
import { LogOut, Wallet } from "lucide-react";

interface WalletButtonProps {
	status: ConnectionStatus;
	account: CantonAccount | null;
	onConnect: () => void;
	onDisconnect: () => void;
}

export function WalletButton({
	status,
	account,
	onConnect,
	onDisconnect,
}: WalletButtonProps) {
	if (status === "connected" && account) {
		return (
			<div className="flex items-center gap-3">
				<div className="text-right">
					<div className="text-sm font-medium">{account.displayName}</div>
					<div className="text-xs text-[var(--muted)] font-mono">
						{account.partyId.slice(0, 8)}...{account.partyId.slice(-6)}
					</div>
				</div>
				<button
					type="button"
					onClick={onDisconnect}
					className="p-2 rounded-lg border border-[var(--border)] text-[var(--muted)] hover:text-[var(--red)] hover:border-[var(--red)] transition-colors"
					title="Disconnect"
				>
					<LogOut size={16} />
				</button>
			</div>
		);
	}

	return (
		<button
			type="button"
			onClick={onConnect}
			disabled={status === "connecting"}
			className="flex items-center gap-2 bg-[var(--accent)] text-white px-4 py-2 rounded-lg font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
		>
			<Wallet size={16} />
			{status === "connecting" ? "Connecting..." : "Connect Wallet"}
		</button>
	);
}
