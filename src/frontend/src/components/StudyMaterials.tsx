import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Download,
  Eye,
  File,
  FileText,
  FolderOpen,
  Image,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface StoredFile {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedAt: number;
}

function getFileIcon(name: string, type: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return { icon: FileText, color: "oklch(0.63 0.23 25)" };
  if (["doc", "docx"].includes(ext))
    return { icon: FileText, color: "oklch(0.6 0.15 240)" };
  if (["ppt", "pptx"].includes(ext))
    return { icon: FileText, color: "oklch(0.75 0.14 55)" };
  if (type.startsWith("image/"))
    return { icon: Image, color: "oklch(0.80 0.15 160)" };
  return { icon: File, color: "oklch(0.72 0.04 240)" };
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getViewerType(file: StoredFile): "pdf" | "image" | "unsupported" {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf" || file.type === "application/pdf") return "pdf";
  if (file.type.startsWith("image/")) return "image";
  return "unsupported";
}

interface FileViewerProps {
  file: StoredFile | null;
  onClose: () => void;
  onDownload: (file: StoredFile) => void;
}

function FileViewer({ file, onClose, onDownload }: FileViewerProps) {
  if (!file) return null;
  const viewerType = getViewerType(file);

  return (
    <Dialog open={!!file} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-[95vw] w-[95vw] p-0 overflow-hidden"
        style={{
          height: "92vh",
          background: "oklch(0.12 0.03 240)",
          border: "1px solid oklch(0.28 0.045 237)",
        }}
        data-ocid="materials.dialog"
      >
        <DialogHeader
          className="flex flex-row items-center gap-3 px-4 py-3 flex-shrink-0"
          style={{ borderBottom: "1px solid oklch(0.28 0.045 237)" }}
        >
          <DialogTitle
            className="text-sm font-semibold text-foreground truncate flex-1"
            title={file.name}
          >
            {file.name}
          </DialogTitle>
          {viewerType === "unsupported" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDownload(file)}
              className="flex-shrink-0 text-xs"
              data-ocid="materials.secondary_button"
            >
              <Download className="w-3.5 h-3.5 mr-1" />
              Download
            </Button>
          )}
        </DialogHeader>

        <div
          className="flex-1 overflow-hidden"
          style={{ height: "calc(92vh - 57px)" }}
        >
          {viewerType === "pdf" && (
            <iframe
              src={file.url}
              title={file.name}
              className="w-full h-full border-0"
              style={{ background: "white" }}
            />
          )}
          {viewerType === "image" && (
            <div className="w-full h-full overflow-auto flex items-center justify-center p-4">
              <img
                src={file.url}
                alt={file.name}
                className="max-w-full max-h-full object-contain"
                style={{ borderRadius: "8px" }}
              />
            </div>
          )}
          {viewerType === "unsupported" && (
            <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-8">
              <File className="w-16 h-16 text-muted-foreground opacity-40" />
              <p className="text-sm text-muted-foreground text-center max-w-xs">
                This file type can't be previewed here. Click below to download
                it and open it with the appropriate app.
              </p>
              <Button
                onClick={() => onDownload(file)}
                data-ocid="materials.download_button"
              >
                <Download className="w-4 h-4 mr-2" />
                Download File
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function StudyMaterials() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [viewingFile, setViewingFile] = useState<StoredFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    setUploadProgress(0);

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      setUploadProgress(Math.round(((i + 0.5) / fileList.length) * 100));
      const url = URL.createObjectURL(file);
      const stored: StoredFile = {
        id: `${Date.now()}-${i}`,
        name: file.name,
        type: file.type,
        size: file.size,
        url,
        uploadedAt: Date.now(),
      };
      setFiles((prev) => [...prev, stored]);
    }

    setUploadProgress(100);
    setTimeout(() => {
      setUploading(false);
      setUploadProgress(0);
    }, 600);
    toast.success(
      `${fileList.length} file${fileList.length > 1 ? "s" : ""} uploaded`,
    );
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleUpload(e.dataTransfer.files);
  };

  const handleDelete = (id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file) URL.revokeObjectURL(file.url);
      return prev.filter((f) => f.id !== id);
    });
    toast.success("File removed");
  };

  const handleDownload = (file: StoredFile) => {
    const a = document.createElement("a");
    a.href = file.url;
    a.download = file.name;
    a.click();
  };

  return (
    <div className="flex flex-col" style={{ minHeight: 320 }}>
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 pt-4 pb-3"
        style={{ borderBottom: "1px solid oklch(0.28 0.045 237)" }}
      >
        <FolderOpen
          className="w-4 h-4"
          style={{ color: "oklch(0.75 0.12 192)" }}
        />
        <h2 className="font-semibold text-foreground text-sm">
          Study Materials
        </h2>
        <span
          className="ml-auto text-xs px-2 py-0.5 rounded-full"
          style={{
            background: "oklch(0.22 0.04 240)",
            color: "oklch(0.72 0.04 240)",
          }}
        >
          {files.length} files
        </span>
      </div>

      {/* Upload area */}
      <div
        className="mx-4 my-3 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors"
        style={{
          border: "2px dashed oklch(0.28 0.045 237)",
          padding: "16px 12px",
          background: "oklch(0.14 0.03 240)",
        }}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
        }}
        data-ocid="materials.dropzone"
      >
        <Upload className="w-6 h-6" style={{ color: "oklch(0.75 0.12 192)" }} />
        <p className="text-xs text-center text-muted-foreground">
          Drop files here or{" "}
          <span style={{ color: "oklch(0.75 0.12 192)" }}>click to upload</span>
        </p>
        <p className="text-xs text-muted-foreground opacity-60">
          PDF, Word, PPT, Canva, Images
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.webp"
          data-ocid="materials.upload_button"
        />
      </div>

      {uploading && (
        <div className="px-4 mb-2" data-ocid="materials.loading_state">
          <Progress value={uploadProgress} className="h-1" />
          <p className="text-xs text-muted-foreground mt-1 text-center">
            Uploading... {uploadProgress}%
          </p>
        </div>
      )}

      {/* File list */}
      <ScrollArea className="flex-1 px-4 pb-3" style={{ maxHeight: 200 }}>
        {files.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-4 gap-2"
            data-ocid="materials.empty_state"
          >
            <FolderOpen className="w-8 h-8 text-muted-foreground opacity-30" />
            <p className="text-xs text-muted-foreground">
              No files uploaded yet
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {files.map((file, idx) => {
              const { icon: Icon, color } = getFileIcon(file.name, file.type);
              return (
                <div
                  key={file.id}
                  className="flex items-center gap-2 px-2 py-2 rounded-lg group transition-colors hover:bg-white/5"
                  data-ocid={`materials.item.${idx + 1}`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" style={{ color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground truncate font-medium">
                      {file.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatSize(file.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewingFile(file)}
                    data-ocid={`materials.edit_button.${idx + 1}`}
                    className="p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10"
                    title="Open file"
                  >
                    <Eye
                      className="w-3.5 h-3.5"
                      style={{ color: "oklch(0.75 0.12 192)" }}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(file)}
                    data-ocid={`materials.secondary_button.${idx + 1}`}
                    className="p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/10"
                    title="Download file"
                  >
                    <Download className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(file.id)}
                    data-ocid={`materials.delete_button.${idx + 1}`}
                    className="p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/20"
                    title="Delete file"
                  >
                    <Trash2
                      className="w-3.5 h-3.5"
                      style={{ color: "oklch(0.63 0.23 25)" }}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* File viewer modal */}
      <FileViewer
        file={viewingFile}
        onClose={() => setViewingFile(null)}
        onDownload={handleDownload}
      />
    </div>
  );
}
