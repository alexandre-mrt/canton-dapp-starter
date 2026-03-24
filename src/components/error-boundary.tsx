"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Component, type ReactNode } from "react";

interface ErrorBoundaryProps {
	children: ReactNode;
	fallback?: ReactNode;
}

interface ErrorBoundaryState {
	hasError: boolean;
	error: Error | null;
}

/**
 * Error boundary component that catches JavaScript errors in its child tree.
 * Displays a user-friendly error message with a retry button.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
	constructor(props: ErrorBoundaryProps) {
		super(props);
		this.state = { hasError: false, error: null };
	}

	static getDerivedStateFromError(error: Error): ErrorBoundaryState {
		return { hasError: true, error };
	}

	handleReset = () => {
		this.setState({ hasError: false, error: null });
	};

	render() {
		if (this.state.hasError) {
			if (this.props.fallback) {
				return this.props.fallback;
			}

			return (
				<div className="card border-[var(--red)] text-center py-12">
					<AlertTriangle
						size={40}
						className="mx-auto text-[var(--red)] mb-4"
					/>
					<h2 className="text-lg font-bold mb-2">Something went wrong</h2>
					<p className="text-sm text-[var(--muted)] mb-4 max-w-md mx-auto">
						{this.state.error?.message ?? "An unexpected error occurred"}
					</p>
					<button
						type="button"
						onClick={this.handleReset}
						className="flex items-center gap-2 mx-auto px-4 py-2 rounded-lg border border-[var(--border)] text-sm text-[var(--muted)] hover:text-white hover:border-[var(--accent)] transition-colors"
					>
						<RefreshCw size={14} />
						Try Again
					</button>
				</div>
			);
		}

		return this.props.children;
	}
}
