"use client";

import * as React from "react";
import { Select } from "@base-ui/react/select";

export type FormSelectOption = {
  value: string;
  label: string;
};

/**
 * Library list box styled as the Panel & Piksel `.select-trigger` + `.listbox` + `.option` (design.md §9.5, I6).
 * Base UI owns keyboard handling, `aria-*` states and the hidden form value under `name`.
 */
export function FormSelect({
  id,
  name,
  value,
  defaultValue,
  options,
  placeholder = "Wybierz",
  ariaLabel,
  required,
  disabled,
  onValueChange,
}: {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  options: FormSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  required?: boolean;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
}) {
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? "");
  const selectedValue = value ?? internalValue;
  const selectedLabel = options.find((option) => option.value === selectedValue)?.label;

  return (
    <div className="select">
      <Select.Root
        name={name}
        value={selectedValue}
        onValueChange={(nextValue) => {
          const normalized = nextValue ?? "";
          setInternalValue(normalized);
          onValueChange?.(normalized);
        }}
        required={required}
        disabled={disabled}
      >
        <Select.Trigger id={id} aria-label={ariaLabel} className="select-trigger">
          <Select.Value placeholder={placeholder}>{selectedLabel}</Select.Value>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner
            className="pp-listbox-positioner"
            sideOffset={4}
            align="start"
            alignItemWithTrigger={false}
          >
            <Select.Popup className="listbox pp-listbox">
              <Select.List>
                {options.map((option) => (
                  <Select.Item
                    key={option.value || "__all"}
                    value={option.value}
                    className="option"
                  >
                    <Select.ItemText>{option.label}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
