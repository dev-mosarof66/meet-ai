import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("mock_tests")
export class MockTest {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    title!: string;

    @Column({ default: "General" })
    company!: string;

    @Column({ default: "90 mins" })
    duration!: string;

    @Column({ default: 10 })
    questions!: number;

    @Column({
        type: "enum",
        enum: ["Easy", "Medium", "Hard"],
        default: "Medium"
    })
    difficulty!: "Easy" | "Medium" | "Hard";

    @Column()
    category!: string;

    @Column({ default: false })
    isLocked!: boolean;

    @Column({ nullable: true })
    stats?: string;

    @Column({ default: "50%" })
    acceptance!: string;

    @Column("simple-array", { nullable: true })
    problems?: string[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
