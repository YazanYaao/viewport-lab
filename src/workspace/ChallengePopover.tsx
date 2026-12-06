import { CheckCircle2, Circle } from 'lucide-react';
import type { ChallengeDefinition, CheckResult } from '../curriculum/types';

interface ChallengePopoverProps {
  challenge: ChallengeDefinition;
  moduleChallenges: ChallengeDefinition[];
  solvedChallengeIds: string[];
  checkResults: CheckResult[] | null;
  passedCount: number;
  onSelectChallenge: (challengeId: string) => void;
}

export function ChallengePopover({
  challenge,
  moduleChallenges,
  solvedChallengeIds,
  checkResults,
  passedCount,
  onSelectChallenge,
}: ChallengePopoverProps) {
  const isSolved = solvedChallengeIds.includes(challenge.id);

  return (
    <div className="mt-2 w-96 rounded-xl border border-slate-700 bg-slate-900/95 p-4 shadow-2xl backdrop-blur">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-sky-300">{challenge.title}</span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
            {challenge.difficulty}
          </span>
          {isSolved && (
            <span
              data-testid="challenge-solved-badge"
              className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300"
            >
              ✓ Solved
            </span>
          )}
        </div>
        <select
          aria-label="Select Challenge"
          value={challenge.id}
          onChange={(e) => onSelectChallenge(e.target.value)}
          className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300"
        >
          {moduleChallenges.map((ch) => {
            const solved = solvedChallengeIds.includes(ch.id);
            return (
              <option key={ch.id} value={ch.id}>
                {solved ? `✓ ${ch.title}` : ch.title}
              </option>
            );
          })}
        </select>
      </div>
      <p className="mb-2 text-xs leading-relaxed text-slate-300">{challenge.summary}</p>
      <p className="mb-3 rounded-lg border border-sky-500/20 bg-sky-500/5 p-2.5 text-[11px] leading-relaxed text-sky-100">
        <strong className="font-semibold text-sky-300">Goal:</strong> {challenge.goal}
      </p>

      <div data-testid="checks-panel" className="space-y-2">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <span>Checks</span>
          {checkResults && (
            <span className="font-mono text-sky-300">
              {passedCount}/{checkResults.length} passed
            </span>
          )}
        </div>
        <ul className="space-y-1.5">
          {challenge.checks.map((check) => {
            const result = checkResults?.find((r) => r.checkId === check.id);
            return (
              <li
                key={check.id}
                data-testid={`check-result-${check.id}`}
                className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-[11px]"
              >
                {result?.passed === true ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <Circle
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      result?.passed === false ? 'text-rose-400' : 'text-slate-600'
                    }`}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-slate-200">{check.label}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                    Breakpoint: {check.breakpoint}px
                  </div>
                  {result?.passed === false && result.reason && (
                    <div className="mt-1 text-[10px] text-rose-300">{result.reason}</div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
