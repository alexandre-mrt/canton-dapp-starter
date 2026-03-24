"use client";

/**
 * Loading skeleton for the contract list.
 * Displays placeholder cards while contracts are being fetched.
 */

const SKELETON_COUNT = 3;

function SkeletonCard() {
	return (
		<div className="card animate-pulse">
			<div className="flex items-start justify-between mb-2">
				<div>
					<div className="h-4 w-40 bg-[var(--border)] rounded mb-2" />
					<div className="h-3 w-56 bg-[var(--border)] rounded" />
				</div>
				<div className="h-7 w-16 bg-[var(--border)] rounded" />
			</div>
			<div className="bg-[var(--bg)] rounded-lg p-3 mt-2">
				<div className="h-3 w-full bg-[var(--border)] rounded mb-2" />
				<div className="h-3 w-3/4 bg-[var(--border)] rounded mb-2" />
				<div className="h-3 w-1/2 bg-[var(--border)] rounded" />
			</div>
			<div className="flex gap-4 mt-2">
				<div className="h-3 w-24 bg-[var(--border)] rounded" />
			</div>
		</div>
	);
}

export function ContractListSkeleton() {
	return (
		<div className="space-y-3">
			{Array.from({ length: SKELETON_COUNT }, (_, i) => (
				<SkeletonCard key={`skeleton-${i}`} />
			))}
		</div>
	);
}
