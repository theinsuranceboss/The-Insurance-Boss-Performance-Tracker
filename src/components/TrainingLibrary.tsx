import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, CheckCircle, Circle, ArrowRight } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";

import { TRAINING_DATA } from "@/lib/training-data";

// Content mapping for the accordion, now comprehensive
const moduleContent = Object.fromEntries(
  TRAINING_DATA.map(mod => [mod.id, mod.content])
);


export function TrainingLibrary() {
  const user = useAppStore((state) => state.user);
  const repId = user?.id || "";
  const trainingModules = useAppStore((state) => state.trainingModules);
  const trainingProgress = useAppStore((state) => state.trainingProgress).filter(p => p.repId === repId);
  const toggleComplete = useAppStore((state) => state.toggleTrainingModule);

  const isCompleted = (id: string) => {
    return trainingProgress.find(p => p.moduleId === id)?.status === 'complete';
  };

  const completedCount = trainingProgress.filter(p => p.status === 'complete').length;

  return (
    <div className="space-y-6">
      <Card className="border-border shadow-sm bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <BookOpen className="w-6 h-6 text-primary" />
            Training Library
          </CardTitle>
          <CardDescription>
            Master the Sales Success Guide with these essential modules.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Accordion type="single" collapsible className="space-y-4">
          {trainingModules.map((mod) => (
            <AccordionItem key={mod.id} value={mod.id} className="bg-card border border-border rounded-xl px-4">
              <AccordionTrigger className="hover:no-underline py-4">
                <div className="flex items-center gap-4 text-left">
                  {isCompleted(mod.id) ? (
                    <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground shrink-0" />
                  )}
                  <div>
                    <h4 className="font-bold">{mod.title}</h4>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{mod.day}</span>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <p className="text-sm text-muted-foreground mb-4 border-l-2 border-primary/20 pl-4 py-2 bg-muted/30 italic">
                  {mod.description}
                </p>
                <div className="space-y-4">
                  {(moduleContent[mod.id as keyof typeof moduleContent] || []).map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <h5 className="text-sm font-bold flex items-center gap-2">
                        <ArrowRight className="w-3 h-3 text-primary" />
                        {item.title}
                      </h5>
                      <p className="text-xs text-foreground bg-muted/50 p-3 rounded-lg leading-relaxed whitespace-pre-wrap">
                        {item.script}
                      </p>
                    </div>
                  ))}
                  {!moduleContent[mod.id as keyof typeof moduleContent] && (
                    <p className="text-xs text-muted-foreground italic">Video and script content for this module is being updated.</p>
                  )}
                </div>
                <Button 
                  onClick={() => toggleComplete(repId, mod.id)}
                  variant={isCompleted(mod.id) ? "outline" : "default"}
                  className="w-full mt-6"
                >
                  {isCompleted(mod.id) ? "Mark as Incomplete" : "Mark as Completed"}
                </Button>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="space-y-6">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Your Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl font-black">{completedCount} / 33</span>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  {Math.round((completedCount / 33) * 100)}% Complete
                </Badge>
              </div>
              <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-500" 
                  style={{ width: `${(completedCount / 33) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-border shadow-sm bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Training Focus</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Consistency is key. Aim to complete at least 2 modules per week to stay on track. Use the scripts in live calls to build muscle memory.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
