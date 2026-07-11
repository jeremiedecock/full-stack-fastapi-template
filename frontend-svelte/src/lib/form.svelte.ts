import type { ZodType } from "zod"

/**
 * Minimal zod-backed form state, mirroring the react-hook-form setup of the
 * React frontend (validate on blur, re-validate live once a field has an
 * error, validate everything on submit).
 */
export function createForm<T extends Record<string, any>>(
	schema: ZodType<T>,
	initial: () => T,
) {
	let values = $state<T>({ ...initial() })
	let errors = $state<Record<string, string>>({})

	function computeErrors(): Record<string, string> {
		const res = schema.safeParse($state.snapshot(values))
		const out: Record<string, string> = {}
		if (!res.success) {
			for (const issue of res.error.issues) {
				const key = String(issue.path[0] ?? "")
				if (key && !(key in out)) out[key] = issue.message
			}
		}
		return out
	}

	function refreshField(field: string) {
		const all = computeErrors()
		if (all[field]) {
			errors[field] = all[field]
		} else {
			delete errors[field]
		}
	}

	return {
		get values() {
			return values
		},
		get errors() {
			return errors
		},
		get isDirty() {
			return JSON.stringify($state.snapshot(values)) !== JSON.stringify(initial())
		},
		/** onblur handler: validate the field (react-hook-form mode: "onBlur") */
		blur(field: keyof T & string) {
			refreshField(field)
		},
		/** oninput handler: live re-validation once the field is in error */
		input(field: keyof T & string) {
			if (errors[field]) refreshField(field)
		},
		/** onsubmit handler factory */
		submit(onValid: (data: T) => void) {
			return (e: Event) => {
				e.preventDefault()
				const all = computeErrors()
				for (const key of Object.keys(errors)) {
					if (!(key in all)) delete errors[key]
				}
				Object.assign(errors, all)
				if (Object.keys(all).length === 0) {
					onValid($state.snapshot(values) as T)
				}
			}
		},
		reset(next?: T) {
			values = { ...(next ?? initial()) }
			for (const key of Object.keys(errors)) delete errors[key]
		},
	}
}
