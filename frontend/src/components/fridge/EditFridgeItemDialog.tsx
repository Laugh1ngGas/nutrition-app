import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DetailsStep } from "./AddIngredientDialog";
import { updateFridgeItem } from "@/integrations/api/hooks";
import type { FridgeItem, UnitType } from "@/integrations/api/types";
import { useI18n } from "@/lib/i18n";

// Quantity, unit and expiry date of a fridge item; clearing a field removes it
export function EditFridgeItemDialog({
  item,
  onClose,
  onSaved,
}: {
  item: FridgeItem | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useI18n();
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState<UnitType>("g");
  const [expiryDate, setExpiryDate] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!item) return;
    // DECIMAL arrives as "2.00"; show "2"
    setQuantity(item.quantity != null ? String(Number(item.quantity)) : "");
    setUnit(item.unit);
    setExpiryDate(item.expiry_date ? item.expiry_date.slice(0, 10) : "");
  }, [item]);

  const save = async () => {
    if (!item) return;
    setSaving(true);
    try {
      await updateFridgeItem(item.id, {
        quantity: quantity.trim() ? Number(quantity) : null,
        unit,
        expiry_date: expiryDate || null,
      });
      toast.success(t("fridge.edited", { name: item.name }));
      onSaved();
      onClose();
    } catch {
      toast.error(t("fridge.editError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("fridge.editTitle")}</DialogTitle>
        </DialogHeader>
        {item && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <DetailsStep
              food={item}
              quantity={quantity}
              setQuantity={setQuantity}
              unit={unit}
              setUnit={setUnit}
              expiryDate={expiryDate}
              setExpiryDate={setExpiryDate}
            />
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={onClose}>{t("common.cancel")}</Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : t("fridge.editSave")}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
