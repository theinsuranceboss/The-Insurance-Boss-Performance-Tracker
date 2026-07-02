import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppStore } from "@/lib/useAppStore";
import type { DailyMetrics } from "@/lib/types";
import { Trash2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface ClearMetricsModalProps {
    repId: string;
    repName: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    role: "sales" | "service" | "telemarketer";
}

const METRIC_OPTIONS: { key: keyof DailyMetrics; label: string; group: string; roles?: string[] }[] = [
    { key: "dials", label: "Dials / Total Calls", group: "Activity" },
    { key: "ricochetCalls", label: "Ricochet Calls", group: "Activity" },
    { key: "contacts", label: "Contacts", group: "Activity", roles: ["service"] },
    { key: "talkTimeMinutes", label: "Talk Time", group: "Activity" },
    { key: "ricochetTalkTime", label: "Ricochet Talk Time", group: "Activity" },
    { key: "inboundCalls", label: "Inbound Calls", group: "Activity", roles: ["service"] },
    { key: "outboundCalls", label: "Outbound Calls", group: "Activity", roles: ["service"] },
    { key: "emailsResolved", label: "Emails Resolved", group: "Activity", roles: ["service"] },
    { key: "quotes", label: "Quotes", group: "Conversion" },
    { key: "quotedHouseholds", label: "Quoted Households", group: "Conversion", roles: ["service"] },
    { key: "binds", label: "Production Binds", group: "Production" },
    { key: "allstatePoliciesBound", label: "Policies Bound", group: "Production" },
    { key: "premium", label: "Premium", group: "Production" },
    { key: "allstateItemsSold", label: "Items Sold", group: "Production", roles: ["service"] },
    { key: "ivantageLinesQuoted", label: "Ivantage", group: "Production" },
    { key: "splQuoted", label: "SPL Quoted", group: "Production" },
    { key: "splItems", label: "SPL Items", group: "Production" },
    { key: "customerSaves", label: "Customer Saves", group: "Service", roles: ["service"] },
    { key: "proactiveReferrals", label: "Proactive Referrals", group: "Service", roles: ["service"] },
    { key: "googleReviews", label: "Google Review", group: "Service" },
    { key: "lifeReferrals", label: "Life Referral", group: "Service" },
    { key: "renewalReviews", label: "Renewal Review", group: "Service", roles: ["service"] },
    { key: "clientReferrals", label: "Client Referral", group: "Service" },
    { key: "cancelRewritePolicies", label: "Cancel Rewrite", group: "Service", roles: ["service"] },
    { key: "policyReviews", label: "Policy Review", group: "Service", roles: ["service"] },
    { key: "sgTotalQuotedHHs", label: "SG Total Quoted HHs", group: "Service", roles: ["service"] },
    { key: "neglectedTodos", label: "Neglected To-dos", group: "Service", roles: ["service"] },
    { key: "successDay", label: "Success Day Status", group: "General" },
    { key: "serviceTime", label: "Working Time", group: "General" },
];

export function ClearMetricsModal({ repId, repName, open, onOpenChange, role }: ClearMetricsModalProps) {
    const clearRepMetrics = useAppStore((s) => s.clearRepMetrics);
    const [selectedFields, setSelectedFields] = useState<(keyof DailyMetrics)[]>([]);
    const [clearAll, setClearAll] = useState(false);

    const filteredOptions = METRIC_OPTIONS.filter(opt => !opt.roles || opt.roles.includes(role));
    const groups = Array.from(new Set(filteredOptions.map(o => o.group)));

    const handleToggleField = (field: keyof DailyMetrics) => {
        setSelectedFields(prev =>
            prev.includes(field) ? prev.filter(f => f !== field) : [...prev, field]
        );
        setClearAll(false);
    };

    const handleToggleClearAll = (checked: boolean) => {
        setClearAll(checked);
        if (checked) {
            setSelectedFields([]);
        }
    };

    const handleConfirm = () => {
        if (!clearAll && selectedFields.length === 0) {
            toast.error("Please select at least one metric to clear.");
            return;
        }

        const fieldsToClear = clearAll ? undefined : selectedFields;
        clearRepMetrics(repId, fieldsToClear);

        toast.success(`${repName}'s ${clearAll ? 'full data' : 'selected metrics'} cleared and moved to Recycle Bin.`);
        onOpenChange(false);
        setSelectedFields([]);
        setClearAll(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl font-black">
                        <Trash2 className="w-5 h-5 text-destructive" /> Clear Metrics — {repName}
                    </DialogTitle>
                    <DialogDescription>
                        Select which performance metrics you want to reset to zero. Data will be archived in the Recycle Bin.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto px-1 py-4 min-h-0">
                    <div className="space-y-6 pr-2">
                        <div className="flex items-center space-x-3 p-3 bg-destructive/5 rounded-lg border border-destructive/10">
                            <Checkbox
                                id="clear-all"
                                checked={clearAll}
                                onCheckedChange={handleToggleClearAll}
                            />
                            <div className="grid gap-1.5 leading-none">
                                <Label htmlFor="clear-all" className="text-sm font-bold text-destructive">
                                    FULL RESET (Clear All Data)
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Resets every metric and clears client activity logs for today.
                                </p>
                            </div>
                        </div>

                        {!clearAll && (
                            <div className="space-y-6 animate-in fade-in duration-300">
                                {groups.map(group => (
                                    <div key={group} className="space-y-3">
                                        <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-1 border-b pb-1">
                                            {group} Metrics
                                        </h4>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {filteredOptions.filter(o => o.group === group).map(opt => (
                                                <div key={opt.key} className="flex items-center space-x-2">
                                                    <Checkbox
                                                        id={`field-${opt.key}`}
                                                        checked={selectedFields.includes(opt.key)}
                                                        onCheckedChange={() => handleToggleField(opt.key)}
                                                    />
                                                    <Label htmlFor={`field-${opt.key}`} className="text-xs font-semibold cursor-pointer">
                                                        {opt.label}
                                                    </Label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter className="pt-4 border-t gap-2 sm:gap-0">
                    <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button variant="destructive" onClick={handleConfirm} className="font-bold">
                        Confirm Clear
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
