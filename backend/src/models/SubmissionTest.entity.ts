import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Index } from "typeorm";
import { Submission, type Verdict } from "./Submission.entity";

/**
 * One row per (submission, test) pair. Populated as Judge0 webhooks arrive.
 * Composite PK on (submissionId, testIdx) gives us idempotent upserts.
 */
@Entity("submission_tests")
export class SubmissionTest {
    @PrimaryColumn("uuid")
    submissionId!: string;

    @PrimaryColumn({ type: "int" })
    testIdx!: number;

    @ManyToOne(() => Submission, (s) => s.tests, { onDelete: "CASCADE" })
    @JoinColumn({ name: "submissionId" })
    submission!: Submission;

    @Index()
    @Column({ nullable: true })
    judge0Token?: string;

    @Column({
        type: "enum",
        enum: ["AC", "WA", "TLE", "MLE", "RE", "CE", "IE", "PE"],
        nullable: true
    })
    verdict?: Verdict;

    @Column({ type: "float", default: 0 })
    score!: number;

    @Column({ type: "int", nullable: true })
    timeMs?: number;

    @Column({ type: "int", nullable: true })
    memoryKb?: number;

    @Column({ type: "text", nullable: true })
    checkerMsg?: string;
}
