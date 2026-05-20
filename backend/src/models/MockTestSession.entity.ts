import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { User } from "./User.entity";
import { MockTest } from "./MockTest.entity";

export type SessionStatus = "started" | "submitted" | 'ongoing';

@Entity("mock_test_sessions")
export class MockTestSession {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column("text")
    userId!: string;

    @ManyToOne(() => User, { onDelete: "CASCADE" })
    @JoinColumn({ name: "userId" })
    user?: User;

    @Column("uuid")
    mockTestId!: string;

    @ManyToOne(() => MockTest, { onDelete: "CASCADE" })
    @JoinColumn({ name: "mockTestId" })
    mockTest?: MockTest;

    @Column("int")
    timeRemaining!: number;

    @Column("int", { default: 0 })
    strikes!: number;

    @Column({
        type: "enum",
        enum: ["started", "submitted", "abandoned", "timed_out"],
        default: "started"
    })
    status!: SessionStatus;

    @Column("jsonb", { default: {} })
    savedCode!: Record<string, { language: string; code: string }>;

    @CreateDateColumn({ type: "timestamptz" })
    createdAt!: Date;

    @UpdateDateColumn({ type: "timestamptz" })
    updatedAt!: Date;
}
