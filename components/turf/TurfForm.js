"use client";
// ============================================================
// Turf form: shared create/edit form with validation
// ============================================================
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle } from "lucide-react";
import { Notice } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError, Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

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
    register, handleSubmit, setError, control,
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
    <Card as="form" onSubmit={handleSubmit(submit)} className="mx-auto grid max-w-xl gap-5 p-6 sm:p-8" noValidate>
      <div>
        <Label  htmlFor="name">Turf name</Label>
        <Input id="name"  placeholder="Green Arena Uttara" {...register("name")} />
        {errors.name && <FieldError >{errors.name.message}</FieldError>}
      </div>
      <div>
        <Label  htmlFor="location">Location</Label>
        <Input id="location"  placeholder="Uttara, Dhaka" {...register("location")} />
        {errors.location && <FieldError >{errors.location.message}</FieldError>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label  htmlFor="pricePerHour">Price per hour (৳)</Label>
          <Input id="pricePerHour" type="number" min="1"  placeholder="1500"
                 {...register("pricePerHour")} />
          {errors.pricePerHour && <FieldError >{errors.pricePerHour.message}</FieldError>}
        </div>
        <div>
          <Label  htmlFor="sport">Sport</Label>
          <Controller name="sport" control={control} render={({ field }) => (
            <Select id="sport" value={field.value} onValueChange={field.onChange}
                    options={[
                      { value: "football", label: "Football" },
                      { value: "cricket", label: "Cricket" },
                      { value: "both", label: "Football & cricket" },
                    ]} />
          )} />
        </div>
      </div>
      <div>
        <Label  htmlFor="description">Description <span className="muted">(optional, max 600 characters)</span></Label>
        <Textarea id="description" rows={3} maxLength={600} placeholder="Floodlit 7-a-side turf…"
                  {...register("description")} />
        {errors.description && <FieldError >{errors.description.message}</FieldError>}
      </div>
      <div>
        <Label  htmlFor="imageUrl">Image URL <span className="muted">(optional)</span></Label>
        <Input id="imageUrl"  placeholder="https://…" {...register("imageUrl")} />
        {errors.imageUrl && <FieldError >{errors.imageUrl.message}</FieldError>}
      </div>
      <label className="flex cursor-pointer items-center gap-3 text-sm text-white/80">
        <input type="checkbox" className="h-4 w-4 accent-lime-400" {...register("isActive")} />
        Active — visible and bookable by players
      </label>
      {errors.root && <Notice tone="error">{errors.root.message}</Notice>}
      <Button className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Saving…</> : submitLabel}
      </Button>
    </Card>
  );
}
