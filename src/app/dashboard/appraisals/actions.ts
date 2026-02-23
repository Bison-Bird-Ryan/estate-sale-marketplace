"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export interface SaveAppraisalParams {
    itemData: {
        title: string;
        description: string;
        price_cents: number;
        condition: string;
        category: string;
    };
    appraisalData: {
        suggested_title: string;
        suggested_description: string;
        suggested_price_cents: number;
        suggested_condition: string;
        suggested_category: string;
        confidence_score: number;
        model_version: string;
        raw_response: any;
    };
}

export async function saveAppraisal(params: SaveAppraisalParams) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Unauthorized");
    }

    // 1. Get or create a draft sale for the user to attach this item to
    // (In a real app, users might select which sale to add this to. For now, we auto-create a draft sale if none exists)
    const { data: draftSale, error: saleError } = await supabase
        .from("sales")
        .select("id")
        .eq("seller_id", user.id)
        .eq("status", "draft")
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

    let saleId = draftSale?.id;

    if (!saleId || saleError) {
        const { data: newSale, error: createSaleError } = await supabase
            .from("sales")
            .insert({
                seller_id: user.id,
                title: "Draft Estate Sale",
                status: "draft",
            })
            .select("id")
            .single();

        if (createSaleError) throw new Error("Could not create draft sale");
        saleId = newSale.id;
    }

    // 2. Insert the Item
    const { data: item, error: itemError } = await supabase
        .from("items")
        .insert({
            sale_id: saleId,
            title: params.itemData.title,
            description: params.itemData.description,
            price_cents: params.itemData.price_cents,
            condition: params.itemData.condition,
            category: params.itemData.category,
            status: "draft",
        })
        .select("id")
        .single();

    if (itemError) throw new Error("Could not save item");

    // 3. Insert the AI Appraisal record linked to the Item
    const { error: appraisalError } = await supabase
        .from("ai_appraisals")
        .insert({
            item_id: item.id,
            ...params.appraisalData,
            seller_accepted: true,
        });

    if (appraisalError) throw new Error("Could not save appraisal metadata");

    revalidatePath("/dashboard");
    redirect("/dashboard");
}
