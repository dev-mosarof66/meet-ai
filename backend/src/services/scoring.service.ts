/**
 * ELO/XP awarding. Extracted from problem.controller.submitProblemCode so the
 * BullMQ worker can call it after async finalize. Formula matches what the
 * legacy synchronous path used — see [stats-logic.md](../../../stats-logic.md).
 */

import { AppDataSource } from "../data-source";
import { User } from "../models/User.entity";
import { Submission } from "../models/Submission.entity";
import { Problem } from "../models/Problem.entity";

export interface Reward {
    eloGained: number;
    xpGained: number;
    oldElo: number;
    newElo: number;
}

function problemBaseElo(difficulty: string): number {
    if (difficulty === "Easy") return 1000;
    if (difficulty === "Hard") return 1800;
    return 1400; // Medium / default
}

function problemXp(difficulty: string): number {
    if (difficulty === "Easy") return 50;
    if (difficulty === "Hard") return 200;
    return 100; // Medium / default
}

export async function awardForSubmission(sub: Submission): Promise<Reward | null> {
    const userRepo = AppDataSource.getRepository(User);
    const userId = (sub.user as User)?.id;
    const problem = sub.problem as Problem;
    if (!userId || !problem) return null;

    const user = await userRepo.findOne({ where: { id: userId } });
    if (!user) return null;

    const oldElo = user.eloRating;
    const baseElo = problemBaseElo(problem.difficulty || "Medium");

    const expected = 1 / (1 + Math.pow(10, (baseElo - user.eloRating) / 400));
    let eloGained = Math.round(32 * (1 - expected));
    if (eloGained < 2) eloGained = 2;

    const xpGained = problemXp(problem.difficulty || "Medium");

    user.eloRating += eloGained;
    user.xp += xpGained;
    user.level = Math.floor(user.xp / 100) + 1;

    await userRepo.save(user);

    return { eloGained, xpGained, oldElo, newElo: user.eloRating };
}
