export interface CameraCaptureModalProps {
  onClose: () => void;
  onCapture: (file: File) => void;
  onPickFromDevice: () => void;
}

export type FacingMode = "environment" | "user";
export type CameraStatus = "starting" | "ready" | "error";
