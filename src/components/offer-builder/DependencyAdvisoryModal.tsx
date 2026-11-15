"use client";

import React from "react";
import { DependencyRule } from "@/types/offer-builder";
import { AlertTriangle, Lightbulb, Check, X, ArrowRight } from "lucide-react";

interface DependencyAdvisoryModalProps {
  rule: DependencyRule | null;
  onDismiss: () => void;
  onAcceptRecommendation: (serviceSlug: string, optionId?: string) => void;
  onRecordAnswer: (ruleCode: string, answerText: string) => void;
}

export function DependencyAdvisoryModal({
  rule,
  onDismiss,
  onAcceptRecommendation,
  onRecordAnswer,
}: DependencyAdvisoryModalProps) {
  if (!rule) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-slate-900 border border-amber-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl text-left">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400 block">
              Strategic Advisory · {rule.ruleCode}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-white">
              {rule.promptQuestionText}
            </h3>
          </div>
        </div>

        {/* Message */}
        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
          {rule.advisoryMessageMarkdown}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          {rule.recommendedServiceSlug && (
            <button
              type="button"
              onClick={() => {
                onAcceptRecommendation(
                  rule.recommendedServiceSlug!,
                  rule.recommendedOptionId
                );
                onRecordAnswer(rule.ruleCode, "accepted_recommendation");
                onDismiss();
              }}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Add Recommended Complementary Service</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onRecordAnswer(rule.ruleCode, "bypassed_with_existing_setup");
              onDismiss();
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            I Already Have This Covered / Keep Selection
          </button>
        </div>
      </div>
    </div>
  );
}
