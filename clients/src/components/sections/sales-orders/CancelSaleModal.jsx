import Modal from "../../ui/Modal";
import Button from "../../ui/Button";
import { useLanguage } from "../../../hooks/useLanguage";

export default function CancelSaleModal({ order, onClose, onConfirm }) {
  const { t } = useLanguage();

  return (
    <Modal title="Cancel sales order" onClose={onClose}>
      <p className="text-sm leading-6">
        {t("Cancel {{invoice}}? The sold quantities will be returned to inventory.", { invoice: order.invoiceNumber })}
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Keep sale</Button>
        <button type="button" onClick={onConfirm} className="h-11 rounded-md border border-danger bg-danger px-4 text-sm font-semibold text-white">
          {t("Cancel sale")}
        </button>
      </div>
    </Modal>
  );
}
