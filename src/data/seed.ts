import { CodingProblem, DemoState, InterviewQuestion } from "@/types/loomy";

export const SAMPLE_RESUME_TEXT = `ALEX RIVERA
B.S. Computer Science (Expected May 2027) | alex.rivera@university.edu | github.com/alexrivera

EDUCATION
State University — B.S. in Computer Science (GPA: 3.7/4.0)
Relevant Coursework: Data Structures & Algorithms, Web Development, Database Systems, Operating Systems

EXPERIENCE
Software Engineering Intern, CampusTech Labs (Summer 2026)
- Worked on the student portal frontend using React and TypeScript.
- Fixed bugs in the login page and helped improve page loading.
- Collaborated with backend developers to connect REST APIs.

Undergraduate Teaching Assistant, Intro to Programming (2025 - 2026)
- Helped students debug Python assignments during weekly lab hours.
- Graded homework and gave feedback on code style.

PROJECTS
TaskFlow — Full-Stack Study Planner (React, Node.js, PostgreSQL)
- Built a web app where students can track assignments and deadlines.
- Added user authentication and a calendar view.

QuickQuiz — Flashcard Study Tool (JavaScript, HTML, CSS)
- Created a flashcard app with spaced repetition logic and local storage.

SKILLS
Languages: TypeScript, JavaScript, Python, Java, SQL
Frameworks & Tools: React, Next.js, Node.js, Git, Docker, Tailwind CSS`;

export const SAMPLE_JOB_DESCRIPTION = `Software Engineer Intern (Full-Stack)
We are looking for a Computer Science student passionate about building fast, accessible web applications.
Requirements:
- Strong proficiency in TypeScript, React, and Next.js
- Experience building or consuming REST or GraphQL APIs
- Familiarity with SQL/relational databases and Git workflows
- Ability to write clean, testable code and measure performance improvements
- Bonus: Experience with CI/CD, Docker, or automated testing (Jest/Playwright)`;

export const ROLE_JD_PRESETS: { label: string; jd: string }[] = [
  {
    label: "Full-Stack Intern",
    jd: SAMPLE_JOB_DESCRIPTION,
  },
  {
    label: "Backend SDE",
    jd: `Backend Software Engineer (Entry Level)
Requirements:
- Strong foundation in Java, Python, or Node.js and RESTful API design
- Experience with PostgreSQL/MySQL query optimization and schema design
- Understanding of Docker, caching (Redis), and unit/integration testing
- Knowledge of data structures, algorithms, and system reliability`,
  },
  {
    label: "Data & Analytics",
    jd: `Data Analyst Intern
Requirements:
- Proficiency in SQL, Python (Pandas/NumPy), and data cleaning
- Experience building dashboards in Power BI or Tableau
- Strong statistical reasoning and ability to present insights clearly to stakeholders`,
  },
];

export const CODING_PROBLEMS: CodingProblem[] = [
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    topic: "Arrays & Hash Map",
    description:
      "Given an array of integers `nums` and an integer `target`, return the indices of the two numbers such that they add up to `target`. You may assume that each input has exactly one solution, and you may not use the same element twice.",
    examples: [
      {
        input: "nums = [2, 7, 11, 15], target = 9",
        output: "[0, 1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1].",
      },
      {
        input: "nums = [3, 2, 4], target = 6",
        output: "[1, 2]",
      },
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {
  // Write your solution here
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        return [i, j];
      }
    }
  }
  return [];
}

console.log(JSON.stringify(twoSum([2, 7, 11, 15], 9)));
console.log(JSON.stringify(twoSum([3, 2, 4], 6)));`,
      python: `def two_sum(nums, target):
    # Write your solution here
    seen = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in seen:
            return [seen[diff], i]
        seen[num] = i
    return []

print(two_sum([2, 7, 11, 15], 9))
print(two_sum([3, 2, 4], 6))`,
      java: `import java.util.*;

public class Main {
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int diff = target - nums[i];
            if (seen.containsKey(diff)) {
                return new int[]{seen.get(diff), i};
            }
            seen.put(nums[i], i);
        }
        return new int[]{};
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));
        System.out.println(Arrays.toString(twoSum(new int[]{3, 2, 4}, 6)));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int diff = target - nums[i];
        if (seen.count(diff)) return {seen[diff], i};
        seen[nums[i]] = i;
    }
    return {};
}

int main() {
    vector<int> a = {2, 7, 11, 15};
    auto res = twoSum(a, 9);
    cout << "[" << res[0] << ", " << res[1] << "]" << endl;
    return 0;
}`,
    },
    testCases: [
      { input: "[2,7,11,15], 9", expectedOutput: "[0,1]" },
      { input: "[3,2,4], 6", expectedOutput: "[1,2]" },
    ],
  },
  {
    id: "valid-anagram",
    title: "Valid Anagram",
    difficulty: "Easy",
    topic: "Strings & Frequency Count",
    description:
      "Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise. An Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, using all the original letters exactly once.",
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: "true" },
      { input: 's = "rat", t = "car"', output: "false" },
    ],
    starterCode: {
      javascript: `function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  // TODO: count character frequencies
  return s.split("").sort().join("") === t.split("").sort().join("");
}

console.log(isAnagram("anagram", "nagaram"));
console.log(isAnagram("rat", "car"));`,
      python: `def is_anagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    return sorted(s) == sorted(t)

print(is_anagram("anagram", "nagaram"))
print(is_anagram("rat", "car"))`,
      java: `import java.util.Arrays;

public class Main {
    public static boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        char[] a = s.toCharArray();
        char[] b = t.toCharArray();
        Arrays.sort(a);
        Arrays.sort(b);
        return Arrays.equals(a, b);
    }

    public static void main(String[] args) {
        System.out.println(isAnagram("anagram", "nagaram"));
        System.out.println(isAnagram("rat", "car"));
    }
}`,
      cpp: `#include <iostream>
#include <algorithm>
using namespace std;

bool isAnagram(string s, string t) {
    if (s.size() != t.size()) return false;
    sort(s.begin(), s.end());
    sort(t.begin(), t.end());
    return s == t;
}

int main() {
    cout << boolalpha << isAnagram("anagram", "nagaram") << endl;
    cout << boolalpha << isAnagram("rat", "car") << endl;
    return 0;
}`,
    },
    testCases: [
      { input: '"anagram", "nagaram"', expectedOutput: "true" },
      { input: '"rat", "car"', expectedOutput: "false" },
    ],
  },
  {
    id: "max-subarray",
    title: "Maximum Subarray (Kadane's)",
    difficulty: "Medium",
    topic: "Sliding Window / DP",
    description:
      "Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.",
    examples: [
      {
        input: "nums = [-2,1,-3,4,-1,2,1,-5,4]",
        output: "6",
        explanation: "The subarray [4,-1,2,1] has the largest sum 6.",
      },
    ],
    starterCode: {
      javascript: `function maxSubArray(nums) {
  let current = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}

console.log(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));`,
      python: `def max_sub_array(nums):
    current = best = nums[0]
    for n in nums[1:]:
        current = max(n, current + n)
        best = max(best, current)
    return best

print(max_sub_array([-2, 1, -3, 4, -1, 2, 1, -5, 4]))`,
      java: `public class Main {
    public static int maxSubArray(int[] nums) {
        int current = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            current = Math.max(nums[i], current + nums[i]);
            best = Math.max(best, current);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(maxSubArray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxSubArray(vector<int>& nums) {
    int current = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        current = max(nums[i], current + nums[i]);
        best = max(best, current);
    }
    return best;
}

int main() {
    vector<int> nums = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    cout << maxSubArray(nums) << endl;
    return 0;
}`,
    },
    testCases: [{ input: "[-2,1,-3,4,-1,2,1,-5,4]", expectedOutput: "6" }],
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    topic: "Stack",
    description:
      "Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input string is valid. Open brackets must be closed by the same type of brackets and in the correct order.",
    examples: [
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
    ],
    starterCode: {
      javascript: `function isValid(s) {
  const stack = [];
  const pairs = { ")": "(", "}": "{", "]": "[" };
  for (const ch of s) {
    if (ch === "(" || ch === "{" || ch === "[") {
      stack.push(ch);
    } else {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}

console.log(isValid("()[]{}"));
console.log(isValid("(]"));`,
      python: `def is_valid(s: str) -> bool:
    stack = []
    pairs = {")": "(", "}": "{", "]": "["}
    for ch in s:
        if ch in "({[":
            stack.append(ch)
        elif not stack or stack.pop() != pairs[ch]:
            return False
    return len(stack) == 0

print(is_valid("()[]{}"))
print(is_valid("(]"))`,
      java: `import java.util.*;

public class Main {
    public static boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '{') stack.push('}');
            else if (c == '[') stack.push(']');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(isValid("()[]{}"));
        System.out.println(isValid("(]"));
    }
}`,
      cpp: `#include <iostream>
#include <stack>
using namespace std;

bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(')');
        else if (c == '{') st.push('}');
        else if (c == '[') st.push(']');
        else {
            if (st.empty() || st.top() != c) return false;
            st.pop();
        }
    }
    return st.empty();
}

int main() {
    cout << boolalpha << isValid("()[]{}") << endl;
    cout << boolalpha << isValid("(]") << endl;
    return 0;
}`,
    },
    testCases: [
      { input: '"()[]{}"', expectedOutput: "true" },
      { input: '"(]"', expectedOutput: "false" },
    ],
  },
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: "hr-1",
    category: "hr",
    question: "Tell me about yourself and why you are interested in this role.",
    tip: "Keep it to 60–90 seconds: Present (your degree/role) → Past (1–2 relevant projects) → Future (why this company).",
    sampleAnswer:
      "Um, so I am currently a junior studying Computer Science, and, like, last summer I interned at CampusTech Labs where I worked on the React frontend. I really enjoyed fixing bugs and connecting APIs, and basically I built a study planner app called TaskFlow too. So yeah, I am excited about this role because I want to work on real products with a strong team.",
  },
  {
    id: "hr-2",
    category: "hr",
    question: "Describe a challenging bug or technical problem you solved recently.",
    tip: "Use the STAR method: Situation, Task, Action (what YOU did), and measurable Result.",
    sampleAnswer:
      "During my internship at CampusTech Labs, our login page was loading slowly for students on mobile. I investigated the network tab, found redundant API calls on mount, and refactored the fetch logic with caching. That cut login load time by around forty percent.",
  },
  {
    id: "hr-3",
    category: "hr",
    question: "Tell me about a time you disagreed with a teammate. How did you handle it?",
    tip: "Focus on empathy, data/tradeoffs, and reaching a shared decision without ego.",
    sampleAnswer:
      "On our TaskFlow project, my teammate wanted to store everything in local state, while I thought we needed PostgreSQL persistence. Instead of arguing, I built a quick prototype showing how calendar sync would break on refresh, and we agreed to use Postgres for tasks and local state for UI filters.",
  },
  {
    id: "tech-1",
    category: "technical",
    question: "How does React decide when to re-render a component, and how can you optimize unnecessary re-renders?",
    tip: "Mention state/props changes, parent re-renders, memoization (`React.memo`, `useMemo`, `useCallback`), and keeping state local.",
    sampleAnswer:
      "React re-renders a component whenever its state changes, its props change, or its parent component re-renders. To optimize it, I first colocate state closer to where it is used, and if a heavy child component still re-renders too often, I wrap it with React.memo and stabilize callbacks with useCallback.",
  },
  {
    id: "tech-2",
    category: "technical",
    question: "What is the difference between a SQL database and a NoSQL database, and when would you pick each?",
    tip: "Compare structured schemas + ACID joins (SQL) vs. flexible documents + horizontal scale (NoSQL).",
    sampleAnswer:
      "SQL databases like PostgreSQL use structured tables with schemas and are great when you have relational data and need strong consistency, like orders and users. NoSQL databases like Firestore store flexible JSON-like documents, which works well for rapid prototyping or unstructured feeds.",
  },
];

export const INITIAL_DEMO_STATE: DemoState = {
  studentName: "Alex Rivera",
  targetRole: "Software Engineer Intern",
  resumeText: SAMPLE_RESUME_TEXT,
  jobDescription: SAMPLE_JOB_DESCRIPTION,
  resumeAnalysis: null,
  solvedProblemIds: [],
  codingNotesCount: 0,
  interviewHistory: [],
};
