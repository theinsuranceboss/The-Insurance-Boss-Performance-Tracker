import { useState } from "react";
import type { Contact } from "@/lib/types";
import { Phone, Trash2, Calendar, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarUI } from "@/components/ui/calendar";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";

interface ContactsListProps {
  contacts: (Contact | any)[];
  hideHeader?: boolean;
  label?: string;
  onDelete?: (id: string) => void;
  onDateChange?: (id: string, newDate: string) => void;
  onStatusDateChange?: (id: string, newDate: string) => void;
  onStatusChange?: (id: string, newStatus: string) => void;
  onPremiumChange?: (id: string, newPremium: number) => void;
  showAddButton?: boolean;
  onAddContact?: () => void;
  filterStatus?: string;
}

function ContactRow({
  c,
  onDelete,
  onDateChange,
  onStatusDateChange,
  onStatusChange,
  onPremiumChange,
  filterStatus,
}: {
  c: Contact | any;
  onDelete?: (id: string) => void;
  onDateChange?: (id: string, newDate: string) => void;
  onStatusDateChange?: (id: string, newDate: string) => void;
  onStatusChange?: (id: string, newStatus: string) => void;
  onPremiumChange?: (id: string, newPremium: number) => void;
  filterStatus?: string;
}) {
  const [open, setOpen] = useState(false);
  const [statusDateOpen, setStatusDateOpen] = useState(false);
  const dateValue = c.date ? parseISO(c.date) : new Date();
  const statusDateValue = c.statusUpdatedAt ? parseISO(c.statusUpdatedAt) : new Date();

  const handleSelect = (day: Date | undefined) => {
    if (!day) return;
    const iso = format(day, "yyyy-MM-dd");
    onDateChange?.(c.id, iso);
    setOpen(false);
    toast.success(`Date updated to ${format(day, "MMMM d, yyyy")}`);
  };

  const handleStatusDateSelect = (day: Date | undefined) => {
    if (!day) return;
    const iso = format(day, "yyyy-MM-dd");
    onStatusDateChange?.(c.id, iso);
    setStatusDateOpen(false);
    toast.success(`Status date updated to ${format(day, "MMMM d, yyyy")}`);
  };

  const handleDelete = () => {
    onDelete?.(c.id);
    toast.success(`${c.clientName} removed`);
  };

  return (
    <div className="p-4 rounded-xl bg-card border border-border shadow-sm flex items-center justify-between gap-3 group hover:border-primary/30 transition-colors">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-foreground truncate">{c.clientName}</p>
          {c.referredBy && (
            <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-medium">
              Ref by: {c.referredBy}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
          {c.phone && <p className="text-[10px] text-primary font-medium">{c.phone}</p>}
          {c.email && <p className="text-[10px] text-muted-foreground">{c.email}</p>}
          {c.leadSource && (
            <p className="text-[10px] text-muted-foreground/70">Source: {c.leadSource}</p>
          )}
          {c.priorCarrier && (
            <p className="text-[10px] text-muted-foreground/70">Prior: {c.priorCarrier}</p>
          )}
          {c.dispositionType && (
            <p className="text-[10px] text-muted-foreground/70">{c.dispositionType}</p>
          )}
          {c.linesOfBusiness && c.linesOfBusiness.length > 0 && (
            <p className="text-[10px] text-muted-foreground/70">{c.linesOfBusiness.join(", ")}</p>
          )}
        </div>
      </div>

      {/* Center: date pickers */}
      <div className="flex flex-col gap-1 items-end">
        {filterStatus === "bound" || filterStatus === "follow_up" || filterStatus === "lost" ? (
          // If filtering by a specific status (not all/quoted), show the status date as the primary
          <>
            <Popover open={statusDateOpen} onOpenChange={setStatusDateOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 px-2 gap-1.5 text-[10px] border-primary/50 text-primary hover:bg-primary/10 transition-colors"
                >
                  <Calendar className="w-3 h-3" />
                  {c.statusUpdatedAt ? `${c.status}: ${format(parseISO(c.statusUpdatedAt), "MMM d, yyyy")}` : `${c.status} at...`}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="center">
                <CalendarUI
                  mode="single"
                  selected={statusDateValue}
                  onSelect={handleStatusDateSelect}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <div className="text-[9px] text-muted-foreground/50">
              Initial: {c.date ? format(parseISO(c.date), "MMM d, yyyy") : "--"}
            </div>
          </>
        ) : (
          // Default view: Show Initial date primarily, and status date secondarily
          <>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 px-2 gap-1.5 text-[10px] text-muted-foreground border-dashed hover:border-primary hover:text-primary transition-colors"
                >
                  <Calendar className="w-3 h-3" />
                  {c.date ? `Initial: ${format(parseISO(c.date), "MMM d, yyyy")}` : "Initial Date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="center">
                <CalendarUI
                  mode="single"
                  selected={dateValue}
                  onSelect={handleSelect}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            
            {c.status && c.status.toLowerCase() !== "quoted" && (
              <Popover open={statusDateOpen} onOpenChange={setStatusDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={`h-6 px-2 gap-1.5 text-[10px] font-medium border-dashed whitespace-nowrap ${
                      c.status.toLowerCase() === "bound" || c.status.toLowerCase() === "bound"
                        ? "text-green-700 hover:border-green-500 hover:text-green-800"
                        : c.status.toLowerCase() === "follow_up" || c.status.toLowerCase() === "follow up"
                        ? "text-blue-700 hover:border-blue-500 hover:text-blue-800"
                        : "text-red-700 hover:border-red-500 hover:text-red-800"
                    } transition-colors`}
                  >
                    <Calendar className="w-3 h-3 shrink-0" />
                    {c.statusUpdatedAt
                      ? `${c.status}: ${format(parseISO(c.statusUpdatedAt), "MMM d, yyyy")}`
                      : `Click to set ${c.status} date`}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="center">
                  <CalendarUI
                    mode="single"
                    selected={statusDateValue}
                    onSelect={handleStatusDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            )}
          </>
        )}
      </div>

      {/* Right: status select + delete */}
      <div className="flex items-center gap-2 shrink-0">
        <Select
          value={c.status.toLowerCase().replace(" ", "_")}
          onValueChange={(val) => onStatusChange?.(c.id, val)}
        >
          <SelectTrigger className={`h-7 px-2 py-0.5 rounded-full text-xs font-bold border w-[100px] ${
            c.status.toLowerCase() === "bound"
              ? "bg-green-100 text-green-700 border-green-300"
              : c.status.toLowerCase() === "quoted"
              ? "bg-yellow-100 text-yellow-700 border-yellow-300"
              : c.status.toLowerCase() === "follow_up" || c.status.toLowerCase() === "follow up"
              ? "bg-blue-100 text-blue-700 border-blue-300"
              : c.status.toLowerCase() === "lost"
              ? "bg-red-100 text-red-700 border-red-300"
              : "bg-blue-100 text-blue-700 border-blue-300"
          }`}>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="quoted">Quoted</SelectItem>
            <SelectItem value="bound">Bound</SelectItem>
            <SelectItem value="follow_up">Follow Up</SelectItem>
            <SelectItem value="lost">Lost</SelectItem>
          </SelectContent>
        </Select>

        {onDelete && (
          <Button
            variant="ghost"
            size="icon"
            className="w-7 h-7 text-destructive hover:bg-destructive/10 transition-opacity shrink-0"
            onClick={handleDelete}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}

export function ContactsList({
  contacts,
  hideHeader,
  label = "Recent Customers",
  onDelete,
  onDateChange,
  onStatusDateChange,
  onStatusChange,
  onPremiumChange,
  showAddButton,
  onAddContact,
  filterStatus,
}: ContactsListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        {!hideHeader && (
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Phone className="w-5 h-5 text-primary" /> {label}
          </h3>
        )}
        {showAddButton && (
          <Button size="sm" variant="outline" className="h-8 gap-1.5 font-bold" onClick={onAddContact}>
            <Plus className="w-4 h-4" /> New Customer
          </Button>
        )}
      </div>
      <div className="grid gap-3">
        {contacts.map((c) => (
          <ContactRow
            key={c.id}
            c={c}
            onDelete={onDelete}
            onDateChange={onDateChange}
            onStatusDateChange={onStatusDateChange}
            onStatusChange={onStatusChange}
            onPremiumChange={onPremiumChange}
            filterStatus={filterStatus}
          />
        ))}
        {contacts.length === 0 && (
          <p className="text-muted-foreground text-sm">No customers yet.</p>
        )}
      </div>
    </div>
  );
}
