"use client";

import { FormEvent, useState } from "react";
import { createProduct } from "@/lib/firebase/products";

export function ProductForm() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !price || !imageFile) {
      setError("Please provide a product name, price, and image.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setFeedback(null);

      await createProduct({
        name,
        price: Number(price),
        imageFile,
      });

      setName("");
      setPrice("");
      setImageFile(null);
      setFileInputKey((current) => current + 1);
      setFeedback("Product added to the live menu.");
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to add product.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-[2rem] p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Add Product</h2>
        <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">
          Upload an appetizing image, choose the product name, and set the live menu price.
        </p>
      </div>

      <div className="grid gap-4">
        <label className="text-sm font-semibold text-[color:var(--muted)]">
          Product Name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[color:var(--accent)]"
            placeholder="Iced Caramel Latte"
          />
        </label>

        <label className="text-sm font-semibold text-[color:var(--muted)]">
          Price
          <input
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            type="number"
            min="0"
            step="0.01"
            className="mt-2 w-full rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[color:var(--accent)]"
            placeholder="6.50"
          />
        </label>

        <label className="text-sm font-semibold text-[color:var(--muted)]">
          Product Image
          <input
            key={fileInputKey}
            type="file"
            accept="image/*"
            onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
            className="mt-2 block w-full rounded-2xl border border-dashed border-[color:var(--line)] bg-white px-4 py-3 text-sm"
          />
        </label>
      </div>

      {feedback ? (
        <p className="mt-4 text-sm font-medium text-[color:var(--success)]">{feedback}</p>
      ) : null}
      {error ? (
        <p className="mt-4 text-sm font-medium text-[color:var(--danger)]">{error}</p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 w-full rounded-2xl bg-[color:var(--primary)] px-4 py-3 font-semibold text-white transition hover:bg-[color:var(--primary-strong)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Uploading..." : "Save Product"}
      </button>
    </form>
  );
}
