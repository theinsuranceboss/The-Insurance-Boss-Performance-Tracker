import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { BookOpenCheck, Users, TrendingUp, CheckCircle2, Clock, Circle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function AdminTrainingDashboard() {
  const navigate = useNavigate();
  const reps = useAppStore((state) => state.reps);
  const trainingModules = useAppStore((state) => state.trainingModules);
  const trainingProgress = useAppStore((state) => state.trainingProgress);

  const getRepProgress = (repId: string) => {
    const repProgress = trainingProgress.filter((p) => p.repId === repId);
    const completed = repProgress.filter((p) => p.status === "complete").length;
    const pending = repProgress.filter((p) => p.status === "pending").length;
    const notStarted = trainingModules.length - repProgress.length;
    const percentage = trainingModules.length > 0 ? Math.round((completed / trainingModules.length) * 100) : 0;
    return { completed, pending, notStarted, percentage };
  };

  const overallStats = {
    totalModules: trainingModules.length,
    totalReps: reps.length,
    avgCompletion: reps.length > 0
      ? Math.round(reps.reduce((acc, rep) => acc + getRepProgress(rep.id).percentage, 0) / reps.length)
      : 0,
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpenCheck className="w-5 h-5 text-primary" />
            Training Dashboard
          </CardTitle>
          <CardDescription>Overview of all team members' training progress</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Overall Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-muted/30">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <BookOpenCheck className="w-8 h-8 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Modules</p>
                    <p className="text-2xl font-bold">{overallStats.totalModules}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Users className="w-8 h-8 text-blue-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Team Members</p>
                    <p className="text-2xl font-bold">{overallStats.totalReps}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-green-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Completion</p>
                    <p className="text-2xl font-bold">{overallStats.avgCompletion}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Individual Rep Progress */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold">Team Member Progress</h3>
            {reps.map((rep) => {
              const progress = getRepProgress(rep.id);
              return (
                <Card key={rep.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-foreground">{rep.name}</h4>
                        <p className="text-sm text-muted-foreground capitalize">{rep.role} - {rep.team}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/admin/training/${rep.id}`)}
                      >
                        View Details
                      </Button>
                    </div>
                    <Progress value={progress.percentage} className="h-2 mb-2" />
                    <div className="flex gap-4 text-sm">
                      <span className="flex items-center gap-1 text-green-600">
                        <CheckCircle2 className="w-3 h-3" /> {progress.completed} Complete
                      </span>
                      <span className="flex items-center gap-1 text-yellow-600">
                        <Clock className="w-3 h-3" /> {progress.pending} Pending
                      </span>
                      <span className="flex items-center gap-1 text-gray-600">
                        <Circle className="w-3 h-3" /> {progress.notStarted} Not Started
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
