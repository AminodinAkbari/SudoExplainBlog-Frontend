import { useState, useEffect } from "react";
import { fetchCategories } from "../api/categories";

const CategoryFilter = ({ selected, onSelect }) => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories()
      .then((data) =>
        setCategories(Array.isArray(data) ? data : data.results || []),
      )
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-wrap gap-2 items-center">
      Categories:
      <button
        onClick={() => onSelect("")}
        className={`text-xs px-3 py-1 rounded-full border transition-colors ${
          selected === ""
            ? "bg-accent/10 text-accent border-accent/30"
            : "text-text-secondary border-border hover:border-accent hover:text-accent cursor-pointer"
        }`}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat.slug}
          onClick={() => onSelect(cat.slug)}
          className={`text-xs px-3 py-1 rounded-full border transition-colors ${
            selected === cat.slug
              ? "bg-accent/10 text-accent border-accent"
              : "text-text-secondary border-border hover:border-accent hover:text-accent cursor-pointer"
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;
