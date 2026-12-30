import { jsPDF } from "jspdf";
import axiosClient from "./axiosClient";
import { CPP_TRACK, CPP_ASSESSMENT } from "./cppCourseData";
import {
  computeModuleStats,
  computeTrackStats,
  ensureTrackHasMixedModules,
  normalizeModule,
} from "./certifyModuleEngine";
import { STANDARD_MODULES_BY_TRACK_ID } from "./standardMixedTracks";

const STORAGE_KEY = "7codearena_certify_store_v3";
const LEGACY_STORAGE_KEY = "7codearena_certify_store_v2";
const MODE_KEY = "7codearena_certify_mode";

export function getCertifyApiMode() {
  return localStorage.getItem(MODE_KEY) || "preview";
}

function setCertifyApiMode(mode) {
  localStorage.setItem(MODE_KEY, mode);
}

function generateOpaqueId(prefix = "7CA-CERT") {
  const bytes = new Uint8Array(5);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `${prefix}-${hex}`;
}

function buildInitialStore() {
  const now = new Date().toISOString();
  const sampleIssuedAt = "2026-12-10T10:30:00.000Z";
  const sampleRevokedAt = "2026-12-18T14:15:00.000Z";

  return {
    tracks: [
      { ...CPP_TRACK, updatedAt: now },
      {
        _id: "track-dsa-foundations",
        slug: "dsa-algorithms-mastery",
        version: 1,
        title: "Algorithms & Data Structures Mastery",
        category: "Skill Certification",
        badge: "DSA",
        language: "javascript",
        learningMode: "mixed",
        difficulty: "Intermediate",
        estimatedHours: 6,
        summary:
          "Master algorithmic invariants, sliding window optimizations, and graph traversals with interactive concept modules, inline MCQs, concept questions, and coding challenges.",
        prerequisites: ["Basic loops & arrays", "Big-O time complexity basics"],
        status: "published",
        lessonOrder: STANDARD_MODULES_BY_TRACK_ID["track-dsa-foundations"].map(
          (m) => m.id
        ),
        modules: STANDARD_MODULES_BY_TRACK_ID["track-dsa-foundations"],
        assessmentId: "assess-dsa-foundations",
        createdBy: "7CodeArena Curriculum Team",
        updatedAt: now,
      },
      {
        _id: "track-react-frontend",
        slug: "frontend-developer-react",
        version: 1,
        title: "Frontend Developer (React)",
        category: "Role Certification",
        badge: "React",
        language: "javascript",
        learningMode: "mixed",
        difficulty: "Intermediate",
        estimatedHours: 5,
        summary:
          "Deep dive into React Fiber reconciliation, async state batching, and memoization boundaries inside structured topic modules and timed exam verification.",
        prerequisites: ["ES6+ JavaScript", "HTML/CSS & React hooks basics"],
        status: "published",
        lessonOrder: STANDARD_MODULES_BY_TRACK_ID["track-react-frontend"].map(
          (m) => m.id
        ),
        modules: STANDARD_MODULES_BY_TRACK_ID["track-react-frontend"],
        assessmentId: "assess-react-frontend",
        createdBy: "7CodeArena Curriculum Team",
        updatedAt: now,
      },
      {
        _id: "track-nodejs-backend",
        slug: "nodejs-distributed-apis",
        version: 1,
        title: "Node.js & Distributed APIs",
        category: "Role Certification",
        badge: "Node.js",
        language: "javascript",
        learningMode: "mixed",
        difficulty: "Advanced",
        estimatedHours: 7,
        summary:
          "Understand Node event loop phases, non-blocking I/O pipelines, Redis rate limiting, and resilient API boundaries through modular hands-on flow.",
        prerequisites: ["JavaScript async/await", "REST API fundamentals"],
        status: "published",
        lessonOrder: STANDARD_MODULES_BY_TRACK_ID["track-nodejs-backend"].map(
          (m) => m.id
        ),
        modules: STANDARD_MODULES_BY_TRACK_ID["track-nodejs-backend"],
        assessmentId: "assess-nodejs-backend",
        createdBy: "7CodeArena Curriculum Team",
        updatedAt: now,
      },
      {
        _id: "track-system-design-draft",
        slug: "system-design-caching",
        version: 2,
        title: "System Design & Caching Architecture",
        category: "Role Certification",
        badge: "SysDesign",
        language: "javascript",
        learningMode: "mixed",
        difficulty: "Advanced",
        estimatedHours: 8,
        summary:
          "Draft certification track covering cache-aside patterns, TTL jitter, and multi-tier caching strategies.",
        prerequisites: ["Backend APIs", "Database indexing"],
        status: "draft",
        lessonOrder: STANDARD_MODULES_BY_TRACK_ID[
          "track-system-design-draft"
        ].map((m) => m.id),
        modules: STANDARD_MODULES_BY_TRACK_ID["track-system-design-draft"],
        assessmentId: "assess-system-design",
        createdBy: "Admin Draft",
        updatedAt: now,
      },
    ],
    lessons: {
      "lesson-dsa-binary-search": {
        _id: "lesson-dsa-binary-search",
        trackId: "track-dsa-foundations",
        moduleKey: "M1 · Search Invariants",
        title: "Binary Search & Boundary Invariants",
        order: 1,
        estimatedMinutes: 25,
        completionRule: "Read lesson + step through visualization + pass 1 practice item",
        content: {
          overview:
            "Binary Search halves the search space on every comparison by preserving a monotonic invariant: every index outside [low, high] has already been proven not to match the target.",
          keyTakeaways: [
            "Maintain half-closed or closed boundary invariants consistently across every branch.",
            "Compute mid with low + Math.floor((high - low) / 2) to prevent 32-bit integer overflow.",
            "O(log n) worst-case time complexity and O(1) auxiliary space.",
          ],
          sections: [
            {
              heading: "1. Why Loop Invariants Prevent Off-by-One Bugs",
              body: "When using inclusive bounds [low, high], the search space is non-empty while low <= high. Because mid is checked directly, narrowing to [mid + 1, high] or [low, mid - 1] guarantees strict shrinkage on every iteration.",
            },
            {
              heading: "2. Reference Implementation",
              body: "Inspect the invariant checks below, then switch to the Visualize tab to watch low, mid, and high converge on target 23.",
              code: `function binarySearch(nums, target) {\n  let low = 0;\n  let high = nums.length - 1;\n\n  while (low <= high) {\n    const mid = low + Math.floor((high - low) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`,
              language: "javascript",
            },
          ],
        },
        visualizationSpec: {
          type: "binary_search",
          title: "Sorted Array Pointer Convergence",
          subtitle: "Searching for target = 23 inside [3, 7, 11, 15, 19, 23, 31, 42, 56]",
          steps: [
            {
              label: "Initialize bounds",
              array: [3, 7, 11, 15, 19, 23, 31, 42, 56],
              low: 0,
              mid: 4,
              high: 8,
              target: 23,
              foundIndex: -1,
              note: "low = 0, high = 8 → mid = 4 (value 19). Since 19 < 23, discard indices 0..4.",
            },
            {
              label: "Shift low right",
              array: [3, 7, 11, 15, 19, 23, 31, 42, 56],
              low: 5,
              mid: 6,
              high: 8,
              target: 23,
              foundIndex: -1,
              note: "low = 5, high = 8 → mid = 6 (value 31). Since 31 > 23, discard indices 6..8.",
            },
            {
              label: "Converge & match",
              array: [3, 7, 11, 15, 19, 23, 31, 42, 56],
              low: 5,
              mid: 5,
              high: 5,
              target: 23,
              foundIndex: 5,
              note: "low = 5, high = 5 → mid = 5 (value 23). Target matched in 3 steps instead of 6 linear scans!",
            },
          ],
        },
        practice: {
          mcqs: [
            {
              _id: "mcq-bs-1",
              prompt:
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
            {
              _id: "mcq-bs-2",
              prompt:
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
          coding: {
            _id: "code-bs-1",
            title: "Implement binarySearch(nums, target)",
            prompt:
              "Return the 0-based index of target in sorted ascending array nums, or -1 if absent.",
            starterCode: `function solve(nums, target) {\n  let low = 0;\n  let high = nums.length - 1;\n  while (low <= high) {\n    const mid = low + Math.floor((high - low) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`,
            sampleTests: [
              { input: [[2, 5, 8, 12, 16, 23], 12], expected: 3 },
              { input: [[1, 3, 5, 7], 4], expected: -1 },
              { input: [[10], 10], expected: 0 },
            ],
          },
        },
      },
      "lesson-dsa-sliding-window": {
        _id: "lesson-dsa-sliding-window",
        trackId: "track-dsa-foundations",
        moduleKey: "M2 · Linear Scans",
        title: "Sliding Window Maximum Subarray Sum",
        order: 2,
        estimatedMinutes: 30,
        completionRule: "Read lesson + step through visualization + pass 1 practice item",
        content: {
          overview:
            "A sliding window reuses overlapping work between adjacent subarrays by adding the incoming element and subtracting the outgoing element in O(1) time.",
          keyTakeaways: [
            "Converts O(n * k) nested loops into a single O(n) pass.",
            "Fixed-size windows keep right - left + 1 === k; variable windows shrink when a constraint breaks.",
          ],
          sections: [
            {
              heading: "1. Incremental State Update",
              body: "Instead of summing k elements from scratch at every index, maintain windowSum += nums[right] - nums[right - k].",
              code: `function maxSubarraySum(nums, k) {\n  let windowSum = 0;\n  let best = -Infinity;\n  for (let i = 0; i < nums.length; i++) {\n    windowSum += nums[i];\n    if (i >= k - 1) {\n      best = Math.max(best, windowSum);\n      windowSum -= nums[i - (k - 1)];\n    }\n  }\n  return best;\n}`,
              language: "javascript",
            },
          ],
        },
        visualizationSpec: {
          type: "sliding_window",
          title: "Fixed Window (k = 3) Sum Tracker",
          subtitle: "Finding maximum sum of 3 contiguous elements in [2, 1, 5, 1, 3, 2]",
          steps: [
            {
              label: "First full window",
              array: [2, 1, 5, 1, 3, 2],
              left: 0,
              right: 2,
              windowSum: 8,
              bestSum: 8,
              note: "Window [2, 1, 5] reaches size k=3. Sum = 8, Best = 8.",
            },
            {
              label: "Slide +1 (remove 2, add 1)",
              array: [2, 1, 5, 1, 3, 2],
              left: 1,
              right: 3,
              windowSum: 7,
              bestSum: 8,
              note: "Window [1, 5, 1]: 8 - 2 + 1 = 7. Best remains 8.",
            },
            {
              label: "Slide +1 (remove 1, add 3)",
              array: [2, 1, 5, 1, 3, 2],
              left: 2,
              right: 4,
              windowSum: 9,
              bestSum: 9,
              note: "Window [5, 1, 3]: 7 - 1 + 3 = 9. New Best = 9!",
            },
            {
              label: "Slide +1 (remove 5, add 2)",
              array: [2, 1, 5, 1, 3, 2],
              left: 3,
              right: 5,
              windowSum: 6,
              bestSum: 9,
              note: "Window [1, 3, 2]: 9 - 5 + 2 = 6. Final maximum sum = 9.",
            },
          ],
        },
        practice: {
          mcqs: [
            {
              _id: "mcq-sw-1",
              prompt:
                "What is the time complexity of finding the max sum of any k-length subarray using a sliding window?",
              options: ["O(n * k)", "O(n log k)", "O(n)", "O(k^2)"],
              correctIndex: 2,
              explanation:
                "Each element enters and leaves the window at most once, giving O(n) total work.",
            },
          ],
          coding: {
            _id: "code-sw-1",
            title: "Max Sum Subarray of Size k",
            prompt:
              "Given array nums and integer k, return the maximum sum of any contiguous subarray of length k.",
            starterCode: `function solve(nums, k) {\n  let sum = 0;\n  let maxSum = -Infinity;\n  for (let i = 0; i < nums.length; i++) {\n    sum += nums[i];\n    if (i >= k - 1) {\n      maxSum = Math.max(maxSum, sum);\n      sum -= nums[i - k + 1];\n    }\n  }\n  return maxSum;\n}`,
            sampleTests: [
              { input: [[2, 1, 5, 1, 3, 2], 3], expected: 9 },
              { input: [[4, 2, 1, 7, 8, 1, 2, 8, 1, 0], 3], expected: 16 },
            ],
          },
        },
      },
      "lesson-dsa-bfs-graph": {
        _id: "lesson-dsa-bfs-graph",
        trackId: "track-dsa-foundations",
        moduleKey: "M3 · Graph Traversal",
        title: "Breadth-First Search (BFS) Shortest Path",
        order: 3,
        estimatedMinutes: 35,
        completionRule: "Read lesson + step through visualization + pass 1 practice item",
        content: {
          overview:
            "BFS explores a graph layer-by-layer using a FIFO queue, guaranteeing the shortest path (minimum edge count) in unweighted graphs.",
          keyTakeaways: [
            "Mark nodes visited WHEN ENQUEUEING (not when popping) to prevent duplicate queue entries.",
            "Time complexity: O(V + E) for adjacency lists.",
          ],
          sections: [
            {
              heading: "1. Queue Ordering & Visited Set",
              body: "Because every edge has unit weight, nodes at distance d are always processed before nodes at distance d + 1.",
              code: `function bfsOrder(adj, start) {\n  const visited = new Set([start]);\n  const queue = [start];\n  const order = [];\n  while (queue.length) {\n    const node = queue.shift();\n    order.push(node);\n    for (const next of adj[node] || []) {\n      if (!visited.has(next)) {\n        visited.add(next);\n        queue.push(next);\n      }\n    }\n  }\n  return order;\n}`,
              language: "javascript",
            },
          ],
        },
        visualizationSpec: {
          type: "bfs_graph",
          title: "BFS Layer-by-Layer Graph Expansion",
          subtitle: "Queue & Visited Set trace starting from node A",
          nodes: [
            { id: "A", x: 180, y: 40 },
            { id: "B", x: 95, y: 120 },
            { id: "C", x: 265, y: 120 },
            { id: "D", x: 55, y: 205 },
            { id: "E", x: 155, y: 205 },
            { id: "F", x: 285, y: 205 },
          ],
          edges: [
            ["A", "B"],
            ["A", "C"],
            ["B", "D"],
            ["B", "E"],
            ["C", "F"],
            ["E", "F"],
          ],
          steps: [
            {
              label: "Seed root A",
              active: "A",
              visited: ["A"],
              queue: ["A"],
              level: 0,
              note: "Start at A (level 0). Mark A visited and push to queue.",
            },
            {
              label: "Pop A, enqueue B & C",
              active: "A",
              visited: ["A", "B", "C"],
              queue: ["B", "C"],
              level: 1,
              note: "Pop A; discover neighbors B and C at distance 1.",
            },
            {
              label: "Pop B, enqueue D & E",
              active: "B",
              visited: ["A", "B", "C", "D", "E"],
              queue: ["C", "D", "E"],
              level: 1,
              note: "Pop B; discover D and E at distance 2.",
            },
            {
              label: "Pop C, enqueue F",
              active: "C",
              visited: ["A", "B", "C", "D", "E", "F"],
              queue: ["D", "E", "F"],
              level: 2,
              note: "Pop C; discover F. All 6 nodes visited in shortest-path order!",
            },
          ],
        },
        practice: {
          mcqs: [
            {
              _id: "mcq-bfs-1",
              prompt: "Which data structure drives Breadth-First Search?",
              options: ["LIFO Stack", "FIFO Queue", "Min-Heap", "Disjoint Set"],
              correctIndex: 1,
              explanation: "A FIFO queue visits all depth-d vertices before depth-(d+1) vertices.",
            },
          ],
          coding: {
            _id: "code-bfs-1",
            title: "Count Reachable Nodes with BFS",
            prompt:
              "Given adjacency object adj and start node key, return the number of reachable nodes.",
            starterCode: `function solve(adj, start) {\n  const visited = new Set([start]);\n  const q = [start];\n  while (q.length) {\n    const cur = q.shift();\n    for (const nxt of adj[cur] || []) {\n      if (!visited.has(nxt)) {\n        visited.add(nxt);\n        q.push(nxt);\n      }\n    }\n  }\n  return visited.size;\n}`,
            sampleTests: [
              { input: [{ A: ["B", "C"], B: ["D"], C: [], D: [] }, "A"], expected: 4 },
              { input: [{ A: ["B"], B: [], X: ["Y"] }, "A"], expected: 2 },
            ],
          },
        },
      },
      "lesson-react-fiber": {
        _id: "lesson-react-fiber",
        trackId: "track-react-frontend",
        moduleKey: "M1 · Rendering Engine",
        title: "React Fiber & Reconciliation Pipeline",
        order: 1,
        estimatedMinutes: 25,
        completionRule: "Read lesson + step through visualization + pass 1 practice item",
        content: {
          overview:
            "React splits rendering into an interruptible Render Phase (diffing virtual Fiber nodes) and an atomic Commit Phase (applying DOM mutations).",
          keyTakeaways: [
            "Keys preserve Fiber identity across list re-orders.",
            "Render functions must stay pure so React can safely pause, replay, or discard work.",
          ],
          sections: [
            {
              heading: "1. Render Phase vs Commit Phase",
              body: "During Render, React computes the next Fiber tree without touching the DOM. Once complete, Commit runs synchronously so users never see half-updated UI.",
              code: `function UserBadge({ items }) {\n  return (\n    <ul>\n      {items.map((item) => (\n        <li key={item.id}>{item.name}</li>\n      ))}\n    </ul>\n  );\n}`,
              language: "javascript",
            },
          ],
        },
        visualizationSpec: {
          type: "event_loop",
          title: "React Render & Commit Lifecycle",
          subtitle: "Tracking state update -> Fiber diff -> DOM commit -> Effect flush",
          steps: [
            {
              label: "Trigger setState",
              callStack: ["onClickHandler()", "setCount(c => c + 1)"],
              microtasks: ["Schedule React Update Lane"],
              commitQueue: [],
              note: "Event handler queues a state transition on the component Fiber.",
            },
            {
              label: "Render Phase (Pure Diff)",
              callStack: ["beginWork(AppFiber)", "reconcileChildren()"],
              microtasks: ["Mark EffectFlags: Update"],
              commitQueue: ["Pending DOM Patch: text='1'"],
              note: "React builds the work-in-progress Fiber tree cleanly without mutating DOM.",
            },
            {
              label: "Commit Phase & Passive Effects",
              callStack: ["commitMutationEffects()"],
              microtasks: [],
              commitQueue: ["DOM Updated", "useEffect() Scheduled"],
              note: "DOM updates atomically, then browser paints and passive effects run.",
            },
          ],
        },
        practice: {
          mcqs: [
            {
              _id: "mcq-rf-1",
              prompt: "Why should array indices generally NOT be used as React keys for dynamic lists?",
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
          coding: {
            _id: "code-rf-1",
            title: "Diff Keys for Reconciliation",
            prompt:
              "Given prevKeys and nextKeys arrays, return the count of keys retained from prevKeys.",
            starterCode: `function solve(prevKeys, nextKeys) {\n  const prevSet = new Set(prevKeys);\n  return nextKeys.filter((k) => prevSet.has(k)).length;\n}`,
            sampleTests: [
              { input: [["a", "b", "c"], ["b", "c", "d"]], expected: 2 },
              { input: [["x"], ["y", "z"]], expected: 0 },
            ],
          },
        },
      },
      "lesson-react-event-loop": {
        _id: "lesson-react-event-loop",
        trackId: "track-react-frontend",
        moduleKey: "M2 · Async State",
        title: "Event Loop, Microtasks & State Batching",
        order: 2,
        estimatedMinutes: 25,
        completionRule: "Read lesson + step through visualization + pass 1 practice item",
        content: {
          overview:
            "React 18+ automatically batches multiple setState calls inside promises, timeouts, and native handlers to avoid redundant renders.",
          keyTakeaways: [
            "Microtasks (Promise.then) drain completely before the next macrotask or paint frame.",
            "Use functional updates setCount(c => c + 1) when chaining state transitions.",
          ],
          sections: [
            {
              heading: "1. Microtask Drain Order",
              body: "Synchronous Call Stack frames finish first, then all queued microtasks execute before the browser renders or picks the next timer task.",
              code: `Promise.resolve().then(() => {\n  setLoading(false);\n  setItems(nextItems); // Batched into 1 render in React 19\n});`,
              language: "javascript",
            },
          ],
        },
        visualizationSpec: {
          type: "event_loop",
          title: "Browser Event Loop & Microtask Queue",
          subtitle: "Observing Call Stack -> Microtasks -> Render/Macrotask execution",
          steps: [
            {
              label: "Synchronous Stack",
              callStack: ["fetchTracks()", "console.log('start')"],
              microtasks: ["Promise.then(updateUI)"],
              commitQueue: ["setTimeout(cb, 0)"],
              note: "Synchronous code runs to completion before microtasks start.",
            },
            {
              label: "Drain Microtasks",
              callStack: ["updateUI()"],
              microtasks: [],
              commitQueue: ["setTimeout(cb, 0)", "Batched React Render"],
              note: "Microtask queue drains completely before timers or painting.",
            },
            {
              label: "Render & Macrotask",
              callStack: ["cb()"],
              microtasks: [],
              commitQueue: ["Frame Painted"],
              note: "Browser commits paint frame, then picks next macrotask.",
            },
          ],
        },
        practice: {
          mcqs: [
            {
              _id: "mcq-rel-1",
              prompt: "Which queue runs immediately after the Call Stack empties?",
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
        },
      },
      "lesson-react-memoization": {
        _id: "lesson-react-memoization",
        trackId: "track-react-frontend",
        moduleKey: "M3 · Performance",
        title: "Memoization & Derived State Discipline",
        order: 3,
        estimatedMinutes: 20,
        completionRule: "Read lesson + step through visualization + pass 1 practice item",
        content: {
          overview:
            "Avoid duplicating derived state in useEffect; compute derived data directly during render or memoize expensive transforms with useMemo.",
          keyTakeaways: [
            "Derived values computed inline avoid extra render cascades.",
            "Stabilize callback identities with useCallback only when passing to memoized children or effect dependencies.",
          ],
          sections: [
            {
              heading: "1. Pure Derived Values",
              body: "Filtering a list of tracks by search query belongs directly in render (or useMemo), not inside useState + useEffect.",
              code: `const visibleTracks = useMemo(\n  () => tracks.filter((t) => t.title.toLowerCase().includes(query)),\n  [tracks, query]\n);`,
              language: "javascript",
            },
          ],
        },
        visualizationSpec: {
          type: "sliding_window",
          title: "Cache Hit vs Recalculation Steps",
          subtitle: "Visualizing reference equality checks across renders",
          steps: [
            {
              label: "Render #1 (Cold Cache)",
              array: [10, 20, 30, 40],
              left: 0,
              right: 3,
              windowSum: 100,
              bestSum: 100,
              note: "Dependencies changed → recompute derived result across items [10,20,30,40].",
            },
            {
              label: "Render #2 (Cache Hit)",
              array: [10, 20, 30, 40],
              left: 0,
              right: 0,
              windowSum: 100,
              bestSum: 100,
              note: "Dependencies unchanged → O(1) cache hit without rescanning!",
            },
          ],
        },
        practice: {
          mcqs: [
            {
              _id: "mcq-rm-1",
              prompt: "When does useMemo recompute its value?",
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
      },
      "lesson-node-event-loop": {
        _id: "lesson-node-event-loop",
        trackId: "track-nodejs-backend",
        moduleKey: "M1 · Runtime",
        title: "Node.js Event Loop & Non-Blocking I/O",
        order: 1,
        estimatedMinutes: 30,
        completionRule: "Read lesson + step through visualization + pass 1 practice item",
        content: {
          overview:
            "Express handles thousands of concurrent sockets because database/network I/O offloads to libuv while JS runs fast single-threaded handlers.",
          keyTakeaways: [
            "Never execute synchronous CPU loops or untrusted learner code inside the Express request thread.",
            "Offload heavy grading/compilation to isolated workers or Judge0.",
          ],
          sections: [
            {
              heading: "1. Runner Boundary Rule",
              body: "Always isolate code execution outside the API process with memory/time limits and restricted networking.",
              code: `// Delegate untrusted code to isolated runner\nconst job = await judgeAdapter.enqueue({\n  languageId,\n  sourceCode,\n  timeLimitSec: 2,\n});`,
              language: "javascript",
            },
          ],
        },
        visualizationSpec: {
          type: "event_loop",
          title: "Node.js I/O & Worker Boundary",
          subtitle: "Express handler delegates grading job while remaining responsive",
          steps: [
            {
              label: "HTTP Request Arrives",
              callStack: ["POST /certify/attempts/:id/submit"],
              microtasks: ["Validate JWT & Ownership"],
              commitQueue: ["Enqueue Grading Job"],
              note: "API thread validates ownership and returns attempt state without blocking.",
            },
            {
              label: "Isolated Worker Execution",
              callStack: ["Free to handle other users"],
              microtasks: ["Poll Redis/DB status"],
              commitQueue: ["Sandbox Runner Grades Tests"],
              note: "Untrusted code runs in isolated container while Express remains non-blocking.",
            },
          ],
        },
        practice: {
          mcqs: [
            {
              _id: "mcq-ne-1",
              prompt: "Why must learner code never be evaluated with eval() inside Express?",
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
        },
      },
      "lesson-node-rate-limit": {
        _id: "lesson-node-rate-limit",
        trackId: "track-nodejs-backend",
        moduleKey: "M2 · Resilience",
        title: "Redis Rate Limiting & Idempotent Actions",
        order: 2,
        estimatedMinutes: 25,
        completionRule: "Read lesson + step through visualization + pass 1 practice item",
        content: {
          overview:
            "Rate limiters protect auth and grading endpoints, while idempotency keys ensure retries never create duplicate certificates or double charges.",
          keyTakeaways: [
            "Unique (userId, trackId) index guarantees one credential per passed track.",
            "Always keep insurance fallbacks if Redis temporarily disconnects.",
          ],
          sections: [
            {
              heading: "1. Token Bucket Intuition",
              body: "Tokens refill steadily up to burst capacity; each request consumes 1 token or receives HTTP 429.",
              code: `// Unique index prevents duplicate certificate issuance\ncertifyCertificateSchema.index({ userId: 1, trackId: 1 }, { unique: true });`,
              language: "javascript",
            },
          ],
        },
        visualizationSpec: {
          type: "sliding_window",
          title: "Token Bucket Burst & Throttle",
          subtitle: "Monitoring allowed requests vs 429 throttles",
          steps: [
            {
              label: "Burst Requests Allowed",
              array: [1, 1, 1, 1, 0],
              left: 0,
              right: 3,
              windowSum: 4,
              bestSum: 5,
              note: "4 requests consume 4 tokens from capacity 5 → 200 OK.",
            },
            {
              label: "Capacity Exhausted → 429",
              array: [1, 1, 1, 1, 1],
              left: 0,
              right: 4,
              windowSum: 5,
              bestSum: 5,
              note: "Bucket empty; subsequent burst hits 429 Too Many Requests until refill.",
            },
          ],
        },
        practice: {
          mcqs: [
            {
              _id: "mcq-nr-1",
              prompt: "What does idempotent certificate issuance guarantee?",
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
        },
      },
      "lesson-sd-cache": {
        _id: "lesson-sd-cache",
        trackId: "track-system-design-draft",
        moduleKey: "M1 · Caching",
        title: "Cache-Aside & TTL Strategies",
        order: 1,
        estimatedMinutes: 30,
        completionRule: "Read lesson",
        content: {
          overview: "Draft lesson exploring read-through, write-through, and cache invalidation.",
          keyTakeaways: ["Always bound TTLs and guard against cache stampedes."],
          sections: [],
        },
        visualizationSpec: {
          type: "event_loop",
          title: "Cache-Aside Flow",
          subtitle: "Check Redis -> Miss -> Query MongoDB -> Populate Cache",
          steps: [
            {
              label: "Cache Miss",
              callStack: ["GET /certify/tracks"],
              microtasks: ["Redis MISS"],
              commitQueue: ["Query MongoDB & Set TTL"],
              note: "Fallback to MongoDB and warm cache.",
            },
          ],
        },
        practice: { mcqs: [] },
      },
    },
    enrollments: {
      "track-dsa-foundations": {
        _id: "enroll-dsa-1",
        trackId: "track-dsa-foundations",
        status: "active",
        enrolledAt: "2026-12-20T09:00:00.000Z",
        completedAt: null,
      },
    },
    progress: {
      "lesson-dsa-binary-search": {
        lessonId: "lesson-dsa-binary-search",
        readAt: "2026-12-20T09:15:00.000Z",
        visualizedAt: "2026-12-20T09:18:00.000Z",
        practicePassedRefs: ["mcq-bs-1"],
        completedAt: "2026-12-20T09:20:00.000Z",
        lastVisitedAt: "2026-12-20T09:20:00.000Z",
      },
    },
    practiceHistory: [
      {
        id: "prac-1",
        lessonId: "lesson-dsa-binary-search",
        lessonTitle: "Binary Search & Boundary Invariants",
        kind: "mcq",
        itemId: "mcq-bs-1",
        passed: true,
        at: "2026-12-20T09:20:00.000Z",
      },
    ],
    assessments: {
      "assess-dsa-foundations": {
        _id: "assess-dsa-foundations",
        trackId: "track-dsa-foundations",
        version: 1,
        title: "Algorithms & Data Structures Certification Exam",
        durationMinutes: 25,
        passPercentage: 70,
        retakePolicy: {
          maxAttempts: 3,
          cooldownHours: 0,
          requireAllLessonsCompleted: false,
        },
        status: "published",
        questions: [
          {
            _id: "q-dsa-1",
            kind: "mcq",
            prompt:
              "Which invariant ensures Binary Search on [low, high] terminates without an infinite loop?",
            options: [
              "Setting low = mid on every step",
              "Strictly shrinking the interval to [mid + 1, high] or [low, mid - 1]",
              "Skipping the equality check",
              "Using unsorted input",
            ],
            correctIndex: 1,
            points: 25,
          },
          {
            _id: "q-dsa-2",
            kind: "mcq",
            prompt:
              "What is the space complexity of BFS traversal on a graph with V vertices and E edges?",
            options: ["O(1)", "O(log V)", "O(V)", "O(V * E)"],
            correctIndex: 2,
            points: 25,
          },
          {
            _id: "q-dsa-3",
            kind: "mcq",
            prompt:
              "Why does BFS mark a vertex as visited when pushing it into the queue instead of when popping it?",
            options: [
              "To convert BFS into DFS",
              "To prevent the same vertex from being enqueued multiple times",
              "To avoid needing an adjacency list",
              "To support negative edge weights",
            ],
            correctIndex: 1,
            points: 25,
          },
          {
            _id: "q-dsa-4",
            kind: "code",
            prompt:
              "Implement solve(nums, target) returning the index of target in sorted nums or -1.",
            starterCode: `function solve(nums, target) {\n  let low = 0, high = nums.length - 1;\n  while (low <= high) {\n    const mid = low + Math.floor((high - low) / 2);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}`,
            sampleTests: [
              { input: [[1, 4, 7, 10, 15], 10], expected: 3 },
              { input: [[1, 4, 7], 9], expected: -1 },
            ],
            points: 25,
          },
        ],
      },
      "assess-react-frontend": {
        _id: "assess-react-frontend",
        trackId: "track-react-frontend",
        version: 1,
        title: "Frontend Developer (React) Certification Exam",
        durationMinutes: 20,
        passPercentage: 70,
        retakePolicy: {
          maxAttempts: 3,
          cooldownHours: 0,
          requireAllLessonsCompleted: false,
        },
        status: "published",
        questions: [
          {
            _id: "q-react-1",
            kind: "mcq",
            prompt:
              "During which React phase are DOM mutations actually flushed to the browser?",
            options: [
              "Render phase",
              "Commit phase",
              "Pre-parsing phase",
              "Hydration fallback only",
            ],
            correctIndex: 1,
            points: 35,
          },
          {
            _id: "q-react-2",
            kind: "mcq",
            prompt:
              "When does React automatically batch multiple setState calls inside Promise.then()?",
            options: [
              "Never in async callbacks",
              "Always in React 18/19 unless explicitly opted out",
              "Only inside class components",
              "Only in strict mode",
            ],
            correctIndex: 1,
            points: 35,
          },
          {
            _id: "q-react-3",
            kind: "mcq",
            prompt:
              "Which approach is recommended instead of syncing derived array filters via useEffect?",
            options: [
              "Compute during render (or useMemo if expensive)",
              "Store duplicates in localStorage",
              "Use setInterval to poll state",
              "Mutate props directly",
            ],
            correctIndex: 0,
            points: 30,
          },
        ],
      },
      "assess-nodejs-backend": {
        _id: "assess-nodejs-backend",
        trackId: "track-nodejs-backend",
        version: 1,
        title: "Node.js & Distributed APIs Certification Exam",
        durationMinutes: 20,
        passPercentage: 70,
        retakePolicy: {
          maxAttempts: 3,
          cooldownHours: 0,
          requireAllLessonsCompleted: false,
        },
        status: "published",
        questions: [
          {
            _id: "q-node-1",
            kind: "mcq",
            prompt:
              "How should learner code submissions be executed in a Node.js backend?",
            options: [
              "Inside Express route using eval()",
              "Delegated to an isolated runner with CPU/memory/network limits",
              "Inside React browser context only",
              "Stored in cookies",
            ],
            correctIndex: 1,
            points: 50,
          },
          {
            _id: "q-node-2",
            kind: "mcq",
            prompt:
              "Which constraint guarantees at most one issued certificate per user per track?",
            options: [
              "Client-side button disable",
              "Unique compound index on (userId, trackId)",
              "CSS pointer-events: none",
              "Browser sessionStorage",
            ],
            correctIndex: 1,
            points: 50,
          },
        ],
      },
      "assess-cpp-programming": CPP_ASSESSMENT,
      "assess-system-design": {
        _id: "assess-system-design",
        trackId: "track-system-design-draft",
        version: 2,
        title: "System Design & Caching Architecture Exam",
        durationMinutes: 30,
        passPercentage: 75,
        retakePolicy: {
          maxAttempts: 2,
          cooldownHours: 24,
          requireAllLessonsCompleted: true,
        },
        status: "draft",
        questions: [
          {
            _id: "q-sd-1",
            kind: "mcq",
            prompt: "What prevents thundering herd cache stampedes?",
            options: [
              "Singleflight / request coalescing + jittered TTL",
              "Disabling HTTP caching",
              "Removing indexes",
              "Returning 500 on cache miss",
            ],
            correctIndex: 0,
            points: 100,
          },
        ],
      },
    },
    attempts: [],
    mixedProgress: {},
    learnerProfile: {
      displayName: "",
      headline: "Full-Stack & Systems Learner",
      goalRole: "Software Engineer",
      weeklyTargetModules: 4,
      bio: "Mastering core computer science, programming languages, and verifiable engineering skills on 7CodeArena.",
    },
    certificates: [
      {
        certificateId: "7CA-CERT-9F4A2C8B1E",
        userId: "demo-learner",
        trackId: "track-react-frontend",
        attemptId: "att-sample-passed",
        displayNameSnapshot: "7CodeArena Learner",
        titleSnapshot: "Frontend Developer (React)",
        trackVersion: 1,
        score: 92,
        issuedAt: sampleIssuedAt,
        status: "issued",
        revokedAt: null,
        reason: null,
      },
      {
        certificateId: "7CA-CERT-REV0K3D99",
        userId: "demo-learner",
        trackId: "track-nodejs-backend",
        attemptId: "att-sample-revoked",
        displayNameSnapshot: "Sample Candidate",
        titleSnapshot: "Node.js & Distributed APIs",
        trackVersion: 1,
        score: 78,
        issuedAt: "2026-11-28T08:00:00.000Z",
        status: "revoked",
        revokedAt: sampleRevokedAt,
        reason: "Superseded by updated v2 assessment policy audit",
      },
    ],
  };
}

function readStore() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      let mutated = !localStorage.getItem(STORAGE_KEY);

      if (!parsed.mixedProgress) {
        parsed.mixedProgress = {};
        mutated = true;
      }
      if (!parsed.learnerProfile) {
        parsed.learnerProfile = {
          displayName: "",
          headline: "Full-Stack & Systems Learner",
          goalRole: "Software Engineer",
          weeklyTargetModules: 4,
          bio: "Mastering core computer science, programming languages, and verifiable engineering skills on 7CodeArena.",
        };
        mutated = true;
      }
      if (!parsed.tracks?.some((t) => t._id === CPP_TRACK._id)) {
        parsed.tracks = [
          { ...CPP_TRACK, updatedAt: new Date().toISOString() },
          ...(parsed.tracks || []),
        ];
        mutated = true;
      }
      if (!parsed.assessments?.[CPP_ASSESSMENT._id]) {
        parsed.assessments = {
          ...(parsed.assessments || {}),
          [CPP_ASSESSMENT._id]: CPP_ASSESSMENT,
        };
        mutated = true;
      }

      if (!parsed.unifiedMixedV4) {
        parsed.tracks = (parsed.tracks || []).map((t) => {
          const presetModules = STANDARD_MODULES_BY_TRACK_ID[t._id];
          if (presetModules && (!t.modules || t.modules.length === 0)) {
            return {
              ...t,
              learningMode: "mixed",
              language: t.language || "javascript",
              modules: presetModules,
              lessonOrder: presetModules.map((m) => m.id),
            };
          }
          return ensureTrackHasMixedModules(t, parsed.lessons || {});
        });
        parsed.unifiedMixedV4 = true;
        mutated = true;
      }

      if (mutated) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      return parsed;
    }
  } catch {
    // ignore malformed local cache and reseed
  }
  const initial = buildInitialStore();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function writeStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function resetCertifyDemoStore() {
  const initial = buildInitialStore();
  writeStore(initial);
  return initial;
}

function isFallbackEligibleError(err) {
  if (!err) return true;
  if (!err.response) return true;
  const status = err.response.status;
  return status === 404 || status === 501 || status === 502 || status === 503;
}

async function withFallback(apiFn, fallbackFn) {
  try {
    const result = await apiFn();
    setCertifyApiMode("live");
    return result;
  } catch (err) {
    if (isFallbackEligibleError(err)) {
      setCertifyApiMode("preview");
      return fallbackFn();
    }
    throw err;
  }
}

function sanitizePracticeForClient(lesson) {
  const practice = lesson.practice || { mcqs: [], coding: null };
  return {
    mcqs: (practice.mcqs || []).map((q) => ({
      _id: q._id,
      prompt: q.prompt,
      options: q.options,
    })),
    coding: practice.coding || null,
  };
}

function evaluateCodeLocally(sourceCode, sampleTests = []) {
  try {
    const fn = new Function(
      `${sourceCode}; return typeof solve === "function" ? solve : null;`
    )();
    if (typeof fn !== "function") {
      return {
        passed: false,
        results: [],
        error: "Please define a function named solve(...args).",
      };
    }
    const results = sampleTests.map((t, index) => {
      try {
        const args = Array.isArray(t.input) ? t.input : [t.input];
        const actual = fn(...args);
        const passed = JSON.stringify(actual) === JSON.stringify(t.expected);
        return {
          index: index + 1,
          input: JSON.stringify(t.input),
          expected: JSON.stringify(t.expected),
          actual: JSON.stringify(actual),
          passed,
        };
      } catch (runtimeErr) {
        return {
          index: index + 1,
          input: JSON.stringify(t.input),
          expected: JSON.stringify(t.expected),
          actual: runtimeErr.message,
          passed: false,
        };
      }
    });
    return {
      passed: results.length > 0 && results.every((r) => r.passed),
      results,
      error: null,
    };
  } catch (syntaxErr) {
    return {
      passed: false,
      results: [],
      error: syntaxErr.message,
    };
  }
}

function computeLessonCompleted(progressItem) {
  return Boolean(
    progressItem?.readAt &&
      progressItem?.visualizedAt &&
      (progressItem?.practicePassedRefs?.length || 0) > 0
  );
}

// =========================================================
// PUBLIC - CATALOG & VERIFICATION
// =========================================================

export async function fetchCertifyTracks() {
  return withFallback(
    async () => {
      const res = await axiosClient.get("/certify/tracks");
      return res.data?.tracks || res.data;
    },
    () => {
      const store = readStore();
      return store.tracks
        .filter((t) => t.status === "published")
        .map((track) => {
          const enrollment = store.enrollments[track._id] || null;
          const isMixed =
            track.learningMode === "mixed" || (track.modules?.length || 0) > 0;

          let lessonCount = (track.lessonOrder || []).length;
          let completedCount = (track.lessonOrder || []).filter(
            (lid) => store.progress[lid]?.completedAt
          ).length;

          if (isMixed) {
            const trackProg = store.mixedProgress?.[track._id] || {};
            const stats = computeTrackStats(track, trackProg);
            lessonCount = stats.totalModules;
            completedCount = stats.completedModules;
          }

          return {
            ...track,
            lessonCount,
            enrolled: Boolean(enrollment),
            completedLessons: completedCount,
            assessment: store.assessments[track.assessmentId]
              ? {
                  _id: store.assessments[track.assessmentId]._id,
                  durationMinutes:
                    store.assessments[track.assessmentId].durationMinutes,
                  passPercentage:
                    store.assessments[track.assessmentId].passPercentage,
                }
              : null,
          };
        });
    }
  );
}

export async function fetchCertifyTrackById(trackId) {
  return withFallback(
    async () => {
      const res = await axiosClient.get(`/certify/tracks/${trackId}`);
      return res.data?.track || res.data;
    },
    () => {
      const store = readStore();
      const track = store.tracks.find((t) => t._id === trackId || t.slug === trackId);
      if (!track) throw new Error("Track not found");
      return {
        ...track,
        lessons: (track.lessonOrder || [])
          .map((id) => store.lessons[id])
          .filter(Boolean),
        enrollment: store.enrollments[track._id] || null,
        assessment: store.assessments[track.assessmentId] || null,
      };
    }
  );
}

export async function verifyPublicCertificate(certificateId) {
  const normalized = (certificateId || "").trim();
  return withFallback(
    async () => {
      const res = await axiosClient.get(
        `/certify/verify/${encodeURIComponent(normalized)}`
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const cert = store.certificates.find(
        (c) => c.certificateId.toLowerCase() === normalized.toLowerCase()
      );
      if (!cert) {
        return {
          found: false,
          status: "not_found",
          certificateId: normalized,
        };
      }
      return {
        found: true,
        certificateId: cert.certificateId,
        displayNameSnapshot: cert.displayNameSnapshot,
        titleSnapshot: cert.titleSnapshot,
        trackVersion: cert.trackVersion || 1,
        issuedAt: cert.issuedAt,
        status: cert.status,
        revokedAt: cert.revokedAt,
        reason: cert.reason,
        issuer: "7CodeArena",
      };
    }
  );
}

// =========================================================
// STUDENT - LEARNING ENGINE
// =========================================================

export async function enrollInTrack(trackId) {
  return withFallback(
    async () => {
      const res = await axiosClient.post(`/certify/learning/tracks/${trackId}/enroll`);
      return res.data;
    },
    () => {
      const store = readStore();
      const track = store.tracks.find((t) => t._id === trackId || t.slug === trackId);
      const resolvedId = track?._id || trackId;
      if (!store.enrollments[resolvedId]) {
        store.enrollments[resolvedId] = {
          _id: `enroll-${Date.now()}`,
          trackId: resolvedId,
          status: "active",
          enrolledAt: new Date().toISOString(),
          completedAt: null,
        };
        writeStore(store);
      }
      return { enrollment: store.enrollments[resolvedId] };
    }
  );
}

export async function fetchTrackLessons(trackId) {
  return withFallback(
    async () => {
      const res = await axiosClient.get(`/certify/learning/tracks/${trackId}/lessons`);
      const data = res.data;
      if (data?.track) {
        const lessonMap = Object.fromEntries(
          (data.lessons || []).map((l) => [l._id, l])
        );
        data.track = ensureTrackHasMixedModules(data.track, lessonMap);
      }
      return data;
    },
    () => {
      const store = readStore();
      const rawTrack = store.tracks.find((t) => t._id === trackId || t.slug === trackId);
      if (!rawTrack) throw new Error("Track not found");
      const track = ensureTrackHasMixedModules(rawTrack, store.lessons);
      if (!store.enrollments[track._id]) {
        store.enrollments[track._id] = {
          _id: `enroll-${Date.now()}`,
          trackId: track._id,
          status: "active",
          enrolledAt: new Date().toISOString(),
          completedAt: null,
        };
        writeStore(store);
      }
      const lessons = (track.lessonOrder || [])
        .map((id) => store.lessons[id])
        .filter(Boolean)
        .map((lesson) => ({
          ...lesson,
          practice: sanitizePracticeForClient(lesson),
          progress: store.progress[lesson._id] || {
            lessonId: lesson._id,
            readAt: null,
            visualizedAt: null,
            practicePassedRefs: [],
            completedAt: null,
            lastVisitedAt: null,
          },
        }));

      return {
        track,
        enrollment: store.enrollments[track._id],
        lessons,
        mixedProgress: store.mixedProgress?.[track._id] || {},
        assessment: store.assessments[track.assessmentId] || null,
      };
    }
  );
}

export async function fetchLessonDetail(lessonId) {
  return withFallback(
    async () => {
      const res = await axiosClient.get(`/certify/learning/lessons/${lessonId}`);
      return res.data;
    },
    () => {
      const store = readStore();
      const lesson = store.lessons[lessonId];
      if (!lesson) throw new Error("Lesson not found");
      return {
        ...lesson,
        practice: sanitizePracticeForClient(lesson),
        progress: store.progress[lessonId] || {
          lessonId,
          readAt: null,
          visualizedAt: null,
          practicePassedRefs: [],
          completedAt: null,
          lastVisitedAt: null,
        },
      };
    }
  );
}

export async function updateLessonProgress(lessonId, payload) {
  return withFallback(
    async () => {
      const res = await axiosClient.put(
        `/certify/learning/lessons/${lessonId}/progress`,
        payload
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const existing = store.progress[lessonId] || {
        lessonId,
        readAt: null,
        visualizedAt: null,
        practicePassedRefs: [],
        completedAt: null,
        lastVisitedAt: null,
      };
      const now = new Date().toISOString();
      const next = {
        ...existing,
        readAt: payload.read ? existing.readAt || now : existing.readAt,
        visualizedAt: payload.visualized
          ? existing.visualizedAt || now
          : existing.visualizedAt,
        lastVisitedAt: now,
      };
      if (computeLessonCompleted(next) && !next.completedAt) {
        next.completedAt = now;
      }
      store.progress[lessonId] = next;
      writeStore(store);
      return { progress: next };
    }
  );
}

export async function fetchLessonPractice(lessonId) {
  return withFallback(
    async () => {
      const res = await axiosClient.get(`/certify/learning/lessons/${lessonId}/practice`);
      return res.data;
    },
    () => {
      const store = readStore();
      const lesson = store.lessons[lessonId];
      if (!lesson) throw new Error("Lesson not found");
      return sanitizePracticeForClient(lesson);
    }
  );
}

export async function submitLessonMcq(lessonId, { questionId, selectedIndex }) {
  return withFallback(
    async () => {
      const res = await axiosClient.post(`/certify/learning/lessons/${lessonId}/mcq`, {
        questionId,
        selectedIndex,
      });
      return res.data;
    },
    () => {
      const store = readStore();
      const lesson = store.lessons[lessonId];
      if (!lesson) throw new Error("Lesson not found");
      const question = (lesson.practice?.mcqs || []).find((q) => q._id === questionId);
      if (!question) throw new Error("Question not found in lesson scope");
      const isCorrect = question.correctIndex === selectedIndex;
      const now = new Date().toISOString();

      const prevProgress = store.progress[lessonId] || {
        lessonId,
        readAt: null,
        visualizedAt: null,
        practicePassedRefs: [],
        completedAt: null,
        lastVisitedAt: now,
      };

      const refs = new Set(prevProgress.practicePassedRefs || []);
      if (isCorrect) refs.add(questionId);

      const nextProgress = {
        ...prevProgress,
        practicePassedRefs: Array.from(refs),
        lastVisitedAt: now,
      };
      if (computeLessonCompleted(nextProgress) && !nextProgress.completedAt) {
        nextProgress.completedAt = now;
      }
      store.progress[lessonId] = nextProgress;
      store.practiceHistory.unshift({
        id: `prac-${Date.now()}`,
        lessonId,
        lessonTitle: lesson.title,
        kind: "mcq",
        itemId: questionId,
        passed: isCorrect,
        at: now,
      });
      writeStore(store);

      return {
        isCorrect,
        explanation: question.explanation,
        progress: nextProgress,
      };
    }
  );
}

export async function submitLessonCode(lessonId, { problemId, code, language = "javascript" }) {
  return withFallback(
    async () => {
      const res = await axiosClient.post(`/certify/learning/lessons/${lessonId}/code`, {
        problemId,
        code,
        language,
      });
      return res.data;
    },
    () => {
      const store = readStore();
      const lesson = store.lessons[lessonId];
      const coding = lesson?.practice?.coding;
      if (!coding || coding._id !== problemId) {
        throw new Error("Coding exercise not found in lesson scope");
      }
      const evaluation = evaluateCodeLocally(code, coding.sampleTests);
      const now = new Date().toISOString();
      const prevProgress = store.progress[lessonId] || {
        lessonId,
        readAt: null,
        visualizedAt: null,
        practicePassedRefs: [],
        completedAt: null,
        lastVisitedAt: now,
      };
      const refs = new Set(prevProgress.practicePassedRefs || []);
      if (evaluation.passed) refs.add(problemId);

      const nextProgress = {
        ...prevProgress,
        practicePassedRefs: Array.from(refs),
        lastVisitedAt: now,
      };
      if (computeLessonCompleted(nextProgress) && !nextProgress.completedAt) {
        nextProgress.completedAt = now;
      }
      store.progress[lessonId] = nextProgress;
      store.practiceHistory.unshift({
        id: `prac-${Date.now()}`,
        lessonId,
        lessonTitle: lesson.title,
        kind: "code",
        itemId: problemId,
        passed: evaluation.passed,
        at: now,
      });
      writeStore(store);

      return {
        submissionId: `sub-${Date.now()}`,
        status: evaluation.passed ? "accepted" : "wrong_answer",
        ...evaluation,
        progress: nextProgress,
      };
    }
  );
}

export async function fetchLearningSubmission(submissionId) {
  return withFallback(
    async () => {
      const res = await axiosClient.get(
        `/certify/learning/submissions/${submissionId}`
      );
      return res.data;
    },
    () => ({ submissionId, status: "accepted" })
  );
}

// =========================================================
// STUDENT - ASSESSMENT ENGINE
// =========================================================

export async function fetchAssessmentMeta(assessmentId) {
  return withFallback(
    async () => {
      const res = await axiosClient.get(`/certify/assessments/${assessmentId}`);
      return res.data;
    },
    () => {
      const store = readStore();
      const assessment = store.assessments[assessmentId];
      if (!assessment) throw new Error("Assessment not found");
      const track = store.tracks.find((t) => t._id === assessment.trackId);
      const trackAttempts = store.attempts.filter(
        (a) => a.assessmentId === assessmentId
      );
      const activeAttempt = trackAttempts.find((a) => a.status === "in_progress") || null;
      const completedLessons = (track?.lessonOrder || []).filter(
        (lid) => store.progress[lid]?.completedAt
      ).length;
      const totalLessons = (track?.lessonOrder || []).length;
      const maxAttempts = assessment.retakePolicy?.maxAttempts ?? 3;
      const passedAlready = trackAttempts.some((a) => a.status === "passed");
      const attemptsUsed = trackAttempts.length;
      const eligible =
        Boolean(activeAttempt) ||
        (!passedAlready &&
          attemptsUsed < maxAttempts &&
          (!assessment.retakePolicy?.requireAllLessonsCompleted ||
            completedLessons >= totalLessons));

      return {
        assessment: {
          _id: assessment._id,
          trackId: assessment.trackId,
          title: assessment.title,
          version: assessment.version,
          durationMinutes: assessment.durationMinutes,
          passPercentage: assessment.passPercentage,
          retakePolicy: assessment.retakePolicy,
          questionCount: assessment.questions.length,
          status: assessment.status,
        },
        track,
        eligibility: {
          eligible,
          attemptsUsed,
          maxAttempts,
          passedAlready,
          completedLessons,
          totalLessons,
          reason: passedAlready
            ? "You already passed this assessment and earned the credential."
            : attemptsUsed >= maxAttempts && !activeAttempt
              ? "Maximum retake limit reached under current assessment policy."
              : null,
        },
        activeAttempt,
        attempts: trackAttempts,
      };
    }
  );
}

export async function startAssessmentAttempt(assessmentId) {
  return withFallback(
    async () => {
      const res = await axiosClient.post(`/certify/assessments/${assessmentId}/start`);
      return res.data;
    },
    () => {
      const store = readStore();
      const assessment = store.assessments[assessmentId];
      if (!assessment) throw new Error("Assessment not found");

      const existingActive = store.attempts.find(
        (a) => a.assessmentId === assessmentId && a.status === "in_progress"
      );
      if (existingActive) {
        return { attempt: existingActive };
      }

      const priorCount = store.attempts.filter(
        (a) => a.assessmentId === assessmentId
      ).length;

      const startedAt = new Date();
      const expiresAt = new Date(
        startedAt.getTime() + assessment.durationMinutes * 60 * 1000
      );

      const safeQuestions = assessment.questions.map((q) => ({
        _id: q._id,
        kind: q.kind,
        prompt: q.prompt,
        options: q.options || undefined,
        starterCode: q.starterCode || undefined,
        sampleTests: q.sampleTests || undefined,
        points: q.points,
      }));

      const attempt = {
        _id: `att-${Date.now()}`,
        assessmentId,
        trackId: assessment.trackId,
        attemptNo: priorCount + 1,
        startedAt: startedAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
        answers: {},
        questions: safeQuestions,
        score: null,
        status: "in_progress",
        certificateId: null,
      };

      store.attempts.unshift(attempt);
      writeStore(store);
      return { attempt };
    }
  );
}

export async function fetchAttemptById(attemptId) {
  return withFallback(
    async () => {
      const res = await axiosClient.get(`/certify/attempts/${attemptId}`);
      return res.data;
    },
    () => {
      const store = readStore();
      const attempt = store.attempts.find((a) => a._id === attemptId);
      if (!attempt) throw new Error("Attempt not found");
      return { attempt };
    }
  );
}

export async function autosaveAttemptAnswers(attemptId, answers) {
  return withFallback(
    async () => {
      const res = await axiosClient.put(`/certify/attempts/${attemptId}/answers`, {
        answers,
      });
      return res.data;
    },
    () => {
      const store = readStore();
      const idx = store.attempts.findIndex((a) => a._id === attemptId);
      if (idx === -1) throw new Error("Attempt not found");
      if (store.attempts[idx].status !== "in_progress") {
        throw new Error("Attempt is already finalized");
      }
      store.attempts[idx].answers = { ...answers };
      store.attempts[idx].lastSavedAt = new Date().toISOString();
      writeStore(store);
      return { savedAt: store.attempts[idx].lastSavedAt };
    }
  );
}

export async function submitAssessmentAttempt(
  attemptId,
  answers,
  { candidateName = "7CodeArena Learner", timedOut = false } = {}
) {
  return withFallback(
    async () => {
      const res = await axiosClient.post(`/certify/attempts/${attemptId}/submit`, {
        answers,
      });
      return res.data;
    },
    () => {
      const store = readStore();
      const idx = store.attempts.findIndex((a) => a._id === attemptId);
      if (idx === -1) throw new Error("Attempt not found");
      const attempt = store.attempts[idx];
      const assessment = store.assessments[attempt.assessmentId];
      const track = store.tracks.find((t) => t._id === attempt.trackId);

      const finalAnswers = answers || attempt.answers || {};
      const isExpired = timedOut && Date.now() > new Date(attempt.expiresAt).getTime();

      let totalPoints = 0;
      let earnedPoints = 0;
      const breakdown = assessment.questions.map((q) => {
        totalPoints += q.points;
        const userAnswer = finalAnswers[q._id];
        let correct = false;

        if (q.kind === "mcq") {
          correct = userAnswer === q.correctIndex;
        } else if (q.kind === "code" && typeof userAnswer === "string") {
          const evalRes = evaluateCodeLocally(userAnswer, q.sampleTests);
          correct = evalRes.passed;
        }
        if (correct) earnedPoints += q.points;
        return {
          questionId: q._id,
          kind: q.kind,
          points: q.points,
          earned: correct ? q.points : 0,
          passed: correct,
        };
      });

      const score =
        totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
      const passed = !isExpired && score >= assessment.passPercentage;
      const status = isExpired ? "expired" : passed ? "passed" : "failed";

      let issuedCert = null;
      if (status === "passed") {
        const existingCert = store.certificates.find(
          (c) => c.trackId === attempt.trackId && c.status === "issued"
        );
        if (existingCert) {
          issuedCert = existingCert;
        } else {
          issuedCert = {
            certificateId: generateOpaqueId(),
            userId: "local-user",
            trackId: attempt.trackId,
            attemptId: attempt._id,
            displayNameSnapshot: candidateName || "7CodeArena Learner",
            titleSnapshot: track?.title || assessment.title,
            trackVersion: track?.version || 1,
            score,
            issuedAt: new Date().toISOString(),
            status: "issued",
            revokedAt: null,
            reason: null,
          };
          store.certificates.unshift(issuedCert);
        }
      }

      store.attempts[idx] = {
        ...attempt,
        answers: { ...finalAnswers },
        score,
        breakdown,
        status,
        submittedAt: new Date().toISOString(),
        certificateId: issuedCert?.certificateId || null,
      };
      writeStore(store);

      return {
        attempt: store.attempts[idx],
        certificate: issuedCert,
      };
    }
  );
}

export async function fetchAttemptResult(attemptId) {
  return withFallback(
    async () => {
      const res = await axiosClient.get(`/certify/attempts/${attemptId}/result`);
      return res.data;
    },
    () => {
      const store = readStore();
      const attempt = store.attempts.find((a) => a._id === attemptId);
      if (!attempt) throw new Error("Result not found");
      const certificate = attempt.certificateId
        ? store.certificates.find((c) => c.certificateId === attempt.certificateId)
        : null;
      return { attempt, certificate };
    }
  );
}

// =========================================================
// STUDENT - CERTIFICATES & DASHBOARD
// =========================================================

export async function fetchMyCertificates() {
  return withFallback(
    async () => {
      const res = await axiosClient.get("/certify/me/certificates");
      return res.data?.certificates || res.data;
    },
    () => {
      const store = readStore();
      return store.certificates;
    }
  );
}

export async function downloadCertificatePdf(certificate) {
  try {
    const res = await axiosClient.get(
      `/certify/me/certificates/${encodeURIComponent(certificate.certificateId)}/pdf`,
      { responseType: "blob" }
    );
    setCertifyApiMode("live");
    const url = URL.createObjectURL(res.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${certificate.certificateId}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
    return true;
  } catch (err) {
    if (!isFallbackEligibleError(err)) {
      throw err;
    }
    setCertifyApiMode("preview");
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();

    doc.setFillColor(12, 18, 34);
    doc.rect(0, 0, w, h, "F");
    doc.setDrawColor(56, 189, 248);
    doc.setLineWidth(3);
    doc.rect(28, 28, w - 56, h - 56);
    doc.setDrawColor(250, 204, 21);
    doc.setLineWidth(1);
    doc.rect(38, 38, w - 76, h - 76);

    doc.setTextColor(56, 189, 248);
    doc.setFontSize(14);
    doc.text("7CODEARENA  •  OFFICIAL CREDENTIAL", w / 2, 92, { align: "center" });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(34);
    doc.text("Certificate of Achievement", w / 2, 150, { align: "center" });

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(14);
    doc.text("This certifies that", w / 2, 205, { align: "center" });

    doc.setTextColor(250, 204, 21);
    doc.setFontSize(30);
    doc.text(certificate.displayNameSnapshot || "7CodeArena Learner", w / 2, 255, {
      align: "center",
    });

    doc.setTextColor(203, 213, 225);
    doc.setFontSize(14);
    doc.text("has successfully passed the proctored certification assessment for", w / 2, 305, {
      align: "center",
    });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text(certificate.titleSnapshot, w / 2, 348, { align: "center" });

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(11);
    doc.text(`Certificate ID: ${certificate.certificateId}`, 70, h - 85);
    doc.text(
      `Issued: ${new Date(certificate.issuedAt).toLocaleDateString()}`,
      70,
      h - 65
    );
    doc.text(
      `Status: ${certificate.status.toUpperCase()}`,
      w - 70,
      h - 85,
      { align: "right" }
    );
    doc.text(
      `Verify: ${window.location.origin}/certify/verify/${certificate.certificateId}`,
      w - 70,
      h - 65,
      { align: "right" }
    );

    doc.save(`${certificate.certificateId}.pdf`);
    return true;
  }
}

export async function saveLearnerProfile(profilePatch) {
  return withFallback(
    async () => {
      const res = await axiosClient.patch("/certify/me/profile", profilePatch);
      return res.data;
    },
    () => {
      const store = readStore();
      store.learnerProfile = {
        ...(store.learnerProfile || {}),
        ...profilePatch,
      };
      writeStore(store);
      return { learnerProfile: store.learnerProfile };
    }
  );
}

export async function fetchStudentDashboard() {
  return withFallback(
    async () => {
      const res = await axiosClient.get("/certify/me/dashboard");
      return res.data;
    },
    () => {
      const store = readStore();
      let mcqsAnswered = 0;
      let mcqsCorrect = 0;
      let conceptsReviewed = 0;
      let codingSolved = 0;
      let assignmentsDone = 0;

      Object.values(store.mixedProgress || {}).forEach((trackMods) => {
        Object.values(trackMods || {}).forEach((modProg) => {
          const mcqList = Object.values(modProg?.mcqAnswers || {});
          mcqsAnswered += mcqList.length;
          mcqsCorrect += mcqList.filter((m) => m?.isCorrect).length;
          conceptsReviewed += Object.values(
            modProg?.revealedConcepts || {}
          ).filter(Boolean).length;
          codingSolved += Object.values(modProg?.solvedCoding || {}).filter(
            Boolean
          ).length;
          if (modProg?.assignmentDone) assignmentsDone += 1;
        });
      });

      const enrolledTracks = Object.values(store.enrollments)
        .map((enrollment) => {
          const rawTrack = store.tracks.find((t) => t._id === enrollment.trackId);
          if (!rawTrack) return null;
          const track = ensureTrackHasMixedModules(rawTrack, store.lessons);
          const trackProg = store.mixedProgress?.[track._id] || {};
          const stats = computeTrackStats(track, trackProg);
          let trackTopicsCovered = 0;
          let trackTotalTopics = 0;

          const moduleSummaries = (track.modules || []).map((mod) => {
            const mStats = computeModuleStats(mod, trackProg[mod.id] || {});
            trackTopicsCovered += mStats.topicsCovered;
            trackTotalTopics += mStats.totalTopics;
            return {
              _id: mod.id,
              title: `${String(mod.number).padStart(2, "0")}_${mod.title}`,
              isCompleted: mStats.isCompleted,
              topicsCovered: mStats.topicsCovered,
              totalTopics: mStats.totalTopics,
              progress: {
                readAt: mStats.completedStepsCount > 0 ? "active" : null,
                visualizedAt: mStats.topicsCovered > 0 ? "active" : null,
                practicePassedRefs: mStats.isCompleted ? ["done"] : [],
                completedAt: mStats.isCompleted ? "done" : null,
              },
            };
          });

          const isCourseCompleted =
            stats.totalModules > 0 &&
            stats.completedModules === stats.totalModules;

          return {
            track,
            enrollment,
            lessons: moduleSummaries,
            completedCount: stats.completedModules,
            totalLessons: stats.totalModules,
            completedTopics: trackTopicsCovered,
            totalTopics: trackTotalTopics,
            completionPercent: stats.percent,
            isCompleted: isCourseCompleted,
          };
        })
        .filter(Boolean);

      const enrolledIds = new Set(enrolledTracks.map((e) => e.track._id));
      const availableTracks = (store.tracks || []).filter(
        (t) => t.status === "published" && !enrolledIds.has(t._id)
      );

      const completedCoursesCount = enrolledTracks.filter(
        (e) => e.isCompleted
      ).length;
      const totalModulesCount = enrolledTracks.reduce(
        (s, e) => s + (e.totalLessons || 0),
        0
      );
      const completedModulesCount = enrolledTracks.reduce(
        (s, e) => s + (e.completedCount || 0),
        0
      );
      const issuedCertificatesCount = (store.certificates || []).filter(
        (c) => c.status === "issued"
      ).length;

      return {
        enrolledTracks,
        availableTracks,
        learnerProfile: store.learnerProfile || {},
        learningStats: {
          enrolledCount: enrolledTracks.length,
          completedCoursesCount,
          inProgressCoursesCount: enrolledTracks.length - completedCoursesCount,
          completedModulesCount,
          totalModulesCount,
          mcqsAnswered,
          mcqsCorrect,
          mcqAccuracyPercent:
            mcqsAnswered > 0
              ? Math.round((mcqsCorrect / mcqsAnswered) * 100)
              : 0,
          conceptsReviewed,
          codingSolved,
          assignmentsDone,
          issuedCertificatesCount,
        },
        practiceHistory: store.practiceHistory.slice(0, 12),
        attempts: store.attempts,
        certificates: store.certificates,
      };
    }
  );
}

// =========================================================
// ADMIN - TRACKS, ASSESSMENTS & CREDENTIALS
// =========================================================

export async function fetchAdminCertifyOverview() {
  return withFallback(
    async () => {
      const [tracksRes, assessRes, attemptsRes, certsRes] = await Promise.all([
        axiosClient.get("/certify/admin/tracks"),
        axiosClient.get("/certify/admin/assessments"),
        axiosClient.get("/certify/admin/attempts"),
        axiosClient.get("/certify/admin/certificates"),
      ]);
      return {
        tracks: tracksRes.data?.tracks || tracksRes.data,
        assessments: assessRes.data?.assessments || assessRes.data,
        attempts: attemptsRes.data?.attempts || attemptsRes.data,
        certificates: certsRes.data?.certificates || certsRes.data,
      };
    },
    () => {
      const store = readStore();
      return {
        tracks: store.tracks,
        lessons: store.lessons,
        assessments: Object.values(store.assessments),
        attempts: store.attempts,
        certificates: store.certificates,
      };
    }
  );
}

export async function createAdminTrack(payload) {
  return withFallback(
    async () => {
      const res = await axiosClient.post("/certify/admin/tracks", payload);
      return res.data;
    },
    () => {
      const store = readStore();
      const id = `track-${Date.now()}`;
      const assessId = `assess-${Date.now()}`;
      const newTrack = {
        _id: id,
        slug:
          payload.slug ||
          payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        version: 1,
        title: payload.title,
        category: payload.category || "Skill Certification",
        badge: payload.badge || "CERT",
        language: payload.language || "cpp",
        learningMode: payload.learningMode || "mixed",
        difficulty: payload.difficulty || "Intermediate",
        estimatedHours: Number(payload.estimatedHours) || 4,
        summary: payload.summary || "Newly authored Certify track draft.",
        prerequisites: payload.prerequisites || [],
        status: "draft",
        lessonOrder: [],
        modules: payload.modules || [],
        assessmentId: assessId,
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
      };
      store.tracks.unshift(newTrack);
      store.assessments[assessId] = {
        _id: assessId,
        trackId: id,
        version: 1,
        title: `${payload.title} Exam`,
        durationMinutes: 20,
        passPercentage: 70,
        retakePolicy: { maxAttempts: 3, cooldownHours: 0, requireAllLessonsCompleted: false },
        status: "draft",
        questions: [],
      };
      writeStore(store);
      return { track: newTrack };
    }
  );
}

export async function updateAdminTrack(trackId, payload) {
  return withFallback(
    async () => {
      const res = await axiosClient.patch(`/certify/admin/tracks/${trackId}`, payload);
      return res.data;
    },
    () => {
      const store = readStore();
      const idx = store.tracks.findIndex((t) => t._id === trackId);
      if (idx === -1) throw new Error("Track not found");
      const current = store.tracks[idx];

      // Per PDF Section 7 & 8: Published edits create a new draft version
      if (current.status === "published") {
        const newId = `${current.slug}-v${current.version + 1}-${Date.now()}`;
        const clonedTrack = {
          ...current,
          ...payload,
          _id: newId,
          version: current.version + 1,
          status: "draft",
          updatedAt: new Date().toISOString(),
        };
        store.tracks.unshift(clonedTrack);
        writeStore(store);
        return { track: clonedTrack, forkedNewVersion: true };
      }

      store.tracks[idx] = {
        ...current,
        ...payload,
        updatedAt: new Date().toISOString(),
      };
      writeStore(store);
      return { track: store.tracks[idx], forkedNewVersion: false };
    }
  );
}

export async function updateAdminTrackLessons(trackId, lessonPayload) {
  return withFallback(
    async () => {
      const res = await axiosClient.put(
        `/certify/admin/tracks/${trackId}/lessons`,
        lessonPayload
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const track = store.tracks.find((t) => t._id === trackId);
      if (!track) throw new Error("Track not found");

      const lessonId = lessonPayload._id || `lesson-${Date.now()}`;
      store.lessons[lessonId] = {
        _id: lessonId,
        trackId,
        moduleKey: lessonPayload.moduleKey || "M1 · Core Module",
        title: lessonPayload.title,
        order: (track.lessonOrder?.length || 0) + 1,
        estimatedMinutes: Number(lessonPayload.estimatedMinutes) || 20,
        completionRule: "Read lesson + step through visualization + pass 1 practice item",
        content: {
          overview: lessonPayload.overview || "Structured lesson explanation.",
          keyTakeaways: [lessonPayload.takeaway || "Master core invariant."],
          sections: [],
        },
        visualizationSpec: {
          type: lessonPayload.visualizationType || "binary_search",
          title: `${lessonPayload.title} Visualizer`,
          subtitle: "Interactive lesson visualization",
          steps: [
            {
              label: "Step 1",
              array: [2, 6, 12, 18, 24],
              low: 0,
              mid: 2,
              high: 4,
              target: 18,
              foundIndex: -1,
              note: "Inspect initial state.",
            },
            {
              label: "Step 2",
              array: [2, 6, 12, 18, 24],
              low: 3,
              mid: 3,
              high: 4,
              target: 18,
              foundIndex: 3,
              note: "Converged on target state.",
            },
          ],
        },
        practice: {
          mcqs: lessonPayload.mcqPrompt
            ? [
                {
                  _id: `mcq-${Date.now()}`,
                  prompt: lessonPayload.mcqPrompt,
                  options: lessonPayload.mcqOptions || ["Option A", "Option B"],
                  correctIndex: Number(lessonPayload.mcqCorrectIndex) || 0,
                  explanation: "Verified by track author.",
                },
              ]
            : [],
        },
      };

      if (!track.lessonOrder.includes(lessonId)) {
        track.lessonOrder.push(lessonId);
      }
      writeStore(store);
      return { lesson: store.lessons[lessonId], track };
    }
  );
}

export async function updateAdminTrackStatus(trackId, status) {
  return withFallback(
    async () => {
      const res = await axiosClient.patch(`/certify/admin/tracks/${trackId}/status`, {
        status,
      });
      return res.data;
    },
    () => {
      const store = readStore();
      const idx = store.tracks.findIndex((t) => t._id === trackId);
      if (idx === -1) throw new Error("Track not found");
      store.tracks[idx].status = status;
      store.tracks[idx].updatedAt = new Date().toISOString();
      if (status === "published" && store.assessments[store.tracks[idx].assessmentId]) {
        store.assessments[store.tracks[idx].assessmentId].status = "published";
      }
      writeStore(store);
      return { track: store.tracks[idx] };
    }
  );
}

export async function updateAdminAssessment(assessmentId, payload) {
  return withFallback(
    async () => {
      const res = await axiosClient.patch(
        `/certify/admin/assessments/${assessmentId}`,
        payload
      );
      return res.data;
    },
    () => {
      const store = readStore();
      if (!store.assessments[assessmentId]) throw new Error("Assessment not found");
      store.assessments[assessmentId] = {
        ...store.assessments[assessmentId],
        ...payload,
      };
      writeStore(store);
      return { assessment: store.assessments[assessmentId] };
    }
  );
}

export async function revokeAdminCertificate(certificateId, reason) {
  return withFallback(
    async () => {
      const res = await axiosClient.patch(
        `/certify/admin/certificates/${encodeURIComponent(certificateId)}/revoke`,
        { reason }
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const idx = store.certificates.findIndex(
        (c) => c.certificateId === certificateId
      );
      if (idx === -1) throw new Error("Certificate not found");
      store.certificates[idx] = {
        ...store.certificates[idx],
        status: "revoked",
        revokedAt: new Date().toISOString(),
        reason: reason || "Revoked by administrator",
      };
      writeStore(store);
      return { certificate: store.certificates[idx] };
    }
  );
}

// =========================================================
// MIXED-FORMAT MODULE WORKSPACE & ADMIN BUILDER
// =========================================================

export async function saveMixedModuleProgress(trackId, moduleId, updater) {
  return withFallback(
    async () => {
      const res = await axiosClient.put(
        `/certify/learning/tracks/${trackId}/modules/${moduleId}/progress`,
        typeof updater === "function" ? {} : updater
      );
      return res.data;
    },
    () => {
      const store = readStore();
      if (!store.mixedProgress) store.mixedProgress = {};
      if (!store.mixedProgress[trackId]) store.mixedProgress[trackId] = {};
      const current = store.mixedProgress[trackId][moduleId] || {
        visitedSteps: {},
        mcqAnswers: {},
        revealedConcepts: {},
        solvedCoding: {},
        codingDrafts: {},
        assignmentDone: false,
      };
      const nextModuleProg =
        typeof updater === "function" ? updater(current) : { ...current, ...updater };
      store.mixedProgress[trackId][moduleId] = nextModuleProg;
      writeStore(store);
      return {
        mixedProgress: store.mixedProgress[trackId],
      };
    }
  );
}

export async function issueTrackCompletionCertificate(
  trackId,
  candidateName = "7CodeArena Learner"
) {
  return withFallback(
    async () => {
      const res = await axiosClient.post(
        `/certify/me/certificates/track/${trackId}`
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const track = store.tracks.find(
        (t) => t._id === trackId || t.slug === trackId
      );
      if (!track) throw new Error("Track not found");

      const existing = store.certificates.find(
        (c) => c.trackId === track._id && c.status === "issued"
      );
      if (existing) {
        return { certificate: existing };
      }

      const cert = {
        certificateId: generateOpaqueId(),
        userId: "local-user",
        trackId: track._id,
        attemptId: `course-complete-${Date.now()}`,
        displayNameSnapshot: candidateName || "7CodeArena Learner",
        titleSnapshot: track.title,
        trackVersion: track.version || 1,
        score: 100,
        issuedAt: new Date().toISOString(),
        status: "issued",
        revokedAt: null,
        reason: null,
      };
      store.certificates.unshift(cert);
      writeStore(store);
      return { certificate: cert };
    }
  );
}

export async function addAdminTrackModule(trackId, modulePayload) {
  return withFallback(
    async () => {
      const res = await axiosClient.post(
        `/certify/admin/tracks/${trackId}/modules`,
        modulePayload
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const idx = store.tracks.findIndex((t) => t._id === trackId);
      if (idx === -1) throw new Error("Track not found");
      const track = store.tracks[idx];
      const modules = Array.isArray(track.modules) ? [...track.modules] : [];
      const nextNum = modules.length + 1;
      const newMod = {
        id: modulePayload.id || `mod-${Date.now()}`,
        number: nextNum,
        slugPrefix: `${String(nextNum).padStart(2, "0")}_${modulePayload.title}`,
        title: modulePayload.title,
        topicsCoveredSummary: modulePayload.topicsCoveredSummary || "",
        learningObjectives: (modulePayload.learningObjectives || []).filter(Boolean),
        topics: modulePayload.topics || [],
        keyPoints: (modulePayload.keyPoints || []).filter(Boolean),
        commonMistakes: (modulePayload.commonMistakes || []).filter(Boolean),
        assignment: modulePayload.assignment || "",
      };
      modules.push(newMod);
      store.tracks[idx] = {
        ...track,
        learningMode: "mixed",
        modules,
        lessonOrder: modules.map((m) => m.id),
        updatedAt: new Date().toISOString(),
      };
      writeStore(store);
      return { module: newMod, track: store.tracks[idx] };
    }
  );
}

export async function addAdminModuleTopic(trackId, moduleId, topicPayload) {
  return withFallback(
    async () => {
      const res = await axiosClient.post(
        `/certify/admin/tracks/${trackId}/modules/${moduleId}/topics`,
        topicPayload
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const tIdx = store.tracks.findIndex((t) => t._id === trackId);
      if (tIdx === -1) throw new Error("Track not found");
      const track = store.tracks[tIdx];
      const modules = [...(track.modules || [])];
      const mIdx = modules.findIndex((m) => m.id === moduleId);
      if (mIdx === -1) throw new Error("Module not found");

      const mod = { ...modules[mIdx] };
      const topics = [...(mod.topics || [])];
      const nextCode =
        topicPayload.code?.trim() || `${mod.number}.${topics.length + 1}`;

      const newTopic = {
        code: nextCode,
        title: topicPayload.title,
        paragraphs: topicPayload.paragraphs || [],
        syntax: topicPayload.syntax || undefined,
        intuition: topicPayload.intuition || undefined,
        examples: topicPayload.examples || [],
        mcqs: topicPayload.mcqs || [],
        conceptQuestions: topicPayload.conceptQuestions || [],
        codingQuestions: topicPayload.codingQuestions || [],
      };
      topics.push(newTopic);
      mod.topics = topics;
      modules[mIdx] = mod;
      store.tracks[tIdx] = {
        ...track,
        modules,
        updatedAt: new Date().toISOString(),
      };
      writeStore(store);
      return { topic: newTopic, module: mod, track: store.tracks[tIdx] };
    }
  );
}

export async function deleteAdminTrackModule(trackId, moduleId) {
  return withFallback(
    async () => {
      const res = await axiosClient.delete(
        `/certify/admin/tracks/${trackId}/modules/${moduleId}`
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const tIdx = store.tracks.findIndex((t) => t._id === trackId);
      if (tIdx === -1) throw new Error("Track not found");
      const track = store.tracks[tIdx];
      const filtered = (track.modules || [])
        .filter((m) => m.id !== moduleId)
        .map((m, idx) => ({
          ...m,
          number: idx + 1,
          slugPrefix: `${String(idx + 1).padStart(2, "0")}_${m.title}`,
        }));
      store.tracks[tIdx] = {
        ...track,
        modules: filtered,
        lessonOrder: filtered.map((m) => m.id),
        updatedAt: new Date().toISOString(),
      };
      writeStore(store);
      return { track: store.tracks[tIdx] };
    }
  );
}

export async function saveAdminTrackDetails(trackId, payload) {
  return withFallback(
    async () => {
      const res = await axiosClient.patch(`/certify/admin/tracks/${trackId}/details`, payload);
      return res.data;
    },
    () => {
      const store = readStore();
      const idx = store.tracks.findIndex((t) => t._id === trackId);
      if (idx === -1) throw new Error("Track not found");
      store.tracks[idx] = {
        ...store.tracks[idx],
        ...payload,
        learningMode: "mixed",
        updatedAt: new Date().toISOString(),
      };
      writeStore(store);
      return { track: store.tracks[idx] };
    }
  );
}

export async function deleteAdminTrack(trackId) {
  return withFallback(
    async () => {
      const res = await axiosClient.delete(`/certify/admin/tracks/${trackId}`);
      return res.data;
    },
    () => {
      const store = readStore();
      const target = store.tracks.find((t) => t._id === trackId);
      if (!target) throw new Error("Track not found");
      store.tracks = store.tracks.filter((t) => t._id !== trackId);
      if (target.assessmentId && store.assessments[target.assessmentId]) {
        delete store.assessments[target.assessmentId];
      }
      if (store.enrollments?.[trackId]) {
        delete store.enrollments[trackId];
      }
      writeStore(store);
      return { deletedId: trackId };
    }
  );
}

export async function updateAdminTrackModule(trackId, moduleId, modulePayload) {
  return withFallback(
    async () => {
      const res = await axiosClient.patch(
        `/certify/admin/tracks/${trackId}/modules/${moduleId}`,
        modulePayload
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const tIdx = store.tracks.findIndex((t) => t._id === trackId);
      if (tIdx === -1) throw new Error("Track not found");
      const track = store.tracks[tIdx];
      const modules = [...(track.modules || [])];
      const mIdx = modules.findIndex((m) => m.id === moduleId);
      if (mIdx === -1) throw new Error("Module not found");

      const updatedMod = normalizeModule(
        {
          ...modules[mIdx],
          ...modulePayload,
          learningObjectives: (
            modulePayload.learningObjectives ?? modules[mIdx].learningObjectives ?? []
          ).filter(Boolean),
          keyPoints: (
            modulePayload.keyPoints ?? modules[mIdx].keyPoints ?? []
          ).filter(Boolean),
          commonMistakes: (
            modulePayload.commonMistakes ?? modules[mIdx].commonMistakes ?? []
          ).filter(Boolean),
        },
        mIdx
      );
      modules[mIdx] = updatedMod;
      store.tracks[tIdx] = {
        ...track,
        learningMode: "mixed",
        modules,
        lessonOrder: modules.map((m) => m.id),
        updatedAt: new Date().toISOString(),
      };
      writeStore(store);
      return { module: updatedMod, track: store.tracks[tIdx] };
    }
  );
}

export async function reorderAdminTrackModule(trackId, moduleId, direction) {
  return withFallback(
    async () => {
      const res = await axiosClient.patch(
        `/certify/admin/tracks/${trackId}/modules/${moduleId}/reorder`,
        { direction }
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const tIdx = store.tracks.findIndex((t) => t._id === trackId);
      if (tIdx === -1) throw new Error("Track not found");
      const track = store.tracks[tIdx];
      const modules = [...(track.modules || [])];
      const idx = modules.findIndex((m) => m.id === moduleId);
      if (idx === -1) throw new Error("Module not found");
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= modules.length) {
        return { track };
      }
      [modules[idx], modules[swapIdx]] = [modules[swapIdx], modules[idx]];
      const normalized = modules.map((m, i) => normalizeModule(m, i));
      store.tracks[tIdx] = {
        ...track,
        modules: normalized,
        lessonOrder: normalized.map((m) => m.id),
        updatedAt: new Date().toISOString(),
      };
      writeStore(store);
      return { track: store.tracks[tIdx] };
    }
  );
}

export async function updateAdminModuleTopic(
  trackId,
  moduleId,
  topicIndex,
  topicPayload
) {
  return withFallback(
    async () => {
      const res = await axiosClient.patch(
        `/certify/admin/tracks/${trackId}/modules/${moduleId}/topics/${topicIndex}`,
        topicPayload
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const tIdx = store.tracks.findIndex((t) => t._id === trackId);
      if (tIdx === -1) throw new Error("Track not found");
      const track = store.tracks[tIdx];
      const modules = [...(track.modules || [])];
      const mIdx = modules.findIndex((m) => m.id === moduleId);
      if (mIdx === -1) throw new Error("Module not found");

      const mod = { ...modules[mIdx] };
      const topics = [...(mod.topics || [])];
      if (!topics[topicIndex]) throw new Error("Topic not found");

      topics[topicIndex] = {
        ...topics[topicIndex],
        ...topicPayload,
        code:
          topicPayload.code?.trim() ||
          topics[topicIndex].code ||
          `${mod.number}.${topicIndex + 1}`,
        title: topicPayload.title?.trim() || topics[topicIndex].title,
        paragraphs: topicPayload.paragraphs || [],
        syntax: topicPayload.syntax || undefined,
        intuition: topicPayload.intuition || undefined,
        examples: topicPayload.examples || [],
        mcqs: topicPayload.mcqs || [],
        conceptQuestions: topicPayload.conceptQuestions || [],
        codingQuestions: topicPayload.codingQuestions || [],
      };
      mod.topics = topics;
      modules[mIdx] = mod;
      store.tracks[tIdx] = {
        ...track,
        modules,
        updatedAt: new Date().toISOString(),
      };
      writeStore(store);
      return { topic: topics[topicIndex], module: mod, track: store.tracks[tIdx] };
    }
  );
}

export async function reorderAdminModuleTopic(
  trackId,
  moduleId,
  topicIndex,
  direction
) {
  return withFallback(
    async () => {
      const res = await axiosClient.patch(
        `/certify/admin/tracks/${trackId}/modules/${moduleId}/topics/${topicIndex}/reorder`,
        { direction }
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const tIdx = store.tracks.findIndex((t) => t._id === trackId);
      if (tIdx === -1) throw new Error("Track not found");
      const track = store.tracks[tIdx];
      const modules = [...(track.modules || [])];
      const mIdx = modules.findIndex((m) => m.id === moduleId);
      if (mIdx === -1) throw new Error("Module not found");
      const topics = [...(modules[mIdx].topics || [])];
      const swapIdx = direction === "up" ? topicIndex - 1 : topicIndex + 1;
      if (swapIdx < 0 || swapIdx >= topics.length) {
        return { track };
      }
      [topics[topicIndex], topics[swapIdx]] = [topics[swapIdx], topics[topicIndex]];
      modules[mIdx] = { ...modules[mIdx], topics };
      store.tracks[tIdx] = {
        ...track,
        modules,
        updatedAt: new Date().toISOString(),
      };
      writeStore(store);
      return { track: store.tracks[tIdx] };
    }
  );
}

export async function deleteAdminModuleTopic(trackId, moduleId, topicIndex) {
  return withFallback(
    async () => {
      const res = await axiosClient.delete(
        `/certify/admin/tracks/${trackId}/modules/${moduleId}/topics/${topicIndex}`
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const tIdx = store.tracks.findIndex((t) => t._id === trackId);
      if (tIdx === -1) throw new Error("Track not found");
      const track = store.tracks[tIdx];
      const modules = [...(track.modules || [])];
      const mIdx = modules.findIndex((m) => m.id === moduleId);
      if (mIdx === -1) throw new Error("Module not found");
      const topics = (modules[mIdx].topics || []).filter(
        (_, idx) => idx !== topicIndex
      );
      modules[mIdx] = { ...modules[mIdx], topics };
      store.tracks[tIdx] = {
        ...track,
        modules,
        updatedAt: new Date().toISOString(),
      };
      writeStore(store);
      return { track: store.tracks[tIdx] };
    }
  );
}

export async function addAdminAssessmentQuestion(assessmentId, questionPayload) {
  return withFallback(
    async () => {
      const res = await axiosClient.post(
        `/certify/admin/assessments/${assessmentId}/questions`,
        questionPayload
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const assess = store.assessments?.[assessmentId];
      if (!assess) throw new Error("Assessment not found");
      const newQ = {
        _id: `q-${Date.now()}`,
        kind: "mcq",
        prompt: questionPayload.prompt,
        options: questionPayload.options || [],
        correctIndex: Number(questionPayload.correctIndex) || 0,
        points: Number(questionPayload.points) || 20,
      };
      assess.questions = [...(assess.questions || []), newQ];
      writeStore(store);
      return { assessment: assess, question: newQ };
    }
  );
}

export async function deleteAdminAssessmentQuestion(assessmentId, questionId) {
  return withFallback(
    async () => {
      const res = await axiosClient.delete(
        `/certify/admin/assessments/${assessmentId}/questions/${questionId}`
      );
      return res.data;
    },
    () => {
      const store = readStore();
      const assess = store.assessments?.[assessmentId];
      if (!assess) throw new Error("Assessment not found");
      assess.questions = (assess.questions || []).filter(
        (q) => q._id !== questionId
      );
      writeStore(store);
      return { assessment: assess };
    }
  );
}
