import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, Save } from "lucide-react";
import { toast } from "sonner";
import { LogCustomerConfig } from "@/lib/types";

export function LogCustomerMenuAdmin() {
  const logCustomerConfig = useAppStore(s => s.logCustomerConfig);
  const updateLogCustomerConfig = useAppStore(s => s.updateLogCustomerConfig);

  const [config, setConfig] = useState<LogCustomerConfig>(logCustomerConfig);
  const [newItems, setNewItems] = useState<Record<keyof LogCustomerConfig, string>>({
    leadSources: "",
    dispositionTypes: "",
    presentedOutcomes: "",
    notPresentedOutcomes: "",
    linesOfBusiness: "",
    autoLimits: ""
  });

  const handleRemove = (key: keyof LogCustomerConfig, index: number) => {
    setConfig(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }));
  };

  const handleAdd = (key: keyof LogCustomerConfig) => {
    const val = newItems[key].trim();
    if (!val) return;
    if (config[key].includes(val)) {
      toast.error("Option already exists!");
      return;
    }
    setConfig(prev => ({
      ...prev,
      [key]: [...prev[key], val]
    }));
    setNewItems(prev => ({ ...prev, [key]: "" }));
  };

  const handleSave = () => {
    updateLogCustomerConfig(config);
    toast.success("Log Customer Menu configuration saved!");
  };

  const renderSection = (title: string, description: string, key: keyof LogCustomerConfig) => (
    <Card className="border-border shadow-sm mb-6">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <Input 
            value={newItems[key]}
            onChange={e => setNewItems(prev => ({ ...prev, [key]: e.target.value }))}
            placeholder="Add new option..."
            onKeyDown={e => e.key === 'Enter' && handleAdd(key)}
          />
          <Button onClick={() => handleAdd(key)} variant="secondary" className="gap-2">
            <Plus className="w-4 h-4" /> Add
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {config[key].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full border text-sm">
              <span>{item}</span>
              <button 
                onClick={() => handleRemove(key, idx)}
                className="text-muted-foreground hover:text-destructive transition-colors ml-1"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
          {config[key].length === 0 && (
            <span className="text-sm text-muted-foreground italic">No options defined.</span>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Log Customer Menu Config</h2>
          <p className="text-sm text-muted-foreground">Manage the dropdown options for the Log Customer activity form.</p>
        </div>
        <Button onClick={handleSave} className="gap-2">
          <Save className="w-4 h-4" /> Save All Changes
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {renderSection("Lead Sources", "Where did the customer come from?", "leadSources")}
        {renderSection("Disposition Types", "Main category of the outcome.", "dispositionTypes")}
        {renderSection("Presented Outcomes", "Sub-outcomes when a quote was presented.", "presentedOutcomes")}
        {renderSection("Not Presented Outcomes", "Sub-outcomes when a quote was not presented.", "notPresentedOutcomes")}
        {renderSection("Lines of Business", "Types of insurance products.", "linesOfBusiness")}
        {renderSection("Auto Limits", "Coverage limits for auto insurance.", "autoLimits")}
      </div>
    </div>
  );
}
