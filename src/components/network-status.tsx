"use client";

import { Activity } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

const HEALTH_CHECK_INTERVAL = 30_000;

type NetworkHealth = "healthy" | "unhealthy" | "checking";

interface NetworkStatusProps {
	/** Async function that checks if the Canton API is healthy */
	checkHealth: () => Promise<boolean>;
}

/**
 * Network status indicator that periodically checks if the Canton JSON API is healthy.
 * Displays a colored dot and label showing the current connection status.
 */
export function NetworkStatus({ checkHealth }: NetworkStatusProps) {
	const [health, setHealth] = useState<NetworkHealth>("checking");

	const check = useCallback(async () => {
		setHealth("checking");
		try {
			const isUp = await checkHealth();
			setHealth(isUp ? "healthy" : "unhealthy");
		} catch {
			setHealth("unhealthy");
		}
	}, [checkHealth]);

	useEffect(() => {
		check();
		const interval = setInterval(check, HEALTH_CHECK_INTERVAL);
		return () => clearInterval(interval);
	}, [check]);

	const statusConfig = {
		healthy: { color: "var(--green)", label: "Connected" },
		unhealthy: { color: "var(--red)", label: "Disconnected" },
		checking: { color: "var(--yellow)", label: "Checking..." },
	};

	const { color, label } = statusConfig[health];

	return (
		<div className="flex items-center gap-2 text-xs text-[var(--muted)]">
			<Activity size={12} style={{ color }} />
			<span
				className="w-2 h-2 rounded-full"
				style={{ background: color }}
			/>
			<span>{label}</span>
		</div>
	);
}
