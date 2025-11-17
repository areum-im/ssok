"use client";

import React, { useState, useRef } from "react";
import { Upload, FileImage, FileJson, X, Loader2 } from "lucide-react";
import { uploadPanorama, validateHorizonNetData } from "../../api/panoramaService";

interface PanoramaUploaderProps {
  onPanoramaUploaded: (layout: any) => void;
  onJsonUploaded: (layout: any) => void;
  onClose: () => void;
}

export function PanoramaUploader({
  onPanoramaUploaded,
  onJsonUploaded,
  onClose,
}: PanoramaUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMode, setUploadMode] = useState<"panorama" | "json">("panorama");
  const [error, setError] = useState<string | null>(null);

  const panoramaInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const handlePanoramaUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check if it's an image
    if (!file.type.startsWith("image/")) {
      setError("이미지 파일만 업로드 가능합니다.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // Call backend API to process panorama with HorizonNet
      const data = await uploadPanorama(file);

      // Validate the response
      validateHorizonNetData(data);

      // data contains HorizonNet output (z0, z1, uv coordinates)
      onPanoramaUploaded(data);
    } catch (err) {
      console.error("파노라마 업로드 오류:", err);
      setError(err instanceof Error ? err.message : "파노라마 처리 중 오류가 발생했습니다.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleJsonUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check if it's a JSON file
    if (!file.name.endsWith(".json")) {
      setError("JSON 파일만 업로드 가능합니다.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      // Validate that it has the expected HorizonNet structure
      validateHorizonNetData(data);

      onJsonUploaded(data);
    } catch (err) {
      console.error("JSON 업로드 오류:", err);
      setError(err instanceof Error ? err.message : "JSON 파일 처리 중 오류가 발생했습니다.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative bg-gray-900 rounded-2xl shadow-2xl border border-gray-700 w-full max-w-md p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-white mb-6">파노라마 방 생성</h2>

        {/* Mode selector */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setUploadMode("panorama")}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
              uploadMode === "panorama"
                ? "bg-blue-600 text-white shadow-lg"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            <FileImage className="w-5 h-5 inline-block mr-2" />
            파노라마 사진
          </button>
          <button
            onClick={() => setUploadMode("json")}
            className={`flex-1 py-3 px-4 rounded-lg font-medium transition-all ${
              uploadMode === "json"
                ? "bg-purple-600 text-white shadow-lg"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            <FileJson className="w-5 h-5 inline-block mr-2" />
            JSON 테스트
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded-lg text-red-200 text-sm">
            {error}
          </div>
        )}

        {/* Upload area */}
        {uploadMode === "panorama" ? (
          <div>
            <input
              ref={panoramaInputRef}
              type="file"
              accept="image/*"
              onChange={handlePanoramaUpload}
              className="hidden"
              disabled={isUploading}
            />
            <button
              onClick={() => panoramaInputRef.current?.click()}
              disabled={isUploading}
              className="w-full py-8 border-2 border-dashed border-gray-600 rounded-xl hover:border-blue-500 hover:bg-gray-800/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                  <p className="text-white font-medium">파노라마 처리 중...</p>
                  <p className="text-gray-400 text-sm">HorizonNet AI가 방 구조를 분석하고 있습니다</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <Upload className="w-12 h-12 text-gray-400" />
                  <p className="text-white font-medium">파노라마 사진 업로드</p>
                  <p className="text-gray-400 text-sm">360도 파노라마 이미지를 선택하세요</p>
                </div>
              )}
            </button>
            <p className="mt-4 text-xs text-gray-500 text-center">
              JPG, PNG 등 이미지 형식 지원 • AI가 자동으로 방 구조 분석
            </p>
          </div>
        ) : (
          <div>
            <input
              ref={jsonInputRef}
              type="file"
              accept=".json"
              onChange={handleJsonUpload}
              className="hidden"
              disabled={isUploading}
            />
            <button
              onClick={() => jsonInputRef.current?.click()}
              disabled={isUploading}
              className="w-full py-8 border-2 border-dashed border-gray-600 rounded-xl hover:border-purple-500 hover:bg-gray-800/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
                  <p className="text-white font-medium">JSON 파일 처리 중...</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <FileJson className="w-12 h-12 text-gray-400" />
                  <p className="text-white font-medium">HorizonNet JSON 업로드</p>
                  <p className="text-gray-400 text-sm">테스트용 JSON 파일을 선택하세요</p>
                </div>
              )}
            </button>
            <p className="mt-4 text-xs text-gray-500 text-center">
              z0, z1, uv 필드가 포함된 HorizonNet JSON 형식만 지원
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
