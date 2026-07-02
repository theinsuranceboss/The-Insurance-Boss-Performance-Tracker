import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Upload, Download, Trash2, Film, Music, Image, File } from "lucide-react";
import { toast } from "sonner";

const fileTypeIcons: Record<string, any> = {
  pdf: FileText,
  pptx: File,
  docx: File,
  mp4: Film,
  mp3: Music,
  image: Image,
};

export function TrainingDocumentsAdmin() {
  const documents = useAppStore((state) => state.trainingDocuments);
  const addTrainingDocument = useAppStore((state) => state.addTrainingDocument);
  const removeTrainingDocument = useAppStore((state) => state.removeTrainingDocument);

  const [uploadForm, setUploadForm] = useState({
    name: "",
    department: "general" as "sales" | "service" | "general",
    file: null as File | null,
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadForm({ ...uploadForm, file, name: file.name });
    }
  };

  const handleUpload = () => {
    if (!uploadForm.file) {
      toast.error("Please select a file");
      return;
    }

    const ext = uploadForm.file.name.split(".").pop()?.toLowerCase() || "other";
    const fileType = ["pdf", "pptx", "docx", "mp4", "mp3", "doc", "xls", "xlsx", "ppt"].includes(ext) 
      ? ext 
      : ["jpg", "png", "jpeg"].includes(ext) 
        ? "image" 
        : "other";

    const doc = {
      id: `doc-${Date.now()}`,
      name: uploadForm.name,
      type: fileType as any,
      department: uploadForm.department,
      fileName: uploadForm.file.name,
      uploadedAt: new Date().toISOString(),
      uploadedBy: "admin",
    };

    addTrainingDocument(doc);
    toast.success(`Document "${uploadForm.name}" uploaded successfully`);
    setUploadForm({ name: "", department: "general", file: null });
  };

  const handleDownload = (doc: any) => {
    toast.info(`Downloading ${doc.name}...`);
  };

  const handleDelete = (docId: string, docName: string) => {
    removeTrainingDocument(docId);
    toast.success(`Document "${docName}" removed`);
  };

  const groupedByDept = documents.reduce((acc, doc) => {
    if (!acc[doc.department]) acc[doc.department] = [];
    acc[doc.department].push(doc);
    return acc;
  }, {} as Record<string, typeof documents>);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Training Data Management
        </CardTitle>
        <CardDescription>
          Upload and manage training documents. Agents can view these documents.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload Form */}
        <Card className="bg-muted/30">
          <CardContent className="pt-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Upload className="w-4 h-4" /> Upload New Document
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="doc-name">Document Name</Label>
                <Input
                  id="doc-name"
                  value={uploadForm.name}
                  onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
                  placeholder="Enter document name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doc-department">Department</Label>
                <Select
                  value={uploadForm.department}
                  onValueChange={(v) => setUploadForm({ ...uploadForm, department: v as any })}
                >
                  <SelectTrigger id="doc-department">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="sales">Sales</SelectItem>
                    <SelectItem value="service">Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="doc-file">File</Label>
                <Input
                  id="doc-file"
                  type="file"
                  accept=".pdf,.pptx,.docx,.mp4,.mp3,.doc,.xls,.xlsx,.ppt,image/*"
                  onChange={handleFileSelect}
                />
              </div>
            </div>
            <Button onClick={handleUpload} className="mt-4 gap-2">
              <Upload className="w-4 h-4" /> Upload Document
            </Button>
          </CardContent>
        </Card>

        {/* Documents by Department */}
        {Object.entries(groupedByDept).map(([dept, docs]) => (
          <div key={dept} className="space-y-3">
            <h3 className="text-lg font-bold capitalize border-b border-border pb-2">
              {dept} Documents ({docs.length})
            </h3>
            <div className="space-y-2">
              {docs.map((doc) => {
                const Icon = fileTypeIcons[doc.type] || FileText;
                return (
                  <Card key={doc.id} className="bg-muted/30 hover:bg-muted/50 transition-colors">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <Icon className="w-6 h-6 text-primary" />
                          <div>
                            <h4 className="font-semibold text-foreground">{doc.name}</h4>
                            <p className="text-xs text-muted-foreground">
                              Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="capitalize">{doc.type}</Badge>
                          <Button variant="outline" size="sm" onClick={() => handleDownload(doc)} className="gap-1">
                            <Download className="w-3 h-3" /> Download
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(doc.id, doc.name)}
                            className="gap-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}

        {documents.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No training documents uploaded yet</p>
            <p className="text-sm mt-2">Use the form above to add your first document</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
