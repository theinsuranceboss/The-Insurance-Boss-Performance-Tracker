import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { UserIcon, Trash2, Upload, Check } from "lucide-react";
import { cn } from "@/lib/utils";

// 10 professional flat-illustration avatars — 5 male, 5 female
// Stored in /public/avatars/ as static assets
export const PRESET_AVATARS = [
  // --- MALE ---
  { id: "m1", gender: "male" as const, label: "Alex", src: "/avatars/m1.png" },
  { id: "m2", gender: "male" as const, label: "Marcus", src: "/avatars/m2.png" },
  { id: "m3", gender: "male" as const, label: "Diego", src: "/avatars/m3.png" },
  { id: "m4", gender: "male" as const, label: "DeShawn", src: "/avatars/m4.png" },
  { id: "m5", gender: "male" as const, label: "Richard", src: "/avatars/m5.png" },
  // --- FEMALE ---
  { id: "f1", gender: "female" as const, label: "Aisha", src: "/avatars/f1.png" },
  { id: "f2", gender: "female" as const, label: "Ming", src: "/avatars/f2.png" },
  { id: "f3", gender: "female" as const, label: "Jennifer", src: "/avatars/f3.png" },
  { id: "f4", gender: "female" as const, label: "Sofia", src: "/avatars/f4.png" },
  { id: "f5", gender: "female" as const, label: "Claire", src: "/avatars/f5.png" },
];

interface AvatarPickerProps {
  currentAvatar: string | null | undefined;
  onSelect: (src: string) => void;
  onRemove: () => void;
  onUpload: (dataUrl: string) => void;
  size?: "sm" | "md" | "lg";
}

export function AvatarPicker({ currentAvatar, onSelect, onRemove, onUpload, size = "md" }: AvatarPickerProps) {
  const uploadRef = useRef<HTMLInputElement>(null);

  const sizeClass = size === "lg" ? "w-28 h-28" : size === "sm" ? "w-16 h-16" : "w-20 h-20";

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => onUpload(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const males = PRESET_AVATARS.filter(a => a.gender === "male");
  const females = PRESET_AVATARS.filter(a => a.gender === "female");

  return (
    <div className="space-y-4">
      {/* Current avatar preview */}
      <div className="flex items-center gap-4">
        <div className={cn("relative rounded-full border-4 border-primary/20 shadow-md overflow-hidden bg-muted flex items-center justify-center", sizeClass)}>
          {currentAvatar ? (
            <img src={currentAvatar} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <UserIcon className="w-10 h-10 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-xs"
            onClick={() => uploadRef.current?.click()}
          >
            <Upload className="w-3 h-3 mr-1" /> Upload Photo
          </Button>
          {currentAvatar && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
              onClick={onRemove}
            >
              <Trash2 className="w-3 h-3 mr-1" /> Remove
            </Button>
          )}
          <input ref={uploadRef} type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
        </div>
      </div>

      {/* Preset grid */}
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Male Avatars
        </p>
        <div className="flex flex-wrap gap-2">
          {males.map((av) => (
            <button
              key={av.id}
              type="button"
              title={av.label}
              onClick={() => onSelect(av.src)}
              className={cn(
                "w-12 h-12 rounded-full border-2 overflow-hidden transition-all duration-150 hover:scale-110 hover:shadow-md",
                currentAvatar === av.src
                  ? "border-primary ring-2 ring-primary/50 scale-110"
                  : "border-border"
              )}
            >
              <img src={av.src} alt={av.label} className="w-full h-full object-cover" />
              {currentAvatar === av.src && (
                <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                  <Check className="w-4 h-4 text-primary" />
                </div>
              )}
            </button>
          ))}
        </div>

        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Female Avatars
        </p>
        <div className="flex flex-wrap gap-2">
          {females.map((av) => (
            <button
              key={av.id}
              type="button"
              title={av.label}
              onClick={() => onSelect(av.src)}
              className={cn(
                "w-12 h-12 rounded-full border-2 overflow-hidden transition-all duration-150 hover:scale-110 hover:shadow-md",
                currentAvatar === av.src
                  ? "border-primary ring-2 ring-primary/50 scale-110"
                  : "border-border"
              )}
            >
              <img src={av.src} alt={av.label} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
