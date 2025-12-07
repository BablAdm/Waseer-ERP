import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const inventorySchema = z.object({
  product_name: z.string().min(1, "Product name is required"),
  product_code: z.string().min(1, "Product code is required"),
  category: z.string().min(1, "Category is required"),
  quantity: z.string().min(1, "Quantity is required"),
  unit_price: z.string().min(1, "Unit price is required"),
  reorder_level: z.string().min(1, "Reorder level is required"),
  supplier_id: z.string().optional(),
  description: z.string().optional(),
});

type InventoryFormData = z.infer<typeof inventorySchema>;

type Supplier = {
  id: string;
  company_name: string;
};

type Inventory = {
  id: string;
  product_name: string;
  product_code: string;
  category: string;
  quantity: number;
  unit_price: number;
  reorder_level: number;
  supplier_id: string | null;
  description: string | null;
};

interface InventoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventory: Inventory | null;
  suppliers: Supplier[];
  onSuccess: () => void;
}

const categories = [
  "Electronics",
  "Office Supplies",
  "Raw Materials",
  "Finished Goods",
  "Equipment",
  "Other",
];

export function InventoryDialog({
  open,
  onOpenChange,
  inventory,
  suppliers,
  onSuccess,
}: InventoryDialogProps) {
  const form = useForm<InventoryFormData>({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      product_name: "",
      product_code: "",
      category: "",
      quantity: "0",
      unit_price: "",
      reorder_level: "10",
      supplier_id: "",
      description: "",
    },
  });

  useEffect(() => {
    if (inventory) {
      form.reset({
        product_name: inventory.product_name,
        product_code: inventory.product_code,
        category: inventory.category,
        quantity: inventory.quantity.toString(),
        unit_price: inventory.unit_price.toString(),
        reorder_level: inventory.reorder_level.toString(),
        supplier_id: inventory.supplier_id || "",
        description: inventory.description || "",
      });
    } else {
      form.reset({
        product_name: "",
        product_code: "",
        category: "",
        quantity: "0",
        unit_price: "",
        reorder_level: "10",
        supplier_id: "",
        description: "",
      });
    }
  }, [inventory, form]);

  const onSubmit = async (data: InventoryFormData) => {
    try {
      const inventoryData = {
        product_name: data.product_name,
        product_code: data.product_code,
        category: data.category,
        quantity: parseInt(data.quantity),
        unit_price: parseFloat(data.unit_price),
        reorder_level: parseInt(data.reorder_level),
        supplier_id: data.supplier_id || null,
        description: data.description || null,
      };

      if (inventory) {
        const { error } = await supabase
          .from("inventory")
          .update(inventoryData)
          .eq("id", inventory.id);

        if (error) throw error;
        toast.success("Inventory item updated successfully");
      } else {
        const { error } = await supabase.from("inventory").insert([inventoryData]);

        if (error) throw error;
        toast.success("Inventory item added successfully");
      }

      onSuccess();
    } catch (error) {
      console.error("Error saving inventory:", error);
      toast.error("Failed to save inventory item");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {inventory ? "Edit Inventory Item" : "Add Inventory Item"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="product_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Laptop Computer" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="product_code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Code</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., LP-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unit_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit Price ($)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="reorder_level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reorder Level</FormLabel>
                    <FormControl>
                      <Input type="number" min="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="supplier_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Supplier (Optional)</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select supplier" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {suppliers.map((supplier) => (
                        <SelectItem key={supplier.id} value={supplier.id}>
                          {supplier.company_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Product details..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {inventory ? "Update" : "Add"} Item
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}