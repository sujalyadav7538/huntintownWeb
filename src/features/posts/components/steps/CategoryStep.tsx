import { HandHelping, LayoutGrid } from "lucide-react";
import { FormSection, OptionChip } from "@/src/features/posts/components/FormSection";
import { SelectDropdown } from "@/src/features/posts/components/Dropdowns";
import { POST_CATEGORIES } from "@/src/features/posts/lib/postForm";

type PostType = "help_needed" | "offer_help";

interface CategoryStepProps {
  type: PostType;
  onTypeChange: (value: PostType) => void;
  value: string;
  onChange: (value: string) => void;
}

export default function CategoryStep({ type, onTypeChange, value, onChange }: CategoryStepProps) {
  return (
    <div className="space-y-4">
    <FormSection
      icon={HandHelping}
      title="What are you posting?"
      hint="Offers are labelled separately, so requests stay easy to find."
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <OptionChip active={type === "help_needed"} onClick={() => onTypeChange("help_needed")}>
          I need help
        </OptionChip>
        <OptionChip active={type === "offer_help"} onClick={() => onTypeChange("offer_help")}>
          I'm offering a service
        </OptionChip>
      </div>
    </FormSection>
    <FormSection
      icon={LayoutGrid}
      title="Category"
      hint="Search or pick the category that fits best."
    >
      <SelectDropdown
        value={value}
        options={POST_CATEGORIES}
        onChange={onChange}
        ariaLabel="Category"
        placeholder="Select a category"
        searchPlaceholder="Search categories"
      />
    </FormSection>
    </div>
  );
}
