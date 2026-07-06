"use client";

import { useState, useCallback } from "react";
import { Upload, File, X } from "lucide-react";
import { filesApi } from "@/lib/api";
import toast from "react-hot-toast";

interface FileDropzoneProps {
  onFileUploaded: (file: { id: string; filename: string; content: string }) => void;
}

export default function FileDropzone({ onFileUploaded }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<
    { id: string; filename: string }[]
  >([]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    await uploadFiles(files);
  }, []);

  const handleFileInput = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      await uploadFiles(files);
    },
    []
  );

  const uploadFiles = async (files: File[]) => {
    for (const file of files) {
      try {
        const result = await filesApi.upload(file);
        setUploadedFiles((prev) => [
          ...prev,
          { id: result.id, filename: result.filename },
        ]);
        toast.success(`Файл ${file.name} загружен`);

        // Get file content
        const fileData = await filesApi.get(result.id);
        onFileUploaded({
          id: result.id,
          filename: result.filename,
          content: fileData.content,
        });
      } catch (error) {
        toast.error(`Ошибка загрузки ${file.name}`);
      }
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await filesApi.delete(id);
      setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
      toast.success("Файл удален");
    } catch (error) {
      toast.error("Ошибка удаления");
    }
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? "border-primary bg-primary/10"
            : "border-border hover:border-primary/50"
        }`}
      >
        <Upload className="mx-auto mb-4 text-muted-foreground" size={32} />
        <p className="text-sm text-muted-foreground mb-2">
          Перетащите файлы сюда или{" "}
          <label className="text-primary cursor-pointer hover:underline">
            выберите
            <input
              type="file"
              multiple
              className="hidden"
              onChange={handleFileInput}
              accept=".txt,.md,.json,.csv,.py,.js,.ts,.tsx,.jsx,.html,.css"
            />
          </label>
        </p>
        <p className="text-xs text-muted-foreground">
          Поддерживаемые форматы: .txt, .md, .json, .csv, .py, .js, .ts
        </p>
      </div>

      {/* Uploaded files list */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Загруженные файлы</h4>
          {uploadedFiles.map((file) => (
            <div
              key={file.id}
              className="flex items-center gap-2 p-2 bg-muted rounded-md"
            >
              <File size={16} className="text-muted-foreground" />
              <span className="flex-1 text-sm truncate">{file.filename}</span>
              <button
                onClick={() => handleRemove(file.id)}
                className="p-1 hover:bg-destructive/20 rounded transition-colors"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
