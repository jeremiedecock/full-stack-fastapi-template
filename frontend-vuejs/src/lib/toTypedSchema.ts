import type { TypedSchema, TypedSchemaError } from "vee-validate"
import type { z } from "zod"

// Minimal zod v4 adapter for vee-validate, mirroring @vee-validate/zod
// (which only supports zod v3 at the time of writing).
export function toTypedSchema<TSchema extends z.ZodType>(
  zodSchema: TSchema,
): TypedSchema<z.input<TSchema>, z.output<TSchema>> {
  return {
    __type: "VVTypedSchema",
    async parse(value) {
      const result = await zodSchema.safeParseAsync(value)
      if (result.success) {
        return { value: result.data, errors: [] }
      }

      const errorMap: Record<string, TypedSchemaError> = {}
      for (const issue of result.error.issues) {
        const path = joinPath(issue.path)
        if (!errorMap[path]) {
          errorMap[path] = { path, errors: [] }
        }
        errorMap[path].errors.push(issue.message)
      }
      return { errors: Object.values(errorMap) }
    },
    cast(values) {
      const result = zodSchema.safeParse(values)
      if (result.success) {
        return result.data as z.input<TSchema>
      }
      return values as z.input<TSchema>
    },
  }
}

function joinPath(path: readonly PropertyKey[]): string {
  return path
    .map((segment, index) =>
      typeof segment === "number"
        ? `[${segment}]`
        : index === 0
          ? String(segment)
          : `.${String(segment)}`,
    )
    .join("")
}
