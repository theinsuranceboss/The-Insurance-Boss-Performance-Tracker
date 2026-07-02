import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface TrainingProgressCardProps {
  repId: string;
}

export function TrainingProgressCard({ repId }: TrainingProgressCardProps) {
  const trainingModules = useAppStore((state) => state.trainingModules);
  const trainingProgress = useAppStore((state) => state.trainingProgress).filter(p => p.repId === repId);
  
  const completedCount = trainingProgress.filter(p => p.status === 'complete').length;
  const totalCount = 33; // User mentioned 33 modules in the prompt and screenshot
  const percent = Math.round((completedCount / totalCount) * 100);
  
  // Find the first not started module for "Currently working on"
  const nextModule = trainingModules.find(m => 
    !trainingProgress.find(p => p.moduleId === m.id && p.status === 'complete')
  );

  const getProgressColor = (p: number) => {
    if (p < 25) return "bg-red-500";
    if (p < 50) return "bg-orange-500";
    if (p < 75) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getCardBg = (p: number) => {
    if (p < 25) return "from-red-600 to-red-700";
    if (p < 50) return "from-orange-500 to-orange-600";
    if (p < 75) return "from-yellow-500 to-yellow-600";
    return "from-green-500 to-green-600";
  };

  return (
    <Card className={`overflow-hidden border-none shadow-lg bg-gradient-to-br ${getCardBg(percent)} text-white`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-black">Your Training Progress</h3>
              <p className="text-white/80 text-sm font-medium">
                {completedCount} of {totalCount} Modules Completed
              </p>
            </div>
          </div>
          <div className="text-3xl font-black">{percent}%</div>
        </div>

        <div className="space-y-4">
          <div className="h-3 w-full bg-white/20 rounded-full overflow-hidden">
            <div 
              className={`h-full bg-white transition-all duration-1000 ease-out`}
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
            <div>
              <p className="text-xs uppercase tracking-wider font-bold opacity-70 mb-1">Currently working on:</p>
              <p className="font-bold text-sm">
                {nextModule ? nextModule.title : "All modules completed! Well done."}
              </p>
            </div>
            {nextModule && (
              <Button variant="secondary" className="bg-white text-primary hover:bg-white/90 font-bold group">
                Resume Training
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
