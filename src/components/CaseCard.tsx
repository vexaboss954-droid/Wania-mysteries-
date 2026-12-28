import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, FileSearch } from 'lucide-react';
import { CaseProgress, MysteryCase } from '../types';

interface CaseCardProps {
  mystery: MysteryCase;
  progress?: CaseProgress;
  onOpen: (caseId: string) => void;
}

export function CaseCard({ mystery, progress, onOpen }: CaseCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const solved = Boolean(progress?.solved);
  const totalReward = mystery.basePoints + (mystery.weeklyBonusPoints ?? 0);

  return (
    <article
      onClick={() => onOpen(mystery.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(mystery.id);
        }
      }}
      role="button"
      tabIndex={0}
      className="group flex flex-col bg-[#111419] border border-[rgba(237,234,226,0.09)] overflow-hidden text-left cursor-pointer transition-colors duration-200 hover:border-[rgba(201,162,91,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A25B]"
    >
      {/* Visual header with strict fallback */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#171B22]">
        {!imgFailed ? (
          <img
            src={mystery.imageUrl}
            alt={mystery.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#171B22] to-[#0E1014] px-6 text-center">
            <FileSearch className="h-8 w-8 text-[#C9A25B]/60" />
            <span className="font-mono-tabular text-xs text-[#9BA1AE]">
              Case No. {mystery.caseNumber}
            </span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#111419] via-[#111419]/25 to-transparent"
        />
        <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between text-xs text-[#EDEAE2]/90">
          <span className="font-mono-tabular tracking-wide">
            Case No. {mystery.caseNumber}
          </span>
          {solved ? (
            <span className="inline-flex items-center gap-1.5 text-[#6CA887] font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Closed
            </span>
          ) : mystery.isWeeklyDrop ? (
            <span className="text-[#DEC080] font-medium">Weekly Drop</span>
          ) : (
            <span className="text-[#9BA1AE]">{mystery.category}</span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-6">
        {/* Clean unboxed metadata row */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#9BA1AE]">
          <span>{mystery.difficulty}</span>
          <span aria-hidden="true">·</span>
          <span>{mystery.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{mystery.estimatedMinutes} min</span>
        </div>

        <h3 className="mt-2.5 font-display text-2xl font-semibold leading-snug text-[#EDEAE2] group-hover:text-[#DEC080] transition-colors">
          {mystery.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-[#9BA1AE] flex-1">
          {mystery.subtitle}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-[rgba(237,234,226,0.08)] pt-4">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono-tabular text-sm font-medium text-[#EDEAE2]">
              {totalReward.toLocaleString()}
            </span>
            <span className="text-xs text-[#9BA1AE]">pts reward</span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C9A25B] whitespace-nowrap">
            {solved ? 'Review Dossier' : progress ? 'Resume Case' : 'Open Case'}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
