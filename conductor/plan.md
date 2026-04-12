# Scholar's Ascension: Phase 3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Clean up code, update to latest standards, revamp legacy parts (RaidView), ensure text displays correctly, add more question variety/formats to mathGen.ts, and adjust time limits for different challenges (Abyss, Raid).

**Architecture:** 
- Update `mathGen.ts` to introduce True/False and Scenario-based question formats with randomized numbers and varied text.
- Modify `AbyssBattleView.tsx` to remove the enrage timer, shifting the challenge to pure survival and accuracy.
- Modify `RaidBattleView.tsx` to adjust the timer/damage logic for cooperative play.
- Refactor `RaidView.tsx` to use the `glass-panel` modern aesthetic.

**Tech Stack:** React, Tailwind CSS v4, Framer Motion.

---

### Task 1: Question Variety & Formats

**Files:**
- Modify: `src/lib/mathGen.ts`

- [ ] **Step 1: Add New Question Formats**
Update `mathGen.ts` to generate True/False questions and conceptual scenario questions alongside the existing formula-based ones. Randomize the text to add flavor.

### Task 2: Adjust Challenge Time Limits

**Files:**
- Modify: `src/components/AbyssBattleView.tsx`
- Modify: `src/components/RaidBattleView.tsx`

- [ ] **Step 1: Remove Abyss Timer**
In `AbyssBattleView.tsx`, remove the `enrageTime` and `timeLeft` logic. The Abyss will now test endurance without a time limit, but misses will deal significantly more damage.

- [ ] **Step 2: Adjust Raid Timer**
In `RaidBattleView.tsx`, implement a 30-second "Team Sync" timer. If the timer runs out, the boss deals an AoE attack to all players.

### Task 3: Revamp Legacy Views & Text Display

**Files:**
- Modify: `src/components/RaidView.tsx`
- Modify: `src/components/RaidBattleView.tsx`

- [ ] **Step 1: RaidView Glassmorphism**
Update `RaidView.tsx` to use the `.glass-panel` and `.glass-panel-dark` classes, matching the styling of `DungeonView` and `AcademyView`.

- [ ] **Step 2: Text Display Fixes**
Review `BattleView`, `AbyssBattleView`, and `RaidBattleView` to ensure question text uses `text-balance` or `leading-relaxed` and does not overflow its container on smaller screens.