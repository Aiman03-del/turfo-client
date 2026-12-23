"use client";
// ============================================================
// Turf form: shared create/edit form with validation
// ============================================================
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle } from "lucide-react";
import { Notice } from "@/components/ui";

const schema = z.object({
  name: z.string().trim().min(2, "Give the turf a name"),
  location: z.string().trim().min(2, "Where is it?"),
  pricePerHour: z.coerce.number({ message: "Enter a price" }).min(1, "Price must be at least ৳1"),
  sport: z.enum(["football", "cricket", "both"]),
  description: z.string().trim().max(600).optional().or(z.literal("")),
  imageUrl: z.string().trim().url("Enter a valid image URL").optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});

// Shared create/edit form for owners. onSubmit(values) does the API call.
export default function TurfForm({ initial, submitLabel, onSubmit }) {
  const {
    register, handleSubmit, setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "", location: "", pricePerHour: "", sport: "football",
      description: "", imageUrl: "", isActive: true, ...initial,
    },
  });

  const submit = async (values) => {
    try { await onSubmit(values); }
    catch (err) { setError("root", { message: err.message }); }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="card mx-auto grid max-w-xl gap-5 p-6 sm:p-8" noValidate>
      <div>
        <label className="label" htmlFor="name">Turf name</label>
        <input id="name" className="input" placeholder="Green Arena Uttara" {...register("name")} />
        {errors.name && <p className="field-error">{errors.name.message}</p>}
      </div>
      <div>
        <label className="label" htmlFor="location">Location</label>
        <input id="location" className="input" placeholder="Uttara, Dhaka" {...register("location")} />
        {errors.location && <p className="field-error">{errors.location.message}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="pricePerHour">Price per hour (৳)</label>
          <input id="pricePerHour" type="number" min="1" className="input" placeholder="1500"
                 {...register("pricePerHour")} />
          {errors.pricePerHour && <p className="field-error">{errors.pricePerHour.message}</p>}
        </div>
        <div>
          <label className="label" htmlFor="sport">Sport</label>
          <select id="sport" className="input" {...register("sport")}>
            <option value="football">Football</option>
            <option value="cricket">Cricket</option>
            <option value="both">Both</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="description">Description</label>
        <textarea id="description" rows={3} className="input" placeholder="Floodlit 7-a-side turf…"
                  {...register("description")} />
      </div>
      <div>
        <label className="label" htmlFor="imageUrl">Image URL <span className="muted">(optional)</span></label>
        <input id="imageUrl" className="input" placeholder="https://…" {...register("imageUrl")} />
        {errors.imageUrl && <p className="field-error">{errors.imageUrl.message}</p>}
      </div>
      <label className="flex cursor-pointer items-center gap-3 text-sm text-white/80">
        <input type="checkbox" className="h-4 w-4 accent-lime-400" {...register("isActive")} />
        Active — visible and bookable by players
      </label>
      {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
      <button className="btn w-full" disabled={isSubmitting}>
        {isSubmitting && <LoaderCircle className="h-4 w-4 animate-spin" />} {submitLabel}
      </button>
    </form>
  );
}
