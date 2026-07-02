import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Users, Phone, Headphones, PlusCircle } from "lucide-react";
import { toast } from "sonner";

export function TeamMembers() {
  const reps = useAppStore((state) => state.reps);
  const salesAccountability = useAppStore((state) => state.salesAccountability);
  const serviceAccountability = useAppStore((state) => state.serviceAccountability);
  const addSalesAccountability = useAppStore((state) => state.addSalesAccountability);
  const addServiceAccountability = useAppStore((state) => state.addServiceAccountability);

  const salesReps = reps.filter((r) => r.role === "sales");
  const serviceReps = reps.filter((r) => r.role === "service");

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Team Members
        </CardTitle>
        <CardDescription>Manage sales and service team accountability</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="sales" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="sales" className="gap-2">
              <Phone className="w-4 h-4" /> Sales Team
            </TabsTrigger>
            <TabsTrigger value="service" className="gap-2">
              <Headphones className="w-4 h-4" /> Service Team
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sales">
            <SalesTeamContent reps={salesReps} onSubmit={addSalesAccountability} existingEntries={salesAccountability} />
          </TabsContent>

          <TabsContent value="service">
            <ServiceTeamContent reps={serviceReps} onSubmit={addServiceAccountability} existingEntries={serviceAccountability} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function SalesTeamContent({ reps, onSubmit, existingEntries }: any) {
  const [formData, setFormData] = useState({
    repId: "",
    dials: "",
    contacts: "",
    quotes: "",
    binds: "",
    premium: "",
    talkTimeMinutes: "",
    appointments: "",
    shows: "",
    googleReviews: "",
    referralsAsked: "",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.repId) {
      toast.error("Please select a team member");
      return;
    }

    const entry = {
      id: `sales-${Date.now()}`,
      repId: formData.repId,
      date: new Date().toISOString().split("T")[0],
      timestamp: new Date().toISOString(),
      dials: formData.dials ? parseInt(formData.dials) : 0,
      contacts: formData.contacts ? parseInt(formData.contacts) : 0,
      quotes: formData.quotes ? parseInt(formData.quotes) : 0,
      binds: formData.binds ? parseInt(formData.binds) : 0,
      premium: formData.premium ? parseFloat(formData.premium) : 0,
      talkTimeMinutes: formData.talkTimeMinutes ? parseInt(formData.talkTimeMinutes) : 0,
      appointments: formData.appointments ? parseInt(formData.appointments) : 0,
      shows: formData.shows ? parseInt(formData.shows) : 0,
      googleReviews: formData.googleReviews ? parseInt(formData.googleReviews) : 0,
      referralsAsked: formData.referralsAsked ? parseInt(formData.referralsAsked) : 0,
      notes: formData.notes,
    };

    onSubmit(entry);
    toast.success("Sales accountability metrics submitted!");
    setFormData({ repId: "", dials: "", contacts: "", quotes: "", binds: "", premium: "", talkTimeMinutes: "", appointments: "", shows: "", googleReviews: "", referralsAsked: "", notes: "" });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="sales-rep">Team Member</Label>
            <select
              id="sales-rep"
              className="w-full p-2 border border-border rounded-md bg-background"
              value={formData.repId}
              onChange={(e) => setFormData({ ...formData, repId: e.target.value })}
            >
              <option value="">Select team member...</option>
              {reps.map((rep: any) => (
                <option key={rep.id} value={rep.id}>{rep.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="dials">Dials</Label>
            <Input id="dials" type="number" value={formData.dials} onChange={(e) => setFormData({ ...formData, dials: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contacts">Contacts</Label>
            <Input id="contacts" type="number" value={formData.contacts} onChange={(e) => setFormData({ ...formData, contacts: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="quotes">Quotes</Label>
            <Input id="quotes" type="number" value={formData.quotes} onChange={(e) => setFormData({ ...formData, quotes: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="binds">Binds</Label>
            <Input id="binds" type="number" value={formData.binds} onChange={(e) => setFormData({ ...formData, binds: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="premium">Premium ($)</Label>
            <Input id="premium" type="number" step="0.01" value={formData.premium} onChange={(e) => setFormData({ ...formData, premium: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="talkTime">Talk Time (minutes)</Label>
            <Input id="talkTime" type="number" value={formData.talkTimeMinutes} onChange={(e) => setFormData({ ...formData, talkTimeMinutes: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="appointments">Appointments</Label>
            <Input id="appointments" type="number" value={formData.appointments} onChange={(e) => setFormData({ ...formData, appointments: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shows">Shows</Label>
            <Input id="shows" type="number" value={formData.shows} onChange={(e) => setFormData({ ...formData, shows: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="googleReviews">Google Reviews</Label>
            <Input id="googleReviews" type="number" value={formData.googleReviews} onChange={(e) => setFormData({ ...formData, googleReviews: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="referralsAsked">Referrals Asked</Label>
            <Input id="referralsAsked" type="number" value={formData.referralsAsked} onChange={(e) => setFormData({ ...formData, referralsAsked: e.target.value })} />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="sales-notes">Notes</Label>
          <Textarea id="sales-notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Add any notes..." />
        </div>
        <Button type="submit" className="w-full gap-2">
          <PlusCircle className="w-4 h-4" /> Submit Metrics
        </Button>
      </form>

      {/* Recent Entries */}
      <RecentSalesEntries repId={formData.repId} entries={existingEntries} />
    </div>
  );
}

function ServiceTeamContent({ reps, onSubmit, existingEntries }: any) {
  const [formData, setFormData] = useState({
    repId: "",
    callsHandled: "",
    emailsResolved: "",
    referralsMade: "",
    policyReviews: "",
    customerSaves: "",
    proactiveOutreach: "",
    talkTimeMinutes: "",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.repId) {
      toast.error("Please select a team member");
      return;
    }

    const entry = {
      id: `service-${Date.now()}`,
      repId: formData.repId,
      date: new Date().toISOString().split("T")[0],
      timestamp: new Date().toISOString(),
      callsHandled: formData.callsHandled ? parseInt(formData.callsHandled) : 0,
      emailsResolved: formData.emailsResolved ? parseInt(formData.emailsResolved) : 0,
      referralsMade: formData.referralsMade ? parseInt(formData.referralsMade) : 0,
      policyReviews: formData.policyReviews ? parseInt(formData.policyReviews) : 0,
      customerSaves: formData.customerSaves ? parseInt(formData.customerSaves) : 0,
      proactiveOutreach: formData.proactiveOutreach ? parseInt(formData.proactiveOutreach) : 0,
      talkTimeMinutes: formData.talkTimeMinutes ? parseInt(formData.talkTimeMinutes) : 0,
      notes: formData.notes,
    };

    onSubmit(entry);
    toast.success("Service accountability metrics submitted!");
    setFormData({ repId: "", callsHandled: "", emailsResolved: "", referralsMade: "", policyReviews: "", customerSaves: "", proactiveOutreach: "", talkTimeMinutes: "", notes: "" });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="service-rep">Team Member</Label>
            <select
              id="service-rep"
              className="w-full p-2 border border-border rounded-md bg-background"
              value={formData.repId}
              onChange={(e) => setFormData({ ...formData, repId: e.target.value })}
            >
              <option value="">Select team member...</option>
              {reps.map((rep: any) => (
                <option key={rep.id} value={rep.id}>{rep.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="callsHandled">Calls Handled</Label>
            <Input id="callsHandled" type="number" value={formData.callsHandled} onChange={(e) => setFormData({ ...formData, callsHandled: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emailsResolved">Emails Resolved</Label>
            <Input id="emailsResolved" type="number" value={formData.emailsResolved} onChange={(e) => setFormData({ ...formData, emailsResolved: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="referralsMade">Referrals Made</Label>
            <Input id="referralsMade" type="number" value={formData.referralsMade} onChange={(e) => setFormData({ ...formData, referralsMade: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="policyReviews">Policy Reviews</Label>
            <Input id="policyReviews" type="number" value={formData.policyReviews} onChange={(e) => setFormData({ ...formData, policyReviews: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customerSaves">Customer Saves</Label>
            <Input id="customerSaves" type="number" value={formData.customerSaves} onChange={(e) => setFormData({ ...formData, customerSaves: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="proactiveOutreach">Proactive Outreach</Label>
            <Input id="proactiveOutreach" type="number" value={formData.proactiveOutreach} onChange={(e) => setFormData({ ...formData, proactiveOutreach: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="service-talkTime">Talk Time (minutes)</Label>
            <Input id="service-talkTime" type="number" value={formData.talkTimeMinutes} onChange={(e) => setFormData({ ...formData, talkTimeMinutes: e.target.value })} />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="service-notes">Notes</Label>
          <Textarea id="service-notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Add any notes..." />
        </div>
        <Button type="submit" className="w-full gap-2">
          <PlusCircle className="w-4 h-4" /> Submit Metrics
        </Button>
      </form>

      <RecentServiceEntries repId={formData.repId} entries={existingEntries} />
    </div>
  );
}

function RecentSalesEntries({ repId, entries }: any) {
  const repEntries = repId ? entries.filter((e: any) => e.repId === repId) : entries.slice(0, 10);
  
  return (
    <div className="mt-6">
      <h3 className="text-lg font-bold mb-3">Recent Entries</h3>
      {repEntries.length === 0 ? (
        <p className="text-muted-foreground text-sm">No entries yet</p>
      ) : (
        <div className="space-y-2">
          {repEntries.slice(0, 5).map((entry: any) => (
            <Card key={entry.id} className="bg-muted/30">
              <CardContent className="pt-4">
                <div className="flex flex-wrap gap-3 text-sm">
                  <Badge variant="outline">{entry.date}</Badge>
                  <span>Dials: {entry.dials}</span>
                  <span>Contacts: {entry.contacts}</span>
                  <span>Quotes: {entry.quotes}</span>
                  <span>Binds: {entry.binds}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function RecentServiceEntries({ repId, entries }: any) {
  const repEntries = repId ? entries.filter((e: any) => e.repId === repId) : entries.slice(0, 10);
  
  return (
    <div className="mt-6">
      <h3 className="text-lg font-bold mb-3">Recent Entries</h3>
      {repEntries.length === 0 ? (
        <p className="text-muted-foreground text-sm">No entries yet</p>
      ) : (
        <div className="space-y-2">
          {repEntries.slice(0, 5).map((entry: any) => (
            <Card key={entry.id} className="bg-muted/30">
              <CardContent className="pt-4">
                <div className="flex flex-wrap gap-3 text-sm">
                  <Badge variant="outline">{entry.date}</Badge>
                  <span>Calls: {entry.callsHandled}</span>
                  <span>Emails: {entry.emailsResolved}</span>
                  <span>Referrals: {entry.referralsMade}</span>
                  <span>Saves: {entry.customerSaves}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
