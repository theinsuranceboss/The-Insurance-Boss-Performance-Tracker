import type { Contact } from "@/lib/types";
import { Phone } from "lucide-react";

export function ContactsList({ contacts, hideHeader }: { contacts: Contact[], hideHeader?: boolean }) {
  return (
    <div className="space-y-4">
      {!hideHeader && (
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Phone className="w-5 h-5 text-primary" /> Recent Contacts
        </h3>
      )}
      <div className="grid gap-3">
        {contacts.map((c) => (
          <div key={c.id} className="p-4 rounded-xl bg-card border border-border shadow-sm flex items-center justify-center sm:justify-between flex-col sm:flex-row gap-2">
            <div className="text-center sm:text-left">
              <p className="font-semibold text-foreground">{c.clientName}</p>
              <p className="text-xs text-muted-foreground">{c.date}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                c.status === "Bound" ? "bg-green-500/20 text-green-400" :
                c.status === "Quoted" ? "bg-yellow-500/20 text-gradient-yellow" :
                "bg-blue-500/20 text-blue-400"
              }`}>
                {c.status}
              </span>
              {c.premium > 0 && (
                <span className="text-sm font-bold tracking-tight text-foreground/90">
                  ${c.premium.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        ))}
        {contacts.length === 0 && <p className="text-muted-foreground text-sm">No recent contacts.</p>}
      </div>
    </div>
  );
}
