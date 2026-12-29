"use client";

import React from "react";

interface HiddenFileInputsProps {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  cameraFallbackInputRef: React.RefObject<HTMLInputElement | null>;
  addFiles: (files: FileList | File[], source: "camera" | "file") => void;
}

export function HiddenFileInputs({
  fileInputRef,
  cameraFallbackInputRef,
  addFiles,
}: HiddenFileInputsProps) {
  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.pdf,.csv,.txt"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files, "file");
          e.target.value = "";
        }}
      />
      <input
        ref={cameraFallbackInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files, "camera");
          e.target.value = "";
        }}
      />
    </>
  );
}
