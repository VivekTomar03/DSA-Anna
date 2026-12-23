# Tech-DSA question list (150)

- Bank: `20` = must solve (also in Top 50 and Top 150), `50` = Top 50 (also in Top 150), `150` = only Top 150.
- Level: E easy, M medium, H hard.
- `scripts/seed.mjs` reads these tables, so keep six columns per row and separate edge cases with `;`.

## Array (24)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 1 | Two Sum | E | Hashing | 20 | duplicate values; negative numbers; same element cannot be used twice |
| 2 | Best Time to Buy and Sell Stock | E | Sliding window | 20 | prices only fall; single day; all prices equal |
| 3 | Product of Array Except Self | M | Prefix and suffix | 20 | one zero; two or more zeros; negative numbers |
| 4 | Maximum Subarray | M | Kadane | 20 | all negative; single element; all positive |
| 5 | 3Sum | M | Two pointers | 20 | duplicate triplets; all zeros; no valid triplet |
| 6 | Contains Duplicate | E | Hashing | 50 | single element; all unique; all same |
| 7 | Top K Frequent Elements | M | Heap or buckets | 50 | k equals number of distinct values; negative numbers; single element |
| 8 | Longest Consecutive Sequence | M | Hash set | 50 | empty array; duplicates; negative numbers |
| 9 | Container With Most Water | M | Two pointers | 50 | only two lines; equal heights; zero heights |
| 10 | Trapping Rain Water | H | Two pointers | 50 | fewer than three bars; strictly increasing heights; flat ground |
| 11 | Subarray Sum Equals K | M | Prefix sum and hash map | 150 | negative numbers; k is zero; whole array matches |
| 12 | Maximum Product Subarray | M | Dynamic programming | 150 | zeros; even count of negatives; single negative |
| 13 | Move Zeroes | E | Two pointers | 150 | all zeros; no zeros; single element |
| 14 | Rotate Array | M | Reversal | 150 | k larger than length; k is zero; single element |
| 15 | Majority Element | E | Boyer-Moore voting | 150 | single element; all same; majority at the end |
| 16 | Merge Sorted Array | E | Two pointers from the back | 150 | first array has no values; second array is empty; duplicates |
| 17 | Remove Duplicates from Sorted Array | E | Two pointers | 150 | single element; all same; already unique |
| 18 | Missing Number | E | Math or XOR | 150 | zero is missing; n is missing; single element |
| 19 | Sort Colors | M | Three pointers | 150 | only one colour; already sorted; reverse sorted |
| 20 | Next Permutation | M | Array scan | 150 | descending array wraps around; duplicates; single element |
| 21 | First Missing Positive | H | Index as hash | 150 | only negatives; contains exactly 1 to n; duplicates |
| 22 | Two Sum II - Input Array Is Sorted | M | Two pointers | 150 | negative numbers; duplicate values; answer at both ends |
| 23 | Minimum Size Subarray Sum | M | Sliding window | 150 | no window reaches target; one element is enough; whole array needed |
| 24 | Sliding Window Maximum | H | Monotonic deque | 150 | k is 1; k equals length; decreasing array |

## String (16)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 25 | Valid Anagram | E | Frequency count | 20 | different lengths; same letters with different counts; single character |
| 26 | Valid Palindrome | E | Two pointers | 20 | only symbols or spaces; mixed case; digits mixed with letters |
| 27 | Longest Substring Without Repeating Characters | M | Sliding window | 20 | empty string; all same character; repeat behind the window such as abba |
| 28 | Group Anagrams | M | Hashing | 50 | empty strings; single word; identical words |
| 29 | Longest Palindromic Substring | M | Expand around centre | 50 | even length palindrome; single character; all same |
| 30 | Longest Repeating Character Replacement | M | Sliding window | 150 | k is zero; k at least the length; all same |
| 31 | Minimum Window Substring | H | Sliding window | 150 | no window exists; target longer than source; repeated letters in target |
| 32 | Permutation in String | M | Sliding window | 150 | pattern longer than text; match at the end; repeated letters |
| 33 | Find All Anagrams in a String | M | Sliding window | 150 | overlapping matches; no match; pattern longer than text |
| 34 | Palindromic Substrings | M | Expand around centre | 150 | all same characters; single character |
| 35 | Longest Common Prefix | E | Vertical scan | 150 | empty string in list; no common prefix; single word |
| 36 | String to Integer (atoi) | M | Parsing | 150 | leading spaces; sign characters; overflow; letters after digits |
| 37 | Encode and Decode Strings | M | Length prefix | 150 | separator inside a string; empty strings; empty list |
| 38 | Reverse Words in a String | M | Two pointers | 150 | extra spaces; single word |
| 39 | Roman to Integer | E | Hash map | 150 | subtractive pairs like IV and XC; single symbol |
| 40 | Is Subsequence | E | Two pointers | 150 | empty first string; first longer than second |

## Linked List (14)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 41 | Reverse Linked List | E | Pointer reversal | 20 | empty list; single node; two nodes |
| 42 | Merge Two Sorted Lists | E | Dummy node | 20 | both empty; one empty; duplicate values |
| 43 | Linked List Cycle | E | Fast and slow pointers | 20 | empty list; single node pointing to itself; no cycle |
| 44 | Remove Nth Node From End of List | M | Two pointers | 50 | remove the head; single node; remove the tail |
| 45 | LRU Cache | M | Hash map and doubly linked list | 50 | capacity 1; updating an existing key; get changes recency |
| 46 | Merge k Sorted Lists | H | Heap | 50 | no lists; some lists empty; single list |
| 47 | Middle of the Linked List | E | Fast and slow pointers | 150 | even length returns second middle; single node |
| 48 | Reorder List | M | Split, reverse and merge | 150 | one or two nodes; even and odd length |
| 49 | Add Two Numbers | M | Carry | 150 | different lengths; carry after last digit; zero |
| 50 | Copy List with Random Pointer | M | Hash map | 150 | empty list; random is null; random points to itself |
| 51 | Linked List Cycle II | M | Fast and slow pointers | 150 | no cycle; cycle starts at head; single node |
| 52 | Palindrome Linked List | E | Reverse second half | 150 | single node; even length; odd length |
| 53 | Intersection of Two Linked Lists | E | Two pointers | 150 | no intersection; same head; very different lengths |
| 54 | Reverse Nodes in k-Group | H | Pointer reversal | 150 | k is 1; leftover nodes fewer than k; k equals length |

## Stack & Queue (10)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 55 | Valid Parentheses | E | Stack | 20 | single bracket; closing bracket first; wrong nesting order |
| 56 | Min Stack | M | Stack | 50 | duplicate minimum popped; negative values |
| 57 | Daily Temperatures | M | Monotonic stack | 50 | decreasing temperatures; equal temperatures; single day |
| 58 | Evaluate Reverse Polish Notation | M | Stack | 150 | division truncates toward zero; negative operands; single number |
| 59 | Next Greater Element I | E | Monotonic stack | 150 | no greater element; largest element |
| 60 | Car Fleet | M | Sorting and stack | 150 | single car; cars meeting exactly at target |
| 61 | Largest Rectangle in Histogram | H | Monotonic stack | 150 | increasing heights; single bar; zero heights |
| 62 | Asteroid Collision | M | Stack | 150 | equal sizes destroy both; same direction never collides; chain of collisions |
| 63 | Decode String | M | Stack | 150 | nested brackets; counts with two or more digits |
| 64 | Implement Queue using Stacks | E | Two stacks | 150 | push after pop; peek on single element |

## Binary Search (10)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 65 | Binary Search | E | Binary search | 20 | target missing; single element; target at first or last index |
| 66 | Search in Rotated Sorted Array | M | Binary search | 20 | not rotated; two elements; target missing |
| 67 | Find Minimum in Rotated Sorted Array | M | Binary search | 50 | not rotated; single element; minimum at the end |
| 68 | Koko Eating Bananas | M | Binary search on answer | 50 | hours equal number of piles; very large piles; single pile |
| 69 | Search a 2D Matrix | M | Binary search | 150 | single row; single column; target outside the range |
| 70 | Find First and Last Position of Element in Sorted Array | M | Binary search | 150 | empty array; target missing; all elements equal target |
| 71 | Search Insert Position | E | Binary search | 150 | smaller than all; larger than all |
| 72 | Find Peak Element | M | Binary search | 150 | single element; strictly increasing; strictly decreasing |
| 73 | Time Based Key-Value Store | M | Binary search | 150 | query before first timestamp; unknown key |
| 74 | Median of Two Sorted Arrays | H | Binary search on partition | 150 | one array empty; even and odd total; no overlap |

## Tree (20)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 75 | Invert Binary Tree | E | DFS | 20 | empty tree; single node; only one child |
| 76 | Binary Tree Level Order Traversal | M | BFS | 20 | empty tree; single node; skewed tree |
| 77 | Maximum Depth of Binary Tree | E | DFS | 50 | empty tree; skewed tree |
| 78 | Validate Binary Search Tree | M | DFS with range | 50 | equal values; violation deep in a subtree; smallest and largest integers |
| 79 | Lowest Common Ancestor of a Binary Tree | M | DFS | 50 | one node is ancestor of the other; nodes in different subtrees |
| 80 | Kth Smallest Element in a BST | M | Inorder traversal | 50 | k is 1; k equals node count; skewed tree |
| 81 | Same Tree | E | DFS | 150 | both empty; same values with different shape |
| 82 | Subtree of Another Tree | E | DFS | 150 | match with extra child; subtree equals whole tree |
| 83 | Diameter of Binary Tree | E | DFS | 150 | longest path skips the root; single node |
| 84 | Balanced Binary Tree | E | DFS | 150 | empty tree; imbalance deep down |
| 85 | Symmetric Tree | E | DFS | 150 | same values but not mirrored; single node |
| 86 | Path Sum | E | DFS | 150 | empty tree; negative values; path must end at a leaf |
| 87 | Binary Tree Right Side View | M | BFS | 150 | left subtree deeper than right; empty tree |
| 88 | Lowest Common Ancestor of a Binary Search Tree | M | BST property | 150 | one node is ancestor of the other; both on one side |
| 89 | Construct Binary Tree from Preorder and Inorder Traversal | M | Recursion | 150 | single node; skewed tree |
| 90 | Binary Tree Maximum Path Sum | H | DFS | 150 | all negative; single node; path not through root |
| 91 | Serialize and Deserialize Binary Tree | H | BFS or DFS | 150 | empty tree; negative values; skewed tree |
| 92 | Count Good Nodes in Binary Tree | M | DFS | 150 | root is always good; equal values count |
| 93 | Binary Tree Zigzag Level Order Traversal | M | BFS | 150 | empty tree; one node per level |
| 94 | Delete Node in a BST | M | BST property | 150 | key missing; node with two children; deleting the root |

## Trie (3)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 95 | Implement Trie (Prefix Tree) | M | Trie | 50 | prefix is not a full word; same word inserted twice |
| 96 | Design Add and Search Words Data Structure | M | Trie and DFS | 150 | dot wildcard; query longer than any word |
| 97 | Word Search II | H | Trie and backtracking | 150 | same word found twice; words sharing a prefix; single cell board |

## Heap (5)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 98 | Kth Largest Element in an Array | M | Heap or quickselect | 50 | duplicate values; k is 1; k equals length |
| 99 | Last Stone Weight | E | Max heap | 150 | all stones destroyed; single stone |
| 100 | K Closest Points to Origin | M | Heap | 150 | k equals number of points; ties in distance |
| 101 | Task Scheduler | M | Greedy counting | 150 | cooldown is zero; all tasks same; many task types |
| 102 | Find Median from Data Stream | H | Two heaps | 150 | even count; single number; negative numbers |

## Backtracking (8)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 103 | Subsets | M | Backtracking | 50 | single element; negative numbers |
| 104 | Permutations | M | Backtracking | 50 | single element; two elements |
| 105 | Combination Sum | M | Backtracking | 50 | no combination; target smaller than all candidates; reuse allowed |
| 106 | Subsets II | M | Backtracking | 150 | duplicate values; all same |
| 107 | Letter Combinations of a Phone Number | M | Backtracking | 150 | empty input; digits with four letters |
| 108 | Generate Parentheses | M | Backtracking | 150 | n is 1; larger n |
| 109 | Word Search | M | Backtracking on grid | 150 | cell cannot be reused; word longer than grid |
| 110 | N-Queens | H | Backtracking | 150 | n is 1; n of 2 and 3 have no answer |

## Graph (12)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 111 | Number of Islands | M | DFS or BFS | 20 | all water; all land; diagonal cells are not connected |
| 112 | Course Schedule | M | Topological sort | 50 | cycle; no prerequisites; disconnected courses |
| 113 | Rotting Oranges | M | Multi-source BFS | 50 | unreachable fresh orange; no fresh oranges; no rotten oranges |
| 114 | Max Area of Island | M | DFS | 150 | no land; one big island |
| 115 | Clone Graph | M | DFS and hash map | 150 | empty graph; single node; cycle |
| 116 | Flood Fill | E | DFS | 150 | new colour equals old colour; single cell |
| 117 | Pacific Atlantic Water Flow | M | DFS from borders | 150 | single row; flat grid |
| 118 | Course Schedule II | M | Topological sort | 150 | cycle returns empty; several valid orders |
| 119 | Number of Connected Components in an Undirected Graph | M | Union find | 150 | no edges; all connected |
| 120 | Word Ladder | H | BFS | 150 | end word missing; no path |
| 121 | Network Delay Time | M | Dijkstra | 150 | unreachable node; single node |
| 122 | Redundant Connection | M | Union find | 150 | cycle involves the last edge; cycle of three |

## Dynamic Programming (14)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 123 | Climbing Stairs | E | 1D DP | 20 | n is 1; n is 2; largest n |
| 124 | Coin Change | M | 1D DP | 20 | amount is zero; amount cannot be made; greedy choice fails |
| 125 | House Robber | M | 1D DP | 50 | single house; two houses; best houses are not alternate |
| 126 | Longest Increasing Subsequence | M | DP with binary search | 50 | all equal; decreasing array; single element |
| 127 | Word Break | M | 1D DP | 50 | word reused; greedy longest match fails |
| 128 | Longest Common Subsequence | M | 2D DP | 50 | no common letters; identical strings |
| 129 | House Robber II | M | 1D DP on a circle | 150 | single house; first and last are neighbours |
| 130 | Decode Ways | M | 1D DP | 150 | leading zero; zeros inside such as 10 and 30; two digits above 26 |
| 131 | Partition Equal Subset Sum | M | 0/1 knapsack | 150 | odd total; single element |
| 132 | Unique Paths | M | 2D DP | 150 | single row; single column |
| 133 | Minimum Path Sum | M | 2D DP | 150 | single row; single column |
| 134 | Edit Distance | M | 2D DP | 150 | empty string; identical strings |
| 135 | Coin Change II | M | Unbounded knapsack | 150 | amount is zero; no way to make amount |
| 136 | Best Time to Buy and Sell Stock with Cooldown | M | State DP | 150 | single day; prices only fall |

## Greedy (3)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 137 | Jump Game | M | Greedy | 50 | first element is zero; single element; zero that can be jumped over |
| 138 | Jump Game II | M | Greedy | 150 | single element; one jump reaches the end |
| 139 | Gas Station | M | Greedy | 150 | total gas less than total cost; single station |

## Intervals (4)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 140 | Merge Intervals | M | Sorting | 20 | touching end points; nested intervals; unsorted input |
| 141 | Insert Interval | M | Sorting | 150 | empty list; insert at start or end; merges many |
| 142 | Non-overlapping Intervals | M | Greedy | 150 | touching is not overlapping; identical intervals |
| 143 | Meeting Rooms II | M | Heap or two pointers | 150 | same start time; one ends as another starts |

## Matrix (3)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 144 | Rotate Image | M | Transpose and reverse | 150 | size 1; odd and even size |
| 145 | Spiral Matrix | M | Boundary simulation | 150 | single row; single column |
| 146 | Set Matrix Zeroes | M | In-place markers | 150 | zero in first row or column; all zeros |

## Bit & Math (4)

| # | Title | Level | Pattern | Bank | Edge cases |
|---|---|---|---|---|---|
| 147 | Single Number | E | XOR | 150 | single element; negative numbers |
| 148 | Counting Bits | E | DP on bits | 150 | n is zero; powers of two |
| 149 | Happy Number | E | Cycle detection | 150 | n is 1; number that loops forever |
| 150 | Pow(x, n) | M | Fast exponentiation | 150 | negative exponent; exponent zero; smallest integer exponent |
