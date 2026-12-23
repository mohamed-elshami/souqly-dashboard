import type { Field } from "@/components/form-fields";
import { cleanForm } from "@/lib/format";
import { useList } from "@/lib/queries";
import type { CatalogItem, Product } from "@/lib/types";

export function useProductFields(product?: Product): Field[] {
  const categories = useList<CatalogItem>("categories").data ?? [];
  const subCategories = useList<CatalogItem>("subCategories").data ?? [];
  const brands = useList<CatalogItem>("brands").data ?? [];
  const toOption = (item: CatalogItem) => ({ value: item._id, label: item.name });
  const maxImages = product ? 4 : 5;

  return [
    {
      name: "title",
      label: "Title",
      required: true,
      minLength: 2,
      maxLength: product ? 60 : 30,
      defaultValue: product?.title,
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      required: true,
      minLength: product ? undefined : 10,
      maxLength: product ? undefined : 300,
      defaultValue: product?.description,
      help: product ? "The API accepts a changed description only up to 30 characters." : undefined,
    },
    { name: "price", label: "Price (EGP)", type: "number", required: true, min: 0, step: "any", defaultValue: product?.price },
    { name: "discount", label: "Discount %", type: "number", required: true, min: 0, max: 100, defaultValue: product?.discount ?? 0 },
    { name: "quantity", label: "Stock", type: "number", required: true, min: 0, defaultValue: product?.quantity ?? 1 },
    {
      name: "category",
      label: "Category",
      type: "select",
      required: true,
      defaultValue: product?.category?._id,
      options: categories.map(toOption),
    },
    {
      name: "subCategory",
      label: "Subcategory",
      type: "select",
      required: true,
      dependsOn: "category",
      defaultValue: product?.subCategory?._id,
      options: subCategories.map((item) => ({ ...toOption(item), group: item.category?._id })),
    },
    // The API can't clear brand, size or colors, so each is required once set.
    {
      name: "brand",
      label: "Brand",
      type: "select",
      required: Boolean(product?.brand),
      defaultValue: product?.brand?._id,
      options: brands.map(toOption),
    },
    {
      name: "size",
      label: "Size",
      type: "select",
      required: Boolean(product?.size),
      defaultValue: product?.size,
      options: ["sm", "m", "lg", "xl", "xxl"].map((size) => ({ value: size, label: size.toUpperCase() })),
    },
    {
      name: "colors",
      label: "Colors",
      placeholder: "black, white",
      required: Boolean(product?.colors?.join("")),
      defaultValue: product?.colors?.join(", "),
    },
    { name: "imageCover", label: "Cover image", type: "file", accept: "image/*" },
    {
      name: "images",
      label: "Gallery images",
      type: "file",
      accept: "image/*",
      multiple: true,
      help: product ? "Up to 4. New images replace the current ones." : "Up to 5.",
      onChange: (event) => {
        const input = event.currentTarget;
        const tooMany = (input.files?.length ?? 0) > maxImages;
        input.setCustomValidity(tooMany ? `Choose up to ${maxImages} images.` : "");
        input.reportValidity();
      },
    },
  ];
}

/** Products are always sent as multipart, which the API requires when adding one. */
export function productFormData(data: FormData, original?: Product) {
  const form = cleanForm(data);

  const colors = String(form.get("colors") ?? "").split(",");
  form.delete("colors");
  for (const color of colors) if (color.trim()) form.append("colors", color.trim());

  const lines = (text: string) => text.replaceAll("\r\n", "\n");
  if (original && lines(String(form.get("description"))) === lines(original.description)) {
    form.delete("description");
  }
  return form;
}
