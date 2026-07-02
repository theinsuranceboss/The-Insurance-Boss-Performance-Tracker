import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppStore } from "@/lib/useAppStore";
import { Lock, Upload, UserIcon, Trash2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export function AdminSettings() {
  const adminPassword = useAppStore((s) => s.adminPassword) || "admin";
  const setAdminPassword = useAppStore((s) => s.setAdminPassword);
  const adminAvatar = useAppStore((s) => s.adminAvatar);
  const setAdminAvatar = useAppStore((s) => s.setAdminAvatar);

  const [newPassword, setNewPassword] = useState(adminPassword);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      toast.error("Password must be at least 4 characters.");
      return;
    }
    setAdminPassword(newPassword);
    toast.success("Admin password updated successfully!");
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAdminAvatar(reader.result as string);
        toast.success("Admin profile picture updated!");
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6 animate-in fade-in duration-300">
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Lock className="w-5 h-5 text-primary" /> Admin Security
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="adminPassword">Master Password</Label>
              <Input
                id="adminPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-background border-border"
              />
            </div>
            <Button type="submit" className="w-full">Save Password</Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-primary" /> Admin Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center">
          <div className="relative group w-32 h-32 bg-secondary rounded-full border-4 border-background shadow-lg mb-4 flex items-center justify-center overflow-hidden">
            {adminAvatar ? (
              <img src={adminAvatar} alt="Admin Avatar" className="w-full h-full object-cover" />
            ) : (
              <UserIcon className="w-12 h-12 text-muted-foreground" />
            )}
            <div 
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
              onClick={() => logoInputRef.current?.click()}
            >
              <Upload className="w-6 h-6 text-white" />
            </div>
            <input 
              type="file" 
              ref={logoInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleAvatarUpload} 
            />
          </div>
          <p className="text-sm text-muted-foreground text-center">Click avatar to upload a new picture</p>
        </CardContent>
      </Card>
    </div>
  );
}

export function RecycleBin() {
  const recycledData = useAppStore((s) => s.recycledData);
  const restoreRepData = useAppStore((s) => s.restoreRepData);

  const handleRestore = (id: string, name: string) => {
    restoreRepData(id);
    toast.success(`${name}'s data has been successfully restored.`);
  };

  if (!recycledData || recycledData.length === 0) {
    return (
      <Card className="border-dashed border-border py-12 text-center shadow-sm animate-in fade-in duration-300">
        <Trash2 className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
        <p className="text-xl font-semibold text-muted-foreground">Recycle Bin is empty</p>
        <p className="text-sm text-muted-foreground mt-2">Any cleared rep data will appear here.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-destructive" /> Recycle Bin
        </h2>
        <p className="text-sm text-muted-foreground">Restore accidentally cleared rep accountability and client activity data.</p>
      </div>
      
      <div className="grid sm:grid-cols-2 gap-4">
        {recycledData.map((item) => (
          <Card key={item.id} className="border-border hover:border-primary/50 transition-colors shadow-sm">
            <CardContent className="p-4 flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg">{item.repName}</h3>
                  <p className="text-xs text-muted-foreground">Deleted: {new Date(item.deletedAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-muted-foreground">{item.accountabilityLog.length} Logs</p>
                  <p className="text-xs font-semibold text-muted-foreground">{item.clientActivityLogs.length} Activities</p>
                </div>
              </div>
              <div className="mt-auto pt-4 flex gap-2">
                <Button 
                  onClick={() => handleRestore(item.id, item.repName)}
                  variant="outline" 
                  className="w-full border-primary/20 hover:bg-primary hover:text-primary-foreground transition-colors text-primary"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Restore Data
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
