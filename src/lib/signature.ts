// Checks that a function signature and its test values make sense in all three languages.
import { TYPES } from "../../data/content.mjs";

export const VALUE_TYPES = Object.keys(TYPES);

const RESERVED = new Set(
  (
    "abstract and arguments as assert async await boolean break byte case catch char class const continue debugger " +
    "def default del delete do double elif else enum eval except export extends false final finally float for from " +
    "function global goto if implements import in instanceof int interface is lambda let long native new nonlocal " +
    "not null or package pass private protected public raise return short static strictfp super switch " +
    "synchronized this throw throws transient try typeof var void volatile while with yield None True False " +
    "Solution Main ListNode TreeNode main"
  ).split(" "),
);

export const isName = (name: unknown): name is string =>
  typeof name === "string" && /^[A-Za-z_]\w{0,40}$/.test(name) && !RESERVED.has(name);

const isInt = (value: unknown) => Number.isInteger(value) && Math.abs(value as number) <= 2147483647;
const isString = (value: unknown) => typeof value === "string";
const listOf = (value: unknown, each: (item: unknown) => boolean) => Array.isArray(value) && value.every(each);

export function matchesType(type: string, value: unknown): boolean {
  switch (type) {
    case "int":
      return isInt(value);
    case "double":
      return typeof value === "number" && Number.isFinite(value);
    case "bool":
      return typeof value === "boolean";
    case "string":
      return isString(value);
    case "int[]":
    case "list<int>":
    case "ListNode":
      return listOf(value, isInt);
    case "string[]":
    case "list<string>":
      return listOf(value, isString);
    case "int[][]":
    case "list<list<int>>":
      return listOf(value, (row) => listOf(row, isInt));
    case "list<list<string>>":
      return listOf(value, (row) => listOf(row, isString));
    case "char[][]":
      return listOf(value, (row) => listOf(row, (c) => typeof c === "string" && c.length === 1));
    case "TreeNode":
      return listOf(value, (item) => item === null || isInt(item));
    default:
      return false;
  }
}
