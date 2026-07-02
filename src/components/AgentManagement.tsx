import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users,
  ArrowRightLeft,
  Search,
  Filter,
  Phone,
  Headphones,
  UserMinus,
  Trash2,
  AlertTriangle,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Rep, RepRole } from "@/lib/types";

type PendingAction =
  | { type: "delete"; rep: Rep }
  | { type: "transfer"; rep: Rep; newRole: RepRole }
  | { type: "reset_password"; rep: Rep }
  | null;

export function AgentManagement() {
  const reps = useAppStore((state) => state.reps);
  const deleteRep = useAppStore((state) => state.deleteRep);
  const updateRepRole = useAppStore((state) => state.updateRepRole);
  const setCustomPassword = useAppStore((state) => state.setCustomPassword);
  const customPasswords = useAppStore((state) => state.customPasswords);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "sales" | "service" | "probation">("all");
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [newPassword, setNewPassword] = useState("");

  const filteredReps = reps.filter((rep) => {
    const matchesSearch = rep.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "all" || rep.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleConfirm = () => {
    if (!pendingAction) return;

    if (pendingAction.type === "delete") {
      deleteRep(pendingAction.rep.id);
      toast.success(`${pendingAction.rep.name} permanently deleted.`);
    } else if (pendingAction.type === "transfer") {
      updateRepRole(pendingAction.rep.id, pendingAction.newRole);
      toast.success(
        `${pendingAction.rep.name} transferred to ${pendingAction.newRole}.`
      );
    } else if (pendingAction.type === "reset_password") {
      if (!newPassword.trim()) {
        toast.error("Password cannot be empty.");
        return;
      }
      setCustomPassword(pendingAction.rep.id, newPassword);
      toast.success(`Password updated for ${pendingAction.rep.name}.`);
      setNewPassword("");
    }
    setPendingAction(null);
  };

  const handleCancel = () => { setPendingAction(null); setNewPassword(""); };

  return (
    <>
      {/* Confirmation Dialog */}
      <Dialog open={pendingAction !== null} onOpenChange={(open) => !open && handleCancel()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {pendingAction?.type === "delete" ? (
                <>
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                  Delete Agent
                </>
              ) : pendingAction?.type === "reset_password" ? (
                <>
                  <KeyRound className="w-5 h-5 text-indigo-600" />
                  Reset Password
                </>
              ) : (
                <>
                  <ArrowRightLeft className="w-5 h-5 text-primary" />
                  Transfer Agent
                </>
              )}
            </DialogTitle>
            <DialogDescription className="pt-2 text-sm leading-relaxed">
              {pendingAction?.type === "delete" ? (
                <>
                  Are you sure you want to delete{" "}
                  <span className="font-bold text-foreground">{pendingAction.rep.name}</span>?
                  <br />
                  <span className="text-destructive font-semibold">
                    This action is permanent and will delete their profile and all daily metrics data from the database.
                  </span>
                </>
              ) : pendingAction?.type === "transfer" ? (
                <div className="space-y-4 pt-2">
                  <p>
                    Select the new role / category for{" "}
                    <span className="font-bold text-foreground">{pendingAction.rep.name}</span>:
                  </p>
                  <div className="space-y-2">
                    <Label>Role / Group</Label>
                    <Select
                      value={pendingAction.newRole}
                      onValueChange={(v) => setPendingAction({ ...pendingAction, newRole: v as RepRole })}
                    >
                      <SelectTrigger className="w-full bg-background border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sales">Sales</SelectItem>
                        <SelectItem value="service">CX-Pro</SelectItem>
                        <SelectItem value="probation">Probation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ) : pendingAction?.type === "reset_password" ? (
                <div className="space-y-4 pt-2">
                  <p>
                    Set a new password for{" "}
                    <span className="font-bold text-foreground">{pendingAction.rep.name}</span>:
                  </p>
                  <div className="space-y-2">
                    <Label>New Password</Label>
                    <Input 
                      type="text" 
                      value={newPassword} 
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                    />
                  </div>
                </div>
              ) : null}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              variant={pendingAction?.type === "delete" ? "destructive" : "default"}
              onClick={handleConfirm}
              className="gap-2"
            >
              {pendingAction?.type === "delete" ? (
                <>
                  <Trash2 className="w-4 h-4" /> Yes, Delete
                </>
              ) : pendingAction?.type === "transfer" ? (
                <>
                  <ArrowRightLeft className="w-4 h-4" /> Yes, Transfer
                </>
              ) : (
                <>
                  <KeyRound className="w-4 h-4" /> Reset Password
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="space-y-6 animate-in fade-in duration-500">
        {/* Header + Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-end justify-between">
          <div className="flex-1 w-full space-y-1">
            <h2 className="text-2xl font-black flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            Agent Profiles & Management
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage agent profiles, roles, and status. Deleting an agent permanently removes them from the system.
          </p>
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search agents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-card"
              />
            </div>

            <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as any)}>
              <SelectTrigger className="w-36 bg-card">
                <Filter className="w-4 h-4 mr-2 shrink-0" />
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="sales">Sales Only</SelectItem>
                <SelectItem value="service">CX-Pro Only</SelectItem>
                <SelectItem value="probation">Probation Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex gap-4 text-sm">
          <span className="text-muted-foreground">
            Showing{" "}
            <span className="font-bold text-foreground">{filteredReps.length}</span> of{" "}
            <span className="font-bold text-foreground">{reps.length}</span> agents
          </span>
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">
            <span className="font-bold text-foreground">
              {reps.filter((r) => r.role === "sales").length}
            </span>{" "}
            Sales
          </span>
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">
            <span className="font-bold text-foreground">
              {reps.filter((r) => r.role === "service").length}
            </span>{" "}
            CX-Pro
          </span>
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">
            <span className="font-bold text-foreground">
              {reps.filter((r) => r.role === "probation").length}
            </span>{" "}
            Probation
          </span>
        </div>

        {/* Agent cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReps.length === 0 ? (
            <div className="col-span-full py-16 text-center bg-card rounded-xl border border-dashed">
              <Users className="w-12 h-12 mx-auto text-muted-foreground/20 mb-4" />
              <p className="text-lg font-medium text-muted-foreground">
                No agents match your criteria.
              </p>
            </div>
          ) : (
            filteredReps.map((rep) => {
              const currentRole = rep.role;
              return (
                <Card
                  key={rep.id}
                  className="overflow-hidden border-border hover:border-primary/30 transition-all"
                >
                  {/* Card header with avatar + name */}
                  <CardHeader className="pb-3 bg-gradient-to-br from-muted/40 to-muted/10">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-2 border-primary/20 shrink-0">
                        {rep.avatar ? (
                          <img
                            src={rep.avatar}
                            alt={rep.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Users className="w-7 h-7 text-primary/60" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <CardTitle className="text-base leading-tight truncate">
                          {rep.name}
                        </CardTitle>
                        <Badge
                          variant="secondary"
                          className="mt-1.5 capitalize text-[11px] gap-1"
                        >
                          {rep.role === "sales" ? (
                            <Phone className="w-3 h-3" />
                          ) : (
                            <Headphones className="w-3 h-3" />
                          )}
                          {rep.role === "service" ? "CX-Pro" : rep.role === "sales" ? "Sales" : rep.role === "probation" ? "Probation" : rep.role}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-3 space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded-lg bg-muted/50">
                        <p className="text-muted-foreground mb-0.5">Team</p>
                        <p className="font-bold">{rep.team || "General"}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-muted/50 overflow-hidden">
                        <p className="text-muted-foreground mb-0.5">Password</p>
                        <p className="font-mono text-[10px] break-all">{(customPasswords || {})[rep.id] || rep.password || "password"}</p>
                      </div>
                    </div>

                    {/* Action buttons — always visible, no hover-only */}
                    <div className="flex gap-2 pt-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1 text-xs gap-1.5 px-2"
                        onClick={() =>
                          setPendingAction({ type: "transfer", rep, newRole: currentRole })
                        }
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">Transfer</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1 text-xs gap-1.5 px-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                        onClick={() => setPendingAction({ type: "reset_password", rep })}
                      >
                        <KeyRound className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">Pass</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1 text-xs gap-1.5 px-2 text-destructive border-destructive/30 hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => setPendingAction({ type: "delete", rep })}
                      >
                        <UserMinus className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">Del</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
