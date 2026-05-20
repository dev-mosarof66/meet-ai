import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from "typeorm";
import { User } from "./User.entity";

@Entity("account")
export class Account {
    @PrimaryColumn()
    id!: string;

    @Column()
    accountId!: string;

    @Column()
    providerId!: string;

    @Column()
    userId!: string;

    @ManyToOne(() => User, { onDelete: "CASCADE" })
    user!: User;

    @Column({ nullable: true })
    accessToken?: string;

    @Column({ nullable: true })
    refreshToken?: string;

    @Column({ nullable: true })
    idToken?: string;

    @Column({ type: "timestamptz", nullable: true })
    accessTokenExpiresAt?: Date;

    @Column({ type: "timestamptz", nullable: true })
    refreshTokenExpiresAt?: Date;

    @Column({ nullable: true })
    scope?: string;

    @Column({ nullable: true })
    expiresAt?: Date;

    @Column({ nullable: true })
    password?: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
