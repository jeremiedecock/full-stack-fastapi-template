import { defineConfig } from "@hey-api/openapi-ts"

export default defineConfig({
  input: "./openapi.json",
  output: "./src/lib/client",

  plugins: [
    {
      name: "@hey-api/client-fetch",
      // Errors are thrown (and handled by TanStack Query / handleError)
      // instead of being returned alongside the data.
      throwOnError: true,
    },
    {
      name: "@hey-api/sdk",
      // NOTE: this doesn't allow tree-shaking
      asClass: true,
      operationId: true,
      classNameBuilder: "{{name}}Service",
      methodNameBuilder: (operation) => {
        // Strip the tag prefix from the camelCased operation id
        // ("loginAccessToken" instead of "loginLoginAccessToken") to mirror
        // the React client's method names.
        const op = operation as { id?: string; tags?: string[] }
        let name = op.id ?? ""
        const service = op.tags?.[0] ?? ""
        if (service && name.toLowerCase().startsWith(service.toLowerCase())) {
          name = name.slice(service.length)
        }
        return name.charAt(0).toLowerCase() + name.slice(1)
      },
    },
  ],
})
