import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  { ignores: [".next/**", ".sanity/**", "functions/**/.build/**", "out/**", "dist/**"] },
  {
    // A lazy Footer streams into a hidden div that an inline script swaps in late; until then, or without it, pages show an empty box.
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "ImportExpression[source.value='@/components/layout/Footer']",
          message: "Import Footer statically so it is in the server HTML; next/dynamic leaves it to a late client-side swap.",
        },
      ],
    },
  },
];

export default config;
