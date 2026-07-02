import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from "@/lib/useAppStore";
import type { RepRole } from "@/lib/types";
import { UserPlus, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export function CreateRepDialog() {
  const addRep = useAppStore((state) => state.addRep);
  const addAdmin = useAppStore((state) => state.addAdmin);

  const [open, setOpen] = useState(false);

  // Agent fields
  const [agentName, setAgentName] = useState("");
  const [agentRole, setAgentRole] = useState<RepRole>("sales");
  const [agentTeam, setAgentTeam] = useState("Sales");
  const [agentPassword, setAgentPassword] = useState("password123");
  const [showAgentPass, setShowAgentPass] = useState(false);

  // Admin fields
  const [adminName, setAdminName] = useState("");
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showAdminPass, setShowAdminPass] = useState(false);

  const resetAll = () => {
    setAgentName(""); setAgentRole("sales"); setAgentTeam("Sales"); setAgentPassword("password123");
    setAdminName(""); setAdminUsername(""); setAdminPassword("");
    setShowAgentPass(false); setShowAdminPass(false);
  };

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentName.trim()) { toast.error("Full name is required."); return; }
    if (!agentPassword.trim() || agentPassword.length < 4) {
      toast.error("Password must be at least 4 characters."); return;
    }
    addRep({
      id: `rep-${Date.now()}`,
      name: agentName.trim(),
      role: agentRole,
      team: agentTeam.trim() || agentRole,
      password: agentPassword.trim(),
    });
    toast.success(`Agent "${agentName.trim()}" created successfully!`);
    setOpen(false);
    resetAll();
  };

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminName.trim()) { toast.error("Display name is required."); return; }
    if (!adminUsername.trim()) { toast.error("Username is required."); return; }
    if (!adminPassword.trim() || adminPassword.length < 4) {
      toast.error("Password must be at least 4 characters."); return;
    }
    addAdmin({
      id: `admin-${Date.now()}`,
      name: adminName.trim(),
      username: adminUsername.trim().toLowerCase(),
      password: adminPassword.trim(),
    });
    toast.success(`Admin "${adminName.trim()}" created! They can now log in with full admin access.`);
    setOpen(false);
    resetAll();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetAll(); }}>
      <DialogTrigger asChild>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold gap-2">
          <UserPlus className="w-4 h-4" /> Add Rep
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-background border-border shadow-lg sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">Create New Account</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="agent" className="w-full mt-2">
          <TabsList className="grid grid-cols-2 w-full mb-4">
            <TabsTrigger value="agent" className="gap-2">
              <UserPlus className="w-4 h-4" /> Agent / Rep
            </TabsTrigger>
            <TabsTrigger value="admin" className="gap-2">
              <ShieldCheck className="w-4 h-4" /> Admin
            </TabsTrigger>
          </TabsList>

          {/* ── Agent Tab ── */}
          <TabsContent value="agent">
            <form onSubmit={handleCreateAgent} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="agent-name">Full Name <span className="text-destructive">*</span></Label>
                <Input
                  id="agent-name"
                  placeholder="e.g. Jessica Doe"
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  className="bg-background border-border focus-visible:ring-primary"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="agent-role">Role / Category <span className="text-destructive">*</span></Label>
                  <Select
                    value={agentRole}
                    onValueChange={(v) => {
                      setAgentRole(v as RepRole);
                      setAgentTeam(v === "sales" ? "Sales" : v === "service" ? "CX-Pro" : "Probation");
                    }}
                  >
                    <SelectTrigger id="agent-role" className="bg-background border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sales">Sales</SelectItem>
                      <SelectItem value="service">CX-Pro</SelectItem>
                      <SelectItem value="probation">Probation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="agent-team">Team</Label>
                  <Input
                    id="agent-team"
                    placeholder="e.g. Alpha"
                    value={agentTeam}
                    onChange={(e) => setAgentTeam(e.target.value)}
                    className="bg-background border-border focus-visible:ring-primary"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="agent-pass">Login Password <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <Input
                    id="agent-pass"
                    type={showAgentPass ? "text" : "password"}
                    placeholder="Min. 4 characters"
                    value={agentPassword}
                    onChange={(e) => setAgentPassword(e.target.value)}
                    className="bg-background border-border focus-visible:ring-primary pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowAgentPass((v) => !v)}
                  >
                    {showAgentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">The agent uses this to log into their REP portal.</p>
              </div>

              <Button type="submit" className="w-full font-bold mt-2">
                Create Agent
              </Button>
            </form>
          </TabsContent>

          {/* ── Admin Tab ── */}
          <TabsContent value="admin">
            <form onSubmit={handleCreateAdmin} className="space-y-4">
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm text-primary flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
                <span>New admins will have <strong>full access</strong> to all admin panels, reports, and settings — same as the master admin.</span>
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-display-name">Display Name <span className="text-destructive">*</span></Label>
                <Input
                  id="admin-display-name"
                  placeholder="e.g. John Smith"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="bg-background border-border focus-visible:ring-primary"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-username">Username <span className="text-destructive">*</span></Label>
                <Input
                  id="admin-username"
                  placeholder="e.g. johnsmith (used to log in)"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value.replace(/\s/g, "").toLowerCase())}
                  className="bg-background border-border focus-visible:ring-primary"
                  required
                />
                <p className="text-xs text-muted-foreground">No spaces allowed. Will be stored in lowercase.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-pass">Password <span className="text-destructive">*</span></Label>
                <div className="relative">
                  <Input
                    id="admin-pass"
                    type={showAdminPass ? "text" : "password"}
                    placeholder="Min. 4 characters"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="bg-background border-border focus-visible:ring-primary pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowAdminPass((v) => !v)}
                  >
                    {showAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full font-bold mt-2 gap-2">
                <ShieldCheck className="w-4 h-4" /> Create Admin Account
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
