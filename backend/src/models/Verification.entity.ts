import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

@Entity("verification")
export class Verification {
    @PrimaryColumn()
    id!: string;

    @Column()
    identifier!: string;

    @Column()
    value!: string;

    @Column()
    expiresAt!: Date;

    @CreateDateColumn({ nullable: true })
    createdAt?: Date;

    @UpdateDateColumn({ nullable: true })
    updatedAt?: Date;
}
