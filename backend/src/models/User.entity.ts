import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, BeforeInsert } from "typeorm";
import { randomUUID } from "crypto";
import { Submission } from "./Submission.entity";
import { PeerRoom } from "./PeerRoom.entity";
import { InterviewSession } from "./InterviewSession.entity";

@Entity("user")
export class User {
    @PrimaryColumn("text")
    id!: string;

    @Column("text", { default: "" })
    name!: string;

    @Column("text", { unique: true })
    email!: string;

    @Column("boolean", { name: "emailVerified", default: false })
    emailVerified!: boolean;

    @Column("text", { nullable: true })
    image?: string | null;

    @Column("text", { nullable: true })
    username?: string | null;

    @Column("int", { name: "eloRating", default: 1200 })
    eloRating!: number;

    @Column("int", { default: 0 })
    xp!: number;

    @Column("int", { default: 1 })
    level!: number;

    @OneToMany(() => Submission, (submission) => submission.user)
    submissions?: Submission[];

    @OneToMany(() => PeerRoom, (room) => room.host)
    hostedRooms?: PeerRoom[];

    @OneToMany(() => InterviewSession, (session) => session.host)
    hostedSessions?: InterviewSession[];

    @OneToMany(() => InterviewSession, (session) => session.partner)
    partnerSessions?: InterviewSession[];

    @CreateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
    createdAt!: Date;

    @UpdateDateColumn({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
    updatedAt!: Date;

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = randomUUID();
        }
    }
}
