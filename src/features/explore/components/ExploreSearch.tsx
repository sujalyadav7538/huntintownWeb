import { Search, X } from "lucide-react";

interface ExploreSearchProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  placeholder?: string;
  fullWidth?: boolean;
}

export default function ExploreSearch({
  searchTerm,
  setSearchTerm,
  placeholder = "Search requirements, skills, people...",
  fullWidth = false,
}: ExploreSearchProps) {
  return (
    <div className={`relative w-full ${fullWidth ? "" : "max-w-2xl"}`}>
      <Search
        className={`absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${
          searchTerm ? "text-[#FF3F3F]" : "theme-icon-muted"
        }`}
      />

      <input
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="
          theme-input
          h-10 w-full
          rounded-full
          border border-zinc-800
          bg-[#111113]
          pl-10 pr-10
          text-xs text-zinc-200
          placeholder:text-zinc-600
          outline-none
          transition-all
          focus:border-zinc-700
          focus:bg-[#141416]
          focus:ring-1
          focus:ring-[#FF3F3F]/10
        "
      />

      {searchTerm && (
        <button
          type="button"
          onClick={() => setSearchTerm("")}
          aria-label="Clear search"
          className="
            theme-text-muted theme-hover-soft
            absolute right-1.5 top-1/2
            flex h-8 w-8
            -translate-y-1/2
            items-center justify-center
            rounded-full
            text-zinc-600
            transition
            hover:bg-white/5
            hover:text-zinc-300
          "
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}