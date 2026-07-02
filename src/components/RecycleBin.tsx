import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppStore } from "@/lib/useAppStore";
import {
  Trash2,
  RotateCcw,
  RefreshCw,
  Users,
  Phone,
  Headphones,
  CalendarClock,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function RecycleBin() {
  const recycledData = useAppStore((s) => s.recycledData) || [];
  const restoreRepData = useAppStore((s) => s.restoreRepData);
  const clearRecycleBin = useAppStore((s) => s.clearRecycleBin);
  const user = useAppStore((s) => s.user);

  const customMetrics = useAppStore((s) => s.customMetrics) || [];
  const restoreCustomMetric = useAppStore((s) => s.restoreCustomMetric);
  const deleteCustomMetricPermanently = useAppStore((s) => s.deleteCustomMetricPermanently);

  const [showCleanDialog, setShowCleanDialog] = useState(false);

  // Admins see all; reps only see their own
  const filteredData =
    user?.role === "admin"
      ? recycledData
      : recycledData.filter((d) => d.repId === user?.id);

  const deletedCustomMetrics = customMetrics.filter(m => m.isDeleted);

  const handleRestore = (id: string, name: string) => {
    restoreRepData(id);
    toast.success(`${name} restored successfully.`);
  };

  const handleRestoreAll = () => {
    filteredData.forEach((item) => restoreRepData(item.id));
    deletedCustomMetrics.forEach((cm) => restoreCustomMetric(cm.id));
    toast.success("All items restored.");
  };

  const handleCleanConfirmed = async () => {
    await clearRecycleBin();
    deletedCustomMetrics.forEach((cm) => deleteCustomMetricPermanently(cm.id));
    setShowCleanDialog(false);
    toast.success("Recycle Bin permanently emptied.");
  };

  const clearedDataItems = filteredData.filter(d => !d.recycledRep);
  const deletedAgentsItems = filteredData.filter(d => !!d.recycledRep);

  const renderItemsList = (items: typeof filteredData, emptyMessage: string) => {
    if (items.length === 0) {
      return (
        <Card className="border-dashed border-border py-16 text-center shadow-sm">
          <div className="flex flex-col items-center gap-3">
            <Trash2 className="w-14 h-14 text-muted-foreground/20" />
            <p className="text-lg font-semibold text-muted-foreground">{emptyMessage}</p>
          </div>
        </Card>
      );
    }

    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => {
          const isDeletedAgent = !!item.recycledRep;
          const rep = item.recycledRep;

          return (
            <Card
              key={item.id}
              className="border-border hover:border-primary/40 transition-colors shadow-sm overflow-hidden"
            >
              <CardContent className="p-0">
                {/* Top section — agent info */}
                <div className="p-4 bg-gradient-to-br from-muted/40 to-transparent">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-primary/20 shrink-0">
                      {rep?.avatar ? (
                        <img
                          src={rep.avatar}
                          alt={item.repName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Users className="w-6 h-6 text-primary/50" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-base leading-tight truncate">{item.repName}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {isDeletedAgent && rep ? (
                          <Badge variant="secondary" className="capitalize text-[10px] gap-1">
                            {rep.role === "sales" ? (
                              <Phone className="w-2.5 h-2.5" />
                            ) : (
                              <Headphones className="w-2.5 h-2.5" />
                            )}
                            {rep.role === "service" ? "CX-Pro" : rep.role === "sales" ? "Sales" : rep.role === "probation" ? "Probation" : rep.role}
                          </Badge>
                        ) : null}
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${isDeletedAgent ? 'text-destructive border-destructive/30' : 'text-amber-600 border-amber-200 bg-amber-50'}`}
                        >
                          {isDeletedAgent ? "Agent Deleted" : (item.clientActivityLogs?.length > 0 || item.deletedSalesEntries?.length > 0 ? "Customer Record" : "Data Cleared")}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Meta info */}
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-background/60 rounded-md p-1.5 text-center">
                      <p className="text-muted-foreground text-[10px]">Logs</p>
                      <p className="font-bold">{item.accountabilityLog.length}</p>
                    </div>
                    <div className="bg-background/60 rounded-md p-1.5 text-center">
                      <p className="text-muted-foreground text-[10px]">Activities</p>
                      <p className="font-bold">{item.clientActivityLogs.length}</p>
                    </div>
                    <div className="bg-background/60 rounded-md p-1.5 text-center">
                      <p className="text-muted-foreground text-[10px]">Records</p>
                      <p className="font-bold">
                        {(item.deletedSalesEntries?.length ?? 0) +
                          (item.deletedServiceEntries?.length ?? 0)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 mt-2 text-[10px] text-muted-foreground">
                    <CalendarClock className="w-3 h-3" />
                    Deleted {new Date(item.deletedAt).toLocaleString()}
                  </div>
                </div>

                {/* Restore button */}
                <div className="px-4 pb-4">
                  <Button
                    type="button"
                    onClick={() => handleRestore(item.id, item.repName)}
                    className="w-full gap-2 font-semibold"
                    variant="outline"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {isDeletedAgent ? "Restore Agent & Data" : "Restore Data"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderCustomMetricsList = (metrics: typeof deletedCustomMetrics) => {
    if (metrics.length === 0) {
      return (
        <Card className="border-dashed border-border py-16 text-center shadow-sm">
          <div className="flex flex-col items-center gap-3">
            <Trash2 className="w-14 h-14 text-muted-foreground/20" />
            <p className="text-lg font-semibold text-muted-foreground">No deleted custom metrics in Recycle Bin.</p>
          </div>
        </Card>
      );
    }

    return (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.id} className="border-border hover:border-primary/40 transition-colors shadow-sm overflow-hidden flex flex-col justify-between">
            <CardContent className="p-4 flex-1">
              <div className="flex justify-between items-start gap-2 mb-3">
                <div className="min-w-0">
                  <p className="font-bold text-base leading-tight truncate capitalize">{(metric.name || "").replace(/_/g, " ")}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="capitalize text-[10px]">
                      {metric.role === "service" ? "CX-Pro" : "Sales"}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      Target: {metric.target}
                    </Badge>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2 mt-2">{metric.description}</p>
            </CardContent>
            
            <div className="px-4 pb-4 pt-2 border-t flex gap-2">
              <Button
                type="button"
                onClick={() => {
                  restoreCustomMetric(metric.id);
                  toast.success(`Metric "${metric.name}" restored successfully.`);
                }}
                className="flex-1 gap-1.5 font-semibold text-xs h-9"
                variant="outline"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore
              </Button>
              <Button
                type="button"
                onClick={() => {
                  deleteCustomMetricPermanently(metric.id);
                  toast.success(`Metric "${metric.name}" permanently deleted.`);
                }}
                className="flex-1 gap-1.5 font-semibold text-xs h-9"
                variant="destructive"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const hasAnyData = (filteredData && filteredData.length > 0) || (deletedCustomMetrics && deletedCustomMetrics.length > 0);

  if (!hasAnyData) {
    return (
      <Card className="border-dashed border-border py-16 text-center shadow-sm animate-in fade-in duration-300">
        <div className="flex flex-col items-center gap-3">
          <Trash2 className="w-14 h-14 text-muted-foreground/20" />
          <p className="text-xl font-semibold text-muted-foreground">Recycle Bin is empty</p>
          <p className="text-sm text-muted-foreground max-w-xs mx-auto">
            Deleted agents and cleared metrics will appear here. You can restore them at any time.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <>
      {/* Clean confirmation dialog */}
      <Dialog open={showCleanDialog} onOpenChange={setShowCleanDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Permanently Empty Recycle Bin
            </DialogTitle>
            <DialogDescription className="pt-2 leading-relaxed">
              This will{" "}
              <span className="font-bold text-foreground">permanently delete</span> all{" "}
              <span className="font-bold text-foreground">{filteredData.length}</span> item
              {filteredData.length !== 1 ? "s" : ""} in the Recycle Bin.{" "}
              <span className="text-destructive font-semibold">This cannot be undone.</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowCleanDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleCleanConfirmed} className="gap-2">
              <Trash2 className="w-4 h-4" /> Permanently Delete All
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="space-y-4 animate-in fade-in duration-300">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-destructive" /> Recycle Bin
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {filteredData.length + deletedCustomMetrics.length} item{filteredData.length + deletedCustomMetrics.length !== 1 ? "s" : ""} — restore agents, data, or custom metrics from here.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button
              type="button"
              onClick={handleRestoreAll}
              variant="outline"
              size="sm"
              className="gap-2 border-primary/20 text-primary hover:bg-primary/10"
            >
              <RefreshCw className="w-4 h-4" /> Restore All
            </Button>
            <Button
              type="button"
              onClick={() => setShowCleanDialog(true)}
              variant="destructive"
              size="sm"
              className="gap-2"
            >
              <Trash2 className="w-4 h-4" /> Clean Bin
            </Button>
          </div>
        </div>

        <Tabs defaultValue="agents" className="w-full">
          <TabsList className="bg-muted p-1 h-auto mb-6 flex gap-2 w-fit">
            <TabsTrigger value="agents" className="px-4 py-2 font-bold flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              Agents ({deletedAgentsItems.length})
            </TabsTrigger>
            <TabsTrigger value="data" className="px-4 py-2 font-bold flex items-center gap-1.5">
              <Trash2 className="w-4 h-4" />
              Cleared Metrics &amp; Data ({clearedDataItems.length})
            </TabsTrigger>
            <TabsTrigger value="custom-metrics" className="px-4 py-2 font-bold flex items-center gap-1.5">
              <Trash2 className="w-4 h-4" />
              Custom Metrics ({deletedCustomMetrics.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="agents" className="space-y-4">
            {renderItemsList(deletedAgentsItems, "No deleted agents in Recycle Bin.")}
          </TabsContent>

          <TabsContent value="data" className="space-y-4">
            {renderItemsList(clearedDataItems, "No deleted data logs or customer metrics in Recycle Bin.")}
          </TabsContent>

          <TabsContent value="custom-metrics" className="space-y-4">
            {renderCustomMetricsList(deletedCustomMetrics)}
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
