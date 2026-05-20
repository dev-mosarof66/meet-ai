import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from "typeorm";
import { User } from "./User.entity";

@Entity("peer_rooms")
export class PeerRoom {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => User, { onDelete: "CASCADE" })
    host!: User;

    @Column()
    title!: string;

    @Column({
        type: "enum",
        enum: ["Low", "Medium", "High"],
        default: "Medium"
    })
    intensity!: "Low" | "Medium" | "High";

    @Column({ default: "English" })
    language!: string;

    @Column("simple-array", { nullable: true })
    tags?: string[];

    @Column({ default: 1 })
    participants!: number;

    @Column({ default: 2 })
    maxParticipants!: number;

    @Column({
        type: "enum",
        enum: ["Live", "Starting", "Finished"],
        default: "Live"
    })
    status!: "Live" | "Starting" | "Finished";

    @Column("simple-array", { nullable: true })
    problemIds?: string[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
