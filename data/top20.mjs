// Top 20 must-solve. Statements and test cases are written for Tech-DSA.
//
// tests rows are [arguments, expected, note].
// The first tests (one per `explain` entry) are shown to students; the rest stay hidden.
// `solve` is a reference answer that scripts/seed.mjs uses to check the expected values.
// It is never stored in the database, so the tutor and the frontend cannot leak it.

export const TOP20 = [
  {
    slug: "two-sum",
    fn: "twoSum",
    params: [["nums", "int[]"], ["target", "int"]],
    returns: "int[]",
    compare: "unordered",
    statement: "You get a list of integers `nums` and a number `target`. Find two different positions whose values add up to `target` and return their indices, in any order. Exactly one such pair exists.",
    constraints: ["2 <= nums.length <= 10^4", "-10^9 <= nums[i], target <= 10^9", "Exactly one valid pair exists"],
    explain: ["3 + 8 = 11, found at indices 2 and 3.", "1 + 9 = 10. The 5 cannot be used twice to make 10."],
    tests: [
      [[[5, 12, 3, 8], 11], [2, 3], "basic"],
      [[[5, 1, 9], 10], [1, 2], "same element cannot be used twice"],
      [[[1, 9], 10], [0, 1], "smallest input"],
      [[[6, 6], 12], [0, 1], "duplicate values"],
      [[[4, 1, 4], 8], [0, 2], "duplicates apart"],
      [[[-7, 3, 11, -2], -9], [0, 3], "negative numbers"],
      [[[0, 8, -3, 0], 0], [0, 3], "zeros"],
      [[[1000000000, -1000000000, 7, 3], 0], [0, 1], "large values"],
    ],
    solve: (nums, target) => {
      const seen = new Map();
      for (let i = 0; i < nums.length; i++) {
        if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];
        seen.set(nums[i], i);
      }
      return [];
    },
  },
  {
    slug: "best-time-to-buy-and-sell-stock",
    fn: "maxProfit",
    params: [["prices", "int[]"]],
    returns: "int",
    statement: "`prices[i]` is the price of a share on day `i`. You may buy once and sell once, and you must sell on a later day than you bought. Return the largest profit possible, or 0 if no trade makes money.",
    constraints: ["1 <= prices.length <= 10^5", "0 <= prices[i] <= 10^4"],
    explain: ["Buy at 2 and sell at 9.", "The price keeps falling, so no trade makes money."],
    tests: [
      [[[8, 3, 6, 2, 9, 4]], 7, "basic"],
      [[[9, 7, 4, 1]], 0, "prices only fall"],
      [[[5]], 0, "single day"],
      [[[3, 3, 3]], 0, "all prices equal"],
      [[[1, 10]], 9, "two days"],
      [[[2, 11, 1, 7]], 9, "best trade comes before the lowest price"],
      [[[10000, 0, 10000]], 10000, "largest values"],
    ],
    solve: (prices) => {
      let low = Infinity;
      let best = 0;
      for (const price of prices) {
        low = Math.min(low, price);
        best = Math.max(best, price - low);
      }
      return best;
    },
  },
  {
    slug: "product-of-array-except-self",
    fn: "productExceptSelf",
    params: [["nums", "int[]"]],
    returns: "int[]",
    statement: "Given an integer array `nums`, return an array where position `i` holds the product of every element of `nums` except `nums[i]`. Do it in O(n) time without using division.",
    constraints: ["2 <= nums.length <= 10^5", "-30 <= nums[i] <= 30", "Every answer fits in a 32-bit integer"],
    explain: ["Index 0 gets 3 * 4 = 12, index 1 gets 2 * 4 = 8, index 2 gets 2 * 3 = 6.", "Only the zero's own position gets a non-zero product."],
    tests: [
      [[[2, 3, 4]], [12, 8, 6], "basic"],
      [[[5, 0, 2]], [0, 10, 0], "one zero"],
      [[[3, 7]], [7, 3], "two elements"],
      [[[0, 4, 0]], [0, 0, 0], "two zeros"],
      [[[-1, -2, -3]], [6, 3, 2], "all negative"],
      [[[-2, 5, 1, -4]], [-20, 8, 40, -10], "mixed signs"],
      [[[1, 1, 1, 1]], [1, 1, 1, 1], "all ones"],
    ],
    solve: (nums) => {
      const out = new Array(nums.length).fill(1);
      let left = 1;
      for (let i = 0; i < nums.length; i++) {
        out[i] = left;
        left *= nums[i];
      }
      let right = 1;
      for (let i = nums.length - 1; i >= 0; i--) {
        out[i] *= right;
        right *= nums[i];
      }
      return out;
    },
  },
  {
    slug: "maximum-subarray",
    fn: "maxSubArray",
    params: [["nums", "int[]"]],
    returns: "int",
    statement: "Given an integer array `nums`, find the contiguous block (at least one element) with the largest sum and return that sum.",
    constraints: ["1 <= nums.length <= 10^5", "-10^4 <= nums[i] <= 10^4"],
    explain: ["The block [5, -1, 2] has sum 6.", "You must pick at least one element, and -3 is the best choice."],
    tests: [
      [[[3, -4, 5, -1, 2, -6, 4]], 6, "basic"],
      [[[-8, -3, -6]], -3, "all negative"],
      [[[7]], 7, "single element"],
      [[[-5]], -5, "single negative"],
      [[[1, 2, 3, 4]], 10, "all positive"],
      [[[0, 0, 0]], 0, "all zeros"],
      [[[5, -9, 8]], 8, "restart after a big drop"],
      [[[4, -1, 4]], 7, "carry on through a small drop"],
    ],
    solve: (nums) => {
      let current = nums[0];
      let best = nums[0];
      for (let i = 1; i < nums.length; i++) {
        current = Math.max(nums[i], current + nums[i]);
        best = Math.max(best, current);
      }
      return best;
    },
  },
  {
    slug: "3sum",
    fn: "threeSum",
    params: [["nums", "int[]"]],
    returns: "list<list<int>>",
    compare: "unordered-nested",
    statement: "Given an integer array `nums`, return every distinct triplet of values taken from three different positions that adds up to 0. The same triplet must not appear twice. Order does not matter.",
    constraints: ["3 <= nums.length <= 3000", "-10^5 <= nums[i] <= 10^5"],
    explain: ["-2 + 0 + 2 = 0 and -2 + 1 + 1 = 0.", "The same triplet is listed only once."],
    tests: [
      [[[-2, 0, 1, 1, 2]], [[-2, 0, 2], [-2, 1, 1]], "basic"],
      [[[0, 0, 0, 0, 0]], [[0, 0, 0]], "many zeros, one triplet"],
      [[[0, 0, 0]], [[0, 0, 0]], "smallest input"],
      [[[1, 2, 3]], [], "all positive"],
      [[[-3, -2, -1]], [], "all negative"],
      [[[1, -1, 0]], [[-1, 0, 1]], "single answer"],
      [[[-4, 2, 2, 2, 2]], [[-4, 2, 2]], "repeated values"],
      [[[3, -3, 4, -1, -1, 2]], [[-3, -1, 4], [-1, -1, 2]], "unsorted with duplicates"],
    ],
    solve: (nums) => {
      const a = [...nums].sort((x, y) => x - y);
      const found = [];
      for (let i = 0; i < a.length - 2; i++) {
        if (i > 0 && a[i] === a[i - 1]) continue;
        let l = i + 1;
        let r = a.length - 1;
        while (l < r) {
          const sum = a[i] + a[l] + a[r];
          if (sum < 0) l++;
          else if (sum > 0) r--;
          else {
            found.push([a[i], a[l], a[r]]);
            while (l < r && a[l] === a[l + 1]) l++;
            while (l < r && a[r] === a[r - 1]) r--;
            l++;
            r--;
          }
        }
      }
      return found;
    },
  },
  {
    slug: "valid-anagram",
    fn: "isAnagram",
    params: [["s", "string"], ["t", "string"]],
    returns: "bool",
    statement: "Given two strings `s` and `t`, return true if `t` uses exactly the same letters as `s`, each the same number of times, in any order.",
    constraints: ["1 <= s.length, t.length <= 5 * 10^4", "Both strings contain lowercase English letters"],
    explain: ["Same five letters in a different order.", "'apple' has an e where 'apply' has a y."],
    tests: [
      [["bored", "robed"], true, "basic"],
      [["apple", "apply"], false, "one letter differs"],
      [["a", "a"], true, "single character"],
      [["a", "b"], false, "single different character"],
      [["ab", "a"], false, "different lengths"],
      [["aacc", "ccac"], false, "same letters, different counts"],
      [["zzz", "zzz"], true, "one letter repeated"],
    ],
    solve: (s, t) => {
      if (s.length !== t.length) return false;
      const count = {};
      for (const c of s) count[c] = (count[c] || 0) + 1;
      for (const c of t) {
        if (!count[c]) return false;
        count[c]--;
      }
      return true;
    },
  },
  {
    slug: "valid-palindrome",
    fn: "isPalindrome",
    params: [["s", "string"]],
    returns: "bool",
    statement: "Given a string `s`, ignore everything that is not a letter or digit, and ignore upper and lower case. Return true if what remains reads the same forwards and backwards.",
    constraints: ["1 <= s.length <= 2 * 10^5", "s contains printable ASCII characters"],
    explain: ["The cleaned text 'nolemonnomelon' reads the same both ways.", "'techdsa' reversed is 'asdhcet'."],
    tests: [
      [["No lemon, no melon"], true, "basic"],
      [["Tech DSA"], false, "not a palindrome"],
      [[" "], true, "only a space"],
      [[".,!?"], true, "only symbols"],
      [["a"], true, "single character"],
      [["0P"], false, "digit and letter"],
      [["12321"], true, "digits only"],
      [["Was it a car or a cat I saw?"], true, "sentence with punctuation"],
      [["ab_a"], true, "underscore is ignored"],
    ],
    solve: (s) => {
      const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");
      return clean === [...clean].reverse().join("");
    },
  },
  {
    slug: "longest-substring-without-repeating-characters",
    fn: "lengthOfLongestSubstring",
    params: [["s", "string"]],
    returns: "int",
    statement: "Given a string `s`, return the length of the longest contiguous piece of it in which no character appears twice.",
    constraints: ["0 <= s.length <= 5 * 10^4", "s contains letters, digits, symbols and spaces"],
    explain: ["'ban' is a longest piece without a repeat.", "'ab' and 'ba' have length 2; anything longer repeats a letter."],
    tests: [
      [["banana"], 3, "basic"],
      [["abba"], 2, "repeat behind the window"],
      [[""], 0, "empty string"],
      [["zzzz"], 1, "all same"],
      [["abcdef"], 6, "all different"],
      [[" "], 1, "single space"],
      [["tmmzuxt"], 5, "old repeat outside the window"],
      [["dvdf"], 3, "restart in the middle"],
      [["a1!a1!"], 3, "digits and symbols"],
    ],
    solve: (s) => {
      const last = new Map();
      let start = 0;
      let best = 0;
      for (let i = 0; i < s.length; i++) {
        if (last.has(s[i]) && last.get(s[i]) >= start) start = last.get(s[i]) + 1;
        last.set(s[i], i);
        best = Math.max(best, i - start + 1);
      }
      return best;
    },
  },
  {
    slug: "valid-parentheses",
    fn: "isValid",
    params: [["s", "string"]],
    returns: "bool",
    statement: "A string `s` contains only the characters ()[]{}. It is valid when every opening bracket is closed by the same kind of bracket, in the correct order. Return true if `s` is valid.",
    constraints: ["1 <= s.length <= 10^4"],
    explain: ["Every bracket closes in the right order.", "'[' is still open when ')' arrives."],
    tests: [
      [["{[()]}"], true, "nested"],
      [["([)]"], false, "wrong order"],
      [["()[]{}"], true, "side by side"],
      [["(]"], false, "type mismatch"],
      [["("], false, "single opening"],
      [["]"], false, "closing first"],
      [["(()"], false, "left unclosed"],
      [["())"], false, "extra closing"],
      [["((((()))))"], true, "deep nesting"],
    ],
    solve: (s) => {
      const open = { ")": "(", "]": "[", "}": "{" };
      const stack = [];
      for (const c of s) {
        if (!open[c]) stack.push(c);
        else if (stack.pop() !== open[c]) return false;
      }
      return stack.length === 0;
    },
  },
  {
    slug: "binary-search",
    fn: "search",
    params: [["nums", "int[]"], ["target", "int"]],
    returns: "int",
    statement: "`nums` is sorted in increasing order and has no duplicates. Return the index of `target`, or -1 if it is not present. Your solution must run in O(log n) time.",
    constraints: ["1 <= nums.length <= 10^4", "All values are unique"],
    explain: ["13 is at index 3.", "4 is not in the array."],
    tests: [
      [[[2, 5, 8, 13, 21], 13], 3, "basic"],
      [[[2, 5, 8, 13, 21], 4], -1, "target missing"],
      [[[7], 7], 0, "single element found"],
      [[[7], 3], -1, "single element missing"],
      [[[1, 4, 9, 16], 1], 0, "first index"],
      [[[1, 4, 9, 16], 16], 3, "last index"],
      [[[1, 4, 9, 16], 100], -1, "bigger than everything"],
      [[[-10, -3, 0, 6], -3], 1, "negative numbers"],
    ],
    solve: (nums, target) => {
      let l = 0;
      let r = nums.length - 1;
      while (l <= r) {
        const mid = (l + r) >> 1;
        if (nums[mid] === target) return mid;
        if (nums[mid] < target) l = mid + 1;
        else r = mid - 1;
      }
      return -1;
    },
  },
  {
    slug: "search-in-rotated-sorted-array",
    fn: "search",
    params: [["nums", "int[]"], ["target", "int"]],
    returns: "int",
    statement: "A sorted array of unique numbers was rotated: a block from the front was moved to the end (possibly nothing moved). Given this array `nums` and a `target`, return the index of `target`, or -1. Aim for O(log n) time.",
    constraints: ["1 <= nums.length <= 5000", "All values are unique"],
    explain: ["5 is at index 4.", "10 is not in the array."],
    tests: [
      [[[13, 17, 21, 2, 5, 9], 5], 4, "basic"],
      [[[13, 17, 21, 2, 5, 9], 10], -1, "target missing"],
      [[[13, 17, 21, 2, 5, 9], 13], 0, "first index"],
      [[[13, 17, 21, 2, 5, 9], 9], 5, "last index"],
      [[[1, 3, 5, 7], 7], 3, "not rotated"],
      [[[6], 6], 0, "single element found"],
      [[[6], 2], -1, "single element missing"],
      [[[3, 1], 1], 1, "two elements"],
      [[[5, 1, 3], 5], 0, "rotation right after first element"],
    ],
    solve: (nums, target) => {
      let l = 0;
      let r = nums.length - 1;
      while (l <= r) {
        const mid = (l + r) >> 1;
        if (nums[mid] === target) return mid;
        if (nums[l] <= nums[mid]) {
          if (nums[l] <= target && target < nums[mid]) r = mid - 1;
          else l = mid + 1;
        } else if (nums[mid] < target && target <= nums[r]) l = mid + 1;
        else r = mid - 1;
      }
      return -1;
    },
  },
  {
    slug: "reverse-linked-list",
    fn: "reverseList",
    params: [["head", "ListNode"]],
    returns: "ListNode",
    statement: "You get the `head` of a singly linked list. Reverse the direction of the links and return the new head.",
    constraints: ["0 <= number of nodes <= 5000"],
    explain: ["The links now point the other way.", "An empty list stays empty."],
    tests: [
      [[[4, 8, 15, 16]], [16, 15, 8, 4], "basic"],
      [[[]], [], "empty list"],
      [[[1]], [1], "single node"],
      [[[1, 2]], [2, 1], "two nodes"],
      [[[3, 3, 3]], [3, 3, 3], "equal values"],
      [[[-5, 0, 5]], [5, 0, -5], "negative values"],
    ],
    solve: (head) => {
      let previous = null;
      while (head) {
        const next = head.next;
        head.next = previous;
        previous = head;
        head = next;
      }
      return previous;
    },
  },
  {
    slug: "merge-two-sorted-lists",
    fn: "mergeTwoLists",
    params: [["list1", "ListNode"], ["list2", "ListNode"]],
    returns: "ListNode",
    statement: "`list1` and `list2` are linked lists, each sorted in increasing order. Join them into one sorted list by re-linking their nodes and return its head.",
    constraints: ["0 <= nodes in each list <= 50", "Both lists are sorted"],
    explain: ["Nodes are taken in increasing order.", "There is nothing to merge."],
    tests: [
      [[[1, 5, 9], [2, 3, 10]], [1, 2, 3, 5, 9, 10], "basic"],
      [[[], []], [], "both empty"],
      [[[], [4]], [4], "first empty"],
      [[[7], []], [7], "second empty"],
      [[[1, 1], [1, 1]], [1, 1, 1, 1], "all duplicates"],
      [[[1, 2, 3], [4, 5, 6]], [1, 2, 3, 4, 5, 6], "no interleaving"],
      [[[-3, 8], [-7, -3, 0]], [-7, -3, -3, 0, 8], "negatives and ties"],
    ],
    solve: (a, b) => {
      const dummy = { next: null };
      let tail = dummy;
      while (a && b) {
        if (a.val <= b.val) {
          tail.next = a;
          a = a.next;
        } else {
          tail.next = b;
          b = b.next;
        }
        tail = tail.next;
      }
      tail.next = a || b;
      return dummy.next;
    },
  },
  {
    slug: "linked-list-cycle",
    fn: "hasCycle",
    // `pos` only builds the test list (index the tail links back to, -1 for none).
    params: [["head", "ListNode"], ["pos", "int", "harness"]],
    returns: "bool",
    statement: "You get the `head` of a linked list. Return true if following the next pointers would loop forever (some node is reached again), otherwise false. Try to use O(1) extra memory. In the examples, `pos` is the index the last node links back to (-1 means no cycle); your function receives only `head`.",
    constraints: ["0 <= number of nodes <= 10^4", "pos is -1 or a valid index"],
    explain: ["The last node links back to index 1.", "The list ends normally."],
    tests: [
      [[[6, 2, 9, 4], 1], true, "basic cycle"],
      [[[6, 2, 9, 4], -1], false, "no cycle"],
      [[[], -1], false, "empty list"],
      [[[1], -1], false, "single node"],
      [[[1], 0], true, "node points to itself"],
      [[[1, 2], 0], true, "two node loop"],
      [[[5, 5, 5], -1], false, "equal values are not a cycle"],
      [[[1, 2, 3, 4, 5], 4], true, "tail points to itself"],
    ],
    solve: (head) => {
      let slow = head;
      let fast = head;
      while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow === fast) return true;
      }
      return false;
    },
  },
  {
    slug: "invert-binary-tree",
    fn: "invertTree",
    params: [["root", "TreeNode"]],
    returns: "TreeNode",
    statement: "Given the `root` of a binary tree, mirror it: swap the left and right child of every node, then return the root. Trees are written level by level, with null for a missing child.",
    constraints: ["0 <= number of nodes <= 100"],
    explain: ["The children of every node are swapped.", "The left child moves to the right."],
    tests: [
      [[[5, 3, 8, 1, 4]], [5, 8, 3, null, null, 4, 1], "basic"],
      [[[1, 2]], [1, null, 2], "only a left child"],
      [[[]], [], "empty tree"],
      [[[1]], [1], "single node"],
      [[[1, null, 2]], [1, 2], "only a right child"],
      [[[2, 1, 3]], [2, 3, 1], "three nodes"],
      [[[1, 2, null, 3]], [1, null, 2, null, 3], "skewed tree"],
    ],
    solve: function invert(root) {
      if (!root) return null;
      const left = root.left;
      root.left = invert(root.right);
      root.right = invert(left);
      return root;
    },
  },
  {
    slug: "binary-tree-level-order-traversal",
    fn: "levelOrder",
    params: [["root", "TreeNode"]],
    returns: "list<list<int>>",
    statement: "Given the `root` of a binary tree, return its values level by level, top to bottom and left to right, as a list of lists.",
    constraints: ["0 <= number of nodes <= 2000"],
    explain: ["One list per level.", "Missing children are skipped."],
    tests: [
      [[[5, 3, 8, 1, 4]], [[5], [3, 8], [1, 4]], "basic"],
      [[[1, 2, 3, 4, null, null, 5]], [[1], [2, 3], [4, 5]], "gaps in the last level"],
      [[[]], [], "empty tree"],
      [[[1]], [[1]], "single node"],
      [[[1, 2, null, 3]], [[1], [2], [3]], "skewed tree"],
      [[[-1, -2, -3]], [[-1], [-2, -3]], "negative values"],
      [[[0, null, 0, null, 0]], [[0], [0], [0]], "right chain of zeros"],
    ],
    solve: (root) => {
      const levels = [];
      let current = root ? [root] : [];
      while (current.length) {
        levels.push(current.map((node) => node.val));
        current = current.flatMap((node) => [node.left, node.right].filter(Boolean));
      }
      return levels;
    },
  },
  {
    slug: "number-of-islands",
    fn: "numIslands",
    params: [["grid", "char[][]"]],
    returns: "int",
    statement: "`grid` is a map of '1' (land) and '0' (water) cells. An island is a group of land cells connected up, down, left or right; diagonals do not connect. Return the number of islands.",
    constraints: ["1 <= rows, columns <= 300"],
    explain: ["Three connected land cells form one island and the bottom-right cell is another.", "Diagonal neighbours do not join, so every land cell is its own island."],
    tests: [
      [[[["1", "1", "0"], ["0", "1", "0"], ["0", "0", "1"]]], 2, "basic"],
      [[[["1", "0", "1"], ["0", "1", "0"], ["1", "0", "1"]]], 5, "diagonals do not connect"],
      [[[["0"]]], 0, "single water cell"],
      [[[["1"]]], 1, "single land cell"],
      [[[["0", "0"], ["0", "0"]]], 0, "all water"],
      [[[["1", "1"], ["1", "1"]]], 1, "all land"],
      [[[["1", "0", "1", "1", "0", "1"]]], 3, "single row"],
      [[[["1"], ["0"], ["1"], ["1"]]], 2, "single column"],
      [[[["1", "1", "1"], ["1", "0", "1"], ["1", "1", "1"]]], 1, "ring around water"],
    ],
    solve: (grid) => {
      const sink = (r, c) => {
        if (grid[r]?.[c] !== "1") return;
        grid[r][c] = "0";
        sink(r + 1, c);
        sink(r - 1, c);
        sink(r, c + 1);
        sink(r, c - 1);
      };
      let islands = 0;
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[0].length; c++) {
          if (grid[r][c] === "1") {
            islands++;
            sink(r, c);
          }
        }
      }
      return islands;
    },
  },
  {
    slug: "climbing-stairs",
    fn: "climbStairs",
    params: [["n", "int"]],
    returns: "int",
    statement: "A staircase has `n` steps. In each move you climb either 1 step or 2 steps. Return how many different ways there are to reach the top.",
    constraints: ["1 <= n <= 45"],
    explain: ["1+1+1+1, 1+1+2, 1+2+1, 2+1+1 and 2+2.", "Either 1+1 or 2."],
    tests: [
      [[4], 5, "basic"],
      [[2], 2, "two steps"],
      [[1], 1, "one step"],
      [[3], 3, "three steps"],
      [[5], 8, "five steps"],
      [[10], 89, "ten steps"],
      [[45], 1836311903, "largest n"],
    ],
    solve: (n) => {
      let a = 1;
      let b = 1;
      for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
      return b;
    },
  },
  {
    slug: "coin-change",
    fn: "coinChange",
    params: [["coins", "int[]"], ["amount", "int"]],
    returns: "int",
    statement: "You have unlimited coins of each value in `coins`. Return the smallest number of coins that add up to exactly `amount`, or -1 if it cannot be made.",
    constraints: ["1 <= coins.length <= 12", "1 <= coins[i] <= 2^31 - 1", "0 <= amount <= 10^4"],
    explain: ["5 + 2 + 2 + 2 uses four coins.", "Even coins can never add up to an odd amount."],
    tests: [
      [[[2, 5], 11], 4, "basic"],
      [[[4, 6], 9], -1, "cannot be made"],
      [[[3], 0], 0, "amount is zero"],
      [[[5], 3], -1, "coin bigger than amount"],
      [[[1], 7], 7, "only ones"],
      [[[1, 3, 4], 6], 2, "greedy choice fails"],
      [[[9, 6, 5, 1], 11], 2, "largest coin first is wrong"],
      [[[7, 3], 14], 2, "one coin repeated"],
      [[[2147483647], 2], -1, "huge coin"],
    ],
    solve: (coins, amount) => {
      const best = new Array(amount + 1).fill(Infinity);
      best[0] = 0;
      for (let a = 1; a <= amount; a++) {
        for (const coin of coins) {
          if (coin <= a) best[a] = Math.min(best[a], best[a - coin] + 1);
        }
      }
      return best[amount] === Infinity ? -1 : best[amount];
    },
  },
  {
    slug: "merge-intervals",
    fn: "merge",
    params: [["intervals", "int[][]"]],
    returns: "int[][]",
    compare: "unordered",
    statement: "Each item in `intervals` is [start, end]. Combine all intervals that overlap (sharing an end point counts) and return the resulting separate intervals.",
    constraints: ["1 <= intervals.length <= 10^4", "0 <= start <= end <= 10^4"],
    explain: ["[1,4] and [2,5] overlap and become [1,5].", "Sharing the point 4 counts as overlap."],
    tests: [
      [[[[6, 8], [1, 4], [2, 5]]], [[1, 5], [6, 8]], "basic"],
      [[[[1, 4], [4, 5]]], [[1, 5]], "touching end points"],
      [[[[3, 7]]], [[3, 7]], "single interval"],
      [[[[1, 10], [2, 3], [4, 5]]], [[1, 10]], "nested intervals"],
      [[[[1, 2], [3, 4]]], [[1, 2], [3, 4]], "no overlap"],
      [[[[2, 2], [2, 2]]], [[2, 2]], "identical points"],
      [[[[8, 9], [5, 6], [1, 2]]], [[1, 2], [5, 6], [8, 9]], "reverse sorted input"],
      [[[[1, 3], [2, 6], [5, 9]]], [[1, 9]], "chain of overlaps"],
    ],
    solve: (intervals) => {
      const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
      const merged = [[...sorted[0]]];
      for (const [start, end] of sorted.slice(1)) {
        const last = merged[merged.length - 1];
        if (start <= last[1]) last[1] = Math.max(last[1], end);
        else merged.push([start, end]);
      }
      return merged;
    },
  },
];
