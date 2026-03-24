"use client";

import type { Toast, ToastType } from "@/types/canton";
import { CheckCircle, Info, X, XCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const DEFAULT_DURATION = 4000;
const TOAST_COLORS: Record<ToastType, string> = {
	success: "var(--green)",
	error: "var(--red)",
	info: "var(--accent)",
};

const TOAST_ICONS: Record<ToastType, React.ReactNode> = {
	success: <CheckCircle size={16} />,
	error: <XCircle size={16} />,
	info: <Info size={16} />,
};

/**
 * Hook for managing toast notifications.
 * Returns the toast list and functions to add/dismiss toasts.
 *
 * @example
 *   const { toasts, addToast, dismissToast } = useToasts();
 *   addToast("success", "Contract created!");
 */
export function useToasts() {
	const [toasts, setToasts] = useState<Toast[]>([]);
	const nextIdRef = useRef(1);

	const addToast = useCallback((type: ToastType, message: string, duration = DEFAULT_DURATION) => {
		const id = `toast-${nextIdRef.current++}`;
		const toast: Toast = { id, type, message, duration };
		setToasts((prev) => [...prev, toast]);
		return id;
	}, []);

	const dismissToast = useCallback((id: string) => {
		setToasts((prev) => prev.filter((t) => t.id !== id));
	}, []);

	return { toasts, addToast, dismissToast };
}

/**
 * Single toast notification component.
 */
function ToastItem({
	toast,
	onDismiss,
}: {
	toast: Toast;
	onDismiss: (id: string) => void;
}) {
	useEffect(() => {
		if (!toast.duration) return;
		const timer = setTimeout(() => onDismiss(toast.id), toast.duration);
		return () => clearTimeout(timer);
	}, [toast.id, toast.duration, onDismiss]);

	const color = TOAST_COLORS[toast.type];

	return (
		<div
			className="flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border animate-slide-in"
			style={{
				background: "var(--card)",
				borderColor: color,
			}}
		>
			<span style={{ color }}>{TOAST_ICONS[toast.type]}</span>
			<span className="text-sm flex-1">{toast.message}</span>
			<button
				type="button"
				onClick={() => onDismiss(toast.id)}
				className="text-[var(--muted)] hover:text-white transition-colors"
			>
				<X size={14} />
			</button>
		</div>
	);
}

/**
 * Toast container that renders all active notifications.
 * Position: fixed bottom-right corner.
 */
export function ToastContainer({
	toasts,
	onDismiss,
}: {
	toasts: Toast[];
	onDismiss: (id: string) => void;
}) {
	if (toasts.length === 0) return null;

	return (
		<div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
			{toasts.map((toast) => (
				<ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
			))}
		</div>
	);
}
