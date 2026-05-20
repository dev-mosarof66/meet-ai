import { betterAuth } from "better-auth";
import { magicLink } from "better-auth/plugins";
import { Pool } from "pg";
import { Resend } from "resend";
import dotenv from "dotenv";

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

export const auth = betterAuth({
    database: new Pool({
        connectionString: process.env.DB_URL,
        ssl: {
            rejectUnauthorized: false
        }
    }),
    emailAndPassword: {
        enabled: true,
    },
    user: {
        additionalFields: {
            username: {
                type: "string",
                required: false,
            },
            eloRating: {
                type: "number",
                defaultValue: 1200,
            },
            xp: {
                type: "number",
                defaultValue: 0,
            },
            level: {
                type: "number",
                defaultValue: 1,
            },
        },
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        },
    },
    plugins: [
        magicLink({
            sendMagicLink: async ({ email, url, token }, request) => {
                console.log(`Sending magic link to ${email}: ${url}`);
                const { data, error } = await resend.emails.send({
                    from: "MeetAI <onboarding@resend.dev>", // Replace with your domain in production
                    to: process.env.NODE_ENV === "development" ? "fakeinset@gmail.com" : email,
                    subject: "Magic Link for MeetAI",
                    html: `
                        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                            <h1 style="color: #333;">Welcome to MeetAI</h1>
                            <p>Click the button below to sign in to your account. This link will expire in 10 minutes.</p>
                            <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: #007bff; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold;">Sign In</a>
                            <p style="margin-top: 24px; color: #666; font-size: 14px;">If you didn't request this email, you can safely ignore it.</p>
                        </div>
                    `,
                });

                if (error) {
                    console.error("Failed to send magic link email:", error);
                    throw new Error("Failed to send magic link email");
                }
            },
        }),
    ],
    trustedOrigins: [process.env.FRONTEND_URL || "http://localhost:5173"],
});
