import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppStore } from "@/lib/useAppStore";
import type { RepRole } from "@/lib/types";

export function CreateRepDialog() {
  const addRep = useAppStore(state => state.addRep);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState<RepRole>("sales");
  const [team, setTeam] = useState("Alpha");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    // Generate a simple ID
    const newId = `rep-${Date.now()}`;
    addRep({
      id: newId,
      name,
      role,
      team,
      password: "password123"
    });
    setOpen(false);
    setName("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold">Add Rep</Button>
      </DialogTrigger>
      <DialogContent className="bg-background border-border shadow-lg">
        <DialogHeader>
          <DialogTitle>Create New Rep</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} className="bg-background border-border focus-visible:ring-primary" required />
          </div>
          <div className="space-y-2">
            <Label>Role / Category</Label>
            <Select value={role} onValueChange={v => setRole(v as RepRole)}>
              <SelectTrigger className="bg-background border-border focus-visible:ring-primary"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sales">Sales</SelectItem>
                <SelectItem value="service">Service</SelectItem>
                <SelectItem value="telemarketer">Telemarketer</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Team</Label>
            <Input value={team} onChange={e => setTeam(e.target.value)} className="bg-background border-border focus-visible:ring-primary" required />
          </div>
          <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mt-4 font-bold">Create</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
