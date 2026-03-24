"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

interface CreateContractProps {
	onCreate: (templateId: string, payload: Record<string, unknown>) => Promise<void>;
	disabled: boolean;
}

export function CreateContract({ onCreate, disabled }: CreateContractProps) {
	const [templateId, setTemplateId] = useState("#my-app:Main:MyTemplate");
	const [payloadJson, setPayloadJson] = useState(
		'{\n  "owner": "Alice::demo123456789",\n  "data": "Hello Canton!"\n}',
	);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleCreate = async () => {
		setError(null);
		setLoading(true);
		try {
			const payload = JSON.parse(payloadJson);
			await onCreate(templateId, payload);
			setPayloadJson('{\n  "owner": "Alice::demo123456789",\n  "data": ""\n}');
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to create contract");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="card">
			<h3 className="font-bold mb-4 flex items-center gap-2">
				<Plus size={16} className="text-[var(--accent)]" />
				Create Contract
			</h3>

			<div className="space-y-3">
				<div>
					<label htmlFor="template-id" className="block text-xs text-[var(--muted)] mb-1">
						Template ID
					</label>
					<input
						id="template-id"
						type="text"
						value={templateId}
						onChange={(e) => setTemplateId(e.target.value)}
						className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm font-mono"
						placeholder="#package:Module:Template"
					/>
				</div>

				<div>
					<label htmlFor="payload" className="block text-xs text-[var(--muted)] mb-1">
						Payload (JSON)
					</label>
					<textarea
						id="payload"
						value={payloadJson}
						onChange={(e) => setPayloadJson(e.target.value)}
						className="w-full bg-[var(--bg)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm font-mono h-32 resize-none"
					/>
				</div>

				{error && (
					<p className="text-xs text-[var(--red)]">{error}</p>
				)}

				<button
					type="button"
					onClick={handleCreate}
					disabled={disabled || loading}
					className="w-full bg-[var(--accent)] text-white py-2.5 rounded-lg font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
				>
					{loading ? "Creating..." : "Create Contract"}
				</button>
			</div>
		</div>
	);
}
