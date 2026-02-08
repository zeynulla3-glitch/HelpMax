import { useState, useCallback } from "react";
import { useI18n } from "@/lib/i18n";
import { validateFile, getFilePreview, formatFileSize } from "@/lib/file-upload";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, CheckCircle2, AlertCircle, Image, Video, FileText } from "lucide-react";

interface FileUploadZoneProps {
  type: "image" | "video" | "document";
  multiple?: boolean;
  onFilesSelected: (files: File[]) => void;
  maxFiles?: number;
}

export default function FileUploadZone({
  type,
  multiple = true,
  onFilesSelected,
  maxFiles = 5,
}: FileUploadZoneProps) {
  const { t } = useI18n();
  const [files, setFiles] = useState<Array<{ file: File; preview?: string; progress: number; error?: string }>>([]);
  const [isDragActive, setIsDragActive] = useState(false);

  const getTypeLabel = () => {
    switch (type) {
      case "image":
        return t("form_upload_images");
      case "video":
        return t("form_upload_videos");
      case "document":
        return t("form_upload_docs");
    }
  };

  const getTypeIcon = () => {
    switch (type) {
      case "image":
        return <Image className="w-8 h-8" />;
      case "video":
        return <Video className="w-8 h-8" />;
      case "document":
        return <FileText className="w-8 h-8" />;
    }
  };

  const handleFileValidation = useCallback(
    async (fileList: FileList) => {
      const newFiles = Array.from(fileList);
      const validatedFiles = [];

      for (const file of newFiles) {
        if (files.length + validatedFiles.length >= maxFiles) break;

        const validation = await validateFile(file, type);
        if (validation.valid) {
          const preview = type === "image" ? await getFilePreview(file) : undefined;
          validatedFiles.push({ file, preview, progress: 0 });
        } else {
          validatedFiles.push({ file, progress: 0, error: validation.error });
        }
      }

      const updatedFiles = [...files, ...validatedFiles];
      setFiles(updatedFiles);
      onFilesSelected(updatedFiles.filter(f => !f.error).map(f => f.file));
    },
    [files, type, maxFiles, onFilesSelected]
  );

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    handleFileValidation(e.dataTransfer.files);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFileValidation(e.target.files);
    }
  };

  const removeFile = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    onFilesSelected(updatedFiles.filter(f => !f.error).map(f => f.file));
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <motion.div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        animate={{ scale: isDragActive ? 1.02 : 1 }}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50"
        }`}
      >
        <input
          type="file"
          id={`file-input-${type}`}
          multiple={multiple}
          onChange={handleInputChange}
          className="hidden"
          accept={
            type === "image"
              ? "image/*"
              : type === "video"
              ? "video/*"
              : ".pdf,.doc,.docx"
          }
        />

        <label htmlFor={`file-input-${type}`} className="cursor-pointer">
          <motion.div
            animate={{ scale: isDragActive ? 1.1 : 1 }}
            className="text-muted-foreground mb-3 flex justify-center"
          >
            {getTypeIcon()}
          </motion.div>
          <p className="text-sm font-semibold mb-1">{getTypeLabel()}</p>
          <p className="text-xs text-muted-foreground mb-4">
            {multiple ? `Max ${maxFiles} files` : "1 file"} • Max 10MB
          </p>
          <Button variant="outline" size="sm" asChild>
            <span>{t("form_upload_images")}</span>
          </Button>
        </label>
      </motion.div>

      {/* File List */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-2"
          >
            {files.map((fileItem, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-card border border-border/60 rounded-lg p-3 flex items-center justify-between"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {fileItem.error ? (
                      <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                    ) : fileItem.progress === 100 ? (
                      <CheckCircle2 className="w-4 h-4 text-hope flex-shrink-0" />
                    ) : (
                      <Upload className="w-4 h-4 text-primary flex-shrink-0" />
                    )}
                    <p className="text-sm font-medium truncate">{fileItem.file.name}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(fileItem.file.size)}
                    </p>
                    {fileItem.error && (
                      <p className="text-xs text-destructive">{fileItem.error}</p>
                    )}
                  </div>
                  {fileItem.progress > 0 && fileItem.progress < 100 && (
                    <Progress value={fileItem.progress} className="h-1 mt-2" />
                  )}
                </div>

                {/* Preview for images */}
                {type === "image" && fileItem.preview && (
                  <img
                    src={fileItem.preview}
                    alt="preview"
                    className="w-10 h-10 rounded object-cover mx-2 flex-shrink-0"
                  />
                )}

                <button
                  onClick={() => removeFile(idx)}
                  className="ml-2 p-1 hover:bg-muted rounded transition-colors flex-shrink-0"
                >
                  <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
