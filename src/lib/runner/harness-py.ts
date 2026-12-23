import { base64, type Signature } from "./types";

/** A single Python 3 script that loads the student's code and calls it once per input. */
export function pythonProgram(code: string, signature: Signature, inputs: unknown[][], mark: string): string {
  const { functionName: fn, params, returnType } = signature;
  return `import base64, bisect, collections, functools, heapq, itertools, json, math, re, string, sys, traceback
from collections import Counter, defaultdict, deque
from typing import Dict, List, Optional, Set, Tuple

sys.setrecursionlimit(20000)
read = lambda data: base64.b64decode(data).decode("utf-8")
USER_CODE = read("${base64(code)}")
INPUTS = json.loads(read("${base64(JSON.stringify(inputs))}"))
PARAMS = json.loads(read("${base64(JSON.stringify(params))}"))
RETURNS = ${JSON.stringify(returnType)}


def emit(payload):
    sys.__stdout__.write("\\n" + ${JSON.stringify(mark)} + json.dumps(payload) + "\\n")
    sys.__stdout__.flush()


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def build_list(values, cycle_pos):
    nodes = [ListNode(value) for value in values]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if cycle_pos >= 0 and nodes:
        nodes[-1].next = nodes[cycle_pos]
    return nodes[0] if nodes else None


def build_tree(values):
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    queue = deque([root])
    i = 1
    while queue and i < len(values):
        node = queue.popleft()
        for side in ("left", "right"):
            if i < len(values) and values[i] is not None:
                child = TreeNode(values[i])
                setattr(node, side, child)
                queue.append(child)
            i += 1
    return root


def list_values(node):
    out, seen = [], set()
    while node:
        if id(node) in seen or len(out) > 10000:
            raise ValueError("The returned list has a cycle.")
        seen.add(id(node))
        out.append(node.val)
        node = node.next
    return out


def tree_values(root):
    out, queue = [], deque([root])
    while queue:
        if len(out) > 20000:
            raise ValueError("The returned tree has a cycle.")
        node = queue.popleft()
        out.append(node.val if node else None)
        if node:
            queue.extend((node.left, node.right))
    while out and out[-1] is None:
        out.pop()
    return out


def build_args(raw):
    cycle_pos = -1
    for i, param in enumerate(PARAMS):
        if param["harnessOnly"]:
            cycle_pos = raw[i]
    args = []
    for i, param in enumerate(PARAMS):
        if param["harnessOnly"]:
            continue
        if param["type"] == "ListNode":
            args.append(build_list(raw[i], cycle_pos))
        elif param["type"] == "TreeNode":
            args.append(build_tree(raw[i]))
        else:
            args.append(raw[i])
    return args


def plain(value):
    if RETURNS == "ListNode":
        return list_values(value)
    if RETURNS == "TreeNode":
        return tree_values(value)
    if isinstance(value, float) and not math.isfinite(value):
        return str(value)
    if isinstance(value, (list, tuple, set, deque)):
        return [plain_item(item) for item in value]
    return value


def plain_item(item):
    if isinstance(item, float) and not math.isfinite(item):
        return str(item)
    if isinstance(item, (list, tuple, set, deque)):
        return [plain_item(child) for child in item]
    return item


def describe(error):
    line = None
    if isinstance(error, SyntaxError):
        line = error.lineno
    else:
        for frame in traceback.extract_tb(error.__traceback__):
            if frame.filename == "solution.py":
                line = frame.lineno
    prefix = "Line %d: " % line if line else ""
    return "%s%s: %s" % (prefix, type(error).__name__, error)


scope = {
    "__name__": "solution",
    "bisect": bisect, "collections": collections, "functools": functools, "heapq": heapq,
    "itertools": itertools, "math": math, "re": re, "string": string,
    "Counter": Counter, "defaultdict": defaultdict, "deque": deque,
    "Dict": Dict, "List": List, "Optional": Optional, "Set": Set, "Tuple": Tuple,
    "ListNode": ListNode, "TreeNode": TreeNode,
}
try:
    exec(compile(USER_CODE, "solution.py", "exec"), scope)
    solve = scope.get("${fn}")
    if not callable(solve) and "Solution" in scope:
        solve = getattr(scope["Solution"](), "${fn}", None)
except BaseException as error:
    emit({"compile": describe(error)})
    sys.exit(0)

if not callable(solve):
    emit({"compile": "No function named ${fn} was found. Keep the starter function name."})
    sys.exit(0)

for index, raw in enumerate(INPUTS):
    try:
        result = plain(solve(*build_args(raw)))
        sys.stdout.flush()
        emit({"i": index, "got": result})
    except BaseException as error:
        sys.stdout.flush()
        emit({"i": index, "error": describe(error)})
`;
}
