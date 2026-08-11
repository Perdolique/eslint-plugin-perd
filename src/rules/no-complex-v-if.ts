import type { Rule } from "eslint";
import type { AST } from "vue-eslint-parser";

const messageId = "extractCondition";
type VueParserServices = NonNullable<AST.ESLintExtendedProgram["services"]>;

function isReferenceOnly(node: AST.ESLintExpression): boolean {
  if (node.type === "Identifier" || node.type === "ThisExpression") {
    return true;
  }

  if (node.type === "ChainExpression") {
    return isReferenceOnly(node.expression);
  }

  if (
    node.type !== "MemberExpression" ||
    node.object.type === "Super" ||
    !isReferenceOnly(node.object)
  ) {
    return false;
  }

  if (!node.computed) {
    return true;
  }

  if (node.property.type === "PrivateIdentifier") {
    return false;
  }

  const isPrimitiveLiteral =
    node.property.type === "Literal" &&
    (node.property.value === null ||
      typeof node.property.value === "string" ||
      typeof node.property.value === "number" ||
      typeof node.property.value === "boolean" ||
      typeof node.property.value === "bigint");

  const isStaticTemplateLiteral =
    node.property.type === "TemplateLiteral" && node.property.expressions.length === 0;

  return isReferenceOnly(node.property) || isPrimitiveLiteral || isStaticTemplateLiteral;
}

function usesAncestorTemplateVariable(
  references: AST.VExpressionContainer["references"],
  ancestors: AST.VElement[],
): boolean {
  const ancestorVariables = new Set<AST.Variable>();

  for (const element of ancestors) {
    for (const variable of element.variables) {
      if (variable.kind === "v-for" || variable.kind === "scope") {
        ancestorVariables.add(variable);
      }
    }
  }

  return references.some(
    (reference) => reference.variable !== null && ancestorVariables.has(reference.variable),
  );
}

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "require v-if conditions to contain only references",
      recommended: true,
      url: "https://github.com/Perdolique/eslint-plugin-perd/blob/master/docs/rules/no-complex-v-if.md",
    },
    languages: ["*"],
    schema: [],
    messages: {
      [messageId]:
        "Extract this condition into a named computed value in <script> and reference that value from the template.",
    },
  },
  create(context) {
    const parserServices = context.sourceCode.parserServices as Partial<VueParserServices>;

    if (typeof parserServices.defineTemplateBodyVisitor !== "function") {
      throw new Error(
        "perd/no-complex-v-if requires vue-eslint-parser. Configure it as languageOptions.parser.",
      );
    }

    const elementStack: AST.VElement[] = [];

    return parserServices.defineTemplateBodyVisitor({
      VElement(node: AST.VElement) {
        elementStack.push(node);
      },
      "VElement:exit"() {
        elementStack.pop();
      },
      "VAttribute[directive=true]"(node: AST.VDirective) {
        const directiveName = node.key.name.name;

        if (directiveName !== "if" && directiveName !== "else-if") {
          return;
        }

        const expressionContainer = node.value;
        const expression = expressionContainer?.expression as
          | AST.ESLintExpression
          | null
          | undefined;

        if (!expressionContainer || !expression || isReferenceOnly(expression)) {
          return;
        }

        const ancestorElements = elementStack.slice(0, -1);

        if (usesAncestorTemplateVariable(expressionContainer.references, ancestorElements)) {
          return;
        }

        context.report({
          node: expression,
          messageId,
        });
      },
    }) as Rule.RuleListener;
  },
};

export default rule;
