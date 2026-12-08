import { isIdentifier, isInsideFunction } from "./_ast-utils.js";
import { getBoolean, getOptions, getPatternMatcher } from "./_options.js";
import type { AstNode, Context, Rule } from "./_types.js";

interface VariableDeclarator extends AstNode {
  readonly id: AstNode;
}

interface VariableDeclaration extends AstNode {
  readonly type: "VariableDeclaration";
  readonly kind: "var" | "let" | "const" | "using" | "await using";
  readonly declarations: ReadonlyArray<VariableDeclarator>;
}

interface ForStatement extends AstNode {
  readonly type: "ForStatement";
  readonly init: AstNode | null;
}

function isForStatement(node: AstNode): node is ForStatement {
  return node.type === "ForStatement";
}

/**
 * Port of eslint-plugin-functional's `no-let`: disallow `let` declarations, prefer `const`. `var` is intentionally left alone here - the core
 * `no-var` rule already covers it.
 */
// Typed as `Rule` (not `satisfies Rule`) so the exported binding's declaration-emitted type stays
// the plain public `Rule` shape, not the specific node types used internally below.
const rule: Rule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow mutable `let` variable declarations.",
    },
    messages: {
      noLet: "Unexpected let, use const instead.",
    },
    schema: [
      {
        type: "object",
        properties: {
          // Named to match eslint-plugin-functional's own option name for this rule.
          allowInForLoopInit: { type: "boolean" },
          allowInFunctions: { type: "boolean" },
          // A regex source (or array of them) tested against each declared identifier. A
          // matching declaration is allowed, e.g. "^[mM]utable" to permit `let mutableFoo`.
          ignoreIdentifierPattern: {
            oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }],
          },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context: Context) {
    const options = getOptions(context);
    const allowInForLoopInit = getBoolean(options, "allowInForLoopInit");
    const allowInFunctions = getBoolean(options, "allowInFunctions");
    const matchesIdentifierPattern = getPatternMatcher(options, "ignoreIdentifierPattern");

    return {
      VariableDeclaration(node: VariableDeclaration) {
        if (node.kind !== "let") {
          return;
        }
        const parent = node.parent;
        if (allowInForLoopInit && parent !== null && isForStatement(parent) && parent.init === node) {
          return;
        }
        if (allowInFunctions && isInsideFunction(node)) {
          return;
        }
        if (node.declarations.every((decl) => isIdentifier(decl.id) && matchesIdentifierPattern(decl.id.name))) {
          return;
        }
        context.report({ node, messageId: "noLet" });
      },
    };
  },
};

export default rule;
