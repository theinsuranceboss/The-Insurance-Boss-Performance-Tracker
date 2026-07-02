import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, File, FolderOpen, Upload, Download, Trash2, Film, Music, Image, Eye, X } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";

interface DocumentsProps {
  isAdmin?: boolean;
}

const fileTypeIcons: Record<string, any> = {
  pdf: FileText,
  pptx: File,
  docx: File,
  mp4: Film,
  mp3: Music,
  image: Image,
};

export function Documents({ isAdmin = false }: DocumentsProps) {
  const documents = useAppStore((state) => state.trainingDocuments);
  const addTrainingDocument = useAppStore((state) => state.addTrainingDocument);
  const removeTrainingDocument = useAppStore((state) => state.removeTrainingDocument);
  const [viewingDoc, setViewingDoc] = useState<any>(null);

  const salesDocs = documents.filter((d) => d.department === "sales");
  const serviceDocs = documents.filter((d) => d.department === "service");
  const generalDocs = documents.filter((d) => d.department === "general");

  const handleFileUpload = (department: "sales" | "service" | "general") => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,.pptx,.docx,.mp4,.mp3,image/*";
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (file) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "other";
        const fileType = ["pdf", "pptx", "docx", "mp4", "mp3"].includes(ext) ? ext : ext === "jpg" || ext === "png" ? "image" : "other";
        
        const doc = {
          id: `doc-${Date.now()}`,
          name: file.name,
          type: fileType as any,
          department,
          fileName: file.name,
          uploadedAt: new Date().toISOString(),
          uploadedBy: "admin",
        };
        
        addTrainingDocument(doc);
        toast.success(`Document "${file.name}" uploaded to ${department} library`);
      }
    };
    input.click();
  };

  const handleDownload = (doc: any) => {
    if (doc.id.startsWith('doc-')) {
      toast.error("This is a mock upload without a download link.");
      return;
    }
    toast.info(`Opening download for ${doc.name}...`);
    window.open(`https://drive.google.com/uc?export=download&id=${doc.id}`, '_blank');
  };

  const handleView = (doc: any) => {
    if (doc.id.startsWith('doc-')) {
      toast.error("This is a mock upload without a preview link.");
      return;
    }
    setViewingDoc(doc);
  };

  const handleDelete = (docId: string, docName: string) => {
    removeTrainingDocument(docId);
    toast.success(`Document "${docName}" removed`);
  };

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-primary" />
            Training Data
          </CardTitle>
          <CardDescription>
            {isAdmin ? "Manage training documents by department" : "Access your training materials (View only)"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="general" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="sales">Sales</TabsTrigger>
            </TabsList>

            <TabsContent value="general">
              <DocumentLibrary
                documents={generalDocs}
                department="general"
                isAdmin={isAdmin}
                onUpload={() => handleFileUpload("general")}
                onDownload={handleDownload}
                onView={handleView}
                onDelete={handleDelete}
              />
            </TabsContent>

            <TabsContent value="sales">
              <DocumentLibrary
                documents={salesDocs}
                department="sales"
                isAdmin={isAdmin}
                onUpload={() => handleFileUpload("sales")}
                onDownload={handleDownload}
                onView={handleView}
                onDelete={handleDelete}
              />
            </TabsContent>

          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={!!viewingDoc} onOpenChange={(open) => !open && setViewingDoc(null)}>
        <DialogContent className="max-w-5xl h-[90vh] flex flex-col p-0 overflow-hidden bg-black/95 border-slate-800">
          <DialogHeader className="p-4 border-b border-slate-800 flex flex-row items-center justify-between shrink-0">
            <DialogTitle className="text-white flex items-center gap-2">
              <Eye className="w-5 h-5 text-sky-400" />
              {viewingDoc?.name}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <a
                href={`https://drive.google.com/file/d/${viewingDoc?.id}/view`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-sky-400 hover:text-sky-300 underline mr-2"
              >
                Open in Drive ↗
              </a>
              <DialogClose className="text-white/60 hover:text-white" />
            </div>
          </DialogHeader>
          <div className="flex-1 w-full relative bg-white">
            {viewingDoc && (
              <iframe
                key={viewingDoc.id}
                src={`https://drive.google.com/file/d/${viewingDoc.id}/preview`}
                className="w-full h-full border-none"
                allow="autoplay; fullscreen"
                allowFullScreen
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                title={viewingDoc.name}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DocumentLibrary({ documents, department, isAdmin, onUpload, onDownload, onView, onDelete }: any) {
  return (
    <div className="space-y-4">
      {isAdmin && (
        <Button onClick={onUpload} className="w-full gap-2">
          <Upload className="w-4 h-4" /> Upload Document to {department.charAt(0).toUpperCase() + department.slice(1)} Library
        </Button>
      )}

      {documents.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No documents in this library yet</p>
          {isAdmin && <p className="text-sm mt-2">Click the upload button to add documents</p>}
        </div>
      ) : (
        <div className="space-y-2">
          {documents.map((doc: any) => {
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
                      
                      <Button variant="outline" size="sm" onClick={() => onView(doc)} className="gap-1">
                        <Eye className="w-3 h-3" /> View
                      </Button>

                      {isAdmin && (
                        <>
                          <Button variant="outline" size="sm" onClick={() => onDownload(doc)} className="gap-1">
                            <Download className="w-3 h-3" /> Download
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => onDelete(doc.id, doc.name)} className="gap-1 text-red-600">
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
