import type { Signature } from "./types";

const quote = (value: unknown) => JSON.stringify(String(value));

function int(value: unknown): string {
  if (!Number.isInteger(value) || Math.abs(value as number) > 2147483647) {
    throw new Error(`Not a Java int: ${JSON.stringify(value)}`);
  }
  return String(value);
}

const items = (value: unknown, each: (item: unknown) => string) => (value as unknown[]).map(each).join(",");

function listOf(value: unknown, boxed: string, each: (item: unknown) => string): string {
  return `new ArrayList<>(Arrays.asList(new ${boxed}[]{${items(value, each)}}))`;
}

function nestedList(value: unknown, boxed: string, each: (item: unknown) => string): string {
  const rows = value as unknown[];
  if (!rows.length) return `new ArrayList<List<${boxed}>>()`;
  return `new ArrayList<>(Arrays.<List<${boxed}>>asList(${rows.map((row) => listOf(row, boxed, each)).join(",")}))`;
}

/** A Java expression that builds one argument. */
export function javaLiteral(type: string, value: unknown, cyclePos = -1): string {
  switch (type) {
    case "int":
      return int(value);
    case "double":
      return `${Number(value)}d`;
    case "bool":
      return value ? "true" : "false";
    case "string":
      return quote(value);
    case "int[]":
      return `new int[]{${items(value, int)}}`;
    case "string[]":
      return `new String[]{${items(value, quote)}}`;
    case "int[][]":
      return `new int[][]{${items(value, (row) => `{${items(row, int)}}`)}}`;
    case "char[][]":
      return `new char[][]{${items(value, (row) => `{${items(row, (c) => `(char) ${String(c).charCodeAt(0)}`)}}`)}}`;
    case "list<int>":
      return listOf(value, "Integer", int);
    case "list<string>":
      return listOf(value, "String", quote);
    case "list<list<int>>":
      return nestedList(value, "Integer", int);
    case "list<list<string>>":
      return nestedList(value, "String", quote);
    case "ListNode":
      return `ListNode.of(new int[]{${items(value, int)}}, ${cyclePos})`;
    case "TreeNode":
      return `TreeNode.of(new Integer[]{${items(value, (v) => (v === null ? "null" : int(v)))}})`;
    default:
      throw new Error(`Unsupported type for Java: ${type}`);
  }
}

const LIST_NODE = `class ListNode {
    int val;
    ListNode next;
    ListNode() {}
    ListNode(int val) { this.val = val; }
    ListNode(int val, ListNode next) { this.val = val; this.next = next; }
    static ListNode of(int[] values, int cyclePos) {
        ListNode[] nodes = new ListNode[values.length];
        for (int i = 0; i < values.length; i++) nodes[i] = new ListNode(values[i]);
        for (int i = 0; i + 1 < values.length; i++) nodes[i].next = nodes[i + 1];
        if (cyclePos >= 0 && values.length > 0) nodes[values.length - 1].next = nodes[cyclePos];
        return values.length == 0 ? null : nodes[0];
    }
}
`;

const TREE_NODE = `class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode() {}
    TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
    static TreeNode of(Integer[] values) {
        if (values.length == 0 || values[0] == null) return null;
        java.util.List<TreeNode> queue = new java.util.ArrayList<>();
        TreeNode root = new TreeNode(values[0]);
        queue.add(root);
        for (int head = 0, i = 1; head < queue.size() && i < values.length; head++) {
            TreeNode node = queue.get(head);
            for (int side = 0; side < 2; side++, i++) {
                if (i >= values.length || values[i] == null) continue;
                TreeNode child = new TreeNode(values[i]);
                if (side == 0) node.left = child; else node.right = child;
                queue.add(child);
            }
        }
        return root;
    }
}
`;

function mainClass(signature: Signature, inputs: unknown[][], mark: string, sourceFile: string): string {
  const { functionName, params, returnType } = signature;
  // For list and tree answers, null means "empty", the same as in the other two languages.
  const answer =
    returnType === "ListNode" || returnType === "TreeNode" ? "orEmpty(call.get())" : "call.get()";
  const posIndex = params.findIndex((param) => param.harnessOnly);
  const calls = inputs.map((input, index) => {
    const cyclePos = posIndex === -1 ? -1 : (input[posIndex] as number);
    const args = params
      .flatMap((param, i) => (param.harnessOnly ? [] : [javaLiteral(param.type, input[i], cyclePos)]))
      .join(", ");
    return `    static Object c${index}() throws Throwable { return new Solution().${functionName}(${args}); }`;
  });

  return `public class Main {
    interface Call { Object get() throws Throwable; }

    static void run(int i, Call call) {
        String line;
        try {
            line = "{\\"i\\":" + i + ",\\"got\\":" + json(${answer}) + "}";
        } catch (Throwable error) {
            line = "{\\"i\\":" + i + ",\\"error\\":" + quote(describe(error)) + "}";
        }
        System.out.println("\\n" + ${quote(mark)} + line);
        System.out.flush();
    }

    static Object orEmpty(Object value) { return value == null ? new int[0] : value; }

    static String describe(Throwable error) {
        String where = "";
        for (StackTraceElement frame : error.getStackTrace()) {
            if (${quote(sourceFile)}.equals(frame.getFileName()) && frame.getClassName().startsWith("Solution")) {
                where = "Line " + frame.getLineNumber() + ": ";
                break;
            }
        }
        String message = error.getMessage();
        return where + error.getClass().getSimpleName() + (message == null ? "" : ": " + message);
    }

    static String quote(String text) {
        StringBuilder out = new StringBuilder("\\"");
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (c == '"' || c == '\\\\') out.append('\\\\').append(c);
            else if (c < 0x20 || c > 0x7e) out.append(String.format("\\\\u%04x", (int) c));
            else out.append(c);
        }
        return out.append('"').toString();
    }

    static String json(Object value) {
        if (value == null) return "null";
        if (value instanceof Boolean) return value.toString();
        if (value instanceof Double || value instanceof Float) {
            double number = ((Number) value).doubleValue();
            return Double.isFinite(number) ? value.toString() : quote(value.toString());
        }
        if (value instanceof Number) return value.toString();
        if (value instanceof String || value instanceof Character) return quote(value.toString());
        StringBuilder out = new StringBuilder("[");
        if (value.getClass().isArray()) {
            int length = java.lang.reflect.Array.getLength(value);
            for (int i = 0; i < length; i++) {
                if (i > 0) out.append(',');
                out.append(json(java.lang.reflect.Array.get(value, i)));
            }
        } else if (value instanceof Iterable) {
            int i = 0;
            for (Object item : (Iterable<?>) value) {
                if (i++ > 0) out.append(',');
                out.append(json(item));
            }
        } else if (value instanceof ListNode) {
            ListNode node = (ListNode) value;
            for (int i = 0; node != null; node = node.next, i++) {
                if (i > 10000) throw new IllegalStateException("The returned list has a cycle.");
                if (i > 0) out.append(',');
                out.append(node.val);
            }
        } else if (value instanceof TreeNode) {
            java.util.List<TreeNode> queue = new java.util.ArrayList<>();
            queue.add((TreeNode) value);
            for (int head = 0; head < queue.size(); head++) {
                if (queue.size() > 20000) throw new IllegalStateException("The returned tree has a cycle.");
                TreeNode node = queue.get(head);
                if (node != null) { queue.add(node.left); queue.add(node.right); }
            }
            int last = queue.size() - 1;
            while (last >= 0 && queue.get(last) == null) last--;
            for (int i = 0; i <= last; i++) {
                if (i > 0) out.append(',');
                out.append(queue.get(i) == null ? "null" : String.valueOf(queue.get(i).val));
            }
        } else {
            return quote(value.toString());
        }
        return out.append(']').toString();
    }

    public static void main(String[] args) {
${inputs.map((_, i) => `        run(${i}, Main::c${i});`).join("\n")}
    }

${calls.join("\n")}
}
`;
}

// Put the import on the student's first line so compiler line numbers stay correct.
const withImports = (code: string) => `import java.util.*; ${code}\n`;

/** Separate files for a local JDK. An empty value for ListNode/TreeNode is never written. */
export function javaFiles(code: string, signature: Signature, inputs: unknown[][], mark: string) {
  return {
    "Solution.java": withImports(code),
    "ListNode.java": LIST_NODE,
    "TreeNode.java": TREE_NODE,
    "Main.java": `import java.util.*;\n\n${mainClass(signature, inputs, mark, "Solution.java")}`,
  };
}

/** One file, for judges that accept a single source (Judge0 runs it as Main.java). */
export function javaSingleFile(code: string, signature: Signature, inputs: unknown[][], mark: string) {
  const student = withImports(code.replace(/\bpublic\s+(?=(?:final\s+)?class\s+Solution\b)/, ""));
  return `${student}\n${LIST_NODE}\n${TREE_NODE}\n${mainClass(signature, inputs, mark, "Main.java")}`;
}
