/**
 * Standardized C++-style Mixed-Format Track Modules for all built-in tracks
 * (DSA, React, Node.js, System Design Draft) so every track shares the exact
 * same module -> sub-topic -> Concept -> MCQs -> Concept Qs -> Coding -> Summary flow.
 */

export const DSA_MODULES = [
  {
    id: "dsa-mod-01",
    number: 1,
    slugPrefix: "01_Binary Search & Boundary Invariants",
    title: "Binary Search & Boundary Invariants",
    topicsCoveredSummary:
      "Loop invariants, overflow-safe midpoint, inclusive [low, high] boundary updates",
    learningObjectives: [
      "Preserve the monotonic search invariant across every binary search iteration.",
      "Compute mid safely without signed 32-bit integer overflow.",
      "Implement binary search for ascending sorted arrays in O(log n) time.",
    ],
    topics: [
      {
        code: "1.1",
        title: "Why Loop Invariants Prevent Off-by-One Bugs",
        paragraphs: [
          "Binary Search halves the search space on every comparison by preserving a monotonic invariant: every index outside [low, high] has already been proven not to match the target.",
          "When using inclusive bounds [low, high], the search space is non-empty while low <= high. Because mid is checked directly, narrowing to [mid + 1, high] or [low, mid - 1] guarantees strict shrinkage on every iteration.",
        ],
        syntax: {
          title: "Overflow-Safe Midpoint Formula",
          code: `const mid = low + Math.floor((high - low) / 2);`,
        },
        intuition:
          "Har step par search range ko exactly half karne ke liye proven non-matching half ko discard karo aur mid ko kabhi dobara range me mat rakho.",
        mcqs: [
          {
            id: "dsa-m1-mcq1",
            number: 1,
            difficulty: "Basic",
            question:
              "Why is mid computed as low + Math.floor((high - low) / 2) instead of Math.floor((low + high) / 2)?",
            options: [
              "It reduces the number of iterations by half",
              "It avoids signed 32-bit integer overflow when low + high exceeds INT_MAX",
              "It allows binary search on unsorted arrays",
              "It avoids checking the while(low <= high) condition",
            ],
            correctIndex: 1,
            explanation:
              "Computing (high - low) first ensures intermediate arithmetic never overflows fixed-width integers.",
          },
        ],
        conceptQuestions: [
          {
            id: "dsa-m1-cq1",
            number: 1,
            question:
              "What invariant holds at the start of every while (low <= high) iteration?",
            answer:
              "If target exists anywhere in the array, its index must lie strictly inside [low, high]; everything outside [low, high] has already been eliminated.",
          },
        ],
      },
      {
        code: "1.2",
        title: "Reference Implementation & Boundary Shifts",
        paragraphs: [
          "Compare nums[mid] against target: if equal, return mid immediately. When nums[mid] < target, discard indices [low..mid] by setting low = mid + 1; otherwise discard [mid..high] with high = mid - 1.",
          "Worst-case time complexity is O(log n) and auxiliary space is O(1).",
        ],
        examples: [
          {
            title: "Example 1: Searching target = 23 in [3, 7, 11, 15, 19, 23, 31, 42, 56]",
            code: `function binarySearch(nums, target) {\n  let low = 0;\n  let high = nums.length - 1;\n\n  while (low <= high) {\n    const mid = low + Math.floor((high - low) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`,
            input: "nums = [3, 7, 11, 15, 19, 23, 31, 42, 56], target = 23",
            output: "5",
          },
        ],
        mcqs: [
          {
            id: "dsa-m1-mcq2",
            number: 2,
            difficulty: "Basic",
            question:
              "In inclusive binary search [low, high], what should happen when nums[mid] < target?",
            options: [
              "high = mid",
              "low = mid",
              "low = mid + 1",
              "high = mid - 1",
            ],
            correctIndex: 2,
            explanation:
              "Since mid was already tested and nums[mid] < target, the target can only exist at indices >= mid + 1.",
          },
        ],
        codingQuestions: [
          {
            id: "dsa-m1-code1",
            number: 1,
            difficulty: "Easy",
            prompt:
              "Implement solve(nums, target): return the 0-based index of target in sorted ascending array nums, or -1 if absent.",
            starterCode: `function solve(nums, target) {\n  let low = 0;\n  let high = nums.length - 1;\n  while (low <= high) {\n    const mid = low + Math.floor((high - low) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`,
          },
        ],
      },
    ],
    keyPoints: [
      "Maintain half-closed or closed boundary invariants consistently across every branch.",
      "Compute mid with low + Math.floor((high - low) / 2) to prevent 32-bit integer overflow.",
      "O(log n) worst-case time complexity and O(1) auxiliary space.",
    ],
    commonMistakes: [
      "Writing low = mid instead of low = mid + 1, causing an infinite loop when high === low + 1.",
      "Using while (low < high) while still assigning high = mid - 1, which can skip checking a valid final element.",
    ],
    assignment:
      "Modify binary search to find the first occurrence (lower bound) when the sorted array contains duplicates.",
  },
  {
    id: "dsa-mod-02",
    number: 2,
    slugPrefix: "02_Sliding Window Maximum Subarray Sum",
    title: "Sliding Window Maximum Subarray Sum",
    topicsCoveredSummary:
      "Fixed-size windows, O(1) incremental window updates, linear scans",
    learningObjectives: [
      "Eliminate redundant inner summation loops using incremental window updates.",
      "Recognize when a fixed-size window reaches size k (i >= k - 1).",
    ],
    topics: [
      {
        code: "2.1",
        title: "Fixed-Size Window Reuse Principle",
        paragraphs: [
          "A sliding window reuses overlapping work between adjacent subarrays by adding the incoming element and subtracting the outgoing element in O(1) time.",
          "Fixed-size windows preserve right - left + 1 === k, turning O(n * k) brute-force loops into a clean O(n) single pass.",
        ],
        intuition:
          "Har step par poora k-element sum dobara nikalne ke bajay sirf naya element add karo aur purana leftmost element subtract karo.",
        mcqs: [
          {
            id: "dsa-m2-mcq1",
            number: 1,
            difficulty: "Basic",
            question:
              "What is the time complexity of finding the max sum of any k-length subarray using a sliding window?",
            options: ["O(n * k)", "O(n log k)", "O(n)", "O(k^2)"],
            correctIndex: 2,
            explanation:
              "Each element enters and leaves the window at most once, giving O(n) total work.",
          },
        ],
        conceptQuestions: [
          {
            id: "dsa-m2-cq1",
            number: 1,
            question:
              "Which array index is evicted when index i completes a window of size k?",
            answer: "Index i - (k - 1), which is the current leftmost element inside that k-length window.",
          },
        ],
      },
      {
        code: "2.2",
        title: "Incremental State Update Implementation",
        paragraphs: [
          "Accumulate nums[i] into windowSum. Once i >= k - 1, update best with windowSum and subtract nums[i - (k - 1)] before advancing i.",
        ],
        examples: [
          {
            title: "Example 1: Fixed Window k = 3 on [2, 1, 5, 1, 3, 2]",
            code: `function maxSubarraySum(nums, k) {\n  let windowSum = 0;\n  let best = -Infinity;\n  for (let i = 0; i < nums.length; i++) {\n    windowSum += nums[i];\n    if (i >= k - 1) {\n      best = Math.max(best, windowSum);\n      windowSum -= nums[i - (k - 1)];\n    }\n  }\n  return best;\n}`,
            input: "nums = [2, 1, 5, 1, 3, 2], k = 3",
            output: "9  // Window [5, 1, 3]",
          },
        ],
        codingQuestions: [
          {
            id: "dsa-m2-code1",
            number: 1,
            difficulty: "Easy",
            prompt:
              "Given array nums and integer k, return the maximum sum of any contiguous subarray of length k.",
            starterCode: `function solve(nums, k) {\n  let sum = 0;\n  let maxSum = -Infinity;\n  for (let i = 0; i < nums.length; i++) {\n    sum += nums[i];\n    if (i >= k - 1) {\n      maxSum = Math.max(maxSum, sum);\n      sum -= nums[i - k + 1];\n    }\n  }\n  return maxSum;\n}`,
          },
        ],
      },
    ],
    keyPoints: [
      "Converts O(n * k) nested loops into a single O(n) pass.",
      "Fixed-size windows check i >= k - 1 before recording best and evicting nums[i - k + 1].",
    ],
    commonMistakes: [
      "Initializing best = 0 when arrays may contain all negative integers — initialize with -Infinity instead.",
      "Subtracting nums[i - k] instead of nums[i - (k - 1)].",
    ],
    assignment:
      "Extend the sliding window idea to find the smallest subarray whose sum is >= target.",
  },
  {
    id: "dsa-mod-03",
    number: 3,
    slugPrefix: "03_Breadth-First Search (BFS) Shortest Path",
    title: "Breadth-First Search (BFS) Shortest Path",
    topicsCoveredSummary:
      "FIFO queue level expansion, visited-on-enqueue rule, O(V + E) graph traversal",
    learningObjectives: [
      "Explain why BFS guarantees minimum edge count in unweighted graphs.",
      "Mark vertices visited upon enqueueing to avoid duplicate queue growth.",
    ],
    topics: [
      {
        code: "3.1",
        title: "Layer-by-Layer Exploration & Queue Ordering",
        paragraphs: [
          "BFS explores a graph layer-by-layer using a FIFO queue, guaranteeing the shortest path (minimum edge count) in unweighted graphs.",
          "Because every edge has unit weight, nodes at distance d are always processed before nodes at distance d + 1.",
        ],
        mcqs: [
          {
            id: "dsa-m3-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Which data structure drives Breadth-First Search?",
            options: ["LIFO Stack", "FIFO Queue", "Min-Heap", "Disjoint Set"],
            correctIndex: 1,
            explanation:
              "A FIFO queue visits all depth-d vertices before depth-(d+1) vertices.",
          },
        ],
        conceptQuestions: [
          {
            id: "dsa-m3-cq1",
            number: 1,
            question:
              "Why should nodes be marked visited WHEN ENQUEUEING rather than when popping from the queue?",
            answer:
              "If two parents share a neighbor and you mark only when popping, that neighbor can be pushed into the queue multiple times before either copy is popped.",
          },
        ],
      },
      {
        code: "3.2",
        title: "Queue & Visited Set Reference Code",
        paragraphs: [
          "Seed visited with the start node and enqueue it. Repeatedly dequeue a vertex, record it, and enqueue any unvisited neighbor while marking it visited immediately.",
        ],
        examples: [
          {
            title: "Example 1: BFS Traversal Order in O(V + E)",
            code: `function bfsOrder(adj, start) {\n  const visited = new Set([start]);\n  const queue = [start];\n  const order = [];\n  while (queue.length) {\n    const node = queue.shift();\n    order.push(node);\n    for (const next of adj[node] || []) {\n      if (!visited.has(next)) {\n        visited.add(next);\n        queue.push(next);\n      }\n    }\n  }\n  return order;\n}`,
            output: "['A', 'B', 'C', 'D', 'E', 'F']",
          },
        ],
        codingQuestions: [
          {
            id: "dsa-m3-code1",
            number: 1,
            difficulty: "Medium",
            prompt:
              "Count Reachable Nodes with BFS: given adjacency object adj and start node key, return the number of reachable nodes.",
            starterCode: `function solve(adj, start) {\n  const visited = new Set([start]);\n  const q = [start];\n  while (q.length) {\n    const cur = q.shift();\n    for (const nxt of adj[cur] || []) {\n      if (!visited.has(nxt)) {\n        visited.add(nxt);\n        q.push(nxt);\n      }\n    }\n  }\n  return visited.size;\n}`,
          },
        ],
      },
    ],
    keyPoints: [
      "Mark nodes visited WHEN ENQUEUEING to prevent duplicate queue entries.",
      "Time complexity is O(V + E) for adjacency lists.",
    ],
    commonMistakes: [
      "Using BFS without a visited set on cyclic graphs, causing an infinite loop.",
      "Assuming BFS computes shortest paths when edges have arbitrary non-uniform weights (use Dijkstra instead).",
    ],
    assignment:
      "Track a distance map initialized with dist[start] = 0 so BFS returns the shortest hop count to a target node.",
  },
];

export const REACT_MODULES = [
  {
    id: "react-mod-01",
    number: 1,
    slugPrefix: "01_React Fiber & Reconciliation Pipeline",
    title: "React Fiber & Reconciliation Pipeline",
    topicsCoveredSummary:
      "Interruptible Render phase vs atomic Commit phase, stable list keys",
    learningObjectives: [
      "Distinguish React's pure Render phase from the synchronous DOM Commit phase.",
      "Choose stable unique keys so Fiber preserves state across reorders.",
    ],
    topics: [
      {
        code: "1.1",
        title: "Render Phase vs Commit Phase",
        paragraphs: [
          "React splits rendering into an interruptible Render Phase (diffing virtual Fiber nodes) and an atomic Commit Phase (applying DOM mutations).",
          "During Render, React computes the next Fiber tree without touching the DOM. Once complete, Commit runs synchronously so users never see half-updated UI.",
        ],
        conceptQuestions: [
          {
            id: "react-m1-cq1",
            number: 1,
            question: "Why must React component render bodies remain pure?",
            answer:
              "Because React's concurrent Render phase may pause, replay, or discard work before Commit; side effects in render would run multiple times or leave inconsistent mutations.",
          },
        ],
      },
      {
        code: "1.2",
        title: "Stable List Keys & Fiber Identity",
        paragraphs: [
          "Keys tell React how each item in a rendered list maps across re-renders when elements are inserted, deleted, or re-sorted.",
        ],
        examples: [
          {
            title: "Example 1: Preserving Fiber Identity with item.id",
            code: `function UserBadge({ items }) {\n  return (\n    <ul>\n      {items.map((item) => (\n        <li key={item.id}>{item.name}</li>\n      ))}\n    </ul>\n  );\n}`,
          },
        ],
        mcqs: [
          {
            id: "react-m1-mcq1",
            number: 1,
            difficulty: "Basic",
            question:
              "Why should array indices generally NOT be used as React keys for dynamic lists?",
            options: [
              "Indices are not valid strings in JSX",
              "Reordering or inserting items shifts indices, breaking Fiber state reuse",
              "Array indices disable event bubbling",
              "Keys are only used by CSS modules",
            ],
            correctIndex: 1,
            explanation:
              "Stable IDs ensure React maps existing component state to the same logical item after insertions or sorting.",
          },
        ],
        codingQuestions: [
          {
            id: "react-m1-code1",
            number: 1,
            difficulty: "Easy",
            prompt:
              "Diff Keys for Reconciliation: given prevKeys and nextKeys arrays, return the count of keys retained from prevKeys.",
            starterCode: `function solve(prevKeys, nextKeys) {\n  const prevSet = new Set(prevKeys);\n  return nextKeys.filter((k) => prevSet.has(k)).length;\n}`,
          },
        ],
      },
    ],
    keyPoints: [
      "Keys preserve Fiber identity across list re-orders.",
      "Render functions stay pure; DOM side effects belong in Commit / useEffect.",
    ],
    commonMistakes: [
      "Using Math.random() as a key, which destroys and remounts child DOM and state on every render.",
    ],
    assignment:
      "Inspect a reorderable list component and replace index keys with stable record IDs.",
  },
  {
    id: "react-mod-02",
    number: 2,
    slugPrefix: "02_Event Loop, Microtasks & State Batching",
    title: "Event Loop, Microtasks & State Batching",
    topicsCoveredSummary:
      "React 18+ automatic batching, microtask queue drain order, functional updaters",
    learningObjectives: [
      "Trace Call Stack -> Microtask Queue -> Paint -> Macrotask execution order.",
      "Use functional setState callbacks cleanly inside async flows.",
    ],
    topics: [
      {
        code: "2.1",
        title: "Automatic Batching & Microtask Drain Order",
        paragraphs: [
          "React 18+ automatically batches multiple setState calls inside promises, timeouts, and native handlers to avoid redundant renders.",
          "Synchronous Call Stack frames finish first, then all queued microtasks (Promise.then) execute completely before the browser renders or picks the next macrotask timer.",
        ],
        examples: [
          {
            title: "Example 1: Batched Updates Inside Promise.then",
            code: `Promise.resolve().then(() => {\n  setLoading(false);\n  setItems(nextItems); // Batched into 1 render\n});`,
          },
        ],
        mcqs: [
          {
            id: "react-m2-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "Which queue runs immediately after the Call Stack empties?",
            options: [
              "setTimeout callback queue",
              "Microtask queue (Promise callbacks)",
              "Web Worker pool",
              "Idle callback queue",
            ],
            correctIndex: 1,
            explanation:
              "The JS runtime always drains the microtask queue before advancing to macrotasks or rendering.",
          },
        ],
        conceptQuestions: [
          {
            id: "react-m2-cq1",
            number: 1,
            question:
              "When should you prefer setCount((c) => c + 1) over setCount(count + 1)?",
            answer:
              "Whenever the new state depends on the latest queued state or multiple updates happen before the next render (or inside async closures).",
          },
        ],
      },
    ],
    keyPoints: [
      "Microtasks (Promise.then) drain completely before the next macrotask or paint frame.",
      "Use functional updates setCount(c => c + 1) when chaining state transitions.",
    ],
    commonMistakes: [
      "Reading state synchronously on the very next line after calling setState and expecting the updated value.",
    ],
    assignment:
      "Predict console output order of a snippet mixing synchronous logs, Promise.resolve().then(), and setTimeout(..., 0).",
  },
  {
    id: "react-mod-03",
    number: 3,
    slugPrefix: "03_Memoization & Derived State Discipline",
    title: "Memoization & Derived State Discipline",
    topicsCoveredSummary:
      "Computing derived state during render, Object.is checks, useMemo discipline",
    learningObjectives: [
      "Avoid redundant state + useEffect cascades for filter/sort transformations.",
      "Know when useMemo recomputes dependencies.",
    ],
    topics: [
      {
        code: "3.1",
        title: "Pure Derived Values & useMemo",
        paragraphs: [
          "Avoid duplicating derived state in useEffect; compute derived data directly during render or memoize expensive transforms with useMemo.",
          "React compares each dependency with Object.is and skips recalculation when references stay identical.",
        ],
        examples: [
          {
            title: "Example 1: Memoized Filtered List",
            code: `const visibleTracks = useMemo(\n  () => tracks.filter((t) => t.title.toLowerCase().includes(query)),\n  [tracks, query]\n);`,
          },
        ],
        mcqs: [
          {
            id: "react-m3-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "When does useMemo recompute its value?",
            options: [
              "On every mouse move",
              "Only when one of its dependency values changes by Object.is",
              "Every 5 seconds",
              "Never after initial mount",
            ],
            correctIndex: 1,
            explanation:
              "React compares each dependency with Object.is and recomputes only when any dependency changes.",
          },
        ],
      },
    ],
    keyPoints: [
      "Derived values computed inline avoid extra render cascades.",
      "Stabilize callback identities with useCallback only when passing to memoized children or effect dependencies.",
    ],
    commonMistakes: [
      "Storing filteredLists in useState and syncing with useEffect, causing a stale frame and double render.",
    ],
    assignment:
      "Refactor a component that mirrors props into state with useEffect so the derived value is computed inline.",
  },
];

export const NODEJS_MODULES = [
  {
    id: "node-mod-01",
    number: 1,
    slugPrefix: "01_Node.js Event Loop & Non-Blocking I/O",
    title: "Node.js Event Loop & Non-Blocking I/O",
    topicsCoveredSummary:
      "libuv offload model, isolated code-runner boundaries, preventing event-loop blocks",
    learningObjectives: [
      "Explain how Express serves concurrent HTTP traffic on a single JS thread.",
      "Isolate untrusted code execution outside the main API process.",
    ],
    topics: [
      {
        code: "1.1",
        title: "Non-Blocking I/O & Worker Sandbox Boundaries",
        paragraphs: [
          "Express handles thousands of concurrent sockets because database/network I/O offloads to libuv while JS runs fast single-threaded handlers.",
          "Never execute synchronous CPU loops or untrusted learner code inside the Express request thread — offload grading/compilation to isolated workers or sandbox runners.",
        ],
        examples: [
          {
            title: "Example 1: Delegating Untrusted Submissions",
            code: `// Delegate untrusted code to isolated runner\nconst job = await judgeAdapter.enqueue({\n  languageId,\n  sourceCode,\n  timeLimitSec: 2,\n});`,
          },
        ],
        mcqs: [
          {
            id: "node-m1-mcq1",
            number: 1,
            difficulty: "Basic",
            question:
              "Why must learner code never be evaluated with eval() inside Express?",
            options: [
              "eval() is slower than JSON.parse",
              "It blocks the event loop and grants full process/env/DB access to untrusted code",
              "Express disables eval in production",
              "MongoDB cannot store eval results",
            ],
            correctIndex: 1,
            explanation:
              "Executing untrusted code in-process exposes secrets, environment variables, and stalls the entire server.",
          },
        ],
        conceptQuestions: [
          {
            id: "node-m1-cq1",
            number: 1,
            question:
              "What happens to unrelated concurrent users if one route executes a synchronous 5-second CPU while-loop in Node.js?",
            answer:
              "Every incoming request stalls until that synchronous JS frame yields control back to the event loop.",
          },
        ],
      },
    ],
    keyPoints: [
      "Never execute synchronous CPU loops or untrusted code inside Express.",
      "Keep I/O asynchronous and offload heavy work to worker pools.",
    ],
    commonMistakes: [
      "Using fs.readFileSync or heavy synchronous crypto inside high-traffic HTTP handlers.",
    ],
    assignment:
      "Design an async job enqueue + status polling flow for sandboxed code grading.",
  },
  {
    id: "node-mod-02",
    number: 2,
    slugPrefix: "02_Redis Rate Limiting & Idempotent Actions",
    title: "Redis Rate Limiting & Idempotent Actions",
    topicsCoveredSummary:
      "Token-bucket throttling, HTTP 429 protection, unique DB indexes for idempotency",
    learningObjectives: [
      "Enforce burst protection using token-bucket rate limiters.",
      "Prevent duplicate credential issuance across retries via unique compound indexes.",
    ],
    topics: [
      {
        code: "2.1",
        title: "Token Bucket Throttling & Idempotency",
        paragraphs: [
          "Rate limiters protect auth and grading endpoints, while idempotency keys ensure retries never create duplicate certificates or double charges.",
          "Tokens refill steadily up to burst capacity; each request consumes 1 token or receives HTTP 429 Too Many Requests.",
        ],
        examples: [
          {
            title: "Example 1: Unique Index Preventing Duplicate Credentials",
            code: `// Unique index prevents duplicate certificate issuance\ncertifyCertificateSchema.index(\n  { userId: 1, trackId: 1 },\n  { unique: true }\n);`,
          },
        ],
        mcqs: [
          {
            id: "node-m2-mcq1",
            number: 1,
            difficulty: "Basic",
            question: "What does idempotent certificate issuance guarantee?",
            options: [
              "Certificates never expire",
              "Repeated completion callbacks issue at most one credential for (userId, trackId)",
              "Every user gets the same certificateId",
              "Users can bypass the exam",
            ],
            correctIndex: 1,
            explanation:
              "Idempotency prevents duplicate credentials if a grading webhook or submit request is retried.",
          },
        ],
        conceptQuestions: [
          {
            id: "node-m2-cq1",
            number: 1,
            question:
              "Why should rate-limiters fail gracefully or fall back when Redis is temporarily unreachable?",
            answer:
              "So a transient cache outage does not take down every authenticated API route in production.",
          },
        ],
      },
    ],
    keyPoints: [
      "Unique (userId, trackId) index guarantees one credential per passed track.",
      "Always keep resilient fallbacks if Redis temporarily disconnects.",
    ],
    commonMistakes: [
      "Checking existence with findOne() before create() without a DB unique index, which fails under concurrent requests.",
    ],
    assignment:
      "Add idempotent upsert semantics to a credential issuance handler.",
  },
];

export const SYSTEM_DESIGN_MODULES = [
  {
    id: "sd-mod-01",
    number: 1,
    slugPrefix: "01_Cache-Aside & TTL Strategies",
    title: "Cache-Aside & TTL Strategies",
    topicsCoveredSummary:
      "Read-through vs cache-aside, bounded TTLs, cache stampede mitigation",
    learningObjectives: [
      "Implement cache-aside reads with bounded TTL expiration.",
      "Protect origin databases against cache stampedes during hot-key expiry.",
    ],
    topics: [
      {
        code: "1.1",
        title: "Cache-Aside Flow & Stampede Protection",
        paragraphs: [
          "In Cache-Aside, the application checks Redis first: on a hit it returns immediately; on a miss it queries MongoDB, populates Redis with an explicit TTL, and returns the payload.",
          "Always bound TTLs and add jitter or request coalescing on hot keys so expiring entries do not trigger thundering-herd database spikes.",
        ],
        examples: [
          {
            title: "Example 1: Cache-Aside Pattern with Jittered TTL",
            code: `async function getTrackCached(id) {\n  const hit = await redis.get(\`track:\${id}\`);\n  if (hit) return JSON.parse(hit);\n  const fresh = await TrackModel.findById(id).lean();\n  const ttl = 300 + Math.floor(Math.random() * 60);\n  await redis.set(\`track:\${id}\`, JSON.stringify(fresh), { EX: ttl });\n  return fresh;\n}`,
          },
        ],
        conceptQuestions: [
          {
            id: "sd-m1-cq1",
            number: 1,
            question: "Why add random jitter to cache TTL values?",
            answer:
              "Jitter spreads expiration timestamps over time instead of letting thousands of keys expire in the exact same millisecond.",
          },
        ],
      },
    ],
    keyPoints: [
      "Always bound TTLs and guard against cache stampedes.",
      "Invalidate or version keys when underlying schema mutates.",
    ],
    commonMistakes: [
      "Caching indefinitely without TTL or forgetting to update/delete cached entries on writes.",
    ],
    assignment:
      "Draft an invalidation strategy for a multi-tenant certification catalog cache.",
  },
];

export const STANDARD_MODULES_BY_TRACK_ID = {
  "track-dsa-foundations": DSA_MODULES,
  "track-react-frontend": REACT_MODULES,
  "track-nodejs-backend": NODEJS_MODULES,
  "track-system-design-draft": SYSTEM_DESIGN_MODULES,
};
