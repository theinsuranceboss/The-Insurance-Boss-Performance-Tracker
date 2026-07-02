import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from "@/lib/useAppStore";
import { ShieldAlert, UserIcon, Activity } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const reps = useAppStore((state) => state.reps);
  const login = useAppStore((state) => state.login);
  const customPasswords = useAppStore((state) => state.customPasswords);
  
  const [adminKey, setAdminKey] = useState("");
  const [repName, setRepName] = useState("");
  const [repPassword, setRepPassword] = useState("");
  const [error, setError] = useState("");

  const adminPassword = useAppStore((state) => state.adminPassword) || "admin";

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminKey.trim() === adminPassword) {
      login("admin", "admin" as any, "Admin Boss");
      navigate("/admin");
    } else {
      setError("Invalid admin key");
    }
  };

  const handleRepLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundRep = reps.find((r) => r.name.toLowerCase() === repName.trim().toLowerCase());
    
    if (foundRep) {
      const actualPassword = customPasswords[foundRep.id] || foundRep.password || "password123";
      if (repPassword === actualPassword) {
        login(foundRep.id, foundRep.role, foundRep.name);
        navigate(`/rep/${foundRep.id}`);
      } else {
        setError("Invalid password");
      }
    } else {
      setError("Rep not found. Check correct spelling.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-muted/30">
      <div className="mb-8 flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-500">
        <Activity className="text-primary w-10 h-10" />
        <span className="text-3xl font-black tracking-tight text-primary">Dwyer Insurance Group</span>
      </div>

      <Card className="w-full max-w-md bg-card border-border shadow-md animate-in fade-in slide-in-from-bottom-8 duration-500 fill-mode-both delay-100 relative">
        <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="absolute left-2 top-2 rounded-full hover:bg-muted">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
        </Button>
        <CardHeader>
          <CardTitle className="text-2xl text-center">Welcome Back</CardTitle>
          <CardDescription className="text-center">Select your portal to continue</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="admin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted">
              <TabsTrigger value="admin" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <ShieldAlert className="w-4 h-4 mr-2" /> Admin
              </TabsTrigger>
              <TabsTrigger value="personal" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <UserIcon className="w-4 h-4 mr-2" /> Personal
              </TabsTrigger>
            </TabsList>

            <TabsContent value="admin">
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="adminKey">Admin Passkey</Label>
                  <Input
                    id="adminKey"
                    type="password"
                    placeholder="Enter 'admin'"
                    value={adminKey}
                    onChange={(e) => { setAdminKey(e.target.value); setError(""); }}
                    className="bg-background border-border focus-visible:ring-primary"
                  />
                </div>
                {error && <p className="text-destructive text-sm font-medium">{error}</p>}
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
                  Access Overlord Panel
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="personal">
              <form onSubmit={handleRepLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="repName">Full Name</Label>
                  <Input
                    id="repName"
                    type="text"
                    placeholder={`e.g. ${reps[0]?.name || 'Jayden'}`}
                    value={repName}
                    onChange={(e) => { setRepName(e.target.value); setError(""); }}
                    className="bg-background border-border focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="repPassword">Password</Label>
                  <Input
                    id="repPassword"
                    type="password"
                    placeholder="password123"
                    value={repPassword}
                    onChange={(e) => { setRepPassword(e.target.value); setError(""); }}
                    className="bg-background border-border focus-visible:ring-primary"
                  />
                </div>
                {error && <p className="text-destructive text-sm font-medium">{error}</p>}
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
                  Enter Personal Portal
                </Button>
                
                <div className="mt-4 p-3 rounded-lg bg-muted text-xs text-muted-foreground text-center">
                  <p className="font-semibold text-foreground mb-1">Demo Login</p>
                  <p>Name: <strong>{reps[0]?.name || 'Jayden'}</strong></p>
                  <p>Password: <strong>password123</strong></p>
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
