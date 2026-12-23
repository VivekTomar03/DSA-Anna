// Hand-written help for the Top 20. This is what students get without any AI key,
// and what the server falls back to if an AI reply is unsafe or fails.
// hints: [nudge, approach, walkthrough, one-line]. keyLine is shown with hint 4 only.

const h = (explain, hints, keyLine, complexity) => ({ explain, hints, keyLine, complexity });

export const HELP = {
  "two-sum": h(
    {
      hinglish: "Aapko numbers ki list aur ek target milta hai. Do alag positions dhoondhni hain jinke numbers jodne pe target bane, aur answer me unke index (0 se gino) dene hain. Jaise [5, 12, 3, 8] aur target 11: 3 + 8 = 11, toh answer [2, 3].",
      english: "You get a list of numbers and a target. Find two different positions whose numbers add up to the target and return those positions, counting from 0. For [5, 12, 3, 8] and target 11, 3 + 8 = 11, so the answer is [2, 3].",
    },
    {
      hinglish: [
        "Har number ke liye socho: target banane ke liye kaunsa doosra number chahiye?",
        "Har baar poori list mat dhoondho. Jo numbers dekh chuke ho unhe unki position ke saath yaad rakho, taaki turant mil jaayein.",
        "[5, 12, 3, 8], target 11: 5 pe chahiye 6, abhi kuch yaad nahi, toh 5 yaad rakho. 12 pe chahiye -1, nahi hai. 3 pe chahiye 8, abhi nahi. 8 pe chahiye 3: wo yaad hai, position 2 pe.",
        "Pehle check karo ki chahiye wala number yaad hai ya nahi, uske baad current number yaad rakho. Isi order se same element do baar use nahi hota.",
      ],
      english: [
        "For each number, ask which other number would complete the target.",
        "Don't rescan the list every time. Remember the numbers you've seen, with their positions, so you can look one up instantly.",
        "[5, 12, 3, 8], target 11: at 5 you need 6 and nothing is stored yet, so store 5. At 12 you need -1, not there. At 3 you need 8, not yet. At 8 you need 3, stored at position 2.",
        "Check whether the needed number is already stored before you store the current one. That order stops you using one element twice.",
      ],
    },
    {
      javascript: "if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];",
      python: "if target - num in seen: return [seen[target - num], i]",
      java: "if (seen.containsKey(target - nums[i])) return new int[]{seen.get(target - nums[i]), i};",
    },
    "Time O(n), space O(n)",
  ),

  "best-time-to-buy-and-sell-stock": h(
    {
      hinglish: "Har din ka share price diya hai. Ek din kharidna hai aur uske baad kisi din bechna hai. Sabse zyada munafa batao. Fayda ho hi na sake toh 0.",
      english: "You get a share price for each day. Buy on one day and sell on a later one. Return the biggest possible profit, or 0 if there is none.",
    },
    {
      hinglish: [
        "Kisi ek din bechne ka socho: us din ke liye sabse achha kharidne wala din kaunsa hota?",
        "List ek hi baar chalo. Ab tak ka sabse sasta price yaad rakho aur har din dekho aaj bechne pe kitna fayda hoga.",
        "[8, 3, 6, 2, 9]: sasta pehle 8, phir 3. 6 pe fayda 3. 2 aaya toh sasta 2. 9 pe fayda 7. Sabse bada 7.",
        "Har din pehle sasta price update karo, phir aaj ka fayda best se compare karo.",
      ],
      english: [
        "Suppose you sell on a given day. Which earlier day would have been best to buy?",
        "Walk the list once. Keep the cheapest price so far, and at each day check the profit from selling today.",
        "[8, 3, 6, 2, 9]: cheapest is 8, then 3. At 6 the profit is 3. At 2 the cheapest becomes 2. At 9 the profit is 7, the largest.",
        "Each day, update the cheapest price first, then compare today's profit with the best.",
      ],
    },
    {
      javascript: "best = Math.max(best, price - low);",
      python: "best = max(best, price - low)",
      java: "best = Math.max(best, price - low);",
    },
    "Time O(n), space O(1)",
  ),

  "product-of-array-except-self": h(
    {
      hinglish: "Har position ke liye baaki saare numbers ka product chahiye, us position wale number ko chhod ke. Division use nahi karna.",
      english: "For every position, return the product of all the other numbers. Division is not allowed.",
    },
    {
      hinglish: [
        "Position i ka answer do hisson me tootta hai: i se pehle wale numbers aur i ke baad wale.",
        "Left se chalte hue har position pe 'ab tak ka product' likho. Phir right se chalte hue dusri taraf ka product usme multiply karo.",
        "[2, 3, 4]: left wale products [1, 2, 6]. Right wale [12, 4, 1]. Dono multiply: [12, 8, 6].",
        "Answer array me pehle left product bharo. Phir right se chalte hue ek hi variable me right product rakho.",
      ],
      english: [
        "The answer at i splits into two parts: everything before i and everything after i.",
        "Walk from the left writing the running product, then walk from the right and multiply in the other side.",
        "[2, 3, 4]: products from the left are [1, 2, 6], from the right [12, 4, 1]. Multiply them: [12, 8, 6].",
        "Fill the output with left products first, then walk from the right keeping one variable for the right product.",
      ],
    },
    {
      javascript: "out[i] *= right; // right = i ke baad wale numbers ka product",
      python: "out[i] *= right  # right = i ke baad wale numbers ka product",
      java: "out[i] *= right; // right = i ke baad wale numbers ka product",
    },
    "Time O(n), extra space O(1) (output ke alawa)",
  ),

  "maximum-subarray": h(
    {
      hinglish: "Lagataar numbers ka ek tukda chuno jiska sum sabse bada ho, aur wo sum batao. Kam se kam ek number lena zaruri hai.",
      english: "Pick a contiguous block of at least one number with the largest sum, and return that sum.",
    },
    {
      hinglish: [
        "Har number pe socho: pichhla sum saath le jaana fayde ka hai, ya yahin se naya shuru karna?",
        "Do cheezein rakho: yahan khatam hone wale best tukde ka sum, aur ab tak ka sabse bada sum.",
        "[3, -4, 5]: 3 pe current 3. -4 pe current -1. 5 pe -1 + 5 = 4 hota, par akela 5 bada hai, toh naya shuru.",
        "Har number pe current = number aur (current + number) me se bada. Phir best update karo.",
      ],
      english: [
        "At each number, ask whether to extend the previous block or start a new one here.",
        "Track two things: the best sum of a block ending here, and the best sum seen anywhere.",
        "[3, -4, 5]: current is 3, then -1 at -4. At 5, -1 + 5 = 4 but 5 alone is bigger, so restart.",
        "At each number, current is the larger of the number and current plus the number. Then update best.",
      ],
    },
    {
      javascript: "current = Math.max(nums[i], current + nums[i]);",
      python: "current = max(num, current + num)",
      java: "current = Math.max(nums[i], current + nums[i]);",
    },
    "Time O(n), space O(1)",
  ),

  "3sum": h(
    {
      hinglish: "Teen alag positions se aise numbers chuno jinka sum 0 ho. Saare aise triplets batao, par koi triplet do baar nahi aana chahiye.",
      english: "Find every set of three numbers, taken from different positions, that adds up to 0. No triplet may repeat.",
    },
    {
      hinglish: [
        "Agar ek number fix kar do, toh bacha hua problem kya ban jaata hai?",
        "Pehle sort karo. Har fixed number ke liye baaki do ko left aur right pointer se dhoondho.",
        "Sorted [-2, 0, 1, 1, 2], fix -2: chahiye 2. 0 + 2 mil gaya. Andar aao: 1 + 1 = 2, wo bhi mil gaya.",
        "Duplicate se bachne ke liye same fixed value dobara mat lo, aur match ke baad same left/right values skip karo.",
      ],
      english: [
        "If you fix one number, what smaller problem is left?",
        "Sort first. For each fixed number, find the other two with a left and a right pointer.",
        "Sorted [-2, 0, 1, 1, 2], fix -2: you need 2. 0 + 2 works. Move inward: 1 + 1 also works.",
        "To avoid repeats, never fix the same value twice, and after a match skip equal left and right values.",
      ],
    },
    {
      javascript: "if (i > 0 && a[i] === a[i - 1]) continue;",
      python: "if i > 0 and a[i] == a[i - 1]: continue",
      java: "if (i > 0 && nums[i] == nums[i - 1]) continue;",
    },
    "Time O(n^2), space sorting ke hisaab se",
  ),

  "valid-anagram": h(
    {
      hinglish: "Do words diye hain. Batao ki dusre word me pehle wale ke hi letters utni hi baar hain ya nahi, order kuch bhi ho.",
      english: "Given two words, say whether the second uses exactly the same letters the same number of times.",
    },
    {
      hinglish: [
        "Letters ka order matter nahi karta. Toh kya matter karta hai?",
        "Har letter kitni baar aaya, ye gino. Usse pehle length compare kar lo.",
        "'aacc' aur 'ccac': pehle me a do baar hai, dusre me ek baar. Counts match nahi, toh false.",
        "Pehle word se counts banao, dusre word ke har letter pe count ghatao. Count khatam ho aur letter phir aaye toh false.",
      ],
      english: [
        "Order doesn't matter. What does?",
        "Count how many times each letter appears. Compare the lengths first.",
        "'aacc' vs 'ccac': 'a' appears twice in the first and once in the second, so false.",
        "Build counts from the first word and subtract with the second. Running out of a letter means false.",
      ],
    },
    {
      javascript: "count[c] = (count[c] || 0) + 1; // pehle word ke letters gino",
      python: "count[c] = count.get(c, 0) + 1  # pehle word ke letters gino",
      java: "count[s.charAt(i) - 'a']++; // pehle word ke letters gino",
    },
    "Time O(n), space O(1) (26 letters)",
  ),

  "valid-palindrome": h(
    {
      hinglish: "String me se sirf letters aur digits lo aur capital-small ka farak mat karo. Jo bacha wo aage aur peeche se same padha jaaye toh true.",
      english: "Keep only letters and digits and ignore case. Return true if what is left reads the same both ways.",
    },
    {
      hinglish: [
        "Pehle tay karo kin characters ko ignore karna hai.",
        "Do pointers: ek shuru se, ek end se. Beech ki taraf aate hue compare karo.",
        "'ab_a': dono a match. Phir right pointer '_' pe hai, use skip karo. Beech me sirf b bacha, toh true.",
        "Ya toh pehle saaf string bana lo, ya pointers ko non-alphanumeric characters se aage badhate raho.",
      ],
      english: [
        "First decide which characters you ignore.",
        "Use two pointers, one at each end, and compare while moving inward.",
        "'ab_a': the two a's match. The right pointer lands on '_', so skip it. Only b is left in the middle, so true.",
        "Either build the cleaned string first, or move the pointers past non-alphanumeric characters.",
      ],
    },
    {
      javascript: "const clean = s.toLowerCase().replace(/[^a-z0-9]/g, \"\");",
      python: "clean = \"\".join(c.lower() for c in s if c.isalnum())",
      java: "if (!Character.isLetterOrDigit(s.charAt(l))) { l++; continue; }",
    },
    "Time O(n), space O(1) pointers se",
  ),

  "longest-substring-without-repeating-characters": h(
    {
      hinglish: "String ke andar sabse lamba lagataar tukda dhoondho jisme koi character dobara na aaye, aur uski length batao.",
      english: "Find the longest contiguous part of the string with no repeated character and return its length.",
    },
    {
      hinglish: [
        "Ek 'window' socho jisme saare characters alag hain. Repeat aaye toh window ka kya karoge?",
        "Right side badhate raho. Repeat mile toh left ko purane character ke aage le jao. Har character ki aakhri position yaad rakho.",
        "'abba': window 'ab'. Dusra b aaya toh left pehle b ke aage. Aakhri a ka purana copy window ke bahar hai, toh left peeche nahi jaata. Answer 2.",
        "Left sirf tab badlo jab purani position window ke andar ho.",
      ],
      english: [
        "Picture a window whose characters are all different. What happens when a repeat arrives?",
        "Grow the window on the right. On a repeat, jump the left edge past the old copy. Remember each character's last position.",
        "'abba': window 'ab'. The second b moves left past the first b. The old a is outside the window, so left does not move back. Answer 2.",
        "Move the left edge only if the previous position is inside the current window.",
      ],
    },
    {
      javascript: "if (last.has(s[i]) && last.get(s[i]) >= start) start = last.get(s[i]) + 1;",
      python: "if c in last and last[c] >= start: start = last[c] + 1",
      java: "if (last.containsKey(c) && last.get(c) >= start) start = last.get(c) + 1;",
    },
    "Time O(n), space O(alag characters)",
  ),

  "valid-parentheses": h(
    {
      hinglish: "Brackets ki string hai. Har khulne wala bracket usi type se aur sahi order me band hona chahiye.",
      english: "Every opening bracket must be closed by the same type, in the right order.",
    },
    {
      hinglish: [
        "Sabse aakhir me khula bracket sabse pehle band hona chahiye. Kaunsa data structure aisa chalta hai?",
        "Stack use karo: opening bracket daalo, closing aaye toh top se match karo.",
        "'([)]': ( daala, [ daala. Ab ) aaya par top pe [ hai, match nahi, toh false.",
        "Aakhir me stack khaali hona bhi zaruri hai.",
      ],
      english: [
        "The most recently opened bracket must close first. Which data structure behaves like that?",
        "Use a stack: push opening brackets and match each closing one with the top.",
        "'([)]': push (, push [. Then ) arrives while the top is [, so false.",
        "At the end the stack must also be empty.",
      ],
    },
    {
      javascript: "else if (stack.pop() !== open[c]) return false;",
      python: "elif not stack or stack.pop() != pairs[c]: return False",
      java: "else if (stack.isEmpty() || stack.pop() != pairs.get(c)) return false;",
    },
    "Time O(n), space O(n)",
  ),

  "binary-search": h(
    {
      hinglish: "Sorted list me target dhoondho aur uska index do, na mile toh -1. Ek-ek check nahi karna, O(log n) chahiye.",
      english: "Find the target in a sorted list and return its index, or -1. It must run in O(log n).",
    },
    {
      hinglish: [
        "List sorted hai. Beech wala number dekh ke aadhi list hata sakte ho?",
        "Do boundaries rakho (low, high). Mid nikaalo aur target ke hisaab se ek boundary khiskao.",
        "[2,5,8,13,21], target 13: mid 8 chhota hai, right half me jao. Agla mid 13: mil gaya, index 3.",
        "Loop tab tak chalao jab tak low <= high, warna aakhri element chhoot jaata hai.",
      ],
      english: [
        "The list is sorted. Can the middle value rule out half of it?",
        "Keep two bounds, low and high. Look at the middle and move one bound.",
        "[2,5,8,13,21], target 13: the middle is 8, too small, so go right. The next middle is 13, at index 3.",
        "Loop while low <= high, or you will miss the last element.",
      ],
    },
    {
      javascript: "if (nums[mid] < target) low = mid + 1; else high = mid - 1;",
      python: "if nums[mid] < target: low = mid + 1",
      java: "if (nums[mid] < target) low = mid + 1; else high = mid - 1;",
    },
    "Time O(log n), space O(1)",
  ),

  "search-in-rotated-sorted-array": h(
    {
      hinglish: "Sorted list ko kisi jagah se kaat ke aage ka hissa peeche laga diya gaya hai. Usme target ka index dhoondho, O(log n) me.",
      english: "A sorted list was rotated. Find the target's index in O(log n).",
    },
    {
      hinglish: [
        "Mid pe kaato toh do hisson me se kam se kam ek hamesha sorted hota hai.",
        "Pehle pata karo kaunsa half sorted hai, phir dekho target uski range me hai ya nahi.",
        "[13,17,21,2,5,9], target 5: mid 21. Left 13..21 sorted hai aur 5 uske bahar, toh right jao. Agla mid 5: mil gaya.",
        "Agar nums[low] <= nums[mid] hai toh left half sorted hai.",
      ],
      english: [
        "Cut at the middle: at least one of the two halves is always sorted.",
        "Find which half is sorted, then check whether the target lies inside its range.",
        "[13,17,21,2,5,9], target 5: the middle is 21. The left half 13..21 is sorted and 5 is outside it, so go right. The next middle is 5.",
        "If nums[low] <= nums[mid], the left half is sorted.",
      ],
    },
    {
      javascript: "const leftSorted = nums[low] <= nums[mid];",
      python: "left_sorted = nums[low] <= nums[mid]",
      java: "boolean leftSorted = nums[low] <= nums[mid];",
    },
    "Time O(log n), space O(1)",
  ),

  "reverse-linked-list": h(
    {
      hinglish: "Linked list me har node agle node ko point karta hai. Saare arrows ulte karke naya head return karo.",
      english: "Every node points to the next one. Flip all the arrows and return the new head.",
    },
    {
      hinglish: [
        "Ek node ka arrow ulta karoge toh aage ka raasta kho jaayega. Usse kaise bachaoge?",
        "Teen references rakho: previous, current aur next. Ek-ek node karke aage badho.",
        "4 → 8 → 15: pehle 4 ko null pe point karo, phir 8 ko 4 pe, phir 15 ko 8 pe. Naya head 15.",
        "Arrow badalne se pehle next ko save karo.",
      ],
      english: [
        "If you flip a node's arrow you lose the rest of the list. How will you keep hold of it?",
        "Use three references, previous, current and next, moving one node at a time.",
        "4 → 8 → 15: point 4 to null, then 8 to 4, then 15 to 8. The new head is 15.",
        "Save next before you change the arrow.",
      ],
    },
    {
      javascript: "const next = head.next; // arrow ulta karne se pehle",
      python: "nxt = head.next  # arrow ulta karne se pehle",
      java: "ListNode next = head.next; // arrow ulta karne se pehle",
    },
    "Time O(n), space O(1)",
  ),

  "merge-two-sorted-lists": h(
    {
      hinglish: "Do sorted linked lists ko unhi nodes se jod ke ek sorted list banao.",
      english: "Combine two sorted lists into one sorted list, reusing their nodes.",
    },
    {
      hinglish: [
        "Har step pe sirf dono lists ke aage wale nodes dekhne hain.",
        "Ek dummy node banao aur tail pe chhota wala node jodte jao.",
        "[1,5] aur [2,3]: 1 lo, phir 2, phir 3, aur bacha hua 5 jod do.",
        "Ek list khatam ho jaaye toh dusri ka bacha hissa seedha jod do.",
      ],
      english: [
        "At each step you only need the front node of each list.",
        "Create a dummy node and keep attaching the smaller front node to the tail.",
        "[1,5] and [2,3]: take 1, then 2, then 3, then attach the remaining 5.",
        "When one list runs out, attach the rest of the other one.",
      ],
    },
    {
      javascript: "tail.next = list1 || list2;",
      python: "tail.next = list1 or list2",
      java: "tail.next = (list1 != null) ? list1 : list2;",
    },
    "Time O(n + m), space O(1)",
  ),

  "linked-list-cycle": h(
    {
      hinglish: "Batao ki next follow karte karte aap kisi node pe dobara pahunchte ho ya nahi, yaani list me loop hai ya nahi.",
      english: "Say whether following next pointers ever returns to a node you have already visited.",
    },
    {
      hinglish: [
        "Gol track pe do log alag speed se bhaagein toh aakhir me kya hota hai?",
        "Do pointers: slow ek step chale, fast do step. Loop hua toh dono milenge.",
        "6 → 2 → 9 → 4 → wapas 2: (slow, fast) pehle (2, 9), phir (9, 2), phir (4, 4). Mil gaye.",
        "Fast ko aage badhane se pehle check karo ki fast aur fast.next dono hain.",
      ],
      english: [
        "Two runners at different speeds on a circular track: what eventually happens?",
        "Use a slow pointer (one step) and a fast pointer (two steps). In a loop they meet.",
        "6 → 2 → 9 → 4 → back to 2: (slow, fast) is (2, 9), then (9, 2), then (4, 4). They met.",
        "Check that both fast and fast.next exist before moving fast.",
      ],
    },
    {
      javascript: "fast = fast.next.next; // saath me slow = slow.next",
      python: "fast = fast.next.next  # saath me slow = slow.next",
      java: "fast = fast.next.next; // saath me slow = slow.next",
    },
    "Time O(n), space O(1)",
  ),

  "invert-binary-tree": h(
    {
      hinglish: "Tree ko mirror karna hai: har node ke left aur right child ki adla-badli karo.",
      english: "Mirror the tree by swapping the left and right child of every node.",
    },
    {
      hinglish: [
        "Sirf ek node pe kya karna hai wo socho. Baaki nodes pe bhi wahi hoga.",
        "Recursion: dono children swap karo, phir dono subtrees pe yahi function chalao.",
        "[5,3,8,1,4]: 5 pe 3 aur 8 swap. Phir 3 ke neeche 1 aur 4 swap. Result [5,8,3,null,null,4,1].",
        "Base case mat bhoolo: khaali node pe turant return.",
      ],
      english: [
        "Think about what to do at one node. Every node gets the same treatment.",
        "Recursion: swap the two children, then apply the same function to both subtrees.",
        "[5,3,8,1,4]: swap 3 and 8 at 5, then swap 1 and 4 under 3. Result [5,8,3,null,null,4,1].",
        "Don't forget the base case: return immediately for an empty node.",
      ],
    },
    {
      javascript: "[root.left, root.right] = [root.right, root.left];",
      python: "root.left, root.right = root.right, root.left",
      java: "TreeNode temp = root.left; root.left = root.right; root.right = temp;",
    },
    "Time O(n), space O(height) recursion",
  ),

  "binary-tree-level-order-traversal": h(
    {
      hinglish: "Tree ki values level by level do: pehle root, phir uske children, phir unke children. Har level alag list me.",
      english: "Return the values level by level, with each level in its own list.",
    },
    {
      hinglish: [
        "Gehraai me nahi, chaudaai me chalna hai. Kaunsi cheez nodes ko line me lagaati hai?",
        "Queue (BFS) use karo. Har round ke shuru me queue me jitne nodes hain wahi ek level hai.",
        "Queue [5] se level [5] bana aur 3, 8 add hue. Queue [3, 8] se level [3, 8] bana aur 1, 4 add hue. Phir [1, 4].",
        "Round shuru hote hi queue ka size note karo aur utne hi nodes nikaalo.",
      ],
      english: [
        "You move across, not down. Which structure keeps nodes waiting in line?",
        "Use a queue (BFS). The nodes in the queue when a round starts form one level.",
        "Queue [5] gives level [5] and adds 3, 8. Then level [3, 8] adds 1, 4. Then level [1, 4].",
        "Note the queue size when a round starts and remove exactly that many nodes.",
      ],
    },
    {
      javascript: "const size = queue.length; // is level ke nodes",
      python: "size = len(queue)  # is level ke nodes",
      java: "int size = queue.size(); // is level ke nodes",
    },
    "Time O(n), space O(n)",
  ),

  "number-of-islands": h(
    {
      hinglish: "Grid me '1' zameen aur '0' paani hai. Upar-neeche ya left-right jude zameen ke cells ek island hain. Kitne islands hain?",
      english: "Count the groups of land cells connected up, down, left or right.",
    },
    {
      hinglish: [
        "Jab koi naya land cell milta hai, toh us poore island ko ek hi baar me kaise visit karoge?",
        "Grid scan karo. Naya '1' mile toh count badhao aur DFS ya BFS se usse jude saare cells mark karo.",
        "Pehla '1' (0,0) pe mila: count 1, aur (0,1), (1,1) bhi mark ho gaye. Baad me (2,2) naya mila: count 2.",
        "Visit kiye hue cell ko '0' bana do, ya alag visited set rakho.",
      ],
      english: [
        "When you find a new land cell, how would you visit its whole island at once?",
        "Scan the grid. On a new '1', add one to the count and mark every connected cell with DFS or BFS.",
        "The first '1' is at (0,0): count 1, and (0,1), (1,1) get marked too. Later (2,2) is new: count 2.",
        "Turn visited cells into '0', or keep a separate visited set.",
      ],
    },
    {
      javascript: "grid[r][c] = \"0\"; // visit ho gaya, dobara mat gino",
      python: "grid[r][c] = \"0\"  # visit ho gaya, dobara mat gino",
      java: "grid[r][c] = '0'; // visit ho gaya, dobara mat gino",
    },
    "Time O(rows x cols), space O(rows x cols) worst case",
  ),

  "climbing-stairs": h(
    {
      hinglish: "n seedhiyan hain. Ek baar me 1 ya 2 seedhi chadh sakte ho. Upar pahunchne ke kitne alag tareeke hain?",
      english: "You climb 1 or 2 steps at a time. How many different ways reach step n?",
    },
    {
      hinglish: [
        "Aakhri kadam socho: step n pe aap kahan se aa sakte the?",
        "ways(n) ka rishta ways(n-1) aur ways(n-2) se hai. Chhoti values se upar banao.",
        "1 step: 1 tareeka. 2 step: 2. 3 step: 1 + 2 = 3. 4 step: 2 + 3 = 5.",
        "Poore array ki zarurat nahi, sirf pichhli do values rakho.",
      ],
      english: [
        "Think about the last move. From which steps could you arrive at n?",
        "ways(n) depends on ways(n-1) and ways(n-2). Build up from the small values.",
        "1 step: 1 way. 2 steps: 2. 3 steps: 1 + 2 = 3. 4 steps: 2 + 3 = 5.",
        "You don't need a whole array, only the last two values.",
      ],
    },
    {
      javascript: "[a, b] = [b, a + b];",
      python: "a, b = b, a + b",
      java: "int next = a + b; a = b; b = next;",
    },
    "Time O(n), space O(1)",
  ),

  "coin-change": h(
    {
      hinglish: "Har value ke coins jitne chaho utne hain. Exactly amount banane ke liye kam se kam kitne coins lagenge? Na ban sake toh -1.",
      english: "With unlimited coins of each value, find the fewest coins that make the amount, or -1.",
    },
    {
      hinglish: [
        "Sabse bada coin pehle lene wala tareeka hamesha sahi nahi hota. [1,3,4] se 6 bana ke dekho.",
        "Har chhoti amount ka best answer nikaalo aur usse badi amounts banao (DP).",
        "[1,3,4]: best[0]=0, best[1]=1, best[2]=2, best[3]=1, best[4]=1, best[5]=2, best[6]=2 (3 + 3).",
        "Jo amounts abhi nahi ban sakti unhe infinity rakho, aur aakhir me check karo.",
      ],
      english: [
        "Taking the largest coin first can fail. Try making 6 with [1,3,4].",
        "Find the best answer for every smaller amount and build the larger ones from it (DP).",
        "[1,3,4]: best[0]=0, best[1]=1, best[2]=2, best[3]=1, best[4]=1, best[5]=2, best[6]=2 (3 + 3).",
        "Keep amounts you can't make yet as infinity and check for that at the end.",
      ],
    },
    {
      javascript: "if (coin <= a) best[a] = Math.min(best[a], best[a - coin] + 1);",
      python: "if coin <= a: best[a] = min(best[a], best[a - coin] + 1)",
      java: "if (coin <= a) best[a] = Math.min(best[a], best[a - coin] + 1);",
    },
    "Time O(amount x coins), space O(amount)",
  ),

  "merge-intervals": h(
    {
      hinglish: "Intervals [start, end] diye hain. Jo overlap karte hain (end point share karna bhi) unhe jod do.",
      english: "Merge all intervals that overlap, including ones that only touch.",
    },
    {
      hinglish: [
        "Agar intervals start ke hisaab se line me hon, toh overlap pakadna kitna aasaan ho jaata hai?",
        "Start se sort karo. Har interval ko sirf aakhri merged interval se compare karo.",
        "[6,8], [1,4], [2,5] sort hoke: [1,4], [2,5], [6,8]. 2 <= 4 toh [1,5]. 6 > 5 toh naya interval.",
        "Merge karte waqt end dono me se bada lo, warna andar wala (nested) interval end chhota kar dega.",
      ],
      english: [
        "If the intervals were ordered by start, how easy would overlaps be to spot?",
        "Sort by start and compare each interval only with the last merged one.",
        "[6,8], [1,4], [2,5] sorted: [1,4], [2,5], [6,8]. 2 <= 4 so merge to [1,5]. 6 > 5 starts a new one.",
        "When merging, take the larger end, or a nested interval will shrink it.",
      ],
    },
    {
      javascript: "if (start <= last[1]) last[1] = Math.max(last[1], end);",
      python: "if start <= last[1]: last[1] = max(last[1], end)",
      java: "if (cur[0] <= last[1]) last[1] = Math.max(last[1], cur[1]);",
    },
    "Time O(n log n), space O(n)",
  ),
};
