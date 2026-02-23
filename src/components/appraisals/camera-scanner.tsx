"use client";

import { useState, useRef } from "react";
import { Camera, ImageUp, Loader2 } from "lucide-react";

interface ScannerProps {
    onAppraisalComplete: (appraisalData: any, originalImage: string) => void;
}

export function CameraScanner({ onAppraisalComplete }: ScannerProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const processImage = async (file: File) => {
        setLoading(true);
        setError(null);

        // Create a local object URL to display the image immediately
        const imageUrl = URL.createObjectURL(file);

        try {
            const formData = new FormData();
            formData.append("image", file);

            const res = await fetch("/api/ai/appraise", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to appraise image");
            }

            onAppraisalComplete(data.appraisal, imageUrl);

        } catch (err: any) {
            console.error(err);
            setError(err.message || "An unexpected error occurred.");
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            processImage(e.target.files[0]);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                <Loader2 className="h-8 w-8 animate-spin text-zinc-500 mb-4" />
                <h3 className="font-medium">Claude is analyzing your item...</h3>
                <p className="text-sm text-zinc-500 mt-1">Estimating value, condition, and extracting details.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Camera capture button (mobile friendly) */}
                <label className="flex flex-col items-center justify-center p-8 h-40 rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer transition-colors">
                    <Camera className="h-8 w-8 text-zinc-400 mb-2" />
                    <span className="font-medium">Take Photo</span>
                    <span className="text-xs text-zinc-500 mt-1">Use device camera</span>
                    <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={handleFileChange}
                        disabled={loading}
                    />
                </label>

                {/* Traditional file upload button */}
                <label className="flex flex-col items-center justify-center p-8 h-40 rounded-xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer transition-colors">
                    <ImageUp className="h-8 w-8 text-zinc-400 mb-2" />
                    <span className="font-medium">Upload Photo</span>
                    <span className="text-xs text-zinc-500 mt-1">Choose from library</span>
                    <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={handleFileChange}
                        disabled={loading}
                    />
                </label>
            </div>

            {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg border border-red-200 dark:border-red-800">
                    <span className="font-semibold">Error:</span> {error}
                </div>
            )}
        </div>
    );
}
