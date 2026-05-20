import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { Submission } from "./Submission.entity";

export interface StarterCodeTemplate {
    language: string;
    code: string;
}

export interface TestCase {
    input: string;
    output: string;
    isSample: boolean;
    explanation?: string;
}

@Entity("problems")
export class Problem {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    title!: string;

    @Column({
        type: "enum",
        enum: ["Easy", "Medium", "Hard"],
        default: "Medium"
    })
    difficulty!: "Easy" | "Medium" | "Hard";

    @Column()
    category!: string;

    @Column({ default: "50%" })
    acceptance!: string;

    @Column("simple-array", { nullable: true })
    tags?: string[];

    @Column({ type: "text", nullable: true })
    description?: string; // Markdown formatted problem description

    @Column("simple-array", { nullable: true })
    constraints?: string[]; // e.g., ["1 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9"]

    @Column("json", { nullable: true })
    starterCode?: StarterCodeTemplate[]; // Multi-language code boilerplates

    @Column("json", { nullable: true })
    testCases?: TestCase[]; // Collection of test cases (some marked as sample/public)

    @Column({
        type: "enum",
        enum: ["exact", "custom", "function"],
        default: "exact"
    })
    judgeType!: "exact" | "custom" | "function";

    @Column({
        type: "enum",
        enum: ["exact", "token", "token_sort", "float"],
        default: "token"
    })
    checkerKind!: "exact" | "token" | "token_sort" | "float";

    @Column("json", { nullable: true })
    checkerConfig?: Record<string, any>; // e.g. { epsilon: 1e-6 } for float

    @Column("simple-array", { default: "javascript,python" })
    languageSupport!: string[]; // e.g. ["javascript", "python"]

    @Column("simple-array", { nullable: true })
    allowedLangs?: string[]; // optional explicit allow-list (subset of languageSupport)

    @Column({ nullable: true })
    functionName?: string; // e.g., "twoSum" for function judging

    @Column({ type: "text", nullable: true })
    checkerCode?: string; // Custom JS script for custom checkers

    @Column({ type: "float", default: 2000 })
    timeLimit!: number; // Timeout in milliseconds (e.g. 2000ms)

    @Column({ type: "int", default: 128 })
    memoryLimit!: number; // RAM Limit in MB (e.g. 128MB)

    @OneToMany(() => Submission, (submission) => submission.problem)
    submissions!: Submission[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
