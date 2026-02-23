"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { saveAppraisal } from "@/app/dashboard/appraisals/actions";

interface ResultFormProps {
    appraisal: any;
    originalImage: string;
    onCancel: () => void;
}

export function AppraisalResultForm({ appraisal, originalImage, onCancel }: ResultFormProps) {
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Editable local state, initialized from the AI suggestions
    const [title, setTitle] = useState(appraisal.suggested_title || "");
    const [description, setDescription] = useState(appraisal.suggested_description || "");
    const [priceInDollars, setPriceInDollars] = useState(
        appraisal.suggested_price_cents ? (appraisal.suggested_price_cents / 100).toFixed(2) : "0.00"
    );
    const [condition, setCondition] = useState(appraisal.suggested_condition || "good");
    const [category, setCategory] = useState(appraisal.suggested_category || "Uncategorized");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setError(null);

        try {
            // Calculate final cents properly
            const priceCents = Math.round(parseFloat(priceInDollars) * 100);

            await saveAppraisal({
                itemData: {
                    title,
                    description,
                    price_cents: priceCents,
                    condition,
                    category,
                },
                appraisalData: {
                    suggested_title: appraisal.suggested_title,
                    suggested_description: appraisal.suggested_description,
                    suggested_price_cents: appraisal.suggested_price_cents,
                    suggested_condition: appraisal.suggested_condition,
                    suggested_category: appraisal.suggested_category,
                    confidence_score: appraisal.confidence_score,
                    model_version: appraisal.model_version || "claude-3-5-sonnet",
                    raw_response: appraisal,
                },
            });

            // The server action redirects to dashboard on success, 
            // but in case it's caught or changed to not redirect, we handled it here.
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Failed to save the item. Please try again.");
            setIsSaving(false);
        }
    };

    const isHighConfidence = appraisal.confidence_score !== undefined && appraisal.confidence_score > 0.8;

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col md:flex-row gap-6">

                {/* Left column: Image & AI confidence metadata */}
                <div className="w-full md:w-1/3 flex flex-col gap-4">
                    <div className="aspect-square relative rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={originalImage}
                            alt="Item"
                            className="object-cover w-full h-full"
                        />
                    </div>

                    <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-2">
                        <h4 className="text-sm font-semibold mb-3">AI Analysis</h4>

                        <div className="flex justify-between items-center text-sm">
                            <span className="text-zinc-500">Confidence</span>
                            <span className={isHighConfidence ? "text-green-600 font-medium" : "text-amber-600 font-medium"}>
                                {appraisal.confidence_score !== undefined ? (appraisal.confidence_score * 100).toFixed(0) + "%" : "Unknown"}
                            </span>
                        </div>

                        <div className="flex flex-col text-sm pt-2 border-t border-zinc-200 dark:border-zinc-800">
                            <span className="text-zinc-500 mb-1">Suggested Category</span>
                            <span className="font-medium">{appraisal.suggested_category || "N/A"}</span>
                        </div>
                    </div>
                </div>

                {/* Right column: Edit Form */}
                <div className="w-full md:w-2/3 space-y-4">

                    <div>
                        <label className="block text-sm font-medium mb-1">Item Title</label>
                        <input
                            required
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Price ($)</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-zinc-500 text-sm">$</span>
                                <input
                                    required
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={priceInDollars}
                                    onChange={(e) => setPriceInDollars(e.target.value)}
                                    className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 pl-7 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Condition</label>
                            <select
                                required
                                value={condition}
                                onChange={(e) => setCondition(e.target.value)}
                                className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                                <option value="new">New</option>
                                <option value="like_new">Like New</option>
                                <option value="good">Good</option>
                                <option value="fair">Fair</option>
                                <option value="poor">Poor</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Description</label>
                        <textarea
                            required
                            rows={4}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>

                    {error && (
                        <div className="text-sm text-red-600 dark:text-red-400 font-medium">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isSaving}
                            className="px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="flex items-center justify-center flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isSaving ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                                </>
                            ) : (
                                "Accept & Add to Sale"
                            )}
                        </button>
                    </div>

                </div>
            </div>
        </form>
    );
}
