import { useState } from "react";
import { useCreateProblemMutation } from "@/store/problemsApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger
} from "@/components/ui/popover";
import {
  Plus,
  Trash2,
  HelpCircle,
  Layers,
  Tags,
  FileText,
  Sparkles,
  ArrowRight,
  ChevronDown
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { AppHeader } from "@/components/common/app-header";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";

const CATEGORIES = [
  // DSA & Competitive Programming
  "Data Structure & Algorithm",

  // Programming Languages
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C++",

  // Frontend
  "HTML",
  "CSS",
  "React",
  "Next.js",
  "Tailwind CSS",
  "Frontend System Design",

  // Backend
  "Node.js",
  "Express.js",
  "Django",
  "FastAPI",
  "REST API",
  "GraphQL",

  // Databases
  "SQL",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Redis",
  "Firebase",
  "Supabase",
  "Database Design",

  // DevOps & Cloud
  "DevOps",
  "Cloud Computing",
  "Docker",
  "Kubernetes",
  "CI/CD",

  // AI / ML / Data Science
  "AI & ML",

  // Mobile Development
  "Mobile Application Development",

  // System Design
  "System Design",

  // Security
  "Cybersecurity",

  "Object Oriented Programming",

  // Blockchain
  "Blockchain",
];
interface FormTestCase {
  input: string;
  output: string;
  isSample: boolean;
  explanation: string;
}

export default function CreateProblemPage() {
  const navigate = useNavigate();
  const [createProblem, { isLoading }] = useCreateProblemMutation();
  const [activeTab, setActiveTab] = useState<"details" | "tests">("details");

  // Form Fields
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [category, setCategory] = useState("Arrays");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [constraintInput, setConstraintInput] = useState("");
  const [testCases, setTestCases] = useState<FormTestCase[]>([
    { input: "[2,7,11,15], 9", output: "[0,1]", isSample: true, explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]." },
    { input: "[3,2,4], 6", output: "[1,2]", isSample: false, explanation: "" }
  ]);

  // Judging Configuration Fields
  const [judgeType, setJudgeType] = useState<"exact" | "custom" | "function">("exact");
  const [timeLimit, setTimeLimit] = useState(2000);
  const [memoryLimit, setMemoryLimit] = useState(128);
  const [functionName, setFunctionName] = useState("");
  const [checkerCode, setCheckerCode] = useState("(actual, expected) => {\n  return actual.trim() === expected.trim();\n}");

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleAddTestCase = () => {
    setTestCases([...testCases, { input: "", output: "", isSample: false, explanation: "" }]);
  };

  const handleRemoveTestCase = (index: number) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const handleUpdateTestCase = (index: number, key: keyof FormTestCase, value: any) => {
    const updated = [...testCases];
    updated[index] = { ...updated[index], [key]: value };
    setTestCases(updated);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Please enter a problem title.");
      return;
    }

    if (!category.trim()) {
      toast.error("Please enter a category.");
      return;
    }

    if (!description.trim()) {
      toast.error("Please enter a description.");
      return;
    }

    // Format constraints as array
    const formattedConstraints = constraintInput
      .split("\n")
      .map(c => c.trim())
      .filter(c => c.length > 0);

    // Format test cases
    const formattedTestCases = testCases.map(tc => ({
      input: tc.input.trim(),
      output: tc.output.trim(),
      isSample: tc.isSample,
      explanation: tc.explanation.trim() || undefined
    })).filter(tc => tc.input && tc.output);

    if (formattedTestCases.length === 0) {
      toast.error("Please provide at least one valid test case.");
      return;
    }

    // Dynamic Starter Code generation based on Title or Function name
    const normalizedName = (judgeType === "function" && functionName)
      ? functionName.trim()
      : title.toLowerCase().replace(/[^a-zA-Z0-9]/g, "").replace(/^[0-9]+/, "");

    const starterCode = [
      {
        language: "javascript",
        code: `// Starter template for ${title}\nfunction ${normalizedName || "solution"}(inputs) {\n    // Write your code here\n    return null;\n}`
      },
      {
        language: "python",
        code: `# Starter template for ${title}\ndef ${normalizedName || "solution"}(inputs):\n    # Write your code here\n    pass`
      },
      {
        language: "cpp",
        code: `// Starter template for ${title}\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> ${normalizedName || "solution"}(vector<int>& nums, int target) {\n        // Write your code here\n        return {};\n    }\n};`
      }
    ];

    try {
      await createProblem({
        title: title.trim(),
        difficulty,
        category: category.trim(),
        tags,
        description: description.trim(),
        constraints: formattedConstraints,
        starterCode,
        testCases: formattedTestCases,
        judgeType,
        timeLimit,
        memoryLimit,
        functionName: judgeType === "function" ? functionName.trim() : undefined,
        checkerCode: judgeType === "custom" ? checkerCode.trim() : undefined,
        acceptance: "100%"
      }).unwrap();

      toast.success("Problem challenge created successfully!");

      // Reset Form State and Navigate back
      navigate("/problems");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create problem. Please try again.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative min-h-screen"
    >
      <AppHeader title="Create Challenge" subtitle="Design a custom technical puzzle for the Problem Bank" />

      <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
        {/* Tab Selection */}
        <Card className="border-border/40 bg-background/40 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl">
          <CardContent className="p-6 space-y-6">
            <div className="flex gap-2 p-1 bg-muted/20 border border-border/20 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={cn(
                  "flex-1 py-3 rounded-lg font-black text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2",
                  activeTab === "details"
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/10"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Sparkles size={14} />
                1. Core Details
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("tests")}
                className={cn(
                  "flex-1 py-3 rounded-lg font-black text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2",
                  activeTab === "tests"
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/10"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Layers size={14} />
                2. Unit Test Cases
              </button>
            </div>

            <form className="space-y-6">
              <AnimatePresence mode="wait">
                {activeTab === "details" ? (
                  <motion.div
                    key="details-tab"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    {/* Title & Category */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="title" className="text-xs font-black uppercase tracking-wider text-muted-foreground">Title</Label>
                        <Input
                          id="title"
                          placeholder="e.g. Two Sum"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="category" className="text-xs font-black uppercase tracking-wider text-muted-foreground">Category</Label>
                        <div className="relative w-full">
                          <select
                            id="category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full bg-background/40 border border-border/40 focus:border-primary/40 focus:ring-2 focus:ring-primary/20 rounded-xl h-11 font-medium pl-4 pr-10 text-sm cursor-pointer outline-none transition-all appearance-none text-foreground dark:bg-card/50"
                            required
                          >
                            <option value="" disabled className="bg-background text-foreground">Select a category</option>
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c} className="bg-background text-foreground py-2">
                                {c}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground transition-transform" />
                        </div>
                      </div>
                    </div>

                    {/* Difficulty segmented control */}
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-wider text-muted-foreground">Difficulty Level</Label>
                      <div className="grid grid-cols-3 gap-3">
                        {(["Easy", "Medium", "Hard"] as const).map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => setDifficulty(level)}
                            className={cn(
                              "py-3 rounded-xl font-black text-xs uppercase tracking-wider border transition-all cursor-pointer text-center",
                              difficulty === level
                                ? level === "Easy"
                                  ? "bg-green-500/10 text-green-500 border-green-500/30"
                                  : level === "Medium"
                                    ? "bg-orange-500/10 text-orange-500 border-orange-500/30"
                                    : "bg-red-500/10 text-red-500 border-red-500/30"
                                : "bg-background/30 border-border/40 text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {level}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Tag Input */}
                    <div className="space-y-2">
                      <Label htmlFor="tags" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Tags className="size-3.5" /> Tags
                      </Label>
                      <div className="flex gap-3">
                        <Input
                          id="tags"
                          placeholder="e.g. hash-table (Press '+' to add)"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddTag();
                            }
                          }}
                          className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                        />
                        <Button
                          type="button"
                          onClick={handleAddTag}
                          variant="outline"
                          className="rounded-xl border-border/40 bg-background/50 hover:bg-primary/5 cursor-pointer size-11 shrink-0"
                          size="icon"
                        >
                          <Plus className="size-5" />
                        </Button>
                      </div>
                      {tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              onClick={() => handleRemoveTag(tag)}
                              className="font-bold text-[9px] uppercase tracking-widest bg-muted/50 border border-border/40 cursor-pointer hover:bg-destructive hover:text-destructive-foreground hover:border-destructive/30 rounded-lg px-2.5 py-1"
                            >
                              {tag} &times;
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Judging Configuration */}
                    <div className="p-6 border border-border/30 bg-muted/5 backdrop-blur-md rounded-2xl space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                        <Sparkles size={14} className="text-primary animate-pulse" />
                        Judging Architecture Configuration
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="judgeType" className="text-xs font-black uppercase tracking-wider text-muted-foreground">Evaluation Strategy</Label>
                          <div className="relative w-full">
                            <select
                              id="judgeType"
                              value={judgeType}
                              onChange={(e) => setJudgeType(e.target.value as any)}
                              className="w-full bg-background/40 border border-border/40 focus:border-primary/40 focus:ring-2 focus:ring-primary/20 rounded-xl h-11 font-medium pl-4 pr-10 text-sm cursor-pointer outline-none transition-all appearance-none text-foreground dark:bg-card/50"
                            >
                              <option value="exact" className="bg-background text-foreground">Exact Output Match (String matching)</option>
                              <option value="custom" className="bg-background text-foreground">Custom JavaScript Checker (Dynamic validator)</option>
                              <option value="function" className="bg-background text-foreground">Function-Based Testing (LeetCode style)</option>
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                          </div>
                        </div>

                        {/* Constraints limits */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="timeLimit" className="text-xs font-black uppercase tracking-wider text-muted-foreground">Time Limit (ms)</Label>
                            <Input
                              id="timeLimit"
                              type="number"
                              value={timeLimit}
                              onChange={(e) => setTimeLimit(parseInt(e.target.value) || 2000)}
                              className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                              min={100}
                              max={10000}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="memoryLimit" className="text-xs font-black uppercase tracking-wider text-muted-foreground">RAM Limit (MB)</Label>
                            <Input
                              id="memoryLimit"
                              type="number"
                              value={memoryLimit}
                              onChange={(e) => setMemoryLimit(parseInt(e.target.value) || 128)}
                              className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-medium"
                              min={16}
                              max={1024}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Strategy Dependent Input Forms */}
                      {judgeType === "function" && (
                        <div className="space-y-2 pt-2 border-t border-border/10">
                          <Label htmlFor="functionName" className="text-xs font-black uppercase tracking-wider text-primary">Target Function Name</Label>
                          <Input
                            id="functionName"
                            placeholder="e.g. twoSum"
                            value={functionName}
                            onChange={(e) => setFunctionName(e.target.value)}
                            className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl h-11 font-mono text-sm"
                            required
                          />
                          <p className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-wider">
                            The user will only write this core function. Input parameters will be passed as unpacked arguments dynamically.
                          </p>
                        </div>
                      )}

                      {judgeType === "custom" && (
                        <div className="space-y-2 pt-2 border-t border-border/10">
                          <Label htmlFor="checkerCode" className="text-xs font-black uppercase tracking-wider text-primary">Custom Verification Script (JavaScript)</Label>
                          <Textarea
                            id="checkerCode"
                            placeholder="(actual, expected) => { return actual.trim() === expected.trim(); }"
                            value={checkerCode}
                            onChange={(e) => setCheckerCode(e.target.value)}
                            className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl min-h-[120px] font-mono text-xs leading-relaxed"
                            required
                          />
                          <p className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-wider">
                            Provide a valid JavaScript arrow function that compares raw actual output against expected output and returns a boolean.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between w-full">
                        <Label htmlFor="description" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                          <FileText className="size-3.5" /> Description (Markdown Enabled)
                        </Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <button
                              type="button"
                              className="text-muted-foreground hover:text-primary transition-colors cursor-pointer p-0.5 rounded-md hover:bg-muted/40 flex items-center justify-center outline-none"
                              title="Markdown Guide"
                            >
                              <HelpCircle className="size-4" />
                            </button>
                          </PopoverTrigger>
                          <PopoverContent align="end" className="w-80 rounded-2xl bg-background/95 backdrop-blur-2xl border border-border/40 p-4 shadow-2xl z-50">
                            <PopoverHeader className="pb-2 border-b border-border/10">
                              <PopoverTitle className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-1.5">
                                <FileText className="size-3.5" /> Markdown Cheat Sheet
                              </PopoverTitle>
                              <PopoverDescription className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                                Guide to formatting your description
                              </PopoverDescription>
                            </PopoverHeader>
                            <div className="space-y-3 pt-3 text-xs leading-relaxed">
                              <div className="space-y-1">
                                <p className="font-bold text-[10px] uppercase text-muted-foreground/80">Headers</p>
                                <code className="block bg-muted/40 border border-border/20 px-2 py-1 rounded-md text-[10px] font-mono">### Heading</code>
                              </div>
                              <div className="space-y-1">
                                <p className="font-bold text-[10px] uppercase text-muted-foreground/80">Text Formats</p>
                                <code className="block bg-muted/40 border border-border/20 px-2 py-1 rounded-md text-[10px] font-mono">**bold** or *italic*</code>
                              </div>
                              <div className="space-y-1">
                                <p className="font-bold text-[10px] uppercase text-muted-foreground/80">Lists</p>
                                <code className="block bg-muted/40 border border-border/20 px-2 py-1 rounded-md text-[10px] font-mono">* Bullet point 1</code>
                                <code className="block bg-muted/40 border border-border/20 px-2 py-1 rounded-md text-[10px] font-mono">- Bullet point 2</code>
                              </div>
                              <div className="space-y-1">
                                <p className="font-bold text-[10px] uppercase text-muted-foreground/80">Code blocks & Inline</p>
                                <code className="block bg-muted/40 border border-border/20 px-2 py-1 rounded-md text-[10px] font-mono">`inline code`</code>
                                <pre className="block bg-muted/40 border border-border/20 px-2 py-1.5 rounded-md text-[9px] font-mono leading-tight text-foreground/85">
                                  {"```javascript\nconst a = 1;\n```"}
                                </pre>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                      <Textarea
                        id="description"
                        placeholder="### Task details&#10;Given an array of integers `nums`..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl min-h-[160px] font-medium text-xs leading-relaxed resize-none"
                        required
                      />
                    </div>

                    {/* Constraints */}
                    <div className="space-y-2">
                      <Label htmlFor="constraints" className="text-xs font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Layers className="size-3.5" /> Constraints (One per line)
                      </Label>
                      <Textarea
                        id="constraints"
                        placeholder="1 <= nums.length <= 10^5&#10;-10^9 <= nums[i] <= 10^9"
                        value={constraintInput}
                        onChange={(e) => setConstraintInput(e.target.value)}
                        className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-xl min-h-[100px] font-medium text-xs leading-relaxed"
                      />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="tests-tab"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="flex justify-between items-center pb-2 border-b border-border/10">
                      <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">Test Assertions List</h4>
                      <Button
                        type="button"
                        onClick={handleAddTestCase}
                        variant="outline"
                        size="sm"
                        className="rounded-lg border-border/40 bg-background/50 hover:bg-primary/5 font-black text-[10px] uppercase tracking-widest h-9 cursor-pointer"
                      >
                        <Plus className="size-3.5 mr-1.5" /> Add Test Case
                      </Button>
                    </div>

                    <div className="space-y-4 max-h-[55vh] overflow-y-auto pr-1">
                      {testCases.map((tc, idx) => (
                        <div
                          key={idx}
                          className="p-4 bg-muted/10 border border-border/30 rounded-xl space-y-4 relative group"
                        >
                          {/* Header */}
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">Assertion #{idx + 1}</span>
                            <div className="flex items-center gap-3">
                              <label className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted-foreground cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={tc.isSample}
                                  onChange={(e) => handleUpdateTestCase(idx, "isSample", e.target.checked)}
                                  className="accent-primary size-3.5 rounded border-border/40"
                                />
                                Sample Case
                              </label>
                              {testCases.length > 1 && (
                                <Button
                                  type="button"
                                  onClick={() => handleRemoveTestCase(idx)}
                                  variant="ghost"
                                  size="icon"
                                  className="text-muted-foreground hover:text-destructive cursor-pointer size-8 rounded-lg hover:bg-destructive/10"
                                >
                                  <Trash2 className="size-4" />
                                </Button>
                              )}
                            </div>
                          </div>

                          {/* Inputs and expected output */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Input Data</Label>
                              <Input
                                placeholder="e.g. [2,7,11,15], 9"
                                value={tc.input}
                                onChange={(e) => handleUpdateTestCase(idx, "input", e.target.value)}
                                className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-lg h-10 font-mono text-xs"
                                required
                              />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">Expected Output</Label>
                              <Input
                                placeholder="e.g. [0,1]"
                                value={tc.output}
                                onChange={(e) => handleUpdateTestCase(idx, "output", e.target.value)}
                                className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-lg h-10 font-mono text-xs"
                                required
                              />
                            </div>
                          </div>

                          {/* Explanation */}
                          <div className="space-y-1.5">
                            <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 flex items-center gap-1">
                              Explanation <HelpCircle className="size-3 text-muted-foreground/40" />
                            </Label>
                            <Input
                              placeholder="Explain why this input maps to the expected output (optional)"
                              value={tc.explanation}
                              onChange={(e) => handleUpdateTestCase(idx, "explanation", e.target.value)}
                              className="bg-background/40 border-border/40 focus-visible:ring-primary/20 rounded-lg h-10 text-xs"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Form Actions Footer */}
              <div className="flex items-center justify-center">
                {activeTab === "details" ? (
                  <Button
                    type="button"
                    onClick={() => setActiveTab("tests")}
                    className="rounded-xl bg-primary hover:scale-[1.02] active:scale-[0.98] transition-all font-black text-xs uppercase tracking-widest cursor-pointer h-11 px-6 flex items-center gap-2"
                  >
                    Proceed to Tests <ArrowRight size={14} />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={() => handleSubmit()}
                    disabled={isLoading}
                    className="rounded-xl bg-primary hover:scale-[1.02] active:scale-[0.98] transition-all font-black text-xs uppercase tracking-widest cursor-pointer h-11 px-6 flex items-center gap-2 shadow-lg shadow-primary/20"
                  >
                    {isLoading ? "Saving Challenge..." : "Create Problem"}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
