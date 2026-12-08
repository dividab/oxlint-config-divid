import { defineConfig } from "oxlint";
import dividConfig from "./lib/index.js";

// Dogfoods this package's own config to lint its own source. `dividConfig`'s `jsPlugins` entry is
// the bare specifier "oxlint-config-divid/lib/functional-plugin.js", resolved via node_modules
// like any real consumer's would be - see the "oxlint-config-divid": "link:." devDependency in
// package.json.
export default defineConfig({
  extends: [dividConfig],
  rules: {
    // rules/_types.ts' `Range` has to stay a mutable tuple to match oxlint's own (see there), and
    // every AST node the rules take as a parameter carries one.
    "typescript/prefer-readonly-parameter-types": ["error", { allow: [{ from: "file", name: "Range", path: "rules/_types.ts" }] }],
  },
});
