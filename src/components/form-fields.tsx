import { useState, type InputHTMLAttributes } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

export type Option = { value: string; label: string; group?: string };

export type Field = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "defaultValue"> & {
  name: string;
  label: string;
  type?: "text" | "email" | "password" | "number" | "date" | "file" | "textarea" | "select";
  defaultValue?: string | number;
  options?: Option[];
  /** Only list options whose group equals the value of this other select. */
  dependsOn?: string;
  help?: string;
};

// The API's own rules, so mistakes are caught before sending.
export const PASSWORD = {
  type: "password" as const,
  pattern: "#[A-Za-z0-9]{5,15}",
  help: "# followed by 5 to 15 letters or digits.",
};
export const EMAIL = {
  type: "email" as const,
  pattern: ".+@.+\\.com",
  title: "An email address ending in .com",
};

export function FormFields({ fields }: { fields: Field[] }) {
  // Values of selects that other selects depend on.
  const [parents, setParents] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      fields.map((field) => [field.name, String(field.defaultValue ?? "")]),
    ),
  );

  return fields.map(({ label, type = "text", options, dependsOn, help, ...field }) => {
    const id = `field-${field.name}`;
    const choices = dependsOn
      ? options?.filter((option) => option.group === parents[dependsOn])
      : options;

    return (
      <div key={field.name} className="space-y-1.5">
        <Label htmlFor={id}>
          {label}
          {field.required && <span className="text-destructive">*</span>}
        </Label>

        {type === "textarea" ? (
          <Textarea
            id={id}
            name={field.name}
            required={field.required}
            minLength={field.minLength}
            maxLength={field.maxLength}
            defaultValue={field.defaultValue}
            placeholder={field.placeholder}
          />
        ) : type === "select" ? (
          <NativeSelect
            // Remount when the parent changes, so a stale choice is cleared.
            key={dependsOn ? parents[dependsOn] : field.name}
            id={id}
            name={field.name}
            className="w-full"
            required={field.required}
            defaultValue={field.defaultValue ?? ""}
            onChange={(event) =>
              setParents((values) => ({ ...values, [field.name]: event.target.value }))
            }
          >
            <NativeSelectOption value="">Choose…</NativeSelectOption>
            {choices?.map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        ) : (
          <Input id={id} type={type} {...field} />
        )}

        {help && <p className="text-xs text-muted-foreground">{help}</p>}
      </div>
    );
  });
}
