import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from "typeorm";
import { User } from "./User.entity";

@Entity("interview_sessions")
export class InterviewSession {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({
        type: "enum",
        enum: ["AI Interview", "Peer Interview"],
        default: "AI Interview"
    })
    type!: "AI Interview" | "Peer Interview";

    @Column()
    title!: string;

    @ManyToOne(() => User, { onDelete: "CASCADE" })
    host!: User;

    @ManyToOne(() => User, { nullable: true, onDelete: "SET NULL" })
    partner?: User | null;

    @Column({ nullable: true })
    partnerName?: string; // Cache partner name if peer isn't a registered user

    @Column()
    time!: string; // Stored as human-friendly string or exact ISO timestamp

    @Column({ default: "45 mins" })
    duration!: string;

    @Column({
        type: "enum",
        enum: ["ready", "scheduled", "completed"],
        default: "scheduled"
    })
    status!: "ready" | "scheduled" | "completed";

    @Column()
    category!: string; // "AI" or "Peer"

    @Column({ default: "General" })
    company!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
