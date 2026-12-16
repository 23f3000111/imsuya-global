import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The site reads some things only the browser knows (saved language, the
    // link's parameters, WebGL) once, after the page has hydrated. That is a
    // state change in an effect on purpose.
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  {
    // Inside a 3D scene the frame loop moves objects, shader values and springs
    // directly, which is how react-three-fiber is meant to be used. These rules
    // assume values are never changed outside React.
    files: ["src/components/three/**"],
    rules: { "react-hooks/immutability": "off", "react-hooks/refs": "off", "react-hooks/use-memo": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
