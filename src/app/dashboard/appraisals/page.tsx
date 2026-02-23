"use client";

import { useState } from "react";
import { CameraScanner } from "@/components/appraisals/camera-scanner";
import { AppraisalResultForm } from "@/components/appraisals/appraisal-result-form";
import { ArrowLeft } from "lucide-react";

export default function AppraisalsPage() {
    const [appraisalData, setAppraisalData] = useState<any | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const handleAppraisalComplete = (data: any, originalImage: string) => {
        setAppraisalData(data);
        setImagePreview(originalImage);
    };

    const handleCancel = () => {
        setAppraisalData(null);
        setImagePreview(null);
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">

            <div className="flex items-center gap-4">
                <h1 className="text-2xl font-semibold tracking-tight">AI Appraisals</h1>
            </div>

            <div className="text-zinc-500 mb-8 max-w-2xl">
                Scan an item with your camera, and Claude will instantly determine its value, condition, and craft a compelling title and description for your estate sale.
            </div>

            {!appraisalData ? (
                <div className="mt-8">
                    <h2 className="text-lg font-medium mb-4 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                        Step 1: Capture Item
                    </h2>
                    <CameraScanner onAppraisalComplete={handleAppraisalComplete} />
                </div>
            ) : (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
                        <h2 className="text-lg font-medium flex items-center">
                            <button
                                onClick={handleCancel}
                                className="mr-3 p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md text-zinc-500 transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                            Step 2: Review & Edit
                        </h2>
                    </div>

                    <AppraisalResultForm
                        appraisal={appraisalData}
                        originalImage={imagePreview!}
                        onCancel={handleCancel}
                    />
                </div>
            )}
        </div>
    );
}
