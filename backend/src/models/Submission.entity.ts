import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from "typeorm";
import { User } from "./User.entity";
import { Problem } from "./Problem.entity";
import { SubmissionTest } from "./SubmissionTest.entity";

export type Verdict = "AC" | "WA" | "TLE" | "MLE" | "RE" | "CE" | "IE" | "PE";
export type SubmissionStatus = "QUEUED" | "PREPARING" | "RUNNING" | "CHECKING" | "DONE" | "ERROR";

@Entity("submissions")
export class Submission {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => User, { onDelete: "CASCADE" })
    user!: User;

    @ManyToOne(() => Problem, (problem) => problem.submissions, { onDelete: "CASCADE" })
    problem!: Problem;

    @Column({ type: "text", nullable: true })
    code?: string;

    @Column({ default: "javascript" })
    language!: string;

    // Legacy coarse status used across the rest of the app (problem list highlights, etc.).
    // Keep it; we derive it from `verdict` at finalize time.
    @Column({
        type: "enum",
        enum: ["solved", "attempted", "todo"],
        default: "todo"
    })
    status!: "solved" | "attempted" | "todo";

    // New async judging fields ----------------------------------------------

    @Column({
        type: "enum",
        enum: ["QUEUED", "PREPARING", "RUNNING", "CHECKING", "DONE", "ERROR"],
        default: "QUEUED"
    })
    runStatus!: SubmissionStatus;

    @Column({
        type: "enum",
        enum: ["AC", "WA", "TLE", "MLE", "RE", "CE", "IE", "PE"],
        nullable: true
    })
    verdict?: Verdict;

    @Column({ type: "float", default: 0 })
    score!: number;

    @Column({ type: "int", nullable: true })
    maxTimeMs?: number;

    @Column({ type: "int", nullable: true })
    maxMemoryKb?: number;

    @Column({ type: "text", nullable: true })
    compileLog?: string;

    @Column("simple-array", { nullable: true })
    judge0Tokens?: string[];

    @Column({ type: "timestamp", nullable: true })
    judgedAt?: Date;

    @OneToMany(() => SubmissionTest, (t) => t.submission, { cascade: true })
    tests!: SubmissionTest[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
