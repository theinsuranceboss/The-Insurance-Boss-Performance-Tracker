import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TRAINING_DATA } from "@/lib/training-data";

interface TrainingScheduleProps {
  repId: string;
  isAdmin?: boolean;
}

const categories = [
  { title: 'Core Process', range: '1-6', start: 0, end: 6 },
  { title: 'Objections & Mindset', range: '7-13', start: 6, end: 13 },
  { title: 'Personal Branding & Assets', range: '14-17', start: 13, end: 17 },
  { title: 'Closing & Advanced', range: '18-24', start: 17, end: 24 },
  { title: 'Procedures & Life', range: '25-28', start: 24, end: 28 },
  { title: 'Deep Dives & Habits', range: '29-33', start: 28, end: 33 },
];

// Content mapping for detailed view (expanded scripts), now comprehensive
const moduleContent = Object.fromEntries(
  TRAINING_DATA.map(mod => [mod.id, mod.content])
);


export function TrainingSchedule({ repId, isAdmin = false }: TrainingScheduleProps) {
  const modules = useAppStore((state) => state.trainingModules);
  const trainingProgress = useAppStore((state) => state.trainingProgress);
  const updateTrainingProgress = useAppStore((state) => state.updateTrainingProgress);
  const [activeTab, setActiveTab] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const repProgress = trainingProgress.filter((p) => p.repId === repId);

  const getStatus = (moduleId: string) => {
    const progress = repProgress.find((p) => p.moduleId === moduleId);
    return progress?.status || "not_started";
  };

  const currentCat = categories[activeTab];
  const activeModules = modules.slice(currentCat.start, currentCat.end);

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'complete': return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none px-3 font-bold text-[10px]">COMPLETED</Badge>;
      case 'pending': return <Badge className="bg-sky-100 text-sky-700 hover:bg-sky-100 border-none px-3 font-bold text-[10px]">IN PROGRESS</Badge>;
      default: return <Badge className="bg-gray-100 text-gray-500 hover:bg-gray-100 border-none px-3 font-bold text-[10px]">NOT STARTED</Badge>;
    }
  };

  return (
    <div className="space-y-8 py-4">
      <h1 className="text-3xl font-medium text-slate-800 tracking-tight pl-2">
        Sales Success Guide - Complete Training Map
      </h1>

      <Tabs value={String(activeTab)} onValueChange={(v) => setActiveTab(parseInt(v))} className="w-full">
        <TabsList className="bg-transparent border-b border-slate-200 w-full justify-start rounded-none h-auto p-0 mb-10 gap-8">
          {categories.map((cat, i) => (
            <TabsTrigger 
              key={i} 
              value={String(i)} 
              className="px-6 py-3 text-sm font-medium border-none data-[state=active]:bg-[#083b9c] data-[state=active]:text-white rounded-md text-slate-600 transition-all"
            >
              {cat.title}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className="relative space-y-6 pt-2 pb-10">
          {/* Vertical Dotted Line */}
          <div className="absolute left-[24px] top-6 bottom-10 w-[2px] border-l-2 border-dotted border-slate-300"></div>

          {activeModules.map((mod, idx) => {
            const globalIdx = currentCat.start + idx + 1;
            const status = getStatus(mod.id);
            const isComplete = status === "complete";
            const isPending = status === "pending";
            const isExpanded = expandedId === mod.id;

            return (
              <div key={mod.id} className="relative pl-16 group">
                {/* Timeline Node */}
                <div className={`absolute left-0 top-0 w-12 h-12 rounded-full border-[3px] flex items-center justify-center z-10 transition-colors
                  ${isComplete ? 'bg-[#10b981] border-[#10b981] text-white shadow-sm' : 
                    isPending ? 'bg-[#083b9c] border-[#083b9c] text-white shadow-sm' : 
                    'bg-white border-[#cbd5e1] text-slate-400'}`}>
                  {isComplete ? <Check className="w-6 h-6 stroke-[3]" /> : <span className="text-lg font-bold">{globalIdx}</span>}
                </div>

                {/* Module Card */}
                <Card 
                  className={`border transition-all cursor-pointer overflow-hidden
                    ${isExpanded ? 'ring-1 ring-[#083b9c] border-[#083b9c] shadow-lg translate-x-1' : 'border-slate-200 hover:shadow-md hover:translate-x-1 shadow-sm'}`}
                  onClick={() => setExpandedId(isExpanded ? null : mod.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1 space-y-2">
                        <h3 className="text-xl font-medium text-slate-800">
                          {mod.title}
                        </h3>
                        <p className="text-base text-slate-500 font-normal leading-relaxed">{mod.description}</p>
                      </div>
                      <div className="shrink-0 mt-1 flex flex-col items-end gap-2" onClick={e => e.stopPropagation()}>
                        {getStatusBadge(status)}
                        <Select
                          value={status}
                          onValueChange={(v) => {
                            updateTrainingProgress({
                              moduleId: mod.id,
                              repId,
                              status: v as any,
                              completedAt: v === 'complete' ? new Date().toISOString() : undefined
                            });
                          }}
                        >
                          <SelectTrigger className="w-[160px] h-8 bg-white border-slate-300 font-bold text-[10px] uppercase tracking-widest text-[#083b9c]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="font-bold text-xs uppercase">
                            <SelectItem value="not_started">Not Started</SelectItem>
                            <SelectItem value="pending">In Progress</SelectItem>
                            <SelectItem value="complete">Mark Completed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-8 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300" onClick={e => e.stopPropagation()}>
                        <div className="space-y-4 pb-6">
                          {(moduleContent[mod.id] || []).map((item, i) => (
                            <div key={i} className="bg-[#f8fafc] p-6 rounded-lg border-l-[4px] border-[#083b9c] space-y-3">
                              <h4 className="text-lg font-medium text-slate-800">{item.title}</h4>
                              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                                {item.script}
                              </p>
                            </div>
                          ))}
                        </div>


                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      </Tabs>
    </div>
  );
}
