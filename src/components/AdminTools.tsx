import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppStore } from "@/lib/useAppStore";
import {
  Lock,
  UserIcon,
  Trash2,
  Edit3,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  AlertTriangle,
  Download,
  Upload,
  Database,
  RefreshCw,
  Bot,
} from "lucide-react";
import { toast } from "sonner";
import { AvatarPicker } from "./AvatarPicker";
import type { AdminUser } from "@/lib/types";

// ─────────────────────────────────────────────
// Admin Settings (current logged-in admin)
// ─────────────────────────────────────────────
export function AdminSettings() {
  const adminAvatar = useAppStore((s) => s.adminAvatar);
  const setAdminAvatar = useAppStore((s) => s.setAdminAvatar);
  const removeAdminAvatar = useAppStore((s) => s.removeAdminAvatar);
  const updateAdminName = useAppStore((s) => s.updateAdminName);
  const updateAdminPassword = useAppStore((s) => s.updateAdminPassword);
  const user = useAppStore((s) => s.user);
  const admins = useAppStore((s) => s.admins);

  const currentAdmin = admins.find((a) => a.id === user?.id);

  const [adminName, setAdminName] = useState(user?.name || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const handleNameUpdate = () => {
    if (user && adminName.trim()) {
      updateAdminName(user.id, adminName.trim());
      toast.success("Display name updated!");
    }
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      toast.error("Password must be at least 4 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (user) {
      updateAdminPassword(user.id, newPassword);
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password changed successfully!");
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6 animate-in fade-in duration-300">
      {/* Password change */}
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Lock className="w-5 h-5 text-primary" /> Change My Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPass ? "text" : "password"}
                  placeholder="Min. 4 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="bg-background border-border pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPass((v) => !v)}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type={showPass ? "text" : "password"}
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <Button type="submit" className="w-full">
              Save New Password
            </Button>
          </form>
          {currentAdmin && (
            <p className="text-xs text-muted-foreground mt-3 text-center">
              Logged in as: <strong className="text-foreground">{currentAdmin.username}</strong>
            </p>
          )}
        </CardContent>
      </Card>

      {/* Profile */}
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-primary" /> Admin Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground mb-4">
            Change your display name and profile picture.
          </p>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Display Name</Label>
              <div className="flex gap-2">
                <Input
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="bg-background border-border"
                  onKeyDown={(e) => e.key === "Enter" && handleNameUpdate()}
                />
                <Button variant="outline" size="icon" onClick={handleNameUpdate}>
                  <Check className="w-4 h-4 text-green-500" />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Profile Picture</Label>
              <AvatarPicker
                currentAvatar={adminAvatar ?? null}
                onSelect={(src) => { setAdminAvatar(src); toast.success("Avatar updated!"); }}
                onRemove={() => { removeAdminAvatar(); toast.success("Avatar removed."); }}
                onUpload={(dataUrl) => { setAdminAvatar(dataUrl); toast.success("Avatar updated!"); }}
                size="md"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="md:col-span-2">
        <AdminManagement />
      </div>

      <div className="md:col-span-2">
        <AssistantSettings />
      </div>

      <div className="md:col-span-2">
        <DataManagement />
      </div>

      <div className="md:col-span-2">
        <AppBackup />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// DIG Assistant Settings
// ─────────────────────────────────────────────
export function AssistantSettings() {
  const url = useAppStore(s => s.assistantKnowledgeBaseUrl);
  const setUrl = useAppStore(s => s.setAssistantKnowledgeBaseUrl);
  const mode = useAppStore(s => s.assistantMode);
  const setMode = useAppStore(s => s.setAssistantMode);
  const loadingBar = useAppStore(s => s.assistantLoadingBarVisible);
  const setLoadingBar = useAppStore(s => s.setAssistantLoadingBarVisible);

  return (
    <Card className="border-border shadow-sm mt-6">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" /> DIG Assistant Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Knowledge Base Link (Google Drive Folder, PDF, or Website)</Label>
          <Input 
            value={url} 
            onChange={e => setUrl(e.target.value)} 
            placeholder="https://drive.google.com/drive/folders/..." 
            className="bg-background border-border" 
          />
          <p className="text-xs text-muted-foreground">
            Provide a link for the assistant to use as its knowledge base.
          </p>
        </div>
        <div className="space-y-2">
          <Label>Chatbot Display Mode</Label>
          <Select value={mode} onValueChange={(v: 'floating' | 'window') => setMode(v)}>
            <SelectTrigger className="w-full bg-background border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="floating">Floating Widget (Bottom Right)</SelectItem>
              <SelectItem value="window">Embedded Window</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2 mt-4">
          <input 
            type="checkbox" 
            id="loadingBar" 
            checked={loadingBar} 
            onChange={e => setLoadingBar(e.target.checked)} 
            className="w-4 h-4 rounded border-border" 
          />
          <Label htmlFor="loadingBar">Show Knowledge Base Loading Bar</Label>
        </div>
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────
// Admin Management table
// ─────────────────────────────────────────────
export function AdminManagement() {
  const admins = useAppStore((s) => s.admins) || [];
  const removeAdmin = useAppStore((s) => s.removeAdmin);

  const [removeTarget, setRemoveTarget] = useState<AdminUser | null>(null);
  const [passwordTarget, setPasswordTarget] = useState<AdminUser | null>(null);

  const handleConfirmRemove = () => {
    if (!removeTarget) return;
    removeAdmin(removeTarget.id);
    toast.success(`${removeTarget.name} removed.`);
    setRemoveTarget(null);
  };

  return (
    <>
      {/* Remove confirmation dialog */}
      <Dialog open={!!removeTarget} onOpenChange={(o) => !o && setRemoveTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" /> Remove Admin
            </DialogTitle>
            <DialogDescription className="pt-2">
              Are you sure you want to remove admin{" "}
              <span className="font-bold text-foreground">{removeTarget?.name}</span> (
              {removeTarget?.username})? They will no longer be able to log in.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setRemoveTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleConfirmRemove} className="gap-2">
              <Trash2 className="w-4 h-4" /> Remove Admin
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change password dialog */}
      {passwordTarget && (
        <ChangePasswordDialog
          admin={passwordTarget}
          onClose={() => setPasswordTarget(null)}
        />
      )}

      <Card className="border-border shadow-sm mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" /> Admin Accounts
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Use the <strong>Add Rep</strong> button above to create a new admin account.
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Username</th>
                  <th className="px-4 py-2 text-left">Current Password</th>
                  <th className="px-4 py-2 text-center">Change</th>
                  <th className="px-4 py-2 text-right">Remove</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((a) => (
                  <AdminRow
                    key={a.id}
                    admin={a}
                    onChangePassword={() => setPasswordTarget(a)}
                    onRemove={() => setRemoveTarget(a)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

// ─────────────────────────────────────────────
// Per-row component with password reveal toggle
// ─────────────────────────────────────────────
function AdminRow({
  admin,
  onChangePassword,
  onRemove,
}: {
  admin: AdminUser;
  onChangePassword: () => void;
  onRemove: () => void;
}) {
  const [showPass, setShowPass] = useState(false);
  const password = admin.password || "password";

  return (
    <tr className="border-t hover:bg-muted/30 transition-colors">
      <td className="px-4 py-3">
        <AdminNameCell admin={admin} />
      </td>
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
        {admin.username}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs tracking-widest">
            {showPass ? password : "•".repeat(Math.min(password.length, 10))}
          </span>
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            className="text-muted-foreground hover:text-foreground transition-colors"
            title={showPass ? "Hide password" : "Show password"}
          >
            {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs"
          onClick={onChangePassword}
        >
          <KeyRound className="w-3.5 h-3.5" /> Change
        </Button>
      </td>
      <td className="px-4 py-3 text-right">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={admin.id === "admin-root"}
          onClick={onRemove}
          className="text-destructive hover:bg-destructive/10 disabled:opacity-30"
          title={admin.id === "admin-root" ? "Cannot remove master admin" : "Remove admin"}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </td>
    </tr>
  );
}

// ─────────────────────────────────────────────
// Change-password dialog for any admin row
// ─────────────────────────────────────────────
function ChangePasswordDialog({
  admin,
  onClose,
}: {
  admin: AdminUser;
  onClose: () => void;
}) {
  const updateAdminPassword = useAppStore((s) => s.updateAdminPassword);
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [show, setShow] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 4) { toast.error("Password must be at least 4 characters."); return; }
    if (newPass !== confirmPass) { toast.error("Passwords do not match."); return; }
    updateAdminPassword(admin.id, newPass);
    toast.success(`Password updated for ${admin.name}.`);
    onClose();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-primary" /> Change Password
          </DialogTitle>
          <DialogDescription>
            Setting a new password for{" "}
            <span className="font-bold text-foreground">{admin.name}</span> (
            {admin.username})
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="new-pass-dlg">New Password</Label>
            <div className="relative">
              <Input
                id="new-pass-dlg"
                type={show ? "text" : "password"}
                placeholder="Min. 4 characters"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="bg-background pr-10"
                autoFocus
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setShow((v) => !v)}
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-pass-dlg">Confirm Password</Label>
            <Input
              id="confirm-pass-dlg"
              type={show ? "text" : "password"}
              placeholder="Repeat new password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              className="bg-background"
            />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save Password</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─────────────────────────────────────────────
// Inline editable name cell
// ─────────────────────────────────────────────
function AdminNameCell({ admin }: { admin: AdminUser }) {
  const updateAdminName = useAppStore((s) => s.updateAdminName);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(admin.name);

  const handleSave = () => {
    if (name.trim() && name !== admin.name) {
      updateAdminName(admin.id, name.trim());
      toast.success("Name updated.");
    }
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-8 text-sm w-40"
          autoFocus
          onBlur={handleSave}
          onKeyDown={(e) => e.key === "Enter" && handleSave()}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 group">
      <span className="font-medium">{admin.name}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={() => setIsEditing(true)}
        title="Edit name"
      >
        <Edit3 className="w-3 h-3" />
      </Button>
    </div>
  );
}

// ─────────────────────────────────────────────
// Data Management (clear metrics)
// ─────────────────────────────────────────────
export function DataManagement() {
  const reps = useAppStore((s) => s.reps);
  const clearRepMetrics = useAppStore((s) => s.clearRepMetrics);
  const [selectedReps, setSelectedReps] = useState<string[]>([]);
  const [showClearDialog, setShowClearDialog] = useState<"selected" | "all" | null>(null);

  const handleToggleRep = (repId: string) => {
    setSelectedReps((prev) =>
      prev.includes(repId) ? prev.filter((id) => id !== repId) : [...prev, repId]
    );
  };

  const handleSelectAll = () => {
    setSelectedReps(selectedReps.length === reps.length ? [] : reps.map((r) => r.id));
  };

  const handleConfirmClear = () => {
    const targets = showClearDialog === "all" ? reps.map((r) => r.id) : selectedReps;
    targets.forEach((id) => clearRepMetrics(id));
    setSelectedReps([]);
    setShowClearDialog(null);
    toast.success(`Data cleared for ${targets.length} agent(s) and moved to Recycle Bin.`);
  };

  return (
    <>
      <Dialog open={!!showClearDialog} onOpenChange={(o) => !o && setShowClearDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              {showClearDialog === "all" ? "Clear All Data" : "Clear Selected Data"}
            </DialogTitle>
            <DialogDescription className="pt-2">
              {showClearDialog === "all"
                ? `This will archive performance data for all ${reps.length} agents and move it to the Recycle Bin.`
                : `This will archive performance data for ${selectedReps.length} selected agent(s) and move it to the Recycle Bin.`}
              {" "}Data can be restored from the Recycle Bin tab.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowClearDialog(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleConfirmClear} className="gap-2">
              <Trash2 className="w-4 h-4" /> Yes, Clear Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-destructive" /> Data Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold">Clear Dashboard Data</h4>
                <p className="text-xs text-muted-foreground">
                  Select agents whose performance data you want to archive.
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="outline" size="sm" onClick={handleSelectAll}>
                  {selectedReps.length === reps.length ? "Deselect All" : "Select All"}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={selectedReps.length === 0}
                  onClick={() => setShowClearDialog("selected")}
                >
                  Clear Selected
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  className="bg-rose-700 hover:bg-rose-800"
                  onClick={() => setShowClearDialog("all")}
                >
                  Clear All
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {reps.map((rep) => (
                <div
                  key={rep.id}
                  onClick={() => handleToggleRep(rep.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all flex flex-col items-center justify-center text-center gap-2 ${
                    selectedReps.includes(rep.id)
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                    {rep.avatar ? (
                      <img src={rep.avatar} alt={rep.name} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">{rep.name}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{rep.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

// ─────────────────────────────────────────────
// App Backup: Export All Data / Restore App Data / Restore Metrics
// ─────────────────────────────────────────────
function AppBackup() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const metricsFileInputRef = useRef<HTMLInputElement>(null);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<string | null>(null);
  const [showRestoreMetricsDialog, setShowRestoreMetricsDialog] = useState(false);
  const [repMapping, setRepMapping] = useState<Record<string, string>>({});
  const [sourceRepNames, setSourceRepNames] = useState<Record<string, string>>({});
  const [pendingMetricsLog, setPendingMetricsLog] = useState<Record<string, any[]> | null>(null);
  const [isRestoringMetrics, setIsRestoringMetrics] = useState(false);
  const reps = useAppStore(s => s.reps);
  const bulkRestoreMetrics = useAppStore(s => s.bulkRestoreMetrics);

  const handleMetricsFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      try {
        const parsed = JSON.parse(text);
        let log: Record<string, any[]> | null = null;
        let backupReps: any[] = [];
        
        if (parsed?.state?.accountabilityLog) {
          log = parsed.state.accountabilityLog;
          backupReps = parsed.state.reps || [];
        } else if (typeof parsed === 'object' && !Array.isArray(parsed)) {
          const firstVal = Object.values(parsed)[0];
          if (Array.isArray(firstVal)) {
            log = parsed;
          }
        }

        if (!log || Object.keys(log).length === 0) {
          toast.error("No metrics data found in this file.");
          return;
        }

        const sourceIds = Object.keys(log);
        const mapping: Record<string, string> = {};
        const names: Record<string, string> = {};

        sourceIds.forEach(sid => {
          // Try to find name in backup reps
          const bRep = backupReps.find(r => r.id === sid);
          names[sid] = bRep?.name || "Unknown Agent";
          
          // Auto-map if ID exists exactly
          if (reps.find(r => r.id === sid)) {
            mapping[sid] = sid;
          }
        });

        setSourceRepNames(names);
        setRepMapping(mapping);
        setPendingMetricsLog(log);
        setShowRestoreMetricsDialog(true);
      } catch {
        toast.error("Invalid file. Please select a valid JSON backup.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleConfirmRestoreMetrics = async () => {
    if (!pendingMetricsLog) return;
    setIsRestoringMetrics(true);
    try {
      // Apply mapping
      const mappedLog: Record<string, any[]> = {};
      Object.entries(pendingMetricsLog).forEach(([oldId, metrics]) => {
        const newId = repMapping[oldId] || oldId;
        // Also update repId inside each metric object
        mappedLog[newId] = metrics.map(m => ({ ...m, repId: newId }));
      });

      await bulkRestoreMetrics(mappedLog);
      toast.success(`Metrics restored and synced to cloud!`);
      setShowRestoreMetricsDialog(false);
      setPendingMetricsLog(null);
      setRepMapping({});
    } catch {
      toast.error("Failed to restore metrics.");
    } finally {
      setIsRestoringMetrics(false);
    }
  };

  const handleExportAll = () => {
    const state = useAppStore.getState();
    const data = {
      version: "2.0",
      timestamp: new Date().toISOString(),
      state: {
        reps: state.reps,
        accountabilityLog: state.accountabilityLog,
        benchmarks: state.benchmarks,
        customMetrics: state.customMetrics,
        admins: state.admins,
        mainAppLogo: state.mainAppLogo
      }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `insurance-boss-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPendingRestore(reader.result as string);
      setShowRestoreDialog(true);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleConfirmRestore = () => {
    if (!pendingRestore) return;
    try {
      const parsed = JSON.parse(pendingRestore);
      // Simple validation
      if (!parsed.state || !parsed.state.reps) {
        throw new Error("Invalid backup format");
      }
      
      // Clear current and set new
      localStorage.setItem('insurance-boss-storage', JSON.stringify({
        state: {
          ...parsed.state,
          user: null // don't restore login session
        },
        version: 0
      }));
      
      toast.success("Data restored! Reloading...");
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      toast.error("Failed to restore: Invalid file.");
    }
  };

  return (
    <>
      <Dialog open={showRestoreDialog} onOpenChange={(o) => { if (!o) { setShowRestoreDialog(false); setPendingRestore(null); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="w-5 h-5" /> Restore App Data
            </DialogTitle>
            <DialogDescription className="pt-2">
              <strong className="text-foreground">Warning:</strong> This will replace <strong>ALL</strong> current app data
              (agents, metrics, customers, admin accounts, settings) with the data from the backup file.
              <br /><br />
              This action cannot be undone. The page will reload after restoring.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setShowRestoreDialog(false); setPendingRestore(null); }}>Cancel</Button>
            <Button onClick={handleConfirmRestore} className="gap-2 bg-amber-600 hover:bg-amber-700 text-white">
              <Upload className="w-4 h-4" /> Yes, Restore Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Restore Metrics dialog */}
      <Dialog open={showRestoreMetricsDialog} onOpenChange={(o) => { if (!o) { setShowRestoreMetricsDialog(false); setPendingMetricsLog(null); } }}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary">
              <RefreshCw className="w-5 h-5" /> Restore Metrics
            </DialogTitle>
            <DialogDescription className="pt-2">
              Found{" "}
              <strong className="text-foreground">
                {pendingMetricsLog ? Object.values(pendingMetricsLog).reduce((s, a) => s + a.length, 0) : 0} metric entries
              </strong>{" "}
              for{" "}
              <strong className="text-foreground">
                {pendingMetricsLog ? Object.keys(pendingMetricsLog).length : 0} agent(s)
              </strong>.
              <br /><br />
              Map the agents from the backup file to current agents:
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {Object.keys(pendingMetricsLog || {}).map(sourceId => (
              <div key={sourceId} className="flex flex-col gap-1.5 p-3 border rounded-lg bg-muted/30">
                <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
                  <span>Source Agent (from file)</span>
                  <span className="font-mono">{sourceId.slice(0, 8)}...</span>
                </div>
                <div className="font-bold text-sm mb-2">{sourceRepNames[sourceId] || sourceId}</div>
                
                <Label className="text-xs">Map to Current Agent:</Label>
                <Select 
                  value={repMapping[sourceId] || ""} 
                  onValueChange={(val) => setRepMapping(prev => ({ ...prev, [sourceId]: val }))}
                >
                  <SelectTrigger className="w-full bg-background">
                    <SelectValue placeholder="Select target agent..." />
                  </SelectTrigger>
                  <SelectContent>
                    {reps.map(r => (
                      <SelectItem key={r.id} value={r.id}>{r.name} ({r.role})</SelectItem>
                    ))}
                    <SelectItem value={sourceId}>Keep original ID: {sourceId.slice(0, 8)}...</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setShowRestoreMetricsDialog(false); setPendingMetricsLog(null); }} disabled={isRestoringMetrics}>Cancel</Button>
            <Button onClick={handleConfirmRestoreMetrics} className="gap-2 bg-primary hover:bg-primary/90" disabled={isRestoringMetrics || Object.keys(repMapping).length < Object.keys(pendingMetricsLog || {}).length}>
              {isRestoringMetrics ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Restoring...</>
              ) : (
                <><Upload className="w-4 h-4" /> Confirm & Restore Metrics</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" /> App Backup & Restore
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Export a full backup of all app data (agents, metrics, customers, admin accounts, settings) as a JSON file.
              You can restore from a backup to recover data or transfer it to another browser.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={handleExportAll}
                className="gap-2 bg-primary hover:bg-primary/90"
              >
                <Download className="w-4 h-4" /> Export All Data
              </Button>
              <Button
                variant="outline"
                className="gap-2 border-amber-500/50 text-amber-700 hover:bg-amber-50"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4" /> Restore App Data
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".json"
                onChange={handleFileSelect}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
