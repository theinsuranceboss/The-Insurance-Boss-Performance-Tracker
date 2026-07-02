import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, BookOpen, FileText, Wrench, Shield, ChevronDown, ChevronRight } from "lucide-react";

interface OnboardingProps {
  repId: string;
}

const categoryConfig = {
  setup: { label: "Setup", color: "bg-blue-100 text-blue-700", icon: Wrench },
  training: { label: "Training", color: "bg-green-100 text-green-700", icon: BookOpen },
  tools: { label: "Tools", color: "bg-purple-100 text-purple-700", icon: FileText },
  compliance: { label: "Compliance", color: "bg-yellow-100 text-yellow-700", icon: Shield },
};

export function Onboarding({ repId }: OnboardingProps) {
  const steps = useAppStore((state) => state.onboardingSteps);
  const onboardingProgress = useAppStore((state) => state.onboardingProgress);
  const updateOnboardingProgress = useAppStore((state) => state.updateOnboardingProgress);

  const repProgress = onboardingProgress.filter((p) => p.repId === repId);

  const completedCount = repProgress.filter((p) => p.completed).length;
  const totalCount = steps.length;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleToggleStep = (stepId: string) => {
    const existing = repProgress.find((p) => p.stepId === stepId);
    const isCompleted = existing?.completed || false;
    
    updateOnboardingProgress({
      stepId,
      repId,
      completed: !isCompleted,
      completedAt: !isCompleted ? new Date().toISOString() : undefined,
      notes: existing?.notes,
    });
  };

  const groupedByCategory = steps.reduce((acc, step) => {
    if (!acc[step.category]) acc[step.category] = [];
    acc[step.category].push(step);
    return acc;
  }, {} as Record<string, typeof steps>);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          Onboarding Checklist
        </CardTitle>
        <CardDescription>
          Step-by-step onboarding process ({completedCount}/{totalCount} completed)
        </CardDescription>
        <Progress value={percentage} className="h-2" />
        <p className="text-sm text-muted-foreground mt-2">{percentage}% Complete</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {Object.entries(groupedByCategory).map(([category, categorySteps]) => {
          const config = categoryConfig[category as keyof typeof categoryConfig];
          const CategoryIcon = config.icon;
          
          return (
            <div key={category} className="space-y-3">
              <div className="flex items-center gap-2">
                <CategoryIcon className="w-4 h-4 text-primary" />
                <h3 className="text-lg font-bold capitalize">{config.label}</h3>
                <Badge className={config.color}>{categorySteps.length} steps</Badge>
              </div>
              <div className="space-y-2 ml-6">
                {categorySteps.map((step) => {
                  const isCompleted = repProgress.find((p) => p.stepId === step.id)?.completed || false;
                  return (
                    <div
                      key={step.id}
                      className={`flex items-start gap-3 p-4 rounded-lg border border-border transition-all hover:bg-muted/50 cursor-pointer ${
                        isCompleted ? "bg-green-50 border-green-200" : "bg-muted/30"
                      }`}
                      onClick={() => handleToggleStep(step.id)}
                    >
                      <div className="mt-0.5">
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-semibold ${isCompleted ? "line-through text-muted-foreground" : "text-foreground"}`}>
                          {step.title}
                        </h4>
                        <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
