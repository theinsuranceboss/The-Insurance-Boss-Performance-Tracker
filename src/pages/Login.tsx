import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppStore } from "@/lib/useAppStore";
import { ShieldAlert, UserIcon, Activity } from "lucide-react";
import { useEffect } from "react";
import { generateReps } from "@/lib/mock-data";

export default function Login() {
  const navigate = useNavigate();
  const reps = useAppStore((state) => state.reps);
  const login = useAppStore((state) => state.login);
  const customPasswords = useAppStore((state) => state.customPasswords);
  
  const setAdminKey = () => {}; // remove old
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [repName, setRepName] = useState("");
  const [repPassword, setRepPassword] = useState("");
  const [error, setError] = useState("");
  const addRep = useAppStore(state => state.addRep);

  // Ensure reps exist for the dropdown (seeding if empty)
  useEffect(() => {
    if (reps.length === 0) {
      generateReps().forEach(r => addRep(r));
    }
  }, [reps.length, addRep]);

  const adminPassword = useAppStore((state) => state.adminPassword) || "admin";

  const admins = useAppStore((state) => state.admins);

  const HARDCODED_ADMIN = { id: "admin-root", username: "admin", password: "admin", name: "Master Admin" };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUser = adminUsername.trim();
    const trimmedPass = adminPasswordInput;

    // 1. Try to match against database admins (from Supabase)
    const foundAdmin = (admins || []).find(a => a.username === trimmedUser);
    if (foundAdmin && foundAdmin.password === trimmedPass) {
      login(foundAdmin.id, "admin" as any, foundAdmin.name);
      navigate("/admin");
      return;
    }

    // 2. Always try the hardcoded fallback (immune to Supabase sync wiping admins)
    if (trimmedUser === HARDCODED_ADMIN.username && trimmedPass === HARDCODED_ADMIN.password) {
      login(HARDCODED_ADMIN.id, "admin" as any, HARDCODED_ADMIN.name);
      navigate("/admin");
      return;
    }

    // 3. Try legacy adminPassword from store
    if (trimmedUser === "admin" && trimmedPass === adminPassword) {
      login("admin-root", "admin" as any, "Admin Boss");
      navigate("/admin");
      return;
    }

    setError("Invalid username or password.");
  };

  const handleRepLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repName) {
      setError("Please select your name from the dropdown.");
      return;
    }

    const foundRep = reps.find((r) => String(r.id) === String(repName));
    
    if (foundRep) {
      const actualPassword = (customPasswords || {})[foundRep.id] || foundRep.password || "password";
      if (repPassword === actualPassword) {
        login(foundRep.id, foundRep.role, foundRep.name);
        navigate(`/rep/${foundRep.id}`);
      } else {
        setError("Invalid password");
      }
    } else {
      setError("Agent not found.");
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
                <UserIcon className="w-4 h-4 mr-2" /> REP
              </TabsTrigger>
            </TabsList>

            <TabsContent value="admin">
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="adminUser">Admin Username</Label>
                  <Input
                    id="adminUser"
                    type="text"
                    placeholder=""
                    value={adminUsername}
                    onChange={(e) => { setAdminUsername(e.target.value); setError(""); }}
                    className="bg-background border-border focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="adminPass">Admin Password</Label>
                  <Input
                    id="adminPass"
                    type="password"
                    placeholder=""
                    value={adminPasswordInput}
                    onChange={(e) => { setAdminPasswordInput(e.target.value); setError(""); }}
                    className="bg-background border-border focus-visible:ring-primary"
                  />
                </div>
                {error && <p className="text-destructive text-sm font-medium">{error}</p>}
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
                  Enter Admin Panel
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="personal">
              <form onSubmit={handleRepLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="repName">Select Agent</Label>
                  <Select value={repName} onValueChange={(val) => { setRepName(val); setError(""); }}>
                    <SelectTrigger className="bg-background border-border focus-visible:ring-primary w-full">
                      <SelectValue placeholder="Select your name" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Sales Agents</SelectLabel>
                        {reps.filter(r => r.role === 'sales').map(r => (
                          <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                        ))}
                      </SelectGroup>
                      <SelectSeparator />
                      <SelectGroup>
                        <SelectLabel>Service Agents</SelectLabel>
                        {reps.filter(r => r.role === 'service').map(r => (
                          <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                        ))}
                      </SelectGroup>
                      <SelectSeparator />
                      <SelectGroup>
                        <SelectLabel>Probation Agents</SelectLabel>
                        {reps.filter(r => r.role === 'probation').map(r => (
                          <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="repPassword">Password</Label>
                  <Input
                    id="repPassword"
                    type="password"
                    placeholder=""
                    value={repPassword}
                    onChange={(e) => { setRepPassword(e.target.value); setError(""); }}
                    className="bg-background border-border focus-visible:ring-primary"
                  />
                </div>
                {error && <p className="text-destructive text-sm font-medium">{error}</p>}
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
                  Enter REP Portal
                </Button>
                

              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
