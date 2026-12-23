import { useLocation } from "react-router";

import type { Field } from "@/components/form-fields";
import { api } from "@/lib/api";
import { cleanForm, formJson, imageUrl } from "@/lib/format";
import { useList, type Resource } from "@/lib/queries";
import type { CatalogItem } from "@/lib/types";

type Kind = {
  resource: Resource;
  title: string;
  singular: string;
  imageField: "image" | "logo";
  /** The product property that points at this kind of record. */
  productKey: "category" | "subCategory" | "brand";
};

const KINDS = {
  categories: { resource: "categories", title: "Categories", singular: "category", imageField: "image", productKey: "category" },
  subcategories: { resource: "subCategories", title: "Subcategories", singular: "subcategory", imageField: "image", productKey: "subCategory" },
  brands: { resource: "brands", title: "Brands", singular: "brand", imageField: "logo", productKey: "brand" },
} satisfies Record<string, Kind>;

export type KindName = keyof typeof KINDS;

export function useKind() {
  const name = useLocation().pathname.split("/")[2] as KindName;
  return { name, ...(KINDS[name] as Kind) };
}

export const itemImage = (item: CatalogItem) => imageUrl(item.logo ?? item.image);

/** The create and edit forms for one kind of record. */
export function useCatalogForm(kind: ReturnType<typeof useKind>) {
  const categories = useList<CatalogItem>("categories").data ?? [];
  const isSub = kind.name === "subcategories";

  return (item?: CatalogItem, parentId?: string) => {
    const fields: Field[] = [
      { name: "name", label: "Name", required: true, minLength: 2, maxLength: 30, defaultValue: item?.name },
    ];
    if (isSub) {
      fields.push({
        name: "category",
        label: "Category",
        type: "select",
        required: true,
        defaultValue: item?.category?._id ?? parentId,
        options: categories.map((c) => ({ value: c._id, label: c.name })),
      });
    }
    // The API cannot replace a subcategory's image.
    if (!(isSub && item)) {
      fields.push({
        name: kind.imageField,
        label: kind.imageField === "logo" ? "Logo" : "Image",
        type: "file",
        accept: "image/*",
      });
    }

    const submit = (data: FormData) => {
      if (!item) return api(kind.resource, { method: "POST", body: cleanForm(data) });
      return api(`${kind.resource}/${item._id}`, {
        method: "PUT",
        body: isSub ? formJson(data) : cleanForm(data),
      });
    };

    return { fields, submit };
  };
}
