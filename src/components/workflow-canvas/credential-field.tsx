import type { ReactNode } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

export function CredentialField({
  autoComplete,
  icon,
  id,
  label,
  name,
  placeholder,
  required = false,
  type = "text",
}: {
  autoComplete: string;
  icon: ReactNode;
  id: string;
  label: string;
  name: string;
  placeholder: string;
  required?: boolean;
  type?: "email" | "password" | "text";
}) {
  return (
    <div className="min-w-0">
      <InputGroup className="h-8 rounded-md border-transparent bg-muted shadow-none">
        <InputGroupAddon className="ps-2 pe-1 text-muted-foreground">
          {icon}
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          name={name}
          aria-label={label}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          className="h-8 ps-0.5 pe-1.5 text-xs"
        />
      </InputGroup>
    </div>
  );
}
