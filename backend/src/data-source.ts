import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";

dotenv.config();

const isNeonDb = process.env.DB_URL?.includes("neon.tech");
const isSslEnabled = process.env.DB_SSL === "true" || isNeonDb;

export const AppDataSource = new DataSource({
    type: "postgres",
    url: process.env.DB_URL,
    synchronize: true, // Only for development
    logging: false,
    entities: [__dirname + "/models/*.entity.{js,ts}"],
    migrations: [__dirname + "/migrations/*.{js,ts}"],
    subscribers: [],
    ssl: isSslEnabled ? { rejectUnauthorized: false } : false
});
