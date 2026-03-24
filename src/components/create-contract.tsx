"use client";

import { AlertCircle, CheckCircle, Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

const TEMPLATE_ID_PATTERN = /^#?[\w.-]+:[\w.]+:[\w]+$/;

interface CreateContractProps {
	onCreate: (templateId: string, payload: Record<string, unknown>) => Promise<void>;
	disabled: boolean;
}

interface ValidationResult {
	valid: boolean;
	error?: string;
}

/**
 * Contract creation form with input validation.
 * Validates template ID format and JSON payload before submission.
 */
export function CreateContract({ onCreate, disabled }: CreateContractProps) {
	const [templateId, setTemplateId] = useState("#my-app:Main:MyTemplate");
	const [payloadJson, setPayloadJson] = useState(
		'{\n  "owner": "Alice::demo123456789",\n  "data": "Hello Canton!"\n}',
	);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState(false);

	const templateValidation = useMemo((): ValidationResult => {
		if (!templateId.trim()) {
			return { valid: false, error: "Template ID is required" };
		}
		if (!TEMPLATE_ID_PATTERN.test(templateId)) {
			return { valid: false, error: "Format: #package:Module:Template" };
		}
		return { valid: true };
	}, [templateId]);

	const payloadValidation = useMemo((): ValidationResult => {
		if (!payloadJson.trim()) {
			return { valid: false, error: "Payload is required" };
		}
		try {
			const parsed = JSON.parse(payloadJson);
			if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
				return { valid: false, error: "Payload must be a JSON object" };
			}
			return { valid: true };
		} catch (err) {
			const message = err instanceof SyntaxError ? err.message : "Invalid JSON";
			return { valid: false, error: message };
		}
	}, [payloadJson]);

	const canSubmit = templateValidation.valid && payloadValidation.valid && !disabled && !loading;

	const handleCreate = useCallback(async () => {
		if (!canSubmit) return;

		setError(null);
		setSuccess(false);
		setLoading(true);
		try {
			const payload = JSON.parse(payloadJson);
			await onCreate(templateId, payload);
			setSuccess(true);
			setPayloadJson('{\n  "owner": "Alice::demo123456789",\n  "data": ""\n}');
			setTimeout(() => setSuccess(false), 3000);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to create contract");
		} finally {
			setLoading(false);
		}
	}, [canSubmit, payloadJson, templateId, onCreate]);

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
					{!templateValidation.valid && templateId.trim() && (
						<p className="text-xs text-[var(--yellow)] mt-1 flex items-center gap-1">
							<AlertCircle size={10} />
							{templateValidation.error}
						</p>
					)}
				</div>

				<div>
					<label htmlFor="payload" className="block text-xs text-[var(--muted)] mb-1">
						Payload (JSON)
					</label>
					<textarea
						id="payload"
						value={payloadJson}
						onChange={(e) => setPayloadJson(e.target.value)}
						className={`w-full bg-[var(--bg)] border rounded-lg px-3 py-2 text-sm font-mono h-32 resize-none ${
							!payloadValidation.valid && payloadJson.trim()
								? "border-[var(--yellow)]"
								: "border-[var(--border)]"
						}`}
					/>
					{!payloadValidation.valid && payloadJson.trim() && (
						<p className="text-xs text-[var(--yellow)] mt-1 flex items-center gap-1">
							<AlertCircle size={10} />
							{payloadValidation.error}
						</p>
					)}
				</div>

				{error && (
					<p className="text-xs text-[var(--red)]">{error}</p>
				)}

				{success && (
					<p className="text-xs text-[var(--green)] flex items-center gap-1">
						<CheckCircle size={10} />
						Contract created successfully
					</p>
				)}

				<button
					type="button"
					onClick={handleCreate}
					disabled={!canSubmit}
					className="w-full bg-[var(--accent)] text-white py-2.5 rounded-lg font-medium text-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
				>
					{loading ? "Creating..." : "Create Contract"}
				</button>
			</div>
		</div>
	);
}
