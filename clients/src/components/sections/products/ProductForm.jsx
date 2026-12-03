import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Alert from "../../ui/Alert";
import Input from "../../ui/Input";
import Select from "../../ui/Select";
import Button from "../../ui/Button";
import { productSchema } from "../../../schemas/productSchemas";
import { getErrorMessage } from "../../../utils/getErrorMessage";
import { useLanguage } from "../../../hooks/useLanguage";

export default function ProductForm({ product, categories, suppliers = [], onSave, onClose }) {
  const { t } = useLanguage();
  const isEdit = Boolean(product?.id);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name ?? "",
      sku: product?.sku ?? "",
      category: product?.category?.id ?? "",
      supplier: product?.supplier?.id ?? "",
      price: product?.price !== undefined ? String(product.price) : "",
      cost: product?.cost !== undefined ? String(product.cost) : "",
      quantity: product?.quantity !== undefined ? String(product.quantity) : "0",
      reorderLevel: product?.reorderLevel !== undefined ? String(product.reorderLevel) : "0",
      description: product?.description ?? "",
    },
  });

  const onSubmit = async (values) => {
    setServerError("");

    const payload = {
      name: values.name,
      sku: values.sku,
      category: values.category,
      supplier: values.supplier || null,
      description: values.description,
      price: Number(values.price),
      cost: values.cost.trim() === "" ? 0 : Number(values.cost),
      reorderLevel: Number(values.reorderLevel),
    };
    // Stock changes after creation go through stock adjustments, not this form
    if (!isEdit) payload.quantity = Number(values.quantity);

    try {
      await onSave(payload);
    } catch (error) {
      const message = getErrorMessage(error);
      if (error.response?.status === 409) {
        setError("sku", { message }); // duplicate SKU shows under the field
      } else {
        setServerError(message);
      }
    }
  };

  const noCategories = categories.length === 0;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Alert>{serverError}</Alert>

      {noCategories && (
        <Alert>
          {t("You need a category before adding products.")}{" "}
          <Link to="/dashboard/categories" className="font-semibold underline">
            {t("Create one first")}
          </Link>
          .
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          className="sm:col-span-2"
          label="Name"
          placeholder="e.g. Oat Milk 1L"
          autoFocus
          error={errors.name?.message}
          {...register("name")}
        />
        <Input label="SKU" placeholder="e.g. BEV-014" error={errors.sku?.message} {...register("sku")} />
        <Select label="Category" error={errors.category?.message} {...register("category")}>
          <option value="">{t("Choose a category")}</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </Select>
        <Select label="Supplier (optional)" {...register("supplier")}>
          <option value="">{t("No supplier")}</option>
          {suppliers.filter((item) => item.isActive).map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </Select>
        <Input
          label="Price"
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          placeholder="0.00"
          error={errors.price?.message}
          {...register("price")}
        />
        <Input
          label="Cost (optional)"
          type="number"
          step="0.01"
          min="0"
          inputMode="decimal"
          placeholder="0.00"
          error={errors.cost?.message}
          {...register("cost")}
        />
        <Input
          label={isEdit ? "Stock on hand" : "Initial stock"}
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          readOnly={isEdit}
          error={errors.quantity?.message}
          {...register("quantity")}
        />
        <Input
          label="Reorder level"
          type="number"
          min="0"
          step="1"
          inputMode="numeric"
          error={errors.reorderLevel?.message}
          {...register("reorderLevel")}
        />
        <div className="sm:col-span-2">
          <label htmlFor="product-description" className="mb-1.5 block text-sm font-medium text-ink">
            {t("Description (optional)")}
          </label>
          <textarea
            id="product-description"
            rows={3}
            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
            {...register("description")}
          />
          {errors.description && (
            <p className="mt-1.5 text-xs font-medium text-danger">{t(errors.description.message)}</p>
          )}
        </div>
      </div>

      {isEdit && (
        <p className="mt-3 text-xs text-muted">
          {t("Stock on hand can't be edited here. Use Adjust stock in Inventory so every change is recorded.")}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isSubmitting} disabled={noCategories}>
          {isEdit ? "Save changes" : "Add product"}
        </Button>
      </div>
    </form>
  );
}